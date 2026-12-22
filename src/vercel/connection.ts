import { z } from 'zod';
import { createVercelApi, VercelError, type DeploymentPage, type Project, type Team, type VercelApi } from './api';

export const credentialSchema = z.object({ id: z.string().min(1), token: z.string().min(1), teamId: z.string().min(1).nullable() });
export type Credential = z.infer<typeof credentialSchema>;
export type Vault = { read(): Promise<Credential | null>; write(value: Credential): Promise<void>; clear(): Promise<void> };
export type Loadable<T> = { kind: 'loading' } | { kind: 'error'; message: string } | { kind: 'ready'; value: T };
export type Connected = {
  kind: 'connected'; connectionId: string; account: string; teams: Team[]; teamId: string | null; projectId: string | null;
  projects: Loadable<Project[]>; deployments: Loadable<DeploymentPage>; loadingMore: boolean; message: string | null;
};
export type ConnectionSnapshot = Connected | { kind: 'restoring' | 'connecting' | 'disconnecting' } | { kind: 'disconnected' | 'blocked'; message: string | null };
const storageMessage = 'Secure storage could not complete the change. Remove the saved connection and retry.';
const failureMessage = (error: unknown) => error instanceof VercelError ? error.message : storageMessage;

export function createConnection({ vault, api = createVercelApi(), newId }: { vault: Vault; api?: VercelApi; newId: () => string }) {
  let snapshot: ConnectionSnapshot = { kind: 'restoring' };
  let credential: Credential | null = null;
  let generation = 0;
  let request = new AbortController();
  let writes: Promise<void> = Promise.resolve();
  const listeners = new Set<() => void>();
  const cursors = new Set<string>();
  function emit(value: ConnectionSnapshot) { snapshot = value; listeners.forEach(listener => listener()); }
  function begin() { request.abort(); request = new AbortController(); return { id: ++generation, signal: request.signal }; }
  function persist(work: () => Promise<void>) {
    const result = writes.then(work);
    writes = result.catch(() => {});
    return result;
  }

  async function deployments(projectId: string | null, more = false) {
    if (snapshot.kind !== 'connected' || !credential) return;
    const current = snapshot;
    const secret = credential;
    const previous = current.deployments.kind === 'ready' ? current.deployments.value : { items: [], next: null };
    const cursor = more ? previous.next : null;
    if (more && !cursor) return;
    const operation = begin();
    if (!more) cursors.clear();
    emit({ ...current, projectId, deployments: more ? current.deployments : { kind: 'loading' }, loadingMore: more, message: null });
    try {
      if (cursor && cursors.has(cursor)) throw new VercelError('response');
      const page = await api.deployments({ token: secret.token, teamId: current.teamId, projectId, cursor, signal: operation.signal });
      if (operation.id !== generation) return;
      if (cursor) cursors.add(cursor);
      const items = more ? [...previous.items, ...page.items.filter(item => !previous.items.some(existing => existing.id === item.id))] : page.items;
      emit({ ...current, projectId, deployments: { kind: 'ready', value: { items, next: page.next, fetchedAt: page.fetchedAt } }, loadingMore: false, message: null });
    } catch (error) {
      if (operation.id !== generation) return;
      if (error instanceof VercelError && error.kind === 'authentication') {
        credential = null;
        emit({ kind: 'blocked', message: error.message });
      } else {
        const retain = more || (projectId === current.projectId && current.deployments.kind === 'ready' && error instanceof VercelError && error.kind !== 'permission');
        emit({ ...current, projectId, deployments: retain ? current.deployments : { kind: 'error', message: failureMessage(error) }, loadingMore: false, message: retain ? failureMessage(error) : null });
      }
    }
  }

  async function activate(value: Credential, save: boolean) {
    const operation = begin();
    let writing = false;
    emit({ kind: save ? 'connecting' : 'restoring' });
    try {
      const projects = await api.projects(value.token, value.teamId, operation.signal);
      const [account, teams] = await Promise.all([api.account(value.token, operation.signal), api.teams(value.token, operation.signal)]);
      if (operation.id !== generation) return;
      if (save) { writing = true; await persist(() => vault.write(value)); }
      if (operation.id !== generation) return;
      credential = value;
      emit({ kind: 'connected', connectionId: value.id, account, teams, teamId: value.teamId, projectId: null, projects: { kind: 'ready', value: projects }, deployments: { kind: 'loading' }, loadingMore: false, message: null });
      await deployments(null);
    } catch (error) {
      if (operation.id !== generation) return;
      if (!save && error instanceof VercelError && ['network', 'server', 'rate-limit', 'response'].includes(error.kind)) {
        credential = value;
        emit({ kind: 'connected', connectionId: value.id, account: 'Saved Vercel connection', teams: [], teamId: value.teamId, projectId: null,
          projects: { kind: 'error', message: error.message }, deployments: { kind: 'error', message: error.message }, loadingMore: false, message: null });
      } else {
        credential = null;
        emit({ kind: !save || writing ? 'blocked' : 'disconnected', message: failureMessage(error) });
      }
    }
  }

  return {
    getSnapshot: () => snapshot,
    dispose() { begin(); listeners.clear(); },
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    async restore() {
      const operation = begin();
      emit({ kind: 'restoring' });
      try {
        const value = await vault.read();
        if (operation.id !== generation) return;
        if (!value) { emit({ kind: 'disconnected', message: null }); return; }
        await activate(value, false);
      } catch { if (operation.id === generation) emit({ kind: 'blocked', message: storageMessage }); }
    },
    async connect(input: string) {
      if (snapshot.kind !== 'disconnected') return;
      const token = input.trim();
      if (!/^[A-Za-z0-9_.=-]{1,4096}$/.test(token)) { emit({ kind: 'disconnected', message: 'Enter a Vercel access token without spaces.' }); return; }
      await activate({ id: newId(), token, teamId: null }, true);
    },
    async disconnect() {
      const operation = begin();
      credential = null;
      cursors.clear();
      emit({ kind: 'disconnecting' });
      try {
        await persist(() => vault.clear());
        if (operation.id === generation) emit({ kind: 'disconnected', message: null });
      } catch { if (operation.id === generation) emit({ kind: 'blocked', message: storageMessage }); }
    },
    async selectTeam(teamId: string | null) {
      if (snapshot.kind !== 'connected' || !credential) return;
      if (teamId && teamId !== snapshot.teamId && !snapshot.teams.some(team => team.id === teamId)) return;
      const current = snapshot;
      const value = { ...credential, teamId };
      const operation = begin();
      let writing = false;
      emit({ ...current, teamId, projectId: null, projects: { kind: 'loading' }, deployments: { kind: 'loading' }, loadingMore: false, message: null });
      try {
        const projects = await api.projects(value.token, teamId, operation.signal);
        const [account, teams] = await Promise.all([api.account(value.token, operation.signal), api.teams(value.token, operation.signal)]);
        if (operation.id !== generation) return;
        writing = true;
        await persist(() => vault.write(value));
        if (operation.id !== generation) return;
        credential = value;
        emit({ ...current, account, teams, teamId, projectId: null, projects: { kind: 'ready', value: projects }, deployments: { kind: 'loading' }, loadingMore: false, message: null });
        await deployments(null);
      } catch (error) {
        if (operation.id !== generation) return;
        if (writing || (error instanceof VercelError && error.kind === 'authentication')) {
          credential = null;
          emit({ kind: 'blocked', message: failureMessage(error) });
        } else if (teamId === current.teamId && current.projects.kind === 'ready' && current.deployments.kind === 'ready' && error instanceof VercelError && error.kind !== 'permission') {
          emit({ ...current, loadingMore: false, message: failureMessage(error) });
        } else emit({ ...current, teamId, projectId: null, projects: { kind: 'error', message: failureMessage(error) }, deployments: { kind: 'error', message: failureMessage(error) }, loadingMore: false, message: null });
      }
    },
    async selectProject(projectId: string | null) {
      if (snapshot.kind !== 'connected' || snapshot.projects.kind !== 'ready') return;
      if (projectId && !snapshot.projects.value.some(project => project.id === projectId)) return;
      await deployments(projectId);
    },
    loadMore: () => snapshot.kind === 'connected' && !snapshot.loadingMore ? deployments(snapshot.projectId, true) : Promise.resolve(),
  };
}
export type Connection = ReturnType<typeof createConnection>;
