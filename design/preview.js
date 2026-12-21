const root = document.getElementById('moss-phone-preview');
const screen = root.querySelector('.screen');
const viewPicker = root.querySelector('#moss-preview-view');
const projectPicker = root.querySelector('#demo-project');
const scenarioPicker = root.querySelector('#demo-scenario');
const projects = [
  { name: 'LaunchpadPH', domain: 'launchpadph.vercel.app', state: 'Ready', commit: 'Improve project submission form', age: '2 min ago', history: [{ state: 'Ready', age: '3 hours ago' }, { state: 'Error', age: 'Yesterday' }] },
  { name: '2Agenda', domain: '2agenda.vercel.app', state: 'Building', commit: 'Add upcoming task reminders', age: '38 sec ago', history: [{ state: 'Ready', age: '1 hour ago' }, { state: 'Ready', age: 'Yesterday' }] },
  { name: 'Portfolio', domain: 'jeraldpascual.me', state: 'Error', commit: 'Refresh featured projects', age: '5 min ago', history: [{ state: 'Ready', age: 'Yesterday' }, { state: 'Ready', age: '3 days ago' }] },
];
let connectionState = 'connected';
let projectsState = 'ready';
let selectedSize = 'small';
let selectedCard = 3;
let cardOrder = [1, 2, 3];
let instances = projects.map((project, index) => ({ id: index + 1, scope: project.name, size: 'small' }));
let nextInstanceId = 4;
let editingId = null;
let placementSource = 'app';
let pendingPlacement = null;
let connectionTimer;

function selectCard(id) {
  selectedCard = id;
  cardOrder = [...cardOrder.filter(item => item !== id), id];
  root.querySelectorAll('.wallet-card').forEach(card => {
    const slot = cardOrder.indexOf(Number(card.dataset.instance));
    card.style.setProperty('--slot', slot);
    card.style.zIndex = String(slot);
    card.setAttribute('aria-pressed', String(Number(card.dataset.instance) === id));
  });
  const instance = instances.find(item => item.id === id);
  root.querySelector('#wallet-manage').textContent = instance ? 'Manage ' + instance.scope + ' widget' : 'Manage widget';
}

function renderWallet() {
  const stack = root.querySelector('#wallet-stack');
  stack.replaceChildren();
  stack.hidden = instances.length === 0;
  root.querySelector('#wallet-manage').hidden = instances.length === 0;
  root.querySelector('#empty-wallet').hidden = instances.length !== 0;
  stack.style.setProperty('--stack-count', Math.max(0, instances.length - 1));
  cardOrder = [...cardOrder.filter(id => instances.some(item => item.id === id)), ...instances.filter(item => !cardOrder.includes(item.id)).map(item => item.id)];
  if (!instances.some(item => item.id === selectedCard)) selectedCard = instances.at(-1)?.id ?? null;
  instances.forEach(instance => {
    const project = projects.find(item => item.name === instance.scope) || projects[1];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'wallet-card';
    card.dataset.instance = instance.id;
    card.setAttribute('aria-label', 'Select ' + instance.scope + ' widget');
    card.innerHTML = '<span class="wallet-provider">Vercel</span><span class="wallet-project"></span><span class="wallet-card-details"><span class="wallet-state"></span><span class="wallet-commit"></span><span class="wallet-time"></span></span>';
    card.querySelector('.wallet-project').textContent = instance.scope;
    card.querySelector('.wallet-state').textContent = connectionState === 'connected' ? project.state : 'Reconnect';
    card.querySelector('.wallet-commit').textContent = connectionState === 'connected' ? project.commit : 'Connection required';
    card.querySelector('.wallet-time').textContent = connectionState === 'connected' ? project.age : '';
    card.addEventListener('click', () => selectCard(instance.id));
    stack.append(card);
  });
  if (selectedCard !== null) selectCard(selectedCard);
}

