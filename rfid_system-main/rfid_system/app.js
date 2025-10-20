// app.js - AJAX-driven front-end for SmartTap

// Basic state
let state = {
  role: 'security',
  currentUser: null,
  stats: {},
};

const menuEl = document.getElementById('menu');
const mainEl = document.getElementById('main');
const roleSwitch = document.getElementById('roleSwitch');
const currentRoleText = document.getElementById('currentRoleText');
const loginOverlay = document.getElementById('loginOverlay');

async function api(path, method='GET', body=null, json=true) {
  const opts = { method, headers: {} };
  if (body) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch('/api/' + path, opts);
  if (res.status === 401) {
    // not authorized
    state.currentUser = null;
    updateAuthUI();
    throw new Error('Unauthorized');
  }
  return json ? res.json() : res;
}

// ---------- AUTH ----------
document.getElementById('openLogin').addEventListener('click', () => { loginOverlay.style.display = 'flex'; });
document.getElementById('closeLogin').addEventListener('click', () => { loginOverlay.style.display = 'none'; });
document.getElementById('loginBtn').addEventListener('click', async () => {
  const user = document.getElementById('loginUser').value.trim();
  const pass = document.getElementById('loginPass').value;
  try {
    const res = await api('login.php', 'POST', { username: user, password: pass });
    if (res.success) {
      state.currentUser = res.user;
      loginOverlay.style.display = 'none';
      document.getElementById('loginError').style.display = 'none';
      updateAuthUI();
      renderPage('entry');
    } else {
      document.getElementById('loginError').textContent = res.message || 'Login failed';
      document.getElementById('loginError').style.display = 'block';
    }
  } catch (err) {
    document.getElementById('loginError').textContent = err.message;
    document.getElementById('loginError').style.display = 'block';
  }
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await api('logout.php', 'POST');
  state.currentUser = null;
  updateAuthUI();
  renderPage('entry');
});

async function checkSession() {
  try {
    const res = await api('session.php');
    if (res.user) {
      state.currentUser = res.user;
    } else {
      state.currentUser = null;
    }
  } catch (e) {
    state.currentUser = null;
  }
  updateAuthUI();
}

function updateAuthUI() {
  const user = state.currentUser;
  if (user) {
    currentRoleText.innerHTML = `<strong>${user.role}</strong>`;
    roleSwitch.value = user.role;
    document.getElementById('openLogin').style.display = 'none';
    document.getElementById('logoutBtn').style.display = 'inline-block';
  } else {
    currentRoleText.innerHTML = `<strong>Guest</strong>`;
    document.getElementById('openLogin').style.display = 'inline-block';
    document.getElementById('logoutBtn').style.display = 'none';
  }
  // show admin menu only for admins
  const usersLi = menuEl.querySelector('li[data-page="users"]');
  if (usersLi) usersLi.style.display = (user && user.role === 'admin') ? 'block' : 'none';
}

// ---------- NAV ----------
menuEl.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (!li) return;
  [...menuEl.querySelectorAll('li')].forEach(x => x.classList.remove('active'));
  li.classList.add('active');
  renderPage(li.dataset.page);
});

roleSwitch.addEventListener('change', () => {
  state.role = roleSwitch.value;
  if (state.currentUser && state.currentUser.role !== state.role) {
    // don't let client set role to bypass security; roleSwitch is mostly UI convenience
    roleSwitch.value = state.currentUser.role;
    state.role = state.currentUser.role;
  }
  currentRoleText.innerHTML = `<strong>${state.role}</strong>`;
});

// ---------- RENDER PAGES ----------
function renderPage(name) {
  if (name === 'entry') renderEntry();
  if (name === 'students') renderStudents();
  if (name === 'devices') renderDevices();
  if (name === 'logs') renderLogs();
  if (name === 'users') renderUsers();
  // fetch stats for dashboard areas when relevant
  if (name === 'entry' || name === 'students' || name === 'devices') fetchAndRenderStats();
}

