import { WidgetPreview } from 'react-native-android-widget';
import { Linking, View, useWindowDimensions } from 'react-native';
import { VercelWidget } from '../widgets/VercelWidget';
import { previewActions } from '../widgets/preview-actions';
import type { WidgetSize } from '../instances/repository';
import type { Deployment } from '../vercel/api';
export { deploymentStateLabel } from '../widgets/VercelWidget';
export function DeploymentPreview({ items, size, allProjects, updatedAt, configure, refresh, error }: {
  items: Deployment[]; size: WidgetSize; allProjects: boolean; updatedAt: number;
  configure: () => void; refresh: () => Promise<void>; error: () => void;
}) {
  const { width: screenWidth, fontScale } = useWindowDimensions();
  const wide = size !== 'small';
  const previewWidth = Math.min(wide ? 320 : 170, Math.max(110, screenWidth - 48));
  const previewHeight = size === 'large' ? 320 : 190;
  const settings = { connectionId: 'preview', teamId: null, teamName: '', projectId: allProjects ? null : items[0]?.projectId ?? 'selected', projectName: allProjects ? 'All projects' : items[0]?.projectName ?? 'Project', size, service: 'vercel', environment: 'production' } satisfies Parameters<typeof VercelWidget>[0]['settings'];
  return <View style={{ alignItems: 'center', paddingVertical: 8 }}><WidgetPreview width={previewWidth} height={previewHeight} onClick={previewActions({ configure, refresh, select: configure, open: Linking.openURL, error })} renderWidget={({ width, height }) => <VercelWidget settings={settings} data={{ items, updatedAt, message: null, disconnected: false }} width={width} height={height} fontScale={fontScale} surface="preview" />} /></View>;
}
