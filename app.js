import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, updateProfile } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, addDoc, doc, setDoc, updateDoc, onSnapshot, query, orderBy, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const $ = (id) => document.getElementById(id);
const authView = $('authView'), appView = $('appView');
let auth, db, currentUser = null, tickets = [], unsubscribeTickets = null, registerMode = false, activeFilter = 'todos';
const validConfig = firebaseConfig && firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('SUA_');

function showAuthMessage(message, isError = true) { $('authMessage').textContent = message; $('authMessage').style.color = isError ? '#dc4c4c' : '#15966a'; }
function toast(message) { const el = $('toast'); el.textContent = message; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2800); }
function friendlyError(error) {
  const code = error?.code || '';
  const messages = {
    'auth/invalid-credential':'E-mail ou senha incorretos.', 'auth/user-not-found':'Usuário não encontrado.',
    'auth/wrong-password':'Senha incorreta.', 'auth/email-already-in-use':'Este e-mail já possui cadastro.',
    'auth/weak-password':'A senha precisa ter pelo menos 6 caracteres.', 'auth/invalid-email':'Digite um e-mail válido.',
    'auth/network-request-failed':'Falha de conexão. Verifique sua internet.', 'permission-denied':'Sem permissão. Confira as regras do Firestore.'
  };
  return messages[code] || error?.message || 'Ocorreu um erro inesperado.';
}
function setAuthMode(register) {
  registerMode = register;
  $('nameField').classList.toggle('hidden', !register);
  $('authEyebrow').textContent = register ? 'NOVO ACESSO' : 'BEM-VINDO DE VOLTA';
  $('authTitle').textContent = register ? 'Crie sua conta' : 'Acesse sua conta';
  $('authDescription').textContent = register ? 'Cadastre-se para acessar os chamados da empresa.' : 'Entre para acompanhar os chamados da empresa.';
  $('authSubmit').innerHTML = register ? 'Criar conta <span>→</span>' : 'Entrar <span>→</span>';
  $('authSwitch').innerHTML = register ? 'Já possui acesso? <button type="button" class="text-button" id="toggleAuth">Entrar</button>' : 'Ainda não tem acesso? <button type="button" class="text-button" id="toggleAuth">Criar conta</button>';
  $('toggleAuth').addEventListener('click', () => setAuthMode(!registerMode));
  $('passwordInput').setAttribute('autocomplete', register ? 'new-password' : 'current-password');
  showAuthMessage('');
}
$('toggleAuth').addEventListener('click', () => setAuthMode(true));

$('authForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!auth) return showAuthMessage('Configure o Firebase no arquivo firebase-config.js antes de usar.');
  const email = $('emailInput').value.trim(), password = $('passwordInput').value;
  $('authSubmit').disabled = true; showAuthMessage('');
  try {
    if (registerMode) {
      const name = $('nameInput').value.trim();
      if (!name) throw new Error('Informe seu nome completo.');
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      await setDoc(doc(db, 'users', credential.user.uid), { name, email, createdAt: serverTimestamp() });
    } else await signInWithEmailAndPassword(auth, email, password);
  } catch (error) { showAuthMessage(friendlyError(error)); }
  finally { $('authSubmit').disabled = false; }
});