// ---------- ENTRY ----------
async function renderEntry() {
  mainEl.innerHTML = `
    <h3>Security Entry</h3>
    <div class="small muted">Simulate an NFC tap</div>
    <div style="display:grid;grid-template-columns:1fr 320px;gap:12px;margin-top:8px">
      <div>
        <div class="card">
          <div class="small">Enter Student Number or NFC Tag</div>
          <input id="scanInput" type="text" placeholder="e.g. SHS2025-001 or 04A1B2C3" />
          <div style="display:flex;gap:8px;margin-top:10px">
            <button id="btnIn">Check In</button>
            <button id="btnOut">Check Out</button>
          </div>
        </div>
        <div class="card" style="margin-top:12px">
          <div class="small">Recent Entries</div>
          <div id="recentList"></div>
        </div>
      </div>
      <div class="card center" style="flex-direction:column;gap:10px">
        <div class="small">Last scan result</div>
        <div id="scanResult" class="muted">No scan yet</div>
      </div>
    </div>`;

  document.getElementById('btnIn').addEventListener('click', () => doScan('in'));
  document.getElementById('btnOut').addEventListener('click', () => doScan('out'));
  refreshRecent();
}

async function doScan(direction) {
  const input = document.getElementById('scanInput').value.trim();
  if (!input) { alert('Enter a student number or NFC tag'); return; }
  try {
    const res = await api('do_scan.php', 'POST', { input, direction });
    if (res.success) {
      const log = res.log;
      document.getElementById('scanResult').innerHTML = `
        <strong>${log.student_name}</strong><div class="small muted">${log.timestamp}</div>
        <div class="${direction === 'in' ? 'status-in' : 'status-out'}">${direction.toUpperCase()}</div>`;
      refreshRecent();
    } else {
      alert(res.message || 'Scan failed');
    }
  } catch (err) {
    alert('Scan error: ' + err.message);
  }
}

async function refreshRecent() {
  try {
    const res = await api('get_logs.php?limit=6');
    const el = document.getElementById('recentList');
    if (!el) return;
    el.innerHTML = res.logs.map(l => `<div><strong>${l.student_name}</strong> <span class="small muted">${l.timestamp}</span> - <span class="${l.direction === 'in' ? 'status-in' : 'status-out'}">${l.direction}</span></div>`).join('');
  } catch (err) {
    console.error(err);
  }
}

// ---------- STUDENTS ----------
async function renderStudents() {
  mainEl.innerHTML = `
    <h3>Students</h3>
    <div style="display:flex;justify-content:space-between;margin-bottom:8px">
      <input id="studentSearch" type="text" placeholder="Search name or student number" style="width:250px">
      <button id="addStudentBtn">Add Student</button>
    </div>
    <div id="studentsTable" class="card"></div>`;
  document.getElementById('addStudentBtn').addEventListener('click', addStudent);
  document.getElementById('studentSearch').addEventListener('input', renderStudentsTable);
  renderStudentsTable();
}

async function renderStudentsTable() {
  const q = (document.getElementById('studentSearch')?.value || '');
  const res = await api('get_students.php?q=' + encodeURIComponent(q));
  const list = res.students || [];
  document.getElementById('studentsTable').innerHTML = `
    <table>
      <thead><tr><th>Student #</th><th>Name</th><th>Grade</th><th>Section</th><th>Action</th></tr></thead>
      <tbody>
        ${list.map(s => `
          <tr>
            <td>${escapeHtml(s.student_number)}</td>
            <td>${escapeHtml(s.full_name)}</td>
            <td>${escapeHtml(s.grade || '')}</td>
            <td>${escapeHtml(s.section || '')}</td>
            <td><button class="btn-ghost" data-edit="${s.id}">Edit</button>
                <button class="btn-ghost" data-delete="${s.id}">Delete</button></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
  // attach handlers
  document.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => editStudent(b.dataset.edit)));
  document.querySelectorAll('[data-delete]').forEach(b => b.addEventListener('click', () => deleteStudent(b.dataset.delete)));
}

async function addStudent() {
  const full_name = prompt('Full Name:');
  const student_number = prompt('Student Number:');
  if (!full_name || !student_number) return;
  await api('add_student.php', 'POST', { full_name, student_number });
  renderStudentsTable();
}

