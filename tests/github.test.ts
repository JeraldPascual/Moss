import { expect, test } from 'bun:test';
import { createGitHubApi, GitHubError, githubUrl, normalizeWorkflowRunStatus } from '../src/github/api';

test('githubUrl allows only clean HTTPS github.com URLs', () => {
  expect(githubUrl('https://github.com/JeraldPascual/Moss/actions/runs/123')).toBe('https://github.com/JeraldPascual/Moss/actions/runs/123');
  expect(githubUrl('http://github.com/JeraldPascual/Moss')).toBeNull();
  expect(githubUrl('https://evil.com/JeraldPascual/Moss')).toBeNull();
  expect(githubUrl('https://github.com/JeraldPascual/Moss?token=abc')).toBeNull();
  expect(githubUrl(null)).toBeNull();
});

test('normalizeWorkflowRunStatus maps GitHub states to Moss categories', () => {
  expect(normalizeWorkflowRunStatus('completed', 'success')).toEqual({ label: 'Passing', category: 'ready' });
  expect(normalizeWorkflowRunStatus('completed', 'failure')).toEqual({ label: 'Failed', category: 'failed' });
  expect(normalizeWorkflowRunStatus('completed', 'timed_out')).toEqual({ label: 'Timed out', category: 'failed' });
  expect(normalizeWorkflowRunStatus('completed', 'cancelled')).toEqual({ label: 'Cancelled', category: 'unknown' });
  expect(normalizeWorkflowRunStatus('completed', 'skipped')).toEqual({ label: 'Skipped', category: 'unknown' });
  expect(normalizeWorkflowRunStatus('in_progress', null)).toEqual({ label: 'Running', category: 'building' });
  expect(normalizeWorkflowRunStatus('queued', null)).toEqual({ label: 'Queued', category: 'building' });
});

test('createGitHubApi fetches repos, workflows, and runs with optional filters', async () => {
  const calls: string[] = [];
  const api = createGitHubApi(async (url) => {
    calls.push(url);
    if (url.includes('/user/repos')) {
      return new Response(JSON.stringify([{ id: 1, full_name: 'JeraldPascual/Moss', default_branch: 'main' }]), { status: 200 });
    }
    if (url.includes('/actions/workflows/99/runs')) {
      return new Response(JSON.stringify({
        workflow_runs: [{
          id: 555,
          name: 'Verify Android',
          head_branch: 'main',
          event: 'push',
          status: 'completed',
          conclusion: 'success',
          created_at: '2026-12-24T00:00:00Z',
          html_url: 'https://github.com/JeraldPascual/Moss/actions/runs/555',
          repository: { id: 1, full_name: 'JeraldPascual/Moss' },
        }],
      }), { status: 200 });
    }
    if (url.includes('/actions/workflows')) {
      return new Response(JSON.stringify({ workflows: [{ id: 99, name: 'Verify Android', path: '.github/workflows/ci.yml' }] }), { status: 200 });
    }
    return new Response(JSON.stringify({ login: 'JeraldPascual' }), { status: 200 });
  });

  const signal = new AbortController().signal;
  expect(await api.account('tok', signal)).toBe('JeraldPascual');
  expect(await api.repos('tok', signal)).toEqual([{ id: '1', name: 'JeraldPascual/Moss', defaultBranch: 'main' }]);
  expect(await api.workflows('tok', 'JeraldPascual/Moss', signal)).toEqual([{ id: '99', name: 'Verify Android', path: '.github/workflows/ci.yml' }]);
  const result = await api.runs({ token: 'tok', repoFullName: 'JeraldPascual/Moss', workflowId: '99', branch: 'main', signal });
  expect(result.items).toHaveLength(1);
  expect(result.items[0]?.description).toBe('Verify Android');
  expect(result.items[0]?.subtitle).toBe('main (push)');
  expect(result.items[0]?.state).toBe('success');
  expect(calls.some(u => u.includes('branch=main'))).toBe(true);
});

test('createGitHubApi maps 401 and rate-limited 403 responses to GitHubError', async () => {
  const signal = new AbortController().signal;
  const authApi = createGitHubApi(async () => new Response('{}', { status: 401 }));
  await expect(authApi.repos('bad', signal)).rejects.toBeInstanceOf(GitHubError);

  const rateApi = createGitHubApi(async () => new Response('{}', {
    status: 403,
    headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 120) },
  }));
  try {
    await rateApi.repos('tok', signal);
    throw new Error('expected rate limit');
  } catch (error) {
    expect(error).toBeInstanceOf(GitHubError);
    expect((error as GitHubError).kind).toBe('rate-limit');
  }
});