function beginSetup(instance = null, source = 'app') {
  editingId = instance?.id ?? null;
  placementSource = source;
  projectPicker.value = instance?.scope ?? 'All projects';
  selectedSize = instance?.size ?? 'small';
  projectsState = 'ready';
  root.querySelector('#remove-confirm').hidden = true;
  root.querySelector('#disconnect-confirm').hidden = true;
  root.querySelector('#demo-save-feedback').textContent = '';
  render();
  showView('detail');
}

root.querySelector('#wallet-manage').addEventListener('click', () => {
  beginSetup(instances.find(item => item.id === selectedCard));
});
root.querySelector('#get-started').addEventListener('click', () => beginSetup());

function showView(value) {
  if (['configure', 'connections'].includes(value)) value = 'detail';
  viewPicker.value = value;
  root.querySelector('.app-content').hidden = !['catalog', 'services'].includes(value);
  root.querySelector('.home-view').style.display = value === 'home' ? 'block' : 'none';
  root.querySelector('.concepts').style.display = value === 'concepts' ? 'block' : 'none';
  root.querySelectorAll('.flow-concept').forEach(view => {
    view.style.display = view.dataset.view === value ? 'block' : 'none';
  });
  screen.scrollTop = 0;
  if (value === 'services') root.querySelector('.services-heading').scrollIntoView({ block: 'start' });
  const heading = root.querySelector(value === 'catalog' ? '.app-content h1' : value === 'services' ? '.services-heading h2' : value === 'concepts' ? '.concepts h2' : `[data-view="${value}"] h2`);
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function render() {
  const connected = connectionState === 'connected';
  const selectedProject = projects.find(project => project.name === projectPicker.value);
  const project = selectedProject || projects[1];
  const allProjects = !selectedProject;
  const scenario = scenarioPicker.value;
  let state = scenario === 'project' ? project.state : scenario;
  let context = project.commit;
  let age = project.age;
  if (scenario === 'Stale') { state = 'Ready'; context = 'Offline. Last successful deployment'; age = 'Updated 2 hours ago'; }
  if (scenario === 'Ready') age = '2 min ago';
  if (scenario === 'Building') age = '38 sec ago';
  if (scenario === 'Error') { context = 'Build failed. Typecheck did not pass'; age = '5 min ago'; }
  if (scenario === 'Empty') { state = 'Empty'; context = 'Deploy this project to see its production status.'; age = 'No deployments'; }
  if (scenario === 'Loading') { state = 'Loading'; context = 'Fetching production deployments…'; age = 'Waiting for Vercel'; }
  if (!connected) { state = 'Reconnect'; context = 'Connect the Vercel account to update this widget.'; age = 'Connection required'; }
  else if (projectsState !== 'ready') {
    state = projectsState === 'loading' ? 'Loading' : projectsState === 'empty' ? 'Empty' : 'Retry';
    context = projectsState === 'loading' ? 'Loading accessible projects…' : projectsState === 'empty' ? 'No accessible projects' : 'Project access could not be checked';
    age = 'Awaiting project selection';
  }
  root.querySelectorAll('[data-demo-widget]').forEach(widget => {
    widget.querySelector('[data-project]').textContent = allProjects && !widget.classList.contains('small') ? 'All projects' : project.name;
    widget.querySelector('[data-state]').textContent = state;
    widget.querySelector('[data-context]').textContent = context;
    widget.querySelector('[data-age]').textContent = age;
    const provider = widget.querySelector('.provider');
    if (provider) provider.textContent = allProjects ? 'Vercel, all projects' : 'Vercel production';
    widget.dataset.state = scenario === 'Stale' ? 'stale' : state.toLowerCase();
    const history = widget.querySelector('[data-history]');
    if (history) {
      history.replaceChildren();
      if (connected && projectsState === 'ready' && !['Loading', 'Empty'].includes(scenario)) {
        const entries = allProjects
          ? [projects[1], projects[0], projects[2]].map((item, index) => ({ name: item.name, state: index === 0 ? state : item.state, age: scenario === 'Stale' ? ['2 hours ago', '3 hours ago', 'Yesterday'][index] : index === 0 ? age : item.age }))
          : [{ name: project.name, state, age }, ...project.history.map(item => ({ name: project.name, ...item }))];
        entries.forEach(entry => {
          const row = document.createElement('div');
          row.className = 'history-row';
          row.innerHTML = '<span class="history-project"></span><span class="history-state"></span><span class="history-age"></span>';
          row.querySelector('.history-project').textContent = entry.name;
          row.querySelector('.history-state').textContent = entry.state;
          row.querySelector('.history-age').textContent = entry.age;
          history.append(row);
        });
      }
    }
  });
  root.querySelectorAll('[data-account]').forEach(el => { el.textContent = connected ? 'Jerald Pascual' : 'No account connected'; });
  root.querySelector('#demo-domain').textContent = allProjects ? 'Production deployments across the selected account or team' : project.domain;
  root.querySelector('#demo-connection-state').textContent = connected ? 'Connected' : 'Disconnected';
  root.querySelector('#demo-toggle-connection').textContent = connected ? 'Disconnect' : 'Connect account';
  root.querySelector('#demo-save').disabled = !connected || projectsState !== 'ready';
  projectPicker.disabled = !connected || projectsState !== 'ready';
  root.querySelectorAll('[data-size]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.size === selectedSize)));
  root.querySelector('#detail-widget').classList.toggle('small', selectedSize === 'small');
  root.querySelector('#setup-title').textContent = editingId === null ? 'Vercel' : 'Edit widget';
  root.querySelector('#setup-description').textContent = editingId === null ? 'Production deployments, at a glance.' : 'Changes apply only to this widget.';
  root.querySelector('#demo-save').textContent = editingId !== null ? 'Save changes' : placementSource === 'picker' ? 'Save and return to launcher' : 'Add widget';
  root.querySelector('#remove-widget').hidden = editingId === null;
  root.querySelector('#connection-form').hidden = connected;
  root.querySelector('#demo-toggle-connection').hidden = !connected;
  root.querySelector('#connect-submit').disabled = connectionState === 'connecting';
  root.querySelector('#use-demo-token').disabled = connectionState === 'connecting';
  root.querySelector('#connect-submit').textContent = connectionState === 'connecting' ? 'Connecting…' : 'Connect Vercel';
  const messages = {
    connected: '', disconnected: 'A Vercel connection is needed to load projects.',
    connecting: 'Checking account access…', invalid: 'This token is invalid. Replace it and try again.',
    expired: 'Vercel access has expired. Connect again to refresh widgets.',
  };
  root.querySelector('#connection-message').textContent = messages[connectionState];
  root.querySelector('#connection-message').dataset.error = String(['invalid', 'expired'].includes(connectionState));
  root.querySelector('#project-status').hidden = !connected || projectsState === 'ready';
  const projectMessages = { ready: '', loading: 'Loading accessible projects…', empty: 'No accessible projects. Check the token scope or add a project in Vercel.', error: 'Projects could not load. Check the connection and retry.' };
  root.querySelector('#project-status-message').textContent = projectMessages[projectsState];
  root.querySelector('#retry-projects').hidden = projectsState === 'loading';
  root.querySelector('#retry-projects').textContent = projectsState === 'empty' ? 'Check again' : 'Retry';
  renderWallet();
  root.querySelector('#demo-selection').textContent = `${allProjects ? 'All projects' : project.name}, ${selectedSize} widget`;
}

projectPicker.addEventListener('change', () => {
  root.querySelector('#demo-save-feedback').textContent = '';
  render();
});
scenarioPicker.addEventListener('change', render);
viewPicker.addEventListener('change', event => {
  if (event.target.value === 'placement') {
    pendingPlacement = { scope: projectPicker.value, size: selectedSize };
    showPlacement('prompt');
  } else showView(event.target.value);
});
root.querySelector('#moss-preview-scale').addEventListener('change', event => {
  const scale = Number(event.target.value);
  screen.style.setProperty('--text-scale', scale);
  screen.classList.toggle('compact', scale > 1);
});
root.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.open === 'detail') beginSetup();
  else showView(button.dataset.open);
}));
root.querySelectorAll('[data-size]').forEach(button => button.addEventListener('click', () => {
  selectedSize = button.dataset.size;
  root.querySelectorAll('[data-size]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  root.querySelector('#detail-widget').classList.toggle('small', selectedSize === 'small');
  render();
}));
root.querySelector('#demo-toggle-connection').addEventListener('click', () => {
  root.querySelector('#disconnect-impact').textContent = `Disconnect Vercel? ${instances.length} widget${instances.length === 1 ? '' : 's'} will need reconnection. Local credentials and cached service data are removed.`;
  root.querySelector('#disconnect-confirm').hidden = false;
});
root.querySelector('#cancel-disconnect').addEventListener('click', () => {
  root.querySelector('#disconnect-confirm').hidden = true;
});
root.querySelector('#confirm-disconnect').addEventListener('click', () => {
  clearTimeout(connectionTimer);
  connectionState = 'disconnected';
  root.querySelector('#demo-token').value = '';
  root.querySelector('#disconnect-confirm').hidden = true;
  render();
});
root.querySelector('#use-demo-token').addEventListener('click', () => {
  clearTimeout(connectionTimer);
  root.querySelector('#demo-token').value = 'moss-demo-token';
  connectionState = 'disconnected';
  render();
});
root.querySelector('#connection-form').addEventListener('submit', event => {
  event.preventDefault();
  const valid = root.querySelector('#demo-token').value === 'moss-demo-token';
  clearTimeout(connectionTimer);
  connectionState = 'connecting';
  render();
  connectionTimer = setTimeout(() => {
    connectionState = valid ? 'connected' : 'invalid';
    root.querySelector('#demo-token').value = '';
    render();
  }, 400);
});
root.querySelector('#retry-projects').addEventListener('click', () => {
  projectsState = 'ready';
  render();
});
root.querySelector('#cancel-setup').addEventListener('click', () => {
  clearTimeout(connectionTimer);
  if (connectionState === 'connecting') connectionState = 'disconnected';
  root.querySelector('#demo-token').value = '';
  editingId = null;
  pendingPlacement = null;
  render();
  showView('catalog');
});
root.querySelector('#remove-widget').addEventListener('click', () => {
  root.querySelector('#remove-confirm').hidden = false;
});
root.querySelector('#cancel-remove').addEventListener('click', () => {
  root.querySelector('#remove-confirm').hidden = true;
});
root.querySelector('#confirm-remove').addEventListener('click', () => {
  instances = instances.filter(instance => instance.id !== editingId);
  editingId = null;
  root.querySelector('#remove-confirm').hidden = true;
  render();
  showView('catalog');
});
root.querySelector('#demo-save').addEventListener('click', () => {
  if (editingId !== null) {
    instances = instances.map(instance => instance.id === editingId ? { ...instance, scope: projectPicker.value, size: selectedSize } : instance);
    editingId = null;
    render();
    showView('catalog');
    return;
  }
  pendingPlacement = { scope: projectPicker.value, size: selectedSize };
  showPlacement('prompt');
});

function showPlacement(status) {
  const copy = {
    prompt: ['Add to home screen', placementSource === 'picker' ? 'Configuration is ready. The launcher completes placement after the picker returns.' : 'The launcher placement prompt is open. Opening it does not mean the widget has been placed.'],
    cancelled: ['Placement cancelled', 'No widget was added. Existing widgets keep their settings.'],
    fallback: ['Add from the widget picker', 'Touch and hold the home screen, choose Widgets, then Moss. This launcher does not support adding directly from the app.'],
    error: ['Placement could not open', 'Retry the launcher request or add Moss from the home-screen widget picker.'],
    added: ['Widget added', 'Placement is confirmed in this browser demo. The new widget appears in the wallet.'],
  };
  root.querySelector('#placement-title').textContent = copy[status][0];
  root.querySelector('#placement-message').textContent = copy[status][1];
  root.querySelector('#placement-summary').textContent = pendingPlacement ? `${pendingPlacement.scope}, ${pendingPlacement.size} widget` : '';
  root.querySelector('#placement-confirm').hidden = status !== 'prompt';
  root.querySelector('#placement-cancel').hidden = status !== 'prompt';
  root.querySelector('#placement-retry').hidden = !['fallback', 'error'].includes(status);
  root.querySelector('#placement-retry').textContent = status === 'fallback' ? 'Continue through widget picker' : 'Retry placement';
  root.querySelector('#placement-retry').dataset.status = status;
  root.querySelector('#placement-done').hidden = status === 'prompt';
  showView('placement');
}
root.querySelector('#placement-confirm').addEventListener('click', () => {
  if (!pendingPlacement) return;
  const instance = { id: nextInstanceId++, ...pendingPlacement };
  instances.push(instance);
  selectedCard = instance.id;
  pendingPlacement = null;
  render();
  showPlacement('added');
});
root.querySelector('#placement-cancel').addEventListener('click', () => {
  pendingPlacement = null;
  showPlacement('cancelled');
});
root.querySelector('#placement-retry').addEventListener('click', event => {
  if (event.currentTarget.dataset.status === 'fallback') {
    beginSetup(pendingPlacement, 'picker');
    pendingPlacement = null;
  } else showPlacement('prompt');
});
root.querySelector('#demo-flow').addEventListener('change', event => {
  const flow = event.target.value;
  clearTimeout(connectionTimer);
  connectionState = 'connected';
  projectsState = 'ready';
  editingId = null;
  placementSource = 'app';
  pendingPlacement = null;
  if (flow === 'empty-catalog') {
    instances = [];
    connectionState = 'disconnected';
    render();
    showView('catalog');
  } else if (flow === 'default') {
    instances = projects.map((project, index) => ({ id: index + 1, scope: project.name, size: 'small' }));
    nextInstanceId = 4;
    selectedCard = 3;
    cardOrder = [1, 2, 3];
    render();
    showView('catalog');
  } else if (['disconnected', 'connecting', 'invalid', 'expired'].includes(flow)) {
    beginSetup();
    connectionState = flow;
    root.querySelector('#demo-token').value = flow === 'invalid' ? 'invalid-demo-token' : '';
    render();
  } else if (flow.startsWith('projects-')) {
    beginSetup();
    projectsState = flow.slice('projects-'.length);
    render();
  } else if (flow === 'picker-entry') beginSetup(null, 'picker');
  else if (['edit', 'remove'].includes(flow)) {
    if (!instances.length) instances.push({ id: nextInstanceId++, scope: 'LaunchpadPH', size: 'small' });
    beginSetup(instances.find(instance => instance.id === selectedCard) || instances[0]);
    root.querySelector('#remove-confirm').hidden = flow !== 'remove';
  } else if (flow.startsWith('placement-')) {
    pendingPlacement = { scope: projectPicker.value, size: selectedSize };
    placementSource = 'app';
    const status = flow.slice('placement-'.length);
    if (status === 'cancelled') pendingPlacement = null;
    if (status === 'added') root.querySelector('#placement-confirm').click();
    else showPlacement(status);
  }
});
render();
const requestedView = new URLSearchParams(location.search).get('view');
const initialView = ['configure', 'connections'].includes(requestedView) ? 'detail' : requestedView;
if (initialView === 'placement') {
  pendingPlacement = { scope: projectPicker.value, size: selectedSize };
  showPlacement('prompt');
} else showView([...viewPicker.options].some(option => option.value === initialView) ? initialView : 'detail');
const flowPicker = root.querySelector('#demo-flow');
const initialFlow = new URLSearchParams(location.search).get('flow');
if ([...flowPicker.options].some(option => option.value === initialFlow)) {
  flowPicker.value = initialFlow;
  flowPicker.dispatchEvent(new Event('change'));
}