async function editStudent(id) {
  const res = await api('get_students.php?id=' + encodeURIComponent(id));
  const s = res.students && res.students[0];
  if (!s) return alert('Student not found');
  const full_name = prompt('Edit name:', s.full_name);
  const student_number = prompt('Edit student number:', s.student_number);
  if (!full_name || !student_number) return;
  await api('edit_student.php', 'POST', { id, full_name, student_number, grade: s.grade, section: s.section, nfc_tag: s.nfc_tag, parent_phone: s.parent_phone });
  renderStudentsTable();
}

async function deleteStudent(id) {
  if (!confirm('Delete this student?')) return;
  await api('delete_student.php', 'POST', { id });
  renderStudentsTable();
}

// ---------- DEVICES ----------
async function renderDevices() {
  mainEl.innerHTML = `
    <h3>Devices</h3>
    <button id="addDeviceBtn">Register Device</button>
    <div id="devicesList" class="card" style="margin-top:8px"></div>`;
  document.getElementById('addDeviceBtn').addEventListener('click', async () => {
    const id = prompt('Device ID:');
    const label = prompt('Label:', 'New NFC Reader');
    if (!id) return;
    await api('add_device.php', 'POST', { id, label });
    renderDevicesList();
  });
  renderDevicesList();
}

async function renderDevicesList() {
  const res = await api('get_devices.php');
  document.getElementById('devicesList').innerHTML = `<ul>${res.devices.map(d => `<li><strong>${escapeHtml(d.label)}</strong> — ${escapeHtml(d.id)} • ${escapeHtml(d.location || '')}
    <button class="btn-ghost" data-remove="${d.id}">Remove</button></li>`).join('')}</ul>`;
  document.querySelectorAll('[data-remove]').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Remove device?')) return;
    await api('delete_device.php', 'POST', { id: b.dataset.remove });
    renderDevicesList();
  }));
}

// ---------- LOGS ----------
async function renderLogs() {
  mainEl.innerHTML = `
    <h3>Logs</h3>
    <div style="display:flex;gap:8px;margin-bottom:8px">
      <input id="filterName" type="text" placeholder="Student name or number">
      <select id="filterDirection">
        <option value="">All</option>
        <option value="in">IN</option>
        <option value="out">OUT</option>
      </select>
      <button class="btn-ghost" id="applyFilter">Apply</button>
    </div>
    <div id="logsTable" class="card"></div>`;
  document.getElementById('applyFilter').addEventListener('click', renderLogsTable);
  renderLogsTable();
}

async function renderLogsTable() {
  const q = document.getElementById('filterName')?.value || '';
  const dir = document.getElementById('filterDirection')?.value || '';
  const res = await api('get_logs.php?q=' + encodeURIComponent(q) + '&direction=' + encodeURIComponent(dir));
  const rows = res.logs || [];
  document.getElementById('logsTable').innerHTML = `
    <table>
      <thead><tr><th>Time</th><th>Student</th><th>Device</th><th>Direction</th></tr></thead>
      <tbody>${rows.map(r => `<tr>
        <td>${escapeHtml(r.timestamp)}</td>
        <td>${escapeHtml(r.student_name)}<div class="small muted">${escapeHtml(r.student_number)}</div></td>
        <td>${escapeHtml(r.device_id)}</td>
        <td class="${r.direction === 'in' ? 'status-in' : 'status-out'}">${escapeHtml(r.direction)}</td>
      </tr>`).join('')}</tbody>
    </table>`;
}

// ---------- USERS (admin) ----------
async function renderUsers() {
  if (!state.currentUser || state.currentUser.role !== 'admin') {
    mainEl.innerHTML = '<div class="small muted">Admins only.</div>';
    return;
  }
  const res = await api('get_users.php');
  mainEl.innerHTML = `
    <h3>User Management</h3>
    <button id="addUserBtn">Add User</button>
    <div id="usersList" class="card" style="margin-top:8px"></div>`;
  document.getElementById('addUserBtn').addEventListener('click', addUser);
  renderUsersList(res.users);
}

function renderUsersList(users) {
  document.getElementById('usersList').innerHTML =
    `<ul>${users.map(u => `<li>${escapeHtml(u.username)} • ${escapeHtml(u.role)} 
      <button class="btn-ghost" data-remove="${u.id}" style="float:right">Remove</button></li>`).join('')}</ul>`;
  document.querySelectorAll('[data-remove]').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Remove user?')) return;
    await api('delete_user.php', 'POST', { id: b.dataset.remove });
    const res = await api('get_users.php');
    renderUsersList(res.users);
  }));
}

