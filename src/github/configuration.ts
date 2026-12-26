import type { GitHubRepo } from './api';
import type { Instance } from '../instances/repository';
import { isGitHubProvider } from '../instances/widget-types';
import type { GitHubScope } from './data';
import type { GitHubWidgetData } from '../widgets/GitHubWidget';

type Selection = { kind: 'ready'; repo: GitHubRepo; workflowId: string | null; branch: string } | { kind: 'unavailable'; message: string };
export function restoreGitHubSelection({ repos, instance, connectionId }: { repos: GitHubRepo[]; instance: Instance | null; connectionId: string }): Selection {
  const existing = instance && instance.connectionId !== 'unconfigured' ? instance : null;
  if (existing && existing.connectionId !== connectionId) return { kind: 'unavailable', message: 'This widget used a different connection. Choose a repository to use the connected account.' };
  const repo = existing ? repos.find(repo => repo.id === existing.projectId) : repos[0];
  if (!repo) return { kind: 'unavailable', message: existing ? 'The saved repository is unavailable. Choose an accessible repository before saving.' : 'No repositories are available. Check the token repository permissions.' };
  return { kind: 'ready', repo, workflowId: existing?.teamName || null, branch: existing ? existing.teamId ?? '' : repo.defaultBranch };
}

export async function saveGitHubConfiguration({ instance, exists, save, render, finish }: {
  instance: Instance; exists: (instance: Instance) => Promise<boolean>; save: (instance: Instance) => Promise<void>;
  render: () => Promise<void>; finish?: (result: 'ok') => void;
}) {
  if (instance.service !== 'github' || !isGitHubProvider(instance.provider) || !await exists(instance)) throw new Error('GitHub widget is no longer available.');
  await save(instance);
  await render();
  finish?.('ok');
}

export async function loadConfiguredGitHubWidget({ widgetId, getInstance, load, manual }: {
  widgetId: number; getInstance: (id: number) => Promise<Instance | null>;
  load: (scope: GitHubScope, manual: boolean) => Promise<GitHubWidgetData>; manual: boolean;
}): Promise<{ instance: Instance | null; data: GitHubWidgetData }> {
  const instance = await getInstance(widgetId);
  const missing: GitHubWidgetData = { items: [], updatedAt: null, message: 'Connect GitHub', disconnected: true };
  if (!instance || instance.service !== 'github' || !isGitHubProvider(instance.provider)) return { instance: null, data: missing };
  let data: GitHubWidgetData;
  try { data = await load({ connectionId: instance.connectionId, repoFullName: instance.projectName, workflowId: instance.teamName || null, branch: instance.teamId }, manual); }
  catch { data = { ...missing, message: 'Local data unavailable. Open Moss.', disconnected: false }; }
  if (JSON.stringify(await getInstance(widgetId)) !== JSON.stringify(instance)) return { instance: null, data: { ...missing, message: 'Settings changed. Open Moss.' } };
  return { instance, data };
}
