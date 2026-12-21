import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import type { Deployment } from '../vercel/api';

const labels: Record<string, string> = { READY: 'Ready', BUILDING: 'Building', ERROR: 'Error', QUEUED: 'Queued', INITIALIZING: 'Starting', CANCELED: 'Cancelled', BLOCKED: 'Blocked' };
export const deploymentStateLabel = (state: string) => labels[state] ?? 'Unknown state';

export function DeploymentPreview({ items, medium, allProjects }: { items: Deployment[]; medium: boolean; allProjects: boolean }) {
  const latest = items[0];
  return <View style={[styles.card, !medium && styles.small]} accessibilityLabel="Live production deployment preview">
    <Text style={styles.provider}>Vercel</Text>
    {!latest ? <Text style={styles.name}>No production deployments</Text> : <>
      <View style={[styles.overview, !medium && styles.smallOverview]}>
        <View style={[styles.identity, !medium && styles.smallIdentity]}><Text style={styles.name}>{medium && allProjects ? 'All projects' : latest.projectName}</Text><Text style={styles.detail}>Production</Text></View>
        <View style={[styles.status, !medium && styles.smallIdentity]}><Text style={styles.detail}>Latest</Text><Text style={[styles.state, latest.state === 'ERROR' && styles.error]}>{deploymentStateLabel(latest.state)}</Text><Text style={styles.detail}>{new Date(latest.createdAt).toLocaleString()}</Text></View>
      </View>
      {medium && <>
        <Text style={styles.description} numberOfLines={3}>{latest.description}</Text>
        {items.slice(0, 3).map(item => <View key={item.id} style={styles.history}>
          <View style={styles.identity}><Text style={styles.project}>{item.projectName}</Text><Text style={styles.detail}>Production</Text></View>
          <View style={styles.status}><Text style={styles.project}>{deploymentStateLabel(item.state)}</Text><Text style={styles.detail}>{new Date(item.createdAt).toLocaleString()}</Text></View>
        </View>)}
      </>}
    </>}
  </View>;
}
const styles = StyleSheet.create({
  card: { backgroundColor: colors.forest, borderRadius: 28, padding: 20, gap: 18 },
  small: { width: '100%', maxWidth: 220, alignSelf: 'center' },
  smallOverview: { flexDirection: 'column', alignItems: 'center' },
  smallIdentity: { flexBasis: 'auto', alignItems: 'center' },
  provider: { color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 12 },
  overview: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16 },
  identity: { flexGrow: 1, flexShrink: 1, flexBasis: 120, gap: 4 },
  status: { flexGrow: 1, flexShrink: 1, flexBasis: 100, alignItems: 'flex-end', gap: 4 },
  name: { color: colors.paper, fontFamily: fonts.display, fontSize: 21 },
  state: { color: colors.lime, fontFamily: fonts.display, fontSize: 22 },
  error: { color: '#FFBFB2' },
  detail: { color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 11, flexShrink: 1 },
  description: { color: colors.paper, fontFamily: fonts.body, fontSize: 14, lineHeight: 21 },
  project: { color: colors.paper, fontFamily: fonts.title, fontSize: 14 },
  history: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: '#C7D6C755' },
});
