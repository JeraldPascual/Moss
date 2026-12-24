export const widgetSizes = ['small', 'medium', 'large'] as const;
export type WidgetSize = (typeof widgetSizes)[number];

export const widgetProviders = {
  small: 'VercelSmall',
  medium: 'VercelMedium',
  large: 'VercelLarge',
} as const;
export type WidgetProvider = (typeof widgetProviders)[WidgetSize];

export const githubWidgetProviders = {
  small: 'GitHubSmall',
  medium: 'GitHubMedium',
  large: 'GitHubLarge',
} as const;
export type GitHubWidgetProvider = (typeof githubWidgetProviders)[WidgetSize];

export function isGitHubProvider(name: string): name is GitHubWidgetProvider {
  return Object.values(githubWidgetProviders).some(provider => provider === name);
}

export function sizeForProvider(provider: WidgetProvider | GitHubWidgetProvider): WidgetSize {
  switch (provider) {
    case 'VercelSmall':
    case 'GitHubSmall': return 'small';
    case 'VercelMedium':
    case 'GitHubMedium': return 'medium';
    case 'VercelLarge':
    case 'GitHubLarge': return 'large';
    default: {
      const exhaustive: never = provider;
      return exhaustive;
    }
  }
}
