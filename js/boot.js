
// ---------- Init ----------
setNavCounts();

// Enter key on login form
document.getElementById('login-password').addEventListener('keypress', e => {
  if (e.key === 'Enter') attemptLogin();
});
document.getElementById('login-username').addEventListener('keypress', e => {
  if (e.key === 'Enter') document.getElementById('login-password').focus();
});

// Try restoring session
const restored = loadSession();
const restoredMember = loadMemberSession();
if (restored) {
  currentUser = restored;
  enterApp();
} else if (restoredMember) {
  currentMember = restoredMember;
  enterMemberPortal();
} else {
  // No session — show the public home (news feed landing)
  document.getElementById('main-app').style.display = 'none';
  document.getElementById('member-app').style.display = 'none';
  document.getElementById('login-screen').style.display = 'none';
  if (typeof showHome === 'function') showHome();
}

// Member login form: Enter key
const mLoginPass = document.getElementById('login-password-member');
const mLoginUser = document.getElementById('login-username-member');
if (mLoginPass) mLoginPass.addEventListener('keypress', e => { if (e.key === 'Enter') attemptMemberLogin(); });
if (mLoginUser) mLoginUser.addEventListener('keypress', e => { if (e.key === 'Enter') document.getElementById('login-password-member').focus(); });

window.addEventListener('hashchange', () => {
  const r = window.location.hash.replace('#/', '');
  if (currentUser && routes[r]) { navigate(r); return; }
  if (currentMember && memberRoutes[r]) { memberNavigate(r); return; }
});

// expose auth + shared helpers (operator/member modules expose their own handlers)
window.attemptLogin = attemptLogin;
window.quickLogin = quickLogin;
window.logout = logout;
window.db = db;
window.navigate = navigate;
window.closeModal = closeModal;
window.setNavCounts = setNavCounts;

// ---------- Mobile sidebar drawer ----------
function toggleSidebar() {
  var overlay = document.getElementById('sidebar-overlay');
  var sidebar = document.querySelector('.sidebar');
  if (overlay) overlay.classList.toggle('active');
  if (sidebar) sidebar.classList.toggle('open');
}
function closeSidebar() {
  var overlay = document.getElementById('sidebar-overlay');
  var sidebar = document.querySelector('.sidebar');
  if (overlay) overlay.classList.remove('active');
  if (sidebar) sidebar.classList.remove('open');
}
document.querySelectorAll('.nav-item').forEach(function(el) {
  el.addEventListener('click', closeSidebar);
});
window.toggleSidebar = toggleSidebar;
window.closeSidebar = closeSidebar;

function toggleMemberSidebar() {
  var overlay = document.getElementById('member-sidebar-overlay');
  var sidebar = document.querySelector('.member-sidebar');
  if (overlay) overlay.classList.toggle('active');
  if (sidebar) sidebar.classList.toggle('open');
}
function closeMemberSidebar() {
  var overlay = document.getElementById('member-sidebar-overlay');
  var sidebar = document.querySelector('.member-sidebar');
  if (overlay) overlay.classList.remove('active');
  if (sidebar) sidebar.classList.remove('open');
}
document.querySelectorAll('.member-nav-item').forEach(function(el) {
  el.addEventListener('click', closeMemberSidebar);
});
window.toggleMemberSidebar = toggleMemberSidebar;
window.closeMemberSidebar = closeMemberSidebar;

