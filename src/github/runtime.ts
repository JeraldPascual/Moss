import { widgetBridge } from '../instances/native';
import { createGitHubWidgetData, type GitHubScope, type GitHubWidgetData } from './data';
import { githubVault } from './storage';

const githubData = createGitHubWidgetData({
  store: widgetBridge,
  credentials: () => githubVault.read(),
});

export function loadGitHubWidgetData(scope: GitHubScope, manual = false, maxAgeMs?: number): Promise<GitHubWidgetData> {
  return githubData.get(scope, manual, maxAgeMs);
}
