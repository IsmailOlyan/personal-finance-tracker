const $ = (id) => document.getElementById(id);
let token = localStorage.getItem('token') || '';
let registering = false;
let editing = null;
let timer;

const money = (n) => '$' + Number(n || 0).toFixed(2);
const today = () => new Date().toLocaleDateString('en-CA');

function notify(text) {
  $('msg').textContent = text;
  $('msg').hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($('msg').hidden = true), 4000);
}

async function api(path, options = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }
  const res = await fetch('/api' + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) logout();
  if (!res.ok) throw new Error(data.errors?.[0]?.message || data.message || 'Request failed');
  return data;
}

// Falalka oo dhan: khaladka muuji, badhanka xir inta la sugayo
async function run(button, task) {
  if (button) button.disabled = true;
  try { await task(); } catch (e) { notify(e.message); }
  if (button) button.disabled = false;
}

function show(view) {
  $('auth-view').hidden = view !== 'auth';
  $('app-view').hidden = view !== 'app';
}

function logout() {
  token = '';
  localStorage.removeItem('token');
  $('auth-form').reset();
  $('admin').hidden = true;
  show('auth');
}

function setMode(register) {
  registering = register;
  $('name-field').hidden = !register;
  $('name').required = register;
  $('password').minLength = register ? 6 : 0;
  $('auth-sub').textContent = register ? 'Create a new account' : 'Log in to your account';
  $('auth-btn').textContent = register ? 'Create account' : 'Log in';
  $('switch-text').textContent = register ? 'Have an account?' : 'No account?';
  $('switch').textContent = register ? 'Log in' : 'Register';
}

function setPhoto(url) {
  $('photo').hidden = !url;
  $('initial').hidden = !!url;
  if (url) $('photo').src = url;
}

function item(title, detail, ...extra) {
  const li = document.createElement('li');
  const text = document.createElement('div');
  const b = document.createElement('strong');
  const s = document.createElement('small');
  b.textContent = title;
  s.textContent = detail;
  text.append(b, s);
  li.append(text, ...extra);
  return li;
}

function button(label, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.onclick = () => run(b, onClick);
  return b;
}

async function loadCategories(selected) {
  const { categories } = await api('/categories?type=' + $('type').value);
  const names = selected && !categories.includes(selected) ? [selected, ...categories] : categories;
  $('category').replaceChildren(...names.map((c) => new Option(c, c)));
  if (selected) $('category').value = selected;
}

async function resetForm() {
  editing = null;
  $('tx-form').reset();
  $('date').value = today();
  $('form-title').textContent = 'Add transaction';
  $('save').textContent = 'Add';
  $('cancel').hidden = true;
  await loadCategories();
}

async function edit(t) {
  editing = t._id;
  $('type').value = t.type;
  await loadCategories(t.category);
  $('amount').value = t.amount;
  $('date').value = t.date.slice(0, 10);
  $('description').value = t.description || '';
  $('form-title').textContent = 'Edit transaction';
  $('save').textContent = 'Save';
  $('cancel').hidden = false;
  $('tx-form').scrollIntoView({ behavior: 'smooth' });
}

async function refresh() {
  const [sum, { transactions }] = await Promise.all([api('/transactions/summary'), api('/transactions')]);
  $('bal').textContent = money(sum.balance);
  $('inc').textContent = money(sum.totalIncome);
  $('exp').textContent = money(sum.totalExpense);
  const rows = transactions.map((t) => {
    const actions = document.createElement('div');
    actions.className = 'actions';
    const amount = document.createElement('b');
    amount.className = t.type;
    amount.textContent = (t.type === 'income' ? '+' : '-') + money(t.amount);
    actions.append(amount, button('Edit', () => edit(t)), button('Delete', async () => {
      if (!confirm('Delete this transaction?')) return;
      await api('/transactions/' + t._id, { method: 'DELETE' });
      if (editing === t._id) await resetForm();
      await refresh();
    }));
    return item(t.category, [t.date.slice(0, 10), t.description].filter(Boolean).join(' · '), actions);
  });
  $('list').replaceChildren(...(rows.length ? rows : [item('No transactions yet', 'Add your first one above.')]));
}

async function loadApp() {
  const { user } = await api('/auth/me');
  $('user-name').textContent = user.name;
  $('initial').textContent = user.name.charAt(0).toUpperCase();
  setPhoto(user.profilePicture);
  show('app');
  await resetForm();
  await refresh();
  $('admin').hidden = user.role !== 'admin';
  if (user.role === 'admin') {
    const o = await api('/admin/overview');
    $('admin-totals').textContent = `${o.totalUsers} users · ${o.totalTransactions} transactions · ${money(o.totalExpense)} spent`;
    $('admin-cats').replaceChildren(...o.topSpendingCategories.map((c) => item(c.category, money(c.total))));
  }
}

$('switch').onclick = () => setMode(!registering);
$('logout').onclick = logout;
$('type').onchange = () => run(null, () => loadCategories());
$('cancel').onclick = () => run(null, resetForm);

$('auth-form').onsubmit = (e) => {
  e.preventDefault();
  run($('auth-btn'), async () => {
    const body = { email: $('email').value, password: $('password').value };
    if (registering) await api('/auth/register', { method: 'POST', body: { ...body, name: $('name').value } });
    const data = await api('/auth/login', { method: 'POST', body });
    token = data.token;
    localStorage.setItem('token', token);
    $('auth-form').reset();
    setMode(false);
    await loadApp();
  });
};

$('tx-form').onsubmit = (e) => {
  e.preventDefault();
  run($('save'), async () => {
    const body = {
      type: $('type').value,
      amount: Number($('amount').value),
      category: $('category').value,
      date: $('date').value,
      description: $('description').value
    };
    await api('/transactions' + (editing ? '/' + editing : ''), { method: editing ? 'PUT' : 'POST', body });
    await resetForm();
    await refresh();
    notify('Saved');
  });
};

$('file').onchange = () => run(null, async () => {
  const file = $('file').files[0];
  if (!file) return;
  const form = new FormData();
  form.append('file', file);
  notify('Uploading...');
  const { fileUrl } = await api('/upload/profile-picture', { method: 'POST', body: form });
  setPhoto(fileUrl);
  $('file').value = '';
  notify('Photo updated');
});

if (token) run(null, loadApp).then(() => { if ($('app-view').hidden) show('auth'); });
else show('auth');
