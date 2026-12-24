import { randomUUID } from 'expo-crypto';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard, Modal, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { type WidgetConfigurationScreenProps, requestPinWidget, WidgetPreview } from 'react-native-android-widget';
import { createGitHubApi, type GitHubRepo, type GitHubWorkflow } from '../github/api';
import { loadGitHubWidgetData } from '../github/runtime';
import { githubVault } from '../github/storage';
import { instances, widgetBridge } from '../instances/native';
import { githubWidgetProviders, isGitHubProvider, sizeForProvider } from '../instances/widget-types';
import { type Instance, type WidgetSize } from '../instances/repository';
import { redrawWidgets } from '../widgets/runtime';
import { GitHubWidget, type GitHubWidgetData } from '../widgets/GitHubWidget';
import { ChubbyIcon } from '../components/ChubbyIcon';
import { colors } from '../theme';
import { Button, s } from './ui';

const githubApi = createGitHubApi();

export function GitHubSetup({ back, configuration, editing }: { back: () => void; configuration?: WidgetConfigurationScreenProps; editing?: Instance | null }) {
  const isEditing = Boolean(configuration || editing);
  const { fontScale } = useWindowDimensions();
  const [token, setToken] = useState('');
  const [connectionId, setConnectionId] = useState<string | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepo | null>(null);
  const [workflows, setWorkflows] = useState<GitHubWorkflow[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<GitHubWorkflow | null>(null);
  const [branch, setBranch] = useState('');
  const [size, setSize] = useState<WidgetSize>(() =>
    configuration && isGitHubProvider(configuration.widgetInfo.widgetName)
      ? sizeForProvider(configuration.widgetInfo.widgetName)
      : editing?.size ?? 'small'
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [modal, setModal] = useState<'placement' | 'remove' | null>(null);
  const [previewData, setPreviewData] = useState<GitHubWidgetData>({ items: [], updatedAt: null, message: null, disconnected: false });

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const saved = await githubVault.read();
        if (!saved) return;
        const signal = new AbortController().signal;
        const [login, repoList] = await Promise.all([
          githubApi.account(saved.token, signal),
          githubApi.repos(saved.token, signal),
        ]);
        if (!active) return;
        setConnectionId(saved.id);
        setAccount(login);
        setRepos(repoList);
        const first = repoList[0] ?? null;
        setSelectedRepo(first);
        setBranch(first?.defaultBranch ?? '');
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'GitHub access could not be restored.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!connectionId || !selectedRepo) return;
    let active = true;
    void (async () => {
      try {
        const saved = await githubVault.read();
        if (!saved) return;
        const wf = await githubApi.workflows(saved.token, selectedRepo.name, new AbortController().signal);
        if (active) setWorkflows(wf);
      } catch {
        if (active) setWorkflows([]);
      }
      const data = await loadGitHubWidgetData({
        connectionId,
        repoFullName: selectedRepo.name,
        workflowId: selectedWorkflow?.id ?? null,
        branch: branch.trim() || null,
      }, false);
      if (active) setPreviewData(data);
    })();
    return () => { active = false; };
  }, [connectionId, selectedRepo, selectedWorkflow, branch]);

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
      setSelectedRepo(first);
      setBranch(first?.defaultBranch ?? '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not connect to GitHub.');
    } finally {
      setLoading(false);
    }
  }

  async function disconnect() {
    setLoading(true);
    setError(null);
    try {
      await githubVault.clear();
      setConnectionId(null);
      setAccount(null);
      setRepos([]);
      setSelectedRepo(null);
      setWorkflows([]);
      setSelectedWorkflow(null);
      setBranch('');
    } finally {
      setLoading(false);
    }
  }

  async function pinWidget() {
    if (!selectedRepo || !connectionId) return;
    if (isEditing) {
      const widgetId = configuration?.widgetInfo.widgetId ?? editing?.widgetId;
      if (!widgetId) return;
      try {
        await instances.save({
          widgetId,
          provider: githubWidgetProviders[size],
          service: 'github',
          environment: 'production',
          connectionId,
          teamId: branch.trim() || null,
          teamName: selectedWorkflow?.id ?? '',
          projectId: selectedRepo.id,
          projectName: selectedRepo.name,
          size,
        });
        await redrawWidgets(widgetId);
        if (configuration) {
          configuration.renderWidget(
            <GitHubWidget
              settings={{
                service: 'github',
                environment: 'production',
                connectionId,
                teamId: branch.trim() || null,
                teamName: selectedWorkflow?.id ?? '',
                projectId: selectedRepo.id,
                projectName: selectedRepo.name,
                size,
              }}
              data={previewData}
              width={configuration.widgetInfo.width}
              height={configuration.widgetInfo.height}
              fontScale={configuration.widgetInfo.screenInfo.fontScale}
              widgetId={widgetId}
            />
          );
        }
        back();
      } catch {
        setFeedback('Could not save GitHub widget settings.');
      }
      return;
    }
    setModal('placement');
  }

  async function openAndroidPlacement() {
    if (!selectedRepo || !connectionId) return;
    const widgetName = githubWidgetProviders[size];
    try {
      await widgetBridge.put('gh-pending', JSON.stringify({
        provider: widgetName,
        service: 'github',
        environment: 'production',
        connectionId,
        teamId: branch.trim() || null,
        teamName: selectedWorkflow?.id ?? '',
        projectId: selectedRepo.id,
        projectName: selectedRepo.name,
        size,
      }));
      await requestPinWidget({ widgetName });
      setFeedback('Confirm placement in Android. Only confirmed widgets appear in the wallet.');
    } catch {
      setFeedback('Could not open Android widget placement.');
    }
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
          {error && <Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}
          <Button label="Connect GitHub" disabled={!token.trim()} onPress={() => { void connect(); }} />
        </>
      ) : (
        <>
          <View style={s.header}>
            <Text style={s.title}>{account ?? 'Connected'}</Text>
            <Button quiet label="Disconnect" onPress={() => { void disconnect(); }} />
          </View>
          <Text style={s.title}>Repository</Text>
          {repos.slice(0, 6).map(repo => (
            <Button
              key={repo.id}
              quiet
              selected={selectedRepo?.id === repo.id}
              label={repo.name}
              onPress={() => {
                setSelectedRepo(repo);
                setSelectedWorkflow(null);
                setBranch(repo.defaultBranch);
              }}
            />
          ))}
          {selectedRepo && workflows.length > 0 && (
            <>
              <Text style={s.title}>Workflow (optional)</Text>
              <Button quiet selected={selectedWorkflow === null} label="All workflows" onPress={() => setSelectedWorkflow(null)} />
              {workflows.slice(0, 5).map(wf => (
                <Button key={wf.id} quiet selected={selectedWorkflow?.id === wf.id} label={wf.name} onPress={() => setSelectedWorkflow(wf)} />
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
            onChangeText={setBranch}
            placeholder="Default branch"
            placeholderTextColor={colors.muted}
          />
          {!isEditing && (
            <View style={s.row}>
              {(['small', 'medium', 'large'] as const).map(option => (
                <Button key={option} quiet={size !== option} selected={size === option} label={option[0]!.toUpperCase() + option.slice(1)} onPress={() => setSize(option)} />
              ))}
            </View>
          )}
          {selectedRepo && (
            <View style={{ alignItems: 'center' }}>
              <WidgetPreview
                width={size === 'small' ? 176 : 320}
                height={size === 'large' ? 420 : 180}
                renderWidget={({ width, height }) => (
                  <GitHubWidget
                    settings={{
                      service: 'vercel',
                      environment: 'production',
                      connectionId,
                      teamId: null,
                      teamName: account ?? '',
                      projectId: selectedRepo.id,
                      projectName: selectedRepo.name,
                      size,
                    }}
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
          <Button label={isEditing ? 'Save widget' : 'Add widget'} disabled={!selectedRepo} onPress={() => { void pinWidget(); }} />
        </>
      )}
      {feedback && <Text accessibilityLiveRegion="polite" style={s.note}>{feedback}</Text>}
      {editing && !configuration && <Button quiet label="Remove saved widget" onPress={() => setModal('remove')} />}
      <Button quiet label="Cancel" onPress={back} />
      <Modal transparent visible={modal !== null} animationType="fade" onRequestClose={() => setModal(null)}>
        <View style={s.shade}><View style={s.dialog} accessibilityViewIsModal><ScrollView contentContainerStyle={s.dialogContent} keyboardShouldPersistTaps="handled">
          {modal === 'placement' && <>
            <Text style={s.title}>Add to home screen</Text>
            <Text style={s.body}>Android confirms placement. The launcher controls position and resizing.</Text>
            <Button label="Open Android placement" onPress={() => { void openAndroidPlacement(); }} />
            <Button quiet label="Done" onPress={() => { setFeedback(null); setModal(null); back(); }} />
            {feedback && <Text style={s.note}>{feedback}</Text>}
          </>}
          {modal === 'remove' && <>
            <Text style={s.title}>Remove saved widget?</Text>
            <Text style={s.body}>Only the selected widget settings are removed. Remove its home-screen tile through the launcher.</Text>
            <Button label="Remove this widget" onPress={() => { void confirmRemoveWidget(); }} />
          </>}
          <Button quiet label="Close" onPress={() => setModal(null)} />
        </ScrollView></View></View>
      </Modal>
    </View>
  );
}
