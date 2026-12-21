import { WidgetPreview } from 'react-native-android-widget';
import { Linking, View, useWindowDimensions } from 'react-native';
import { VercelWidget } from '../widgets/VercelWidget';
import { previewActions } from '../widgets/preview-actions';
import type { Deployment } from '../vercel/api';
export { deploymentStateLabel } from '../widgets/VercelWidget';
export function DeploymentPreview({ items, medium, allProjects, updatedAt, configure, refresh, error }: {
  items: Deployment[]; medium: boolean; allProjects: boolean; updatedAt: number;
  configure: () => void; refresh: () => Promise<void>; error: () => void;
}) {
  const { width: screenWidth, fontScale } = useWindowDimensions();
  const previewWidth = Math.min(medium ? 320 : 170, Math.max(110, screenWidth - 48));
  const settings = { connectionId: 'preview', teamId: null, teamName: '', projectId: allProjects ? null : items[0]?.projectId ?? 'selected', projectName: allProjects ? 'All projects' : items[0]?.projectName ?? 'Project', size: medium ? 'medium' : 'small', service: 'vercel', environment: 'production' } satisfies Parameters<typeof VercelWidget>[0]['settings'];
  return <View style={{ alignItems: 'center', paddingVertical: 8 }}><WidgetPreview width={previewWidth} height={190} onClick={previewActions({ configure, refresh, select: configure, open: Linking.openURL, error })} renderWidget={({ width, height }) => <VercelWidget settings={settings} data={{ items, updatedAt, message: null, disconnected: false }} width={width} height={height} fontScale={fontScale} surface="preview" />} /></View>;
}
