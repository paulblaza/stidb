// SmartTap - script.js
// Complete front-end logic for NFC-based Security Log System (prototype)

// ------------------- Mock Data -------------------
const mock = {
  users: [
    { id: 1, username: 'admin', full_name: 'System Admin', role: 'admin' },
    { id: 2, username: 'teacher1', full_name: 'Mrs. Reyes', role: 'teacher' },
    { id: 3, username: 'guard1', full_name: 'Mr. Santos', role: 'security' }
  ],
  students: [
    { id: 1, student_number: 'SHS2025-001', full_name: 'Juan Dela Cruz', grade: '11', section: 'STEM', nfc_tag: '04A1B2C3', parent_phone: '09171234567' },
    { id: 2, student_number: 'SHS2025-002', full_name: 'Maria Clara', grade: '12', section: 'HUMSS', nfc_tag: '04D4E5F6', parent_phone: '09179876543' }
  ],
  devices: [
    { id: 'gate-1', label: 'Main Gate Reader', location: 'Main Gate', last_seen: null }
  ],
  logs: [
    { id: 101, student_id: 1, student_number: 'SHS2025-001', student_name: 'Juan Dela Cruz', device_id: 'gate-1', direction: 'in', timestamp: '2025-07-17 07:52:31' },
    { id: 102, student_id: 2, student_number: 'SHS2025-002', student_name: 'Maria Clara', device_id: 'gate-1', direction: 'in', timestamp: '2025-07-17 07:55:12' }
  ]
};

// ------------------- State -------------------
let state = {
  role: 'security',
  currentUser: null
};

const menuEl = document.getElementById('menu');
const mainEl = document.getElementById('main');
const roleSwitch = document.getElementById('roleSwitch');
const currentRoleLabel = document.getElementById('currentRoleLabel');

// ------------------- Utility -------------------
function nowStr() {
  const d = new Date();
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

// ------------------- Navigation -------------------
menuEl.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (!li) return;
  [...menuEl.querySelectorAll('li')].forEach(x => x.classList.remove('active'));
  li.classList.add('active');
  renderPage(li.dataset.page);
});

roleSwitch.addEventListener('change', () => {
  state.role = roleSwitch.value;
  currentRoleLabel.innerHTML = `Role: <strong>${state.role}</strong>`;
  const usersLi = menuEl.querySelector('li[data-page="users"]');
  usersLi.style.display = (state.role === 'admin') ? 'block' : 'none';
  if (document.querySelector('li.active').dataset.page === 'users' && state.role !== 'admin') {
    document.querySelector('li[data-page="entry"]').click();
  }
});

renderPage('entry');

// ------------------- Page Routing -------------------
function renderPage(name) {
  if (name === 'entry') renderEntry();
  if (name === 'students') renderStudents();
  if (name === 'devices') renderDevices();
  if (name === 'logs') renderLogs();
  if (name === 'users') renderUsers();
}

