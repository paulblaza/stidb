<?php
// index.php
session_start();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>SmartTap — NFC Security Log</title>
  <link rel="stylesheet" href="login.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <script src="Chart.js"></script> <!-- keep your Chart.js wrapper -->
</head>
<body>
  <div class="app">
    <div class="theme-toggle" id="themeToggle">
      <i class="fa-solid fa-sun"></i>
      <span>Light</span>
    </div>

    <header>
      <h1>SmartTap — NFC Security Log</h1>
      <div class="top-controls">
        <div class="small" id="currentRoleLabel">Role: <strong id="currentRoleText">Guest</strong></div>
        <select id="roleSwitch" class="small" title="Switch role">
          <option value="security">Security</option>
          <option value="teacher">Teacher</option>
          <option value="admin">Admin</option>
        </select>
        <button id="openLogin">Login</button>
        <button id="logoutBtn" style="display:none">Logout</button>
      </div>
    </header>

    <div class="layout">
      <aside class="sidebar card">
        <ul class="menu" id="menu">
          <li data-page="entry" class="active">Security Entry</li>
          <li data-page="students">Students</li>
          <li data-page="devices">Devices</li>
          <li data-page="logs">Logs</li>
          <li data-page="users" data-admin-only="true" style="display:none">User Management</li>
        </ul>
        <div style="margin-top:12px" class="small">Prototype notes</div>
        <div class="muted small" style="margin-top:6px"></div>
      </aside>

      <main id="main" class="card">
        <!-- content rendered by app.js -->
      </main>
    </div>

    <footer>
      SmartTap — NFC Security Log &middot; Backend PHP + MySQL
    </footer>
  </div>

  <!-- Login modal -->
  <div id="loginOverlay" class="overlay" style="display:none">
    <div class="login-box">
      <h3>Sign in</h3>
      <div class="small muted">Use your system username/password</div>
      <input id="loginUser" type="text" placeholder="Username" />
      <input id="loginPass" type="password" placeholder="Password" />
      <div style="display:flex;gap:8px;margin-top:12px">
        <button id="loginBtn">Sign in</button>
        <button class="btn-ghost" id="closeLogin">Cancel</button>
      </div>
      <div id="loginError" style="color: #b91c1c; margin-top:8px; display:none"></div>
    </div>
  </div>

<script src="app.js"></script>
</body>
</html>
