import { WidgetPreview } from 'react-native-android-widget';
import { View, useWindowDimensions } from 'react-native';
import { VercelWidget } from '../widgets/VercelWidget';
import type { Deployment } from '../vercel/api';
export { deploymentStateLabel } from '../widgets/VercelWidget';
export function DeploymentPreview({ items, medium, allProjects, updatedAt }: { items: Deployment[]; medium: boolean; allProjects: boolean; updatedAt: number }) {
  const { width: screenWidth, fontScale } = useWindowDimensions();
  const previewWidth = Math.min(medium ? 280 : 170, Math.max(110, screenWidth - 48));
  const settings = { connectionId: 'preview', teamId: null, teamName: '', projectId: allProjects ? null : items[0]?.projectId ?? 'selected', projectName: allProjects ? 'All projects' : items[0]?.projectName ?? 'Project', size: medium ? 'medium' : 'small', service: 'vercel', environment: 'production' } satisfies Parameters<typeof VercelWidget>[0]['settings'];
  return <View style={{ alignItems: 'center' }}><WidgetPreview width={previewWidth} height={190} renderWidget={({ width, height }) => <VercelWidget settings={settings} data={{ items, updatedAt, message: null, disconnected: false }} width={width} height={height} fontScale={fontScale} />} /></View>;
}