// ------------------- Entry Page -------------------
function renderEntry() {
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

function findStudent(id) {
  return mock.students.find(s =>
    s.student_number === id ||
    s.nfc_tag === id ||
    String(s.id) === id
  );
}

function doScan(direction) {
  const input = document.getElementById('scanInput').value.trim();
  if (!input) { alert('Enter a student number or NFC tag'); return; }
  const s = findStudent(input);
  const log = {
    id: Date.now(),
    student_id: s ? s.id : null,
    student_number: s ? s.student_number : input,
    student_name: s ? s.full_name : 'Unknown',
    device_id: 'gate-1',
    direction,
    timestamp: nowStr()
  };
  mock.logs.unshift(log);
  document.getElementById('scanResult').innerHTML = `
    <strong>${log.student_name}</strong><div class="small muted">${log.timestamp}</div>
    <div class="${direction === 'in' ? 'status-in' : 'status-out'}">${direction.toUpperCase()}</div>`;
  refreshRecent();
}

function refreshRecent() {
  const el = document.getElementById('recentList');
  if (!el) return;
  el.innerHTML = mock.logs.slice(0, 5)
    .map(l => `<div><strong>${l.student_name}</strong> <span class="small muted">${l.timestamp}</span> - <span class="${l.direction === 'in' ? 'status-in' : 'status-out'}">${l.direction}</span></div>`)
    .join('');
}

// ------------------- Students Page -------------------
function renderStudents() {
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

function renderStudentsTable() {
  const q = (document.getElementById('studentSearch')?.value || '').toLowerCase();
  const list = mock.students.filter(s => s.full_name.toLowerCase().includes(q) || s.student_number.toLowerCase().includes(q));
  document.getElementById('studentsTable').innerHTML = `
    <table>
      <thead><tr><th>Student #</th><th>Name</th><th>Grade</th><th>Section</th><th>Action</th></tr></thead>
      <tbody>
        ${list.map(s => `
          <tr>
            <td>${s.student_number}</td>
            <td>${s.full_name}</td>
            <td>${s.grade}</td>
            <td>${s.section}</td>
            <td><button class="btn-ghost" onclick="editStudent(${s.id})">Edit</button>
                <button class="btn-ghost" onclick="deleteStudent(${s.id})">Delete</button></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function addStudent() {
  const name = prompt('Full Name:');
  const number = prompt('Student Number:');
  if (!name || !number) return;
  const id = mock.students.length ? Math.max(...mock.students.map(s => s.id)) + 1 : 1;
  mock.students.push({ id, student_number: number, full_name: name, grade: '', section: '' });
  renderStudentsTable();
}

function editStudent(id) {
  const s = mock.students.find(x => x.id === id);
  if (!s) return;
  const name = prompt('Edit name:', s.full_name);
  const number = prompt('Edit student number:', s.student_number);
  if (name && number) {
    s.full_name = name;
    s.student_number = number;
  }
  renderStudentsTable();
}

function deleteStudent(id) {
  if (!confirm('Delete this student?')) return;
  mock.students = mock.students.filter(s => s.id !== id);
  renderStudentsTable();
}

// ------------------- Devices Page -------------------
function renderDevices() {
  mainEl.innerHTML = `
    <h3>Devices</h3>
    <button id="addDeviceBtn">Register Device</button>
    <div id="devicesList" class="card" style="margin-top:8px"></div>`;
  document.getElementById('addDeviceBtn').addEventListener('click', () => {
    const id = prompt('Device ID:');
    const label = prompt('Label:', 'New NFC Reader');
    if (!id) return;
    mock.devices.push({ id, label, location: 'Unknown', last_seen: null });
    renderDevicesList();
  });
  renderDevicesList();
}

function renderDevicesList() {
  document.getElementById('devicesList').innerHTML =
    `<ul>${mock.devices.map(d => `<li><strong>${d.label}</strong> — ${d.id} • ${d.location}</li>`).join('')}</ul>`;
}

// ------------------- Logs Page -------------------
function renderLogs() {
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

function renderLogsTable() {
  const q = (document.getElementById('filterName')?.value || '').toLowerCase();
  const dir = document.getElementById('filterDirection')?.value || '';
  let rows = mock.logs;
  if (q) rows = rows.filter(r => (r.student_name || '').toLowerCase().includes(q) || (r.student_number || '').toLowerCase().includes(q));
  if (dir) rows = rows.filter(r => r.direction === dir);
  document.getElementById('logsTable').innerHTML = `
    <table>
      <thead><tr><th>Time</th><th>Student</th><th>Device</th><th>Direction</th></tr></thead>
      <tbody>${rows.map(r => `<tr>
        <td>${r.timestamp}</td>
        <td>${r.student_name}<div class="small muted">${r.student_number}</div></td>
        <td>${r.device_id}</td>
        <td class="${r.direction === 'in' ? 'status-in' : 'status-out'}">${r.direction}</td>
      </tr>`).join('')}</tbody>
    </table>`;
}

// ------------------- Users Page (Admin Only) -------------------
function renderUsers() {
  if (state.role !== 'admin') {
    mainEl.innerHTML = '<div class="small muted">Admins only.</div>';
    return;
  }
  mainEl.innerHTML = `
    <h3>User Management</h3>
    <button id="addUserBtn">Add User</button>
    <div id="usersList" class="card" style="margin-top:8px"></div>`;
  document.getElementById('addUserBtn').addEventListener('click', addUser);
  renderUsersList();
}

function renderUsersList() {
  document.getElementById('usersList').innerHTML =
    `<ul>${mock.users.map(u => `<li>${u.username} • ${u.role} 
      <button class="btn-ghost" onclick="removeUser(${u.id})" style="float:right">Remove</button></li>`).join('')}</ul>`;
}

function addUser() {
  const username = prompt('Username:');
  const role = prompt('Role (admin/teacher/security):', 'security');
  if (!username) return;
  const id = mock.users.length ? Math.max(...mock.users.map(u => u.id)) + 1 : 1;
  mock.users.push({ id, username, full_name: username, role });
  renderUsersList();
}

function removeUser(id) {
  if (!confirm('Remove this user?')) return;
  mock.users = mock.users.filter(u => u.id !== id);
  renderUsersList();
}

// ------------------- Login Modal -------------------
document.getElementById('openLogin').addEventListener('click', () => document.getElementById('loginOverlay').style.display = 'flex');
document.getElementById('closeLogin').addEventListener('click', () => document.getElementById('loginOverlay').style.display = 'none');
document.getElementById('loginBtn').addEventListener('click', () => {
  const u = document.getElementById('loginUser').value.trim();
  if (!u) { alert('Enter username'); return; }
  const user = mock.users.find(x => x.username === u) || { username: u, role: 'security' };
  state.currentUser = user;
  alert(`Signed in as ${user.username} (${user.role})`);
  roleSwitch.value = user.role;
  roleSwitch.dispatchEvent(new Event('change'));
  document.getElementById('loginOverlay').style.display = 'none';
});

// ------------------- Expose to window (for inline onclick) -------------------
window.editStudent = editStudent;
window.deleteStudent = deleteStudent;
window.removeUser = removeUser;


// -------------------------------
// Auto Check-In / Check-Out hook
// (appended - does not remove or change existing code)
// -------------------------------
(function(){
  // safety: only run if scanInput exists
  function getInputEl() {
    return document.getElementById('scanInput');
  }

  // Wait until scanInput is available in DOM (renderEntry may not have run immediately)
  function waitForInputAndAttach(retries = 20, interval = 100) {
    const input = getInputEl();
    if (input) {
      attachAutoHook(input);
      return;
    }
    if (retries <= 0) return;
    setTimeout(() => waitForInputAndAttach(retries - 1, interval), interval);
  }

  function attachAutoHook(input) {
    let debounceTimer = null;

    // Determine direction based on most recent log for that student,
    // then call your existing doScan(direction) which uses the scanInput value.
    function autoTrigger() {
      const val = input.value.trim();
      if (!val) return;

      // Use findStudent() from existing script
      const s = typeof findStudent === 'function' ? findStudent(val) : null;

      // find most recent log for this student (mock.logs is used in your app)
      let lastLog = null;
      if (Array.isArray(mock && mock.logs ? mock.logs : [])) {
        lastLog = mock.logs.find(l => s && l.student_id === s.id);
      } else if (Array.isArray(window.localLogs)) {
        lastLog = localLogs.find(l => s && l.student_id === s.id);
      }

      // If no last log or last was OUT => check IN. If last was IN => check OUT.
      const direction = (!lastLog || lastLog.direction === 'out') ? 'in' : 'out';

      // Call existing function you already have (doScan(direction))
      try {
        if (typeof doScan === 'function') {
          doScan(direction);
        } else if (typeof doScanAuto === 'function') {
          doScanAuto();
        } else {
          console.error('Auto-scan: no doScan or doScanAuto function found.');
        }
      } catch (err) {
        console.error('Auto-scan: failed to call scan function', err);
      }

      // clear input so next scan is ready (this does not remove or alter other elements)
      input.value = '';
    }

    // trigger on Enter key (typical for keyboard/nfc input)
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(debounceTimer);
        autoTrigger();
      }
    });

    // trigger after a short pause (useful when reader pastes tag)
    input.addEventListener('input', function() {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (input.value.trim().length >= 3) autoTrigger();
      }, 400); // 400ms debounce
    });

    // If your RFID reader pastes the tag, also listen for paste events
    input.addEventListener('paste', function() {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (input.value.trim().length) autoTrigger();
      }, 200);
    });
  }

  // Start waiting for the input element (useful on SPA or delayed render)
  waitForInputAndAttach();
})();
