import { randomUUID } from 'expo-crypto';
import { useCallback, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { ActivityIndicator, AppState, BackHandler, Linking, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { getWidgetInfo, type WidgetConfigurationScreenProps } from 'react-native-android-widget';
import { instances, widgetBridge } from '../instances/native';
import type { Instance, WidgetSettings } from '../instances/repository';
import { redrawWidgets, widgetElement } from '../widgets/runtime';
import { Wallet } from './Wallet';
import { ChubbyIcon } from '../components/ChubbyIcon';
import { colors } from '../theme';
import { createConnection, type Connected, type Connection } from '../vercel/connection';
import { onCredentialsChanged, secureVault } from '../vercel/storage';
import { DeploymentPreview, deploymentStateLabel } from './DeploymentPreview';
import { InfoPage, type InfoRoute } from './InfoPage';
import { Button, ReducedMotion, s } from './ui';

type Route = 'catalog' | 'setup' | InfoRoute;
type Dialog = 'services' | 'menu' | 'disconnect' | 'teams' | 'projects' | 'placement' | 'remove' | null;

function settingsFor(state: Connected, medium: boolean): WidgetSettings {
  return {
    service: 'vercel', environment: 'production', connectionId: state.connectionId,
    teamId: state.teamId, teamName: state.teams.find(team => team.id === state.teamId)?.name ?? 'Token default scope',
    projectId: state.projectId, projectName: state.projects.kind === 'ready' ? state.projects.value.find(project => project.id === state.projectId)?.name ?? 'All projects' : 'All projects', size: medium ? 'medium' : 'small',
  };
}

async function readWallet() {
  const live = (await Promise.all(['VercelSmall', 'VercelMedium'].map(getWidgetInfo))).flat();
  const stored = await instances.list();
  for (const item of stored) if (!live.some(info => info.widgetId === item.widgetId)) await instances.remove(item.widgetId);
  return stored.filter(item => live.some(info => info.widgetId === item.widgetId));
}

function ResourceSetup({ state, connection, medium, changeSize, choose, save, editing, saving, ready }: {
  save: () => void; editing: boolean; saving: boolean; ready: boolean;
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
      <DeploymentPreview updatedAt={state.deployments.value.fetchedAt} items={state.deployments.value.items} medium={medium} allProjects={state.projectId === null} />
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
    <Button label={saving ? 'Saving...' : editing ? 'Save changes' : 'Add widget'} disabled={saving || !ready || state.projects.kind !== 'ready' || state.deployments.kind !== 'ready'} onPress={save} />
  </>;
}

export function MossApp({ configuration }: { configuration?: WidgetConfigurationScreenProps }) {
  const reduced = useContext(ReducedMotion);
  const [connection] = useState(() => createConnection({ vault: secureVault, newId: randomUUID }));
  const state = useSyncExternalStore(connection.subscribe, connection.getSnapshot);
  const [route, setRoute] = useState<Route>(configuration ? 'setup' : 'catalog');
  const [dialog, setDialog] = useState<Dialog>(null);
  const [token, setToken] = useState('');
  const [medium, setMedium] = useState(configuration?.widgetInfo.widgetName === 'VercelMedium');
  const [wallet, setWallet] = useState<Instance[]>([]);
  const [editing, setEditing] = useState<Instance | null>(null);
  const [draftReady, setDraftReady] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const reloadWallet = useCallback(async () => {
    try { setWallet(await readWallet()); }
    catch { setFeedback('Saved widgets could not be loaded. Retry by reopening Moss.'); }
  }, []);
  const edit = useCallback(async (id: number) => {
    try { const live = (await Promise.all(['VercelSmall', 'VercelMedium'].map(getWidgetInfo))).flat(); const item = await instances.editTarget(id, live); if (!item) { setFeedback('This widget is no longer on the home screen.'); return; } setDraftReady(false); setEditing(item); setMedium(item?.size === 'medium'); setRoute('setup'); setDialog(null); if (!item) setDraftReady(true); }
    catch { setFeedback('This widget could not be loaded.'); }
  }, []);
  useEffect(() => {
    void readWallet().then(setWallet).catch(() => setFeedback('Saved widgets could not be loaded.'));
    if (configuration) void instances.get(configuration.widgetInfo.widgetId).then(item => { setEditing(item); setMedium(item ? item.size === 'medium' : configuration.widgetInfo.widgetName === 'VercelMedium'); setDraftReady(!item); }).catch(() => setFeedback('Saved configuration could not be read.'));
    const handleUrl = (url: string) => { const match = /^moss:\/\/widget\/(\d+)$/.exec(url); if (match) void edit(Number(match[1])); };
    void Linking.getInitialURL().then(url => { if (url) handleUrl(url); });
    const links = Linking.addEventListener('url', event => handleUrl(event.url));
    const active = AppState.addEventListener('change', value => { if (value === 'active') void reloadWallet(); });
    return () => { links.remove(); active.remove(); };
  }, [configuration, edit, reloadWallet]);
  const connectionId = state.kind === 'connected' ? state.connectionId : null;
  useEffect(() => {
    if (!editing || editing.connectionId !== connectionId) return;
    let active = true;
    void (async () => {
      await connection.selectTeam(editing.teamId);
      await connection.selectProject(editing.projectId);
      const applied = connection.getSnapshot();
      const matched = applied.kind === 'connected' && applied.teamId === editing.teamId && applied.projectId === editing.projectId;
      if (active) { setDraftReady(matched); if (!matched) setFeedback('The saved scope is unavailable. Choose an accessible team and project before saving.'); }
    })();
    return () => { active = false; };
  }, [connection, editing, connectionId]);
  async function save() {
    if (state.kind !== 'connected' || !draftReady || state.projects.kind !== 'ready') return;
    setSaving(true); setFeedback(null);
    const settings = settingsFor(state, medium);
    try {
      const info = configuration?.widgetInfo;
      if (info || editing) {
        const widgetId = info?.widgetId ?? editing?.widgetId;
        const provider = info?.widgetName ?? editing?.provider;
        if (!widgetId || (provider !== 'VercelSmall' && provider !== 'VercelMedium')) throw new Error('Invalid widget');
        if (!info && !(await getWidgetInfo(provider)).some(value => value.widgetId === widgetId)) throw new Error('Widget removed');
        await instances.save({ ...settings, widgetId, provider });
        if (configuration) { configuration.renderWidget(await widgetElement(configuration.widgetInfo)); configuration.setResult('ok'); }
        else { await redrawWidgets(); setRoute('catalog'); setEditing(null); await reloadWallet(); }
      } else setDialog('placement');
    } catch { setFeedback('Widget settings could not be saved. Check that the widget still exists and retry.'); }
    finally { setSaving(false); }
  }
  async function place() {
    if (state.kind !== 'connected' || state.projects.kind !== 'ready') return;
    const settings = settingsFor(state, medium);
    try {
      const accepted = await widgetBridge.pin(medium ? 'VercelMedium' : 'VercelSmall', JSON.stringify(settings));
      setFeedback(accepted ? 'Confirm placement in Android. Only confirmed widgets appear in the wallet.' : 'This launcher needs the home-screen widget picker. Choose Moss, then Vercel.');
    } catch { setFeedback('Android could not open placement. Try the home-screen widget picker.'); }
  }
  useEffect(() => {
    const unsubscribe = onCredentialsChanged(id => {
      const current = connection.getSnapshot();
      if (current.kind === 'connecting' || current.kind === 'disconnecting') return;
      if (current.kind === 'connected' && current.connectionId === id) return;
      void connection.restore();
    });
    void connection.restore();
    return () => { unsubscribe(); connection.dispose(); };
  }, [connection]);
  function cancelSetup() {
    if (saving) return;
    if (state.kind === 'connecting') void connection.disconnect();
    if (configuration) { configuration.setResult('cancel'); return; }
    setEditing(null); setToken('');
    if (state.kind === 'connecting') void connection.disconnect();
    setRoute('catalog');
  }
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (saving) return true;
      if (dialog) { setDialog(null); return true; }
      if (configuration) { configuration.setResult('cancel'); return true; }
      if (route !== 'catalog') { setEditing(null); setToken(''); if (state.kind === 'connecting') void connection.disconnect(); setRoute('catalog'); return true; }
      return false;
    });
    return () => subscription.remove();
  }, [configuration, connection, dialog, route, saving, state.kind]);
  function openSetup() { setEditing(null); setDraftReady(true); setDialog(null); setRoute('setup'); }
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
        {wallet.length > 0 ? <Wallet items={wallet} manage={id => { void edit(id); }} /> : <View style={s.empty}>
          <View accessible={false} importantForAccessibility="no-hide-descendants" style={s.leaves}>
            {[{ left: 15, top: 0, angle: '-25deg' }, { left: 98, top: 12, angle: '40deg' }, { left: 60, top: 46, angle: '100deg' }, { left: 130, top: 65, angle: '-15deg' }].map((leaf, index) => <View key={index} style={{ position: 'absolute', left: leaf.left, top: leaf.top, transform: [{ rotate: leaf.angle }] }}><ChubbyIcon name="leaf" size={32} muted /></View>)}
          </View>
          <Button label="Get Started" onPress={() => page('guide')} />
        </View>}
      </> : <>
        <Button quiet label="Back to widgets" disabled={saving} onPress={cancelSetup} />
        {route === 'setup' ? <>
          <ChubbyIcon name="vercel" size={36} /><Text accessibilityRole="header" style={s.heading}>Vercel</Text>
          <Text style={s.body}>Production deployments, at a glance.</Text>
          {state.kind === 'connected' ? <ResourceSetup state={state} connection={connection} medium={medium} changeSize={setMedium} choose={setDialog} save={() => { void save(); }} editing={!!editing || !!configuration} saving={saving} ready={draftReady && (!editing || editing.connectionId === state.connectionId)} />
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
          {editing && <>
            {state.kind === 'connected' && editing.connectionId !== state.connectionId && <><Text style={s.error}>Choose an account for this widget.</Text><Button quiet label="Use connected account" onPress={() => setEditing({ ...editing, connectionId: state.connectionId, teamId: state.teamId, projectId: null })} /></>}
            {!configuration && <Button quiet label="Remove saved widget" onPress={() => setDialog('remove')} />}
          </>}
          <Button quiet label="Cancel" disabled={saving} onPress={cancelSetup} />
        </> : <InfoPage page={route} navigate={page} add={() => setDialog('services')} />}
      </>}
      {feedback && <Text accessibilityLiveRegion="polite" style={s.note}>{feedback}</Text>}
    </ScrollView>
    <Modal transparent visible={dialog !== null} animationType={reduced ? 'none' : 'fade'} onRequestClose={() => setDialog(null)}>
      <View style={s.shade}><View style={s.dialog} accessibilityViewIsModal><ScrollView contentContainerStyle={s.dialogContent} keyboardShouldPersistTaps="handled">
        {dialog === 'placement' && <><Text style={s.title}>Add to home screen</Text><Text style={s.body}>Android confirms placement. The launcher controls position and resizing.</Text><Button label="Open Android placement" onPress={() => { void place(); }} /><Button quiet label="Done" onPress={() => { setDialog(null); setRoute('catalog'); void reloadWallet(); }} />{feedback && <Text style={s.note}>{feedback}</Text>}</>}
        {dialog === 'remove' && editing && <><Text style={s.title}>Remove saved widget?</Text><Text style={s.body}>Only the selected widget settings are removed. Remove its home-screen tile through the launcher.</Text><Button label="Remove this widget" onPress={() => { void (async () => { try { await instances.remove(editing.widgetId); await redrawWidgets(); setEditing(null); setDialog(null); setRoute('catalog'); await reloadWallet(); } catch { setFeedback('Widget settings could not be removed. Retry.'); } })(); }} /></>}
        {dialog === 'services' && <>
          <Text accessibilityRole="header" style={s.title}>Add a widget</Text>
          <View style={s.services}>{([{ name: 'Vercel', icon: 'vercel' }, { name: 'GitHub', icon: 'github' }, { name: 'GitHub Copilot', icon: 'copilot' }, { name: 'Reddit', icon: 'reddit' }] satisfies { name: string; icon: 'vercel' | 'github' | 'copilot' | 'reddit' }[]).map(service => <Pressable key={service.name} accessibilityRole="button" accessibilityLabel={service.name} accessibilityHint={service.icon === 'vercel' ? 'Opens Vercel setup' : 'Coming soon'} accessibilityState={{ disabled: service.icon !== 'vercel' }} disabled={service.icon !== 'vercel'} onPress={openSetup} style={[s.service, service.icon !== 'vercel' && s.dim]}><ChubbyIcon name={service.icon} size={40} /></Pressable>)}</View>
        </>}
        {dialog === 'menu' && <><Text accessibilityRole="header" style={s.title}>About and help</Text><Button quiet label="Guide" onPress={() => page('guide')} /><Button quiet label="About" onPress={() => page('about')} /><Button quiet label="Privacy" onPress={() => page('privacy')} /><Button quiet label="Terms" onPress={() => page('terms')} /></>}
        {dialog === 'disconnect' && <><Text accessibilityRole="header" style={s.title}>Disconnect Vercel?</Text><Text style={s.body}>The local credential and fetched data are removed. This does not revoke the token with Vercel.</Text><Button label="Disconnect account" onPress={() => { setToken(''); setDialog(null); void connection.disconnect().then(() => redrawWidgets()).catch(() => setFeedback('Widget data could not be cleared. Reopen Moss.')); }} /></>}
        {state.kind === 'connected' && dialog === 'teams' && <>
          <Text accessibilityRole="header" style={s.title}>Account or team</Text>
          <Button quiet selected={state.teamId === null} label="Token default scope" onPress={() => { setDialog(null); void connection.selectTeam(null).then(() => setDraftReady(true)); }} />
          {state.teams.map(team => <Button key={team.id} quiet selected={team.id === state.teamId} label={team.name} onPress={() => { setDialog(null); void connection.selectTeam(team.id).then(() => setDraftReady(true)); }} />)}
        </>}
        {state.kind === 'connected' && state.projects.kind === 'ready' && dialog === 'projects' && <>
          <Text accessibilityRole="header" style={s.title}>Project scope</Text><Button quiet selected={state.projectId === null} label="All projects" onPress={() => { setDialog(null); void connection.selectProject(null).then(() => setDraftReady(true)); }} />
          {state.projects.value.map(project => <Button key={project.id} quiet selected={project.id === state.projectId} label={project.name} onPress={() => { setDialog(null); void connection.selectProject(project.id).then(() => setDraftReady(true)); }} />)}
        </>}
        <Button quiet label={dialog === 'disconnect' ? 'Keep connection' : 'Close'} onPress={() => setDialog(null)} />
      </ScrollView></View></View>
    </Modal>
  </KeyboardAvoidingView>;
}
