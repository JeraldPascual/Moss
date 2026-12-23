import { z } from 'zod';
import type { NormalizedItem, NormalizedStatus, ServiceFailure } from '../providers/types';

export function githubUrl(input: string | null | undefined): string | null {
  if (!input) return null;
  try {
    const url = new URL(input);
    return url.protocol === 'https:'
      && url.hostname === 'github.com'
      && !url.username
      && !url.password
      && !url.port
      && !url.search
      && !url.hash
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function normalizeWorkflowRunStatus(status: string, conclusion: string | null): NormalizedStatus {
  const s = status.toLowerCase();
  const c = conclusion?.toLowerCase() ?? null;
  if (s === 'queued' || s === 'in_progress' || s === 'waiting' || s === 'requested' || s === 'pending') {
    return { label: s === 'queued' ? 'Queued' : 'Running', category: 'building' };
  }
  if (s === 'completed') {
    if (c === 'success') return { label: 'Passing', category: 'ready' };
    if (c === 'failure' || c === 'timed_out' || c === 'action_required' || c === 'startup_failure') {
      return { label: c === 'timed_out' ? 'Timed out' : 'Failed', category: 'failed' };
    }
    if (c === 'cancelled' || c === 'skipped' || c === 'neutral' || c === 'stale') {
      return { label: c === 'cancelled' ? 'Cancelled' : 'Skipped', category: 'unknown' };
    }
  }
  return { label: 'Unknown', category: 'unknown' };
}

const repoSchema = z.object({
  id: z.number().int().nonnegative(),
  full_name: z.string().min(1),
  default_branch: z.string().min(1),
}).transform(value => ({
  id: String(value.id),
  name: value.full_name,
  defaultBranch: value.default_branch,
}));

const workflowSchema = z.object({
  id: z.number().int().nonnegative(),
  name: z.string().min(1),
  path: z.string().min(1),
}).transform(value => ({
  id: String(value.id),
  name: value.name,
  path: value.path,
}));

export const workflowRunSchema = z.object({
  id: z.number().int().nonnegative(),
  name: z.string().nullish(),
  display_title: z.string().nullish(),
  head_branch: z.string().nullish(),
  event: z.string().nullish(),
  status: z.string().min(1),
  conclusion: z.string().nullable(),
  created_at: z.string().min(1),
  html_url: z.string().nullish(),
  repository: z.object({
    id: z.number().int().nonnegative(),
    full_name: z.string().min(1),
  }).optional(),
}).transform((value): NormalizedItem => {
  const createdAt = Date.parse(value.created_at);
  const state = value.status === 'completed' && value.conclusion ? value.conclusion : value.status;
  const branch = value.head_branch ?? 'default';
  const event = value.event ? ` (${value.event})` : '';
  return {
    id: String(value.id),
    scopeId: value.repository ? String(value.repository.id) : '',
    scopeName: value.repository?.full_name ?? '',
    state,
    createdAt: Number.isFinite(createdAt) ? createdAt : 0,
    description: value.name ?? value.display_title ?? 'Workflow run',
    subtitle: `${branch}${event}`,
    dashboardUrl: githubUrl(value.html_url),
  };
});

export type GitHubRepo = z.infer<typeof repoSchema>;
export type GitHubWorkflow = z.infer<typeof workflowSchema>;
export type Transport = (url: string, options: RequestInit) => Promise<Response>;

const messages = {
  authentication: 'GitHub access is invalid or expired. Connect again.',
  permission: 'This token cannot access the selected repository. Check Actions read permission.',
  'rate-limit': 'GitHub is limiting requests. Wait before retrying.',
  network: 'GitHub could not be reached. Check the connection and retry.',
  response: 'GitHub returned data Moss could not read. Retry later.',
  server: 'GitHub could not complete the request. Retry later.',
  cancelled: 'The request was cancelled.',
} satisfies Record<ServiceFailure, string>;

export class GitHubError extends Error {
  constructor(readonly kind: ServiceFailure, readonly retryAfterMs: number | null = null) {
    super(messages[kind]);
  }
}

export function createGitHubApi(transport: Transport = fetch) {
  async function request(path: string, token: string, query: Record<string, string>, signal: AbortSignal): Promise<unknown> {
    const url = new URL(`https://api.github.com${path}`);
    Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value));
    const timeout = new AbortController();
    const abort = () => timeout.abort();
    if (signal.aborted) throw new GitHubError('cancelled');
    signal.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 20_000);
    try {
      const response = await transport(url.toString(), {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
        },
        signal: timeout.signal,
        redirect: 'error',
      });
      if (!response.ok) {
        if (response.status === 401) throw new GitHubError('authentication');
        if (response.status === 403) {
          if (response.headers.get('x-ratelimit-remaining') === '0') {
            const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
            const delay = reset - Date.now();
            throw new GitHubError('rate-limit', Number.isFinite(delay) && delay > 0 ? delay : 60 * 60 * 1000);
          }
          throw new GitHubError('permission');
        }
        if (response.status === 404) throw new GitHubError('permission');
        if (response.status === 429) {
          const retry = response.headers.get('retry-after');
          const delay = retry ? (/^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now()) : 60 * 60 * 1000;
          throw new GitHubError('rate-limit', Number.isFinite(delay) && delay > 0 ? delay : 60 * 60 * 1000);
        }
        throw new GitHubError('server');
      }
      try { return await response.json(); }
      catch { throw new GitHubError('response'); }
    } catch (error) {
      if (error instanceof GitHubError) throw error;
      throw new GitHubError(signal.aborted ? 'cancelled' : 'network');
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
    }
  }

  function parse<T>(schema: z.ZodType<T>, input: unknown): T {
    const result = schema.safeParse(input);
    if (!result.success) throw new GitHubError('response');
    return result.data;
  }

  return {
    async account(token: string, signal: AbortSignal): Promise<string> {
      try {
        const data = parse(z.object({ login: z.string().min(1) }), await request('/user', token, {}, signal));
        return data.login;
      } catch (error) {
        if (error instanceof GitHubError && error.kind === 'permission') return 'Scoped GitHub access';
        throw error;
      }
    },
    async repos(token: string, signal: AbortSignal): Promise<GitHubRepo[]> {
      const data = parse(z.array(repoSchema), await request('/user/repos', token, { per_page: '100', sort: 'updated' }, signal));
      return data;
    },
    async workflows(token: string, repoFullName: string, signal: AbortSignal): Promise<GitHubWorkflow[]> {
      const data = parse(z.object({ workflows: z.array(workflowSchema) }), await request(`/repos/${repoFullName}/actions/workflows`, token, { per_page: '100' }, signal));
      return data.workflows;
    },
    async runs({ token, repoFullName, workflowId, branch, signal }: {
      token: string;
      repoFullName: string;
      workflowId?: string | null;
      branch?: string | null;
      signal: AbortSignal;
    }): Promise<{ items: NormalizedItem[]; fetchedAt: number }> {
      const path = workflowId
        ? `/repos/${repoFullName}/actions/workflows/${workflowId}/runs`
        : `/repos/${repoFullName}/actions/runs`;
      const query: Record<string, string> = { per_page: '14' };
      if (branch) query.branch = branch;
      const data = parse(z.object({ workflow_runs: z.array(workflowRunSchema) }), await request(path, token, query, signal));
      return { items: data.workflow_runs, fetchedAt: Date.now() };
    },
  };
}

export type GitHubApi = ReturnType<typeof createGitHubApi>;