function initials(name = 'U') { return name.trim().split(/\s+/).slice(0,2).map(p => p[0]).join('').toUpperCase(); }
function greeting() { const hour = new Date().getHours(); return hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'; }
function openApp(user) {
  currentUser = user; authView.classList.add('hidden'); appView.classList.remove('hidden');
  const name = user.displayName || user.email.split('@')[0];
  $('userName').textContent = name; $('userEmail').textContent = user.email; $('userAvatar').textContent = initials(name); $('topAvatar').textContent = initials(name);
  $('greeting').textContent = `${greeting()}, ${name.split(' ')[0]}!`;
  startRealtimeListener();
}
function closeApp() { if (unsubscribeTickets) unsubscribeTickets(); unsubscribeTickets = null; tickets = []; currentUser = null; appView.classList.add('hidden'); authView.classList.remove('hidden'); }
function startRealtimeListener() {
  if (unsubscribeTickets) unsubscribeTickets();
  const q = query(collection(db, 'tickets'), orderBy('createdAt', 'desc'));
  unsubscribeTickets = onSnapshot(q, snapshot => {
    tickets = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    renderDashboard();
  }, error => toast(friendlyError(error)));
}
onAuthStateChangedSafe();
function onAuthStateChangedSafe() {
  // Inicialização ocorre após o Firebase ser configurado abaixo.
}

function formatDate(timestamp) {
  if (!timestamp) return 'Agora';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return new Intl.DateTimeFormat('pt-BR', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' }).format(date).replace(' de ', ' ');
}
function escapeHtml(value = '') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function renderDashboard() {
  const count = status => tickets.filter(t => t.status === status).length;
  $('totalStat').textContent = tickets.length; $('pendingStat').textContent = count('Pendente'); $('progressStat').textContent = count('Em Atendimento'); $('resolvedStat').textContent = count('Resolvido'); $('pendingNav').textContent = count('Pendente');
  const search = $('searchInput').value.trim().toLowerCase(), priority = $('priorityFilter').value;
  const filtered = tickets.filter(t => (activeFilter === 'todos' || t.status === activeFilter) && (priority === 'todos' || t.priority === priority) && [t.title,t.equipment,t.location,t.description,t.assignee].join(' ').toLowerCase().includes(search));
  $('ticketsTitle').textContent = activeFilter === 'todos' ? 'Chamados recentes' : `Chamados • ${activeFilter}`;
  $('resultsCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'chamado' : 'chamados'}`;
  $('ticketsBody').innerHTML = filtered.length ? filtered.map(t => `
    <tr>
      <td><span class="ticket-name">${escapeHtml(t.title)}</span><span class="ticket-id">#${t.id.slice(0,6).toUpperCase()}</span></td>
      <td><span class="ticket-name">${escapeHtml(t.equipment)}</span><span class="ticket-sub">${escapeHtml(t.location)}</span></td>
      <td><span class="priority priority-${escapeHtml(t.priority)}">${escapeHtml(t.priority)}</span></td>
      <td>${escapeHtml(t.assignee || 'Não atribuído')}</td>
      <td><select class="status-select" data-status-id="${t.id}" aria-label="Alterar status do chamado">${['Pendente','Em Atendimento','Resolvido'].map(s => `<option ${t.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
      <td>${formatDate(t.createdAt)}</td>
      <td><button class="row-menu" data-detail-id="${t.id}" title="Ver descrição" aria-label="Ver descrição">···</button></td>
    </tr>`).join('') : '<tr><td colspan="7" class="empty-cell">Nenhum chamado encontrado. Que tal registrar um novo?</td></tr>';
}
$('ticketsBody').addEventListener('change', async event => {
  const id = event.target.dataset.statusId; if (!id) return;
  try { await updateDoc(doc(db, 'tickets', id), { status: event.target.value, updatedAt: serverTimestamp(), resolvedAt: event.target.value === 'Resolvido' ? serverTimestamp() : null }); toast('Status atualizado para toda a equipe.'); }
  catch (error) { toast(friendlyError(error)); }
});
$('ticketsBody').addEventListener('click', event => {
  const id = event.target.dataset.detailId; if (!id) return;
  const ticket = tickets.find(t => t.id === id); if (ticket) alert(`${ticket.title}\n\n${ticket.description}\n\nEquipamento: ${ticket.equipment}\nLocal: ${ticket.location}\nCriado por: ${ticket.createdByName || 'Usuário'}`);
});
$('searchInput').addEventListener('input', renderDashboard); $('priorityFilter').addEventListener('change', renderDashboard);
document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter; document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b === button));
  $('pageName').textContent = activeFilter === 'todos' ? 'Visão geral' : activeFilter; $('sidebar').classList.remove('open'); renderDashboard();
}));

function showModal(show) { $('ticketModal').classList.toggle('hidden', !show); if (show) { $('ticketForm').reset(); $('ticketMessage').textContent = ''; $('ticketTitle').focus(); } }
$('newTicketBtn').addEventListener('click', () => showModal(true)); $('closeModal').addEventListener('click', () => showModal(false)); $('cancelModal').addEventListener('click', () => showModal(false));
$('ticketModal').addEventListener('click', event => { if (event.target === $('ticketModal')) showModal(false); });
$('ticketForm').addEventListener('submit', async event => {
  event.preventDefault(); if (!currentUser) return;
  const button = $('saveTicketBtn'); button.disabled = true; $('ticketMessage').textContent = '';
  const data = {
    title: $('ticketTitle').value.trim(), equipment: $('equipmentInput').value.trim(), location: $('locationInput').value.trim(),
    description: $('descriptionInput').value.trim(), priority: $('ticketPriority').value, assignee: $('assigneeInput').value.trim(),
    status: 'Pendente', createdBy: currentUser.uid, createdByName: currentUser.displayName || currentUser.email,
    createdAt: serverTimestamp(), updatedAt: serverTimestamp()
  };
  try { await addDoc(collection(db, 'tickets'), data); showModal(false); toast('Chamado registrado com sucesso!'); }
  catch (error) { $('ticketMessage').textContent = friendlyError(error); }
  finally { button.disabled = false; }
});
$('logoutBtn').addEventListener('click', () => signOut(auth)); $('menuToggle').addEventListener('click', () => $('sidebar').classList.toggle('open'));

if (!validConfig) {
  showAuthMessage('Configuração pendente: copie firebase-config.example.js para firebase-config.js e informe os dados do seu projeto Firebase.');
} else {
  const app = initializeApp(firebaseConfig); auth = getAuth(app); db = getFirestore(app);
  onAuthStateChanged(auth, user => user ? openApp(user) : closeApp());
}
