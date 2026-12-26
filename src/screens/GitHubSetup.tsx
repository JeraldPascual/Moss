import { randomUUID } from 'expo-crypto';
import * as Clipboard from 'expo-clipboard';
import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard, Modal, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { type WidgetConfigurationScreenProps, getWidgetInfo, WidgetPreview } from 'react-native-android-widget';
import { createGitHubApi, type GitHubRepo, type GitHubWorkflow } from '../github/api';
import { restoreGitHubSelection, saveGitHubConfiguration } from '../github/configuration';
import { loadGitHubWidgetData } from '../github/runtime';
import { githubVault } from '../github/storage';
import { instances, widgetBridge } from '../instances/native';
import { githubWidgetProviders, isGitHubProvider, sizeForProvider } from '../instances/widget-types';
import { type Instance, type WidgetSettings, type WidgetSize } from '../instances/repository';
import { redrawWidgets, widgetElement } from '../widgets/runtime';
import { GitHubWidget, type GitHubWidgetData } from '../widgets/GitHubWidget';
import { ChubbyIcon } from '../components/ChubbyIcon';
import { colors } from '../theme';
import { Button, ReducedMotion, s } from './ui';

const githubApi = createGitHubApi();
const emptyPreview: GitHubWidgetData = { items: [], updatedAt: null, message: null, disconnected: false };

