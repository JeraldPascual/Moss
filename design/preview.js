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
let connected = true;
let selectedSize = 'small';
let selectedCard = 2;
let cardOrder = [0, 1, 2];

function selectCard(index) {
  selectedCard = index;
  cardOrder = [...cardOrder.filter(item => item !== index), index];
  root.querySelectorAll('.wallet-card').forEach((card, cardIndex) => {
    card.style.setProperty('--slot', cardOrder.indexOf(cardIndex));
    card.style.zIndex = String(cardOrder.indexOf(cardIndex));
    card.setAttribute('aria-pressed', String(cardIndex === index));
  });
  root.querySelector('#wallet-manage').textContent = `Manage ${projects[index].name} widget`;
}

projects.forEach((project, index) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'wallet-card';
  card.setAttribute('aria-label', `Select ${project.name} widget`);
  card.innerHTML = '<span class="wallet-provider">Vercel</span><span class="wallet-project"></span><span class="wallet-card-details"><span class="wallet-state"></span><span class="wallet-commit"></span><span class="wallet-time"></span></span>';
  card.querySelector('.wallet-project').textContent = project.name;
  card.querySelector('.wallet-state').textContent = project.state;
  card.querySelector('.wallet-commit').textContent = project.commit;
  card.querySelector('.wallet-time').textContent = project.age;
  card.addEventListener('click', () => selectCard(index));
  root.querySelector('#wallet-stack').append(card);
});
selectCard(selectedCard);
root.querySelector('#wallet-manage').addEventListener('click', () => {
  projectPicker.value = projects[selectedCard].name;
  render();
  showView('detail');
});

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
}

function render() {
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
      if (connected && !['Loading', 'Empty'].includes(scenario)) {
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
  root.querySelector('#demo-save').disabled = !connected;
  projectPicker.disabled = !connected;
  root.querySelectorAll('.wallet-card').forEach((card, index) => {
    card.querySelector('.wallet-state').textContent = connected ? projects[index].state : 'Reconnect';
    card.querySelector('.wallet-commit').textContent = connected ? projects[index].commit : 'Connection required';
    card.querySelector('.wallet-time').textContent = connected ? projects[index].age : '';
  });
  root.querySelector('#demo-selection').textContent = `${allProjects ? 'All projects' : project.name}, ${selectedSize} widget`;
}

projectPicker.addEventListener('change', () => {
  root.querySelector('#demo-save-feedback').textContent = '';
  render();
});
scenarioPicker.addEventListener('change', render);
viewPicker.addEventListener('change', event => showView(event.target.value));
root.querySelector('#moss-preview-scale').addEventListener('change', event => {
  const scale = Number(event.target.value);
  screen.style.setProperty('--text-scale', scale);
  screen.classList.toggle('compact', scale > 1);
});
root.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => showView(button.dataset.open)));
root.querySelectorAll('[data-size]').forEach(button => button.addEventListener('click', () => {
  selectedSize = button.dataset.size;
  root.querySelectorAll('[data-size]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  root.querySelector('#detail-widget').classList.toggle('small', selectedSize === 'small');
  render();
}));
root.querySelector('#demo-toggle-connection').addEventListener('click', () => {
  connected = !connected;
  root.querySelector('#demo-save-feedback').textContent = '';
  render();
});
root.querySelector('#demo-save').addEventListener('click', () => {
  root.querySelector('#demo-save-feedback').textContent = `${projectPicker.value} selected for this demo. Android placement is not available in the browser.`;
});
render();
const requestedView = new URLSearchParams(location.search).get('view');
const initialView = ['configure', 'connections'].includes(requestedView) ? 'detail' : requestedView;
showView([...viewPicker.options].some(option => option.value === initialView) ? initialView : 'detail');
