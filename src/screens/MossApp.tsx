import { randomUUID } from 'expo-crypto';
import { useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { ActivityIndicator, BackHandler, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ChubbyIcon } from '../components/ChubbyIcon';
import { colors } from '../theme';
import { createConnection, type Connected, type Connection } from '../vercel/connection';
import { secureVault } from '../vercel/storage';
import { DeploymentPreview, deploymentStateLabel } from './DeploymentPreview';
import { InfoPage, type InfoRoute } from './InfoPage';
import { Button, ReducedMotion, s } from './ui';

type Route = 'catalog' | 'setup' | InfoRoute;
type Dialog = 'services' | 'menu' | 'disconnect' | 'teams' | 'projects' | null;

function ResourceSetup({ state, connection, medium, changeSize, choose }: {
  state: Connected; connection: Connection; medium: boolean; changeSize: (value: boolean) => void;
  choose: (value: 'teams' | 'projects' | 'disconnect') => void;
}) {
  const teamName = state.teams.find(team => team.id === state.teamId)?.name ?? (state.teamId ? 'Selected team' : 'Token default scope');
  const projectName = state.projects.kind === 'ready' ? state.projects.value.find(project => project.id === state.projectId)?.name ?? 'All projects' : 'Choose a project';
  return <>
    <View style={s.header}><Text style={s.title}>{state.account}</Text><Button quiet label="Disconnect" onPress={() => choose('disconnect')} /></View>
    <Text style={s.note}>One Vercel connection is active. Disconnect before connecting another account.</Text>
    <Text style={s.title}>Account or team</Text><Button quiet label={teamName} onPress={() => choose('teams')} />
    <Text style={s.title}>Project scope</Text>
    <Button quiet label={projectName} disabled={state.projects.kind !== 'ready' || state.projects.value.length === 0} onPress={() => choose('projects')} />
    {state.projects.kind === 'loading' && <ActivityIndicator accessibilityLabel="Loading projects" color={colors.forest} />}
    {state.projects.kind === 'error' && <><Text accessibilityLiveRegion="polite" style={s.error}>{state.projects.message}</Text><Button quiet label="Retry projects" onPress={() => { void connection.selectTeam(state.teamId); }} /></>}
    {state.projects.kind === 'ready' && state.projects.value.length === 0 && <><Text style={s.body}>No accessible projects. Check the token scope or create a project in Vercel.</Text><Button quiet label="Check again" onPress={() => { void connection.selectTeam(state.teamId); }} /></>}
    <View style={s.row}><Button quiet={medium} selected={!medium} label="Small" onPress={() => changeSize(false)} /><Button quiet={!medium} selected={medium} label="Medium" onPress={() => changeSize(true)} /></View>
    {state.deployments.kind === 'loading' && <ActivityIndicator accessibilityLabel="Loading production deployments" color={colors.forest} />}
    {state.deployments.kind === 'error' && <><Text accessibilityLiveRegion="polite" style={s.error}>{state.deployments.message}</Text><Button quiet label="Retry deployments" onPress={() => { void connection.selectProject(state.projectId); }} /></>}
    {state.deployments.kind === 'ready' && <>
      <DeploymentPreview items={state.deployments.value.items} medium={medium} allProjects={state.projectId === null} />
      <Text style={s.note}>Live production data. Latest state describes one deployment, not overall account health.</Text>
      {state.deployments.value.items.length > 0 && <>
        <Text accessibilityRole="header" style={s.title}>Deployment history</Text>
        {state.deployments.value.items.map(item => <View key={item.id} style={s.divider}>
          <View style={s.header}><Text style={s.historyName}>{item.projectName}</Text><Text style={s.historyName}>{deploymentStateLabel(item.state)}</Text></View>
          <Text style={s.note}>Production</Text><Text style={s.body}>{item.description}</Text>
          <Text style={s.note}>{new Date(item.createdAt).toLocaleString()}</Text>
        </View>)}
      </>}
      {state.deployments.value.next && <Button quiet label={state.loadingMore ? 'Loading more…' : 'Load more deployments'} disabled={state.loadingMore} onPress={() => { void connection.loadMore(); }} />}
    </>}
    {state.message && <Text accessibilityLiveRegion="polite" style={s.error}>{state.message}</Text>}
    <Button label="Add widget" disabled onPress={() => {}} />
    <Text style={s.note}>Home-screen placement for live Vercel widgets is unavailable in this build. Existing sample widgets remain separate.</Text>
  </>;
}

export function MossApp() {
  const reduced = useContext(ReducedMotion);
  const [connection] = useState(() => createConnection({ vault: secureVault, newId: randomUUID }));
  const state = useSyncExternalStore(connection.subscribe, connection.getSnapshot);
  const [route, setRoute] = useState<Route>('catalog');
  const [dialog, setDialog] = useState<Dialog>(null);
  const [token, setToken] = useState('');
  const [medium, setMedium] = useState(false);
  useEffect(() => { void connection.restore(); return () => connection.dispose(); }, [connection]);
  function cancelSetup() {
    setToken('');
    if (state.kind === 'connecting') void connection.disconnect();
    setRoute('catalog');
  }
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (dialog) { setDialog(null); return true; }
      if (route !== 'catalog') { setToken(''); if (state.kind === 'connecting') void connection.disconnect(); setRoute('catalog'); return true; }
      return false;
    });
    return () => subscription.remove();
  }, [connection, dialog, route, state.kind]);
  function openSetup() { setDialog(null); setRoute('setup'); }
  function page(value: InfoRoute) { setDialog(null); setRoute(value); }

  return <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
      {route === 'catalog' ? <>
        <View style={s.header}>
          <View style={s.row}><ChubbyIcon name="leaf" size={36} /><Text style={s.brand}>moss</Text></View>
          <View style={s.row}><Button label="Add" onPress={() => setDialog('services')} /><Pressable accessibilityRole="button" accessibilityLabel="About and help" onPress={() => setDialog('menu')} style={{ minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center' }}><ChubbyIcon name="menu" size={28} /></Pressable></View>
        </View>
        <Text accessibilityRole="header" style={s.heading}>Home-screen widgets.</Text><Text style={s.body}>A little closer to what matters.</Text>
        <Text accessibilityRole="header" style={s.title}>Your widgets</Text>
        <View style={s.empty}>
          <View accessible={false} importantForAccessibility="no-hide-descendants" style={s.leaves}>
            {[{ left: 15, top: 0, angle: '-25deg' }, { left: 98, top: 12, angle: '40deg' }, { left: 60, top: 46, angle: '100deg' }, { left: 130, top: 65, angle: '-15deg' }].map((leaf, index) => <View key={index} style={{ position: 'absolute', left: leaf.left, top: leaf.top, transform: [{ rotate: leaf.angle }] }}><ChubbyIcon name="leaf" size={32} muted /></View>)}
          </View>
          <Button label="Get Started" onPress={() => page('guide')} />
        </View>
        <Text style={s.note}>Connect Vercel with Add. Live widget placement is unavailable in this build.</Text>
      </> : <>
        <Button quiet label="Back to widgets" onPress={cancelSetup} />
        {route === 'setup' ? <>
          <ChubbyIcon name="vercel" size={36} /><Text accessibilityRole="header" style={s.heading}>Vercel</Text>
          <Text style={s.body}>Production deployments, at a glance.</Text>
          {state.kind === 'connected' ? <ResourceSetup state={state} connection={connection} medium={medium} changeSize={setMedium} choose={setDialog} />
            : state.kind === 'disconnected' ? <>
              <Text style={s.title}>Vercel access token</Text>
              <TextInput accessibilityLabel="Vercel access token" style={s.input} secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="off" value={token} onChangeText={setToken} placeholder="Paste an authorized access token" placeholderTextColor={colors.muted} />
              <Text style={s.note}>The token stays in Android-backed secure storage. No Moss login is required. Android backup is disabled.</Text>
              {state.message && <Text accessibilityLiveRegion="polite" style={s.error}>{state.message}</Text>}
              <Button label="Connect Vercel" disabled={!token.trim()} onPress={() => { const input = token; setToken(''); Keyboard.dismiss(); void connection.connect(input); }} />
            </> : state.kind === 'blocked' ? <>
              <Text accessibilityLiveRegion="polite" style={s.error}>{state.message}</Text>
              <Button label="Remove saved connection" onPress={() => setDialog('disconnect')} />
            </> : <><ActivityIndicator accessibilityLabel={state.kind === 'restoring' ? 'Restoring connection' : state.kind === 'connecting' ? 'Connecting Vercel' : 'Removing connection'} color={colors.forest} /><Text accessibilityLiveRegion="polite" style={s.body}>{state.kind === 'restoring' ? 'Restoring connection…' : state.kind === 'connecting' ? 'Checking account access…' : 'Removing local credentials…'}</Text></>}
          <Button quiet label="Cancel" onPress={cancelSetup} />
        </> : <InfoPage page={route} navigate={page} add={() => setDialog('services')} />}
      </>}
    </ScrollView>
    <Modal transparent visible={dialog !== null} animationType={reduced ? 'none' : 'fade'} onRequestClose={() => setDialog(null)}>
      <View style={s.shade}><View style={s.dialog} accessibilityViewIsModal><ScrollView contentContainerStyle={s.dialogContent} keyboardShouldPersistTaps="handled">
        {dialog === 'services' && <>
          <Text accessibilityRole="header" style={s.title}>Add a widget</Text>
          <View style={s.services}>{([{ name: 'Vercel', icon: 'vercel' }, { name: 'GitHub', icon: 'github' }, { name: 'GitHub Copilot', icon: 'copilot' }, { name: 'Reddit', icon: 'reddit' }] satisfies { name: string; icon: 'vercel' | 'github' | 'copilot' | 'reddit' }[]).map(service => <Pressable key={service.name} accessibilityRole="button" accessibilityLabel={service.name} accessibilityHint={service.icon === 'vercel' ? 'Opens Vercel setup' : 'Coming soon'} accessibilityState={{ disabled: service.icon !== 'vercel' }} disabled={service.icon !== 'vercel'} onPress={openSetup} style={[s.service, service.icon !== 'vercel' && s.dim]}><ChubbyIcon name={service.icon} size={40} /></Pressable>)}</View>
        </>}
        {dialog === 'menu' && <><Text accessibilityRole="header" style={s.title}>About and help</Text><Button quiet label="Guide" onPress={() => page('guide')} /><Button quiet label="About" onPress={() => page('about')} /><Button quiet label="Privacy" onPress={() => page('privacy')} /><Button quiet label="Terms" onPress={() => page('terms')} /></>}
        {dialog === 'disconnect' && <><Text accessibilityRole="header" style={s.title}>Disconnect Vercel?</Text><Text style={s.body}>The local credential and fetched data are removed. This does not revoke the token with Vercel.</Text><Button label="Disconnect account" onPress={() => { setToken(''); setDialog(null); void connection.disconnect(); }} /></>}
        {state.kind === 'connected' && dialog === 'teams' && <>
          <Text accessibilityRole="header" style={s.title}>Account or team</Text>
          <Button quiet selected={state.teamId === null} label="Token default scope" onPress={() => { setDialog(null); void connection.selectTeam(null); }} />
          {state.teams.map(team => <Button key={team.id} quiet selected={team.id === state.teamId} label={team.name} onPress={() => { setDialog(null); void connection.selectTeam(team.id); }} />)}
        </>}
        {state.kind === 'connected' && state.projects.kind === 'ready' && dialog === 'projects' && <>
          <Text accessibilityRole="header" style={s.title}>Project scope</Text><Button quiet selected={state.projectId === null} label="All projects" onPress={() => { setDialog(null); void connection.selectProject(null); }} />
          {state.projects.value.map(project => <Button key={project.id} quiet selected={project.id === state.projectId} label={project.name} onPress={() => { setDialog(null); void connection.selectProject(project.id); }} />)}
        </>}
        <Button quiet label={dialog === 'disconnect' ? 'Keep connection' : 'Close'} onPress={() => setDialog(null)} />
      </ScrollView></View></View>
    </Modal>
  </KeyboardAvoidingView>;
}