export function GitHubSetup({ back, configuration, editing, onBusyChange }: { back: () => void; onBusyChange: (busy: boolean) => void; configuration?: WidgetConfigurationScreenProps; editing?: Instance | null }) {
  const reduced = useContext(ReducedMotion);
  const isEditing = Boolean(configuration || editing);
  const { fontScale } = useWindowDimensions();
  const [token, setToken] = useState('');
  const [connectionId, setConnectionId] = useState<string | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepo | null>(null);
  const [workflows, setWorkflows] = useState<GitHubWorkflow[]>([]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(null);
  const [branch, setBranch] = useState('');
  const [size, setSize] = useState<WidgetSize>(() =>
    configuration && isGitHubProvider(configuration.widgetInfo.widgetName)
      ? sizeForProvider(configuration.widgetInfo.widgetName)
      : editing?.size ?? 'small'
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workflowsLoading, setWorkflowsLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [modal, setModal] = useState<'placement' | 'remove' | null>(null);
  const [previewData, setPreviewData] = useState<GitHubWidgetData>(emptyPreview);

  useEffect(() => { onBusyChange(saving || loading); return () => onBusyChange(false); }, [saving, loading, onBusyChange]);

  const missingWorkflow = !workflowsLoading && selectedWorkflowId !== null && !workflows.some(workflow => workflow.id === selectedWorkflowId);
  const draft: WidgetSettings | null = selectedRepo && connectionId ? {
    service: 'github', environment: 'production', connectionId, teamId: branch.trim() || null,
    teamName: selectedWorkflowId ?? '', projectId: selectedRepo.id, projectName: selectedRepo.name, size,
  } : null;

  useEffect(() => {
    let active = true;
    const request = new AbortController();
    void (async () => {
      try {
        await widgetBridge.remove('gh-pending');
        const saved = await githubVault.read();
        if (!saved || !active) return;
        const instance = configuration ? await instances.get(configuration.widgetInfo.widgetId) : editing ?? null;
        const [login, repoList] = await Promise.all([
          githubApi.account(saved.token, request.signal), githubApi.repos(saved.token, request.signal),
        ]);
        if (!active) return;
        const selection = restoreGitHubSelection({ repos: repoList, instance, connectionId: saved.id });
        setConnectionId(saved.id); setAccount(login); setRepos(repoList);
        setSelectedRepo(selection.kind === 'ready' ? selection.repo : null);
        setSelectedWorkflowId(selection.kind === 'ready' ? selection.workflowId : null);
        setBranch(selection.kind === 'ready' ? selection.branch : '');
        setWorkflowsLoading(selection.kind === 'ready');
        setError(selection.kind === 'unavailable' ? selection.message : null);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'GitHub access could not be restored.');
      } finally { if (active) setLoading(false); }
    })();
    return () => { active = false; request.abort(); };
  }, [attempt, configuration, editing]);

  useEffect(() => {
    if (!connectionId || !selectedRepo) return;
    let active = true;
    const request = new AbortController();
    void (async () => {
      try {
        const saved = await githubVault.read();
        if (!saved || saved.id !== connectionId) throw new Error('GitHub connection changed. Reopen setup.');
        const list = await githubApi.workflows(saved.token, selectedRepo.name, request.signal);
        if (active) setWorkflows(list);
      } catch (e) {
        if (active) { setWorkflows([]); setError(e instanceof Error ? e.message : 'Workflows could not be loaded.'); }
      } finally { if (active) setWorkflowsLoading(false); }
    })();
    return () => { active = false; request.abort(); };
  }, [connectionId, selectedRepo]);

  useEffect(() => {
    if (!connectionId || !selectedRepo || workflowsLoading || missingWorkflow) return;
    let active = true;
    void loadGitHubWidgetData({ connectionId, repoFullName: selectedRepo.name, workflowId: selectedWorkflowId, branch: branch.trim() || null })
      .then(data => { if (active) setPreviewData(data); })
      .catch(() => { if (active) setError('Workflow preview could not be loaded. Retry setup.'); });
    return () => { active = false; };
  }, [connectionId, selectedRepo, selectedWorkflowId, branch, workflowsLoading, missingWorkflow]);

  async function pasteToken() {
    setFeedback(null);
    try {
      const value = (await Clipboard.getStringAsync()).trim();
      if (!value) { setFeedback('Clipboard is empty. Copy a GitHub token first.'); return; }
      setToken(value);
      setFeedback('GitHub token pasted. Connect when ready.');
    } catch {
      setFeedback('Clipboard could not be read. Copy the token and try again.');
    }
  }

  async function connect() {
    const trimmed = token.trim();
    if (!trimmed) return;
    setToken('');
    setError(null);
    setLoading(true);
    Keyboard.dismiss();
    try {
      const signal = new AbortController().signal;
      const [login, repoList] = await Promise.all([
        githubApi.account(trimmed, signal),
        githubApi.repos(trimmed, signal),
      ]);
      const id = randomUUID();
      await githubVault.write({ id, token: trimmed, teamId: null });
      setConnectionId(id);
      setAccount(login);
      setRepos(repoList);
      const first = repoList[0] ?? null;
      setSelectedRepo(first); setSelectedWorkflowId(null); setWorkflowsLoading(!!first);
      setBranch(first?.defaultBranch ?? '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not connect to GitHub.');
    } finally {
      setLoading(false);
    }
  }

  async function disconnect() {
    setLoading(true); setError(null);
    setPreviewData({ items: [], updatedAt: null, message: 'Connect GitHub', disconnected: true });
    try {
      await githubVault.clear();
      setConnectionId(null); setAccount(null); setRepos([]); setSelectedRepo(null);
      setWorkflows([]); setSelectedWorkflowId(null); setBranch('');
      await redrawWidgets();
    } catch { setError('GitHub disconnect could not finish. Retry to remove saved access and update the widgets.'); }
    finally { setLoading(false); }
  }

  async function pinWidget() {
    if (!draft || loading || saving || workflowsLoading || missingWorkflow || error) return;
    if (!isEditing) { setModal('placement'); return; }
    const widgetId = configuration?.widgetInfo.widgetId ?? editing?.widgetId;
    const provider = configuration?.widgetInfo.widgetName ?? editing?.provider;
    if (!widgetId || !provider || !isGitHubProvider(provider)) return;
    setSaving(true); setFeedback(null);
    try {
      if ((await githubVault.read())?.id !== draft.connectionId) throw new Error('Connection changed');
      await saveGitHubConfiguration({
        instance: { ...draft, widgetId, provider }, save: instances.save,
        exists: async value => !!configuration || (await getWidgetInfo(value.provider)).some(info => info.widgetId === value.widgetId),
        render: async () => {
          if (configuration) configuration.renderWidget(await widgetElement(configuration.widgetInfo, true));
          else await redrawWidgets(widgetId);
        },
        finish: configuration?.setResult,
      });
      if (!configuration) back();
    } catch { setFeedback('Could not finish saving GitHub widget settings. Check access and retry.'); }
    finally { setSaving(false); }
  }

  async function openAndroidPlacement() {
    if (!draft || saving) return;
    setSaving(true);
    try {
      if ((await githubVault.read())?.id !== draft.connectionId) throw new Error('Connection changed');
      const accepted = await widgetBridge.pin(githubWidgetProviders[size], JSON.stringify(draft));
      setFeedback(accepted ? 'Confirm placement in Android. Only confirmed widgets appear in the wallet.' : 'Use the home-screen widget picker, then choose Moss and a GitHub widget.');
    } catch { setFeedback('Could not open Android widget placement. Try the home-screen widget picker.'); }
    finally { setSaving(false); }
  }

  async function confirmRemoveWidget() {
    const widgetId = editing?.widgetId;
    if (!widgetId) return;
    try {
      await instances.remove(widgetId);
      await redrawWidgets();
      setModal(null);
      back();
    } catch {
      setFeedback('Widget settings could not be removed. Retry.');
      setModal(null);
    }
  }

  return (
    <View style={{ gap: 12 }}>
      <View style={s.serviceHeading}>
        <ChubbyIcon name="github" size={36} />
        <Text accessibilityRole="header" style={[s.heading, { marginTop: 0 }]}>GitHub Actions</Text>
        <Text style={s.body}>Workflow run widgets</Text>
      </View>

      {loading ? (
        <ActivityIndicator accessibilityLabel="Loading GitHub" color={colors.forest} />
      ) : !connectionId ? (
        <>
          <Text style={s.title}>GitHub fine-grained token</Text>
          <TextInput
            accessibilityLabel="GitHub access token"
            style={s.input}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            value={token}
            onChangeText={setToken}
            placeholder="Paste a read-only GitHub token"
            placeholderTextColor={colors.muted}
          />
          <Button quiet label="Paste from clipboard" onPress={() => { void pasteToken(); }} />
          <Text style={s.note}>Grant Actions: Read and Metadata: Read. Stored locally in Android-backed secure storage.</Text>
          <Button label="Connect GitHub" disabled={!token.trim()} onPress={() => { void connect(); }} />
        </>
      ) : (
        <>
          <View style={s.header}>
            <Text style={s.title}>{account ?? 'Connected'}</Text>
            <Button quiet label="Disconnect" disabled={saving} onPress={() => { void disconnect(); }} />
          </View>
          <Text style={s.title}>Repository</Text>
          {repos.map(repo => (
            <Button
              key={repo.id}
              quiet
              selected={selectedRepo?.id === repo.id}
              label={repo.name}
              onPress={() => {
                if (selectedRepo?.id === repo.id) return;
                setPreviewData(emptyPreview);
                setSelectedRepo(repo);
                setSelectedWorkflowId(null); setError(null); setWorkflows([]); setWorkflowsLoading(true);
                setBranch(repo.defaultBranch);
              }}
            />
          ))}
          {selectedRepo && !workflowsLoading && (
            <>
              <Text style={s.title}>Workflow (optional)</Text>
              <Button quiet selected={selectedWorkflowId === null} label="All workflows" onPress={() => { setPreviewData(emptyPreview); setSelectedWorkflowId(null); setError(null); }} />
              {workflows.map(wf => (
                <Button key={wf.id} quiet selected={selectedWorkflowId === wf.id} label={wf.name} onPress={() => { setPreviewData(emptyPreview); setSelectedWorkflowId(wf.id); setError(null); }} />
              ))}
            </>
          )}
          <Text style={s.title}>Branch (optional)</Text>
          <TextInput
            accessibilityLabel="Branch filter"
            style={s.input}
            autoCapitalize="none"
            autoCorrect={false}
            value={branch}
            onChangeText={value => { setPreviewData(emptyPreview); setBranch(value); }}
            placeholder="All branches"
            placeholderTextColor={colors.muted}
          />
          {!isEditing && (
            <View style={s.row}>
              {(['small', 'medium', 'large'] as const).map(option => (
                <Button key={option} quiet={size !== option} selected={size === option} label={option[0]!.toUpperCase() + option.slice(1)} onPress={() => setSize(option)} />
              ))}
            </View>
          )}
          {draft && (
            <View style={{ alignItems: 'center' }}>
              <WidgetPreview
                width={size === 'small' ? 176 : 320}
                height={size === 'large' ? 420 : 180}
                renderWidget={({ width, height }) => (
                  <GitHubWidget
                    settings={draft}
                    data={previewData}
                    width={width}
                    height={height}
                    fontScale={fontScale}
                    surface="preview"
                  />
                )}
              />
            </View>
          )}
          <Button label={isEditing ? 'Save widget' : 'Add widget'} disabled={!draft || saving || workflowsLoading || missingWorkflow || !!error} onPress={() => { void pinWidget(); }} />
        </>
      )}
      {workflowsLoading && <ActivityIndicator accessibilityLabel="Loading workflows" color={colors.forest} />}
      {missingWorkflow && <Text accessibilityLiveRegion="polite" style={s.error}>The saved workflow is unavailable. Choose an accessible workflow or All workflows before saving.</Text>}
      {error && <><Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text><Button quiet label="Retry setup" disabled={loading || saving} onPress={() => { setError(null); setLoading(true); setAttempt(value => value + 1); }} /></>}
      {feedback && <Text accessibilityLiveRegion="polite" style={s.note}>{feedback}</Text>}
      {editing && !configuration && <Button quiet label="Remove saved widget" disabled={saving} onPress={() => setModal('remove')} />}
      <Button quiet label="Cancel" disabled={saving} onPress={back} />
      <Modal transparent visible={modal !== null} animationType={reduced ? 'none' : 'fade'} onRequestClose={() => { if (!saving) setModal(null); }}>
        <View style={s.shade}><View style={s.dialog} accessibilityViewIsModal><ScrollView contentContainerStyle={s.dialogContent} keyboardShouldPersistTaps="handled">
          {modal === 'placement' && <>
            <Text style={s.title}>Add to home screen</Text>
            <Text style={s.body}>Android confirms placement. The launcher controls position and resizing.</Text>
            <Button label="Open Android placement" disabled={saving} onPress={() => { void openAndroidPlacement(); }} />
            <Button quiet label="Done" disabled={saving} onPress={() => { setFeedback(null); setModal(null); back(); }} />
            {feedback && <Text style={s.note}>{feedback}</Text>}
          </>}
          {modal === 'remove' && <>
            <Text style={s.title}>Remove saved widget?</Text>
            <Text style={s.body}>Only the selected widget settings are removed. Remove its home-screen tile through the launcher.</Text>
            <Button label="Remove this widget" onPress={() => { void confirmRemoveWidget(); }} />
          </>}
          <Button quiet label="Close" disabled={saving} onPress={() => setModal(null)} />
        </ScrollView></View></View>
      </Modal>
    </View>
  );
}
