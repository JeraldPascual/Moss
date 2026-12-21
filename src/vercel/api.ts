import { z } from 'zod';

export function dashboardUrl(input: string | null | undefined): string | null {
  if (!input) return null;
  try { const url = new URL(input); return url.protocol === 'https:' && url.hostname === 'vercel.com' && !url.username && !url.password && !url.port && !url.search && !url.hash ? url.toString() : null; } catch { return null; }
}

const projectSchema = z.object({ id: z.string().min(1), name: z.string().min(1) });
const teamSchema = z.object({ id: z.string().min(1), name: z.string().min(1) });
const cursorSchema = z.union([z.number().int().nonnegative(), z.string().min(1)]).transform(String).nullish().transform(value => value ?? null);
const paginationSchema = z.object({ next: cursorSchema }).optional();
export const deploymentSchema = z.object({
  uid: z.string().min(1), name: z.string().min(1), projectId: z.string().min(1),
  state: z.string().min(1), target: z.literal('production'), created: z.number().int().nonnegative(),
  inspectorUrl: z.string().nullish(),
  meta: z.object({ githubCommitMessage: z.string().optional(), gitlabCommitMessage: z.string().optional(), bitbucketCommitMessage: z.string().optional() }).optional(),
}).transform(value => ({
  id: value.uid, projectId: value.projectId, projectName: value.name,
  dashboardUrl: dashboardUrl(value.inspectorUrl),
  state: value.state, createdAt: value.created, environment: value.target,
  description: value.meta?.githubCommitMessage ?? value.meta?.gitlabCommitMessage ?? value.meta?.bitbucketCommitMessage ?? 'Production deployment',
}));

export type Project = z.infer<typeof projectSchema>;
export type Team = z.infer<typeof teamSchema>;
export type Deployment = z.infer<typeof deploymentSchema>;
export type DeploymentPage = { items: Deployment[]; next: string | null; fetchedAt: number };
export type Transport = (url: string, options: RequestInit) => Promise<Response>;
export type Failure = 'authentication' | 'permission' | 'rate-limit' | 'network' | 'response' | 'server' | 'cancelled';

const messages = {
  authentication: 'Vercel access is invalid or expired. Connect again.',
  permission: 'This token cannot access the selected resources. Check its Vercel scope.',
  'rate-limit': 'Vercel is limiting requests. Wait before retrying.',
  network: 'Vercel could not be reached. Check the connection and retry.',
  response: 'Vercel returned data Moss could not read. Retry later.',
  server: 'Vercel could not complete the request. Retry later.',
  cancelled: 'The request was cancelled.',
} satisfies Record<Failure, string>;

export class VercelError extends Error {
  constructor(readonly kind: Failure, readonly retryAfterMs: number | null = null) { super(messages[kind]); }
}

export function createVercelApi(transport: Transport = fetch) {
  async function request(path: string, token: string, query: Record<string, string>, signal: AbortSignal): Promise<unknown> {
    const url = new URL(`https://api.vercel.com${path}`);
    Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value));
    const timeout = new AbortController();
    const abort = () => timeout.abort();
    if (signal.aborted) throw new VercelError('cancelled');
    signal.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 20_000);
    try {
      const response = await transport(url.toString(), {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        signal: timeout.signal, redirect: 'error',
      });
      if (!response.ok) {
        if (response.status === 401) throw new VercelError('authentication');
        if (response.status === 403 || response.status === 404) throw new VercelError('permission');
        if (response.status === 429) {
          const retry = response.headers.get('retry-after');
          const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
          const delay = retry ? (/^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now()) : reset - Date.now();
          throw new VercelError('rate-limit', Number.isFinite(delay) && delay > 0 ? delay : 60 * 60 * 1000);
        }
        throw new VercelError('server');
      }
      try { return await response.json(); }
      catch { throw new VercelError('response'); }
    } catch (error) {
      if (error instanceof VercelError) throw error;
      throw new VercelError(signal.aborted ? 'cancelled' : 'network');
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
    }
  }

  function parse<T>(schema: z.ZodType<T>, input: unknown): T {
    const result = schema.safeParse(input);
    if (!result.success) throw new VercelError('response');
    return result.data;
  }

  async function enumerate<T>(path: string, schema: z.ZodType<{ items: T[]; next: string | null }>, token: string, teamId: string | null, signal: AbortSignal): Promise<T[]> {
    const items: T[] = [];
    const seen = new Set<string>();
    let cursor: string | null = null;
    do {
      const page: { items: T[]; next: string | null } = parse(schema, await request(path, token, {
        limit: '100', ...(teamId ? { teamId } : {}), ...(cursor ? { until: cursor } : {}),
      }, signal));
      items.push(...page.items);
      cursor = page.next;
      if (cursor && seen.has(cursor)) throw new VercelError('response');
      if (cursor) seen.add(cursor);
    } while (cursor);
    return items;
  }

  return {
    projects: (token: string, teamId: string | null, signal: AbortSignal) => enumerate('/v10/projects', z.object({ projects: z.array(projectSchema), pagination: paginationSchema }).transform(page => ({ items: page.projects, next: page.pagination?.next ?? null })), token, teamId, signal),
    async teams(token: string, signal: AbortSignal): Promise<Team[]> {
      try { return await enumerate('/v2/teams', z.object({ teams: z.array(teamSchema), pagination: paginationSchema }).transform(page => ({ items: page.teams, next: page.pagination?.next ?? null })), token, null, signal); }
      catch (error) { if (error instanceof VercelError && error.kind === 'permission') return []; throw error; }
    },
    async account(token: string, signal: AbortSignal): Promise<string> {
      try {
        const data = parse(z.object({ user: z.object({ id: z.string(), username: z.string(), name: z.string().nullish() }) }), await request('/v2/user', token, {}, signal));
        return data.user.name || data.user.username;
      } catch (error) { if (error instanceof VercelError && error.kind === 'permission') return 'Scoped Vercel access'; throw error; }
    },
    async deployments({ token, teamId, projectId, cursor, signal }: { token: string; teamId: string | null; projectId: string | null; cursor: string | null; signal: AbortSignal }): Promise<DeploymentPage> {
      const data = parse(z.object({ deployments: z.array(deploymentSchema), pagination: paginationSchema }), await request('/v7/deployments', token, {
        target: 'production', limit: '10', ...(teamId ? { teamId } : {}), ...(projectId ? { projectId } : {}), ...(cursor ? { until: cursor } : {}),
      }, signal));
      if (projectId && data.deployments.some(item => item.projectId !== projectId)) throw new VercelError('response');
      const next = data.pagination?.next ?? null;
      if (cursor && next === cursor) throw new VercelError('response');
      return { items: data.deployments, next, fetchedAt: Date.now() };
    },
  };
}

export type VercelApi = ReturnType<typeof createVercelApi>;