async function addUser() {
  const username = prompt('Username:');
  const role = prompt('Role (admin/teacher/security):', 'security');
  const password = prompt('Password:');
  if (!username || !password) return;
  await api('add_user.php', 'POST', { username, password, role });
  const res = await api('get_users.php');
  renderUsersList(res.users);
}

// ---------- STATS & CHARTS ----------
let entryChart = null;
let deviceChart = null;

async function fetchAndRenderStats() {
  try {
    const res = await api('get_stats.php');
    state.stats = res;
    // update stat cards (create small cards if not present)
    const existing = document.querySelector('.dashboard');
    if (!existing) {
      mainEl.insertAdjacentHTML('afterbegin', `
        <div class="dashboard">
          <div class="card accent"><h3>Total Students</h3><div class="stat-value" id="statStudents">—</div><div class="stat-label">Registered in system</div></div>
          <div class="card success"><h3>Active Entries</h3><div class="stat-value" id="statActive">—</div><div class="stat-label">Currently inside campus</div></div>
          <div class="card warning"><h3>Pending Devices</h3><div class="stat-value" id="statPendingDevices">—</div><div class="stat-label">Awaiting approval</div></div>
          <div class="card danger"><h3>Flagged Logs</h3><div class="stat-value" id="statFlagged">—</div><div class="stat-label">Security alerts today</div></div>
        </div>`);
    }
    document.getElementById('statStudents').textContent = (res.total_students || 0).toLocaleString();
    document.getElementById('statActive').textContent = (res.active_entries || 0).toLocaleString();
    document.getElementById('statPendingDevices').textContent = (res.pending_devices || 0).toLocaleString();
    document.getElementById('statFlagged').textContent = (res.flagged_logs || 0).toLocaleString();

    // render charts — fetch data
    const entryData = await api('chart_entry_data.php');
    const deviceData = await api('chart_device_data.php');

    // Entry chart
    if (!entryChart) {
      const cHTML = `<div class="card"><h3>Entry & Exit Overview</h3><canvas id="entryChart" height="130"></canvas></div>
        <div class="card"><h3>Device Registration Trends</h3><canvas id="deviceChart" height="130"></canvas></div>`;
      mainEl.insertAdjacentHTML('beforeend', cHTML);
      const entryCtx = document.getElementById('entryChart').getContext('2d');
      const deviceCtx = document.getElementById('deviceChart').getContext('2d');
      entryChart = new Chart(entryCtx, {
        type: 'line',
        data: {
          labels: entryData.labels,
          datasets: [
            { label: 'Entries', data: entryData.entries, borderColor: '#0f62fe', backgroundColor: 'rgba(15,98,254,0.1)', tension: 0.4, fill: true },
            { label: 'Exits', data: entryData.exits, borderColor: '#b91c1c', backgroundColor: 'rgba(185,28,28,0.1)', tension: 0.4, fill: true }
          ]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom' }}, scales: { y: { beginAtZero: true } } }
      });

      deviceChart = new Chart(deviceCtx, {
        type: 'bar',
        data: { labels: deviceData.labels, datasets: [{ label: 'Registered Devices', data: deviceData.values, backgroundColor: '#0f62fe' }] },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
      });
    } else {
      entryChart.data.labels = entryData.labels;
      entryChart.data.datasets[0].data = entryData.entries;
      entryChart.data.datasets[1].data = entryData.exits;
      entryChart.update();
      deviceChart.data.labels = deviceData.labels;
      deviceChart.data.datasets[0].data = deviceData.values;
      deviceChart.update();
    }

  } catch (err) {
    console.error('Stats error', err);
  }
}

// ---------- UTIL ----------
function escapeHtml(s) {
  if (!s && s !== 0) return '';
  return String(s).replace(/[&<>"'`=\/]/g, function (c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','/':'&#x2F;','`':'&#x60;','=':'&#x3D;'}[c];
  });
}

// initial load
checkSession().then(() => {
  renderPage('entry');
  fetchAndRenderStats();
});
