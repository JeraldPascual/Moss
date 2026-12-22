import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import type { Connected, Connection } from '../vercel/connection';
import { widgetSizes, type WidgetSize } from '../instances/repository';
import { colors } from '../theme';
import { DeploymentPreview, deploymentStateLabel } from './DeploymentPreview';
import { Button, s } from './ui';

export function ResourceSetup({ state, connection, size, changeSize, choose, save, editing, saving, ready, configurePreview, feedback, retryResources }: {
  state: Connected; connection: Connection; size: WidgetSize; changeSize: (value: WidgetSize) => void;
  choose: (value: 'teams' | 'projects' | 'disconnect') => void;
  save: () => void; editing: boolean; saving: boolean; ready: boolean;
  retryResources: () => Promise<void>; configurePreview: () => void; feedback: (message: string) => void;
}) {
  const [history, setHistory] = useState(false);
  const teamName = state.teams.find(team => team.id === state.teamId)?.name ?? (state.teamId ? 'Selected team' : 'Connected token scope');
  const projectName = state.projects.kind === 'ready' ? state.projects.value.find(project => project.id === state.projectId)?.name ?? 'All projects' : 'Choose a project';
  const projectError = state.projects.kind === 'error' ? state.projects.message : null;
  const deploymentError = state.deployments.kind === 'error' ? state.deployments.message : null;
  const issue = projectError ?? deploymentError ?? state.message;
  const retry = async () => { if (projectError) await retryResources(); else await connection.selectProject(state.projectId); };
  return <>
    <View style={s.header}><Text style={s.title}>{state.account}</Text><Button quiet label="Disconnect" onPress={() => choose('disconnect')} /></View>
    {issue && <View accessibilityLiveRegion="polite" style={s.problem}><Text style={s.title}>Unable to load this view</Text><Text style={s.body}>{issue}</Text><Text style={s.note}>Saved widget settings have not changed.</Text><Button label="Retry" onPress={() => { void retry(); }} /></View>}
    <View style={s.section}><Text style={s.title}>Account or team</Text><Button quiet label={teamName} onPress={() => choose('teams')} /></View>
    <View style={s.section}><Text style={s.title}>Project scope</Text><Button quiet label={projectName} disabled={state.projects.kind !== 'ready' || state.projects.value.length === 0} onPress={() => choose('projects')} /></View>
    {state.projects.kind === 'loading' && <ActivityIndicator accessibilityLabel="Loading projects" color={colors.forest} />}
    {state.projects.kind === 'ready' && state.projects.value.length === 0 && <View style={s.section}><Text style={s.body}>No accessible projects. Check the token scope or create a project in Vercel.</Text><Button quiet label="Check again" onPress={() => { void connection.restore(); }} /></View>}
    <View style={s.section}>
      {editing
        ? <Text style={s.note}>The launcher controls this widget’s size. Resize its tile on the home screen; saving here updates its Vercel settings.</Text>
        : <View style={s.row}>{widgetSizes.map(value => <Button key={value} quiet={size !== value} selected={size === value} label={value[0]?.toUpperCase() + value.slice(1)} onPress={() => changeSize(value)} />)}</View>}
      {state.deployments.kind === 'loading' && !projectError && <ActivityIndicator accessibilityLabel="Loading deployments" color={colors.forest} />}
      {state.deployments.kind === 'ready' && <>
        <DeploymentPreview updatedAt={state.deployments.value.fetchedAt} items={state.deployments.value.items} size={size} allProjects={state.projectId === null} configure={configurePreview} refresh={() => connection.selectProject(state.projectId)} error={() => feedback('This preview action could not finish. Retry or open the Vercel dashboard.')} />
        <Text style={s.note}>Latest state describes one deployment. Resize through the launcher after placement.</Text>
      </>}
    </View>
    {state.deployments.kind === 'ready' && state.deployments.value.items.length > 0 && <View style={s.section}>
      <Button quiet expanded={history} label={history ? 'Hide deployment history' : 'Show deployment history'} onPress={() => setHistory(!history)} />
      {history && <>
        {state.deployments.value.items.map(item => <View key={item.id} style={s.divider}>
          <View style={s.header}><Text style={s.historyName}>{item.projectName}</Text><Text style={s.historyName}>{deploymentStateLabel(item.state)}</Text></View>
          <Text style={s.note}>Production</Text><Text textBreakStrategy="highQuality" style={[s.body, { flexShrink: 1 }]}>{item.description}</Text>
          <Text style={s.note}>{new Date(item.createdAt).toLocaleString()}</Text>
        </View>)}
        {state.deployments.value.next && <Button quiet label={state.loadingMore ? 'Loading more...' : 'Load more deployments'} disabled={state.loadingMore} onPress={() => { void connection.loadMore(); }} />}
      </>}
    </View>}
    <Button label={saving ? 'Saving...' : editing ? 'Save changes' : 'Add widget'} disabled={saving || !ready || !!issue || state.projects.kind !== 'ready' || state.deployments.kind !== 'ready'} onPress={save} />
  </>;
}
