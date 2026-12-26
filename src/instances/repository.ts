import { z } from 'zod';
import { githubWidgetProviders, isGitHubProvider, sizeForProvider, widgetProviders, widgetSizes } from './widget-types';
export { widgetProviders, widgetSizes } from './widget-types';
export type { WidgetProvider, WidgetSize } from './widget-types';
export const settingsSchema = z.object({
  connectionId: z.string().min(1), teamId: z.string().min(1).nullable(), teamName: z.string(),
  projectId: z.string().min(1).nullable(), projectName: z.string().min(1),
  size: z.enum(widgetSizes), service: z.enum(['vercel', 'github']), environment: z.literal('production'),
});
const providerSchema = z.enum([
  widgetProviders.small, widgetProviders.medium, widgetProviders.large,
  githubWidgetProviders.small, githubWidgetProviders.medium, githubWidgetProviders.large,
]);
export const instanceSchema = settingsSchema.extend({ widgetId: z.number().int().positive(), provider: providerSchema });
export type WidgetSettings = z.infer<typeof settingsSchema>;
export type Instance = z.infer<typeof instanceSchema>;
export type LocalStore = { get(key: string): Promise<string | null>; put(key: string, value: string): Promise<void>; remove(key: string): Promise<void>; keys(prefix: string): Promise<string[]> };
export function createInstances(store: LocalStore) {
  return {
    async get(id: number) { const value = await store.get(`instance:${id}`); return value === null ? null : instanceSchema.parse(JSON.parse(value)); },
    async editTarget(id: number, live: { widgetId: number; widgetName: string }[]) {
      const info = live.find(item => item.widgetId === id);
      const provider = info ? providerSchema.safeParse(info.widgetName) : null;
      if (!info || !provider?.success) return null;
      const raw = await store.get(`instance:${id}`);
      if (raw !== null) return instanceSchema.parse(JSON.parse(raw));
      return instanceSchema.parse({ widgetId: id, provider: provider.data, connectionId: 'unconfigured', teamId: null, teamName: 'Token default scope', projectId: null, projectName: 'All projects', size: sizeForProvider(provider.data), service: isGitHubProvider(provider.data) ? 'github' : 'vercel', environment: 'production' });
    },
    async list() {
      const values = await Promise.all((await store.keys('instance:')).map(key => store.get(key)));
      return values.flatMap(value => value === null ? [] : [instanceSchema.parse(JSON.parse(value))]);
    },
    async save(value: Instance) { const parsed = instanceSchema.parse(value); await store.put(`instance:${parsed.widgetId}`, JSON.stringify(parsed)); },
    remove: (id: number) => store.remove(`instance:${id}`),
  };
}
