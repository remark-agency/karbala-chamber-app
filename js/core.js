// ---------- Authentication & Roles ----------
const SESSION_KEY = 'kcc_session_v1';
let currentUser = null;

// Single monitoring/management role: the operator (لوحة المراقبة)
const ROLE_LABELS = {
  operator: 'لوحة المراقبة'
};
const ROLE_ICONS = {
  operator: '📊'
};

// The operator has full access (monitor + manage). Kept as a wildcard so can() passes everywhere.
const ROLE_PERMS = {
  operator: ['*']
};

function can(action) {
  if (!currentUser) return false;
  const perms = ROLE_PERMS[currentUser.role] || [];
  return perms.includes('*') || perms.includes(action);
}

function loadSession() {
  try {
    const s = localStorage.getItem(SESSION_KEY);
    if (!s) return null;
    const { userId } = JSON.parse(s);
    return db.users.find(u => u.userId === userId && u.isActive) || null;
  } catch(e) { return null; }
}

function saveSession(u) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: u.userId, at: Date.now() }));
}

function clearSession() { localStorage.removeItem(SESSION_KEY); }

// ---------- Fees & Payments ----------
function createFee(type, description, entityType, entityName, customAmount) {
  const cfg = db.feeConfig[type];
  if (!cfg && customAmount == null) return null;
  const fee = {
    feeId: 'f-' + Math.random().toString(36).slice(2, 8),
    type,
    description,
    amount: customAmount != null ? customAmount : cfg.amount,
    entityType: entityType || 'service',
    entityName: entityName || '—',
    status: 'unpaid',
    createdBy: currentUser ? currentUser.userId : 'system',
    createdAt: new Date().toISOString(),
    paidBy: null, paidAt: null, receiptNumber: null, paymentMethod: null
  };
  db.fees.push(fee);
  saveData();
  return fee;
}

function getFeeStats() {
  const fees = db.fees || [];
  const today = todayISO();
  const monthStart = today.slice(0, 7) + '-01';
  const unpaid = fees.filter(f => f.status === 'unpaid');
  const paidToday = fees.filter(f => f.status === 'paid' && f.paidAt && f.paidAt.slice(0,10) === today);
  const paidMonth = fees.filter(f => f.status === 'paid' && f.paidAt && f.paidAt.slice(0,10) >= monthStart);
  return {
    unpaidCount: unpaid.length,
    unpaidTotal: unpaid.reduce((s, f) => s + f.amount, 0),
    paidTodayCount: paidToday.length,
    paidTodayTotal: paidToday.reduce((s, f) => s + f.amount, 0),
    paidMonthCount: paidMonth.length,
    paidMonthTotal: paidMonth.reduce((s, f) => s + f.amount, 0),
    totalCollected: fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amount, 0)
  };
}

function logActivity(action, target, type='info') {
  if (!currentUser) return;
  db.activityLog.unshift({
    id: uid(), userId: currentUser.userId, userName: currentUser.fullName,
    action, target, type, timestamp: new Date().toISOString()
  });
  // Keep only last 500 entries
  if (db.activityLog.length > 500) db.activityLog = db.activityLog.slice(0, 500);
  saveData();
}

function attemptLogin() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');

  const u = db.users.find(x => x.username === username && x.password === password && x.isActive);
  if (!u) {
    errEl.textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة، أو الحساب معطّل';
    errEl.classList.add('show');
    return;
  }
  errEl.classList.remove('show');
  u.lastLogin = new Date().toISOString();
  saveData();
  currentUser = u;
  saveSession(u);
  logActivity('تسجيل دخول', u.fullName, 'login');
  enterApp();
}

function quickLogin(username, password) {
  document.getElementById('login-username').value = username;
  document.getElementById('login-password').value = password;
  attemptLogin();
}

function logout() {
  if (currentUser) logActivity('تسجيل خروج', currentUser.fullName, 'logout');
  currentUser = null;
  clearSession();
  document.getElementById('main-app').style.display = 'none';
  const u = document.getElementById('login-username'); if (u) u.value = '';
  const p = document.getElementById('login-password'); if (p) p.value = '';
  window.location.hash = '';
  if (typeof showHome === 'function') showHome();
  else document.getElementById('login-screen').style.display = 'flex';
}

function enterApp() {
  document.getElementById('login-screen').style.display = 'none';
  const home = document.getElementById('home-app'); if (home) home.style.display = 'none';
  document.getElementById('main-app').style.display = 'grid';
  applyRolePermissions();
  setNavCounts();
  const hashRoute = (window.location.hash.replace('#/', '') || 'dashboard');
  navigate(routes[hashRoute] ? hashRoute : 'dashboard');
}

function applyRolePermissions() {
  // Update topbar user chip
  const initial = currentUser.fullName.trim().charAt(0);
  document.getElementById('user-avatar').textContent = initial;
  document.getElementById('user-avatar').style.background = `linear-gradient(135deg, ${currentUser.avatarColor}, ${currentUser.avatarColor}cc)`;
  document.getElementById('user-name').textContent = currentUser.fullName;
  document.getElementById('user-role-badge').innerHTML = `<span class="role-badge role-${currentUser.role}">${ROLE_ICONS[currentUser.role]} ${ROLE_LABELS[currentUser.role]}</span>`;
  // Operator has full access — nav is a single role, no per-item gating needed.
}

// ============================================================
// ================ MEMBER PORTAL AUTHENTICATION ==============
// ============================================================
const MEMBER_SESSION_KEY = 'kcc_member_session_v1';
let currentMember = null;

function loadMemberSession() {
  try {
    const s = localStorage.getItem(MEMBER_SESSION_KEY);
    if (!s) return null;
    const { memberId } = JSON.parse(s);
    return (db.members || []).find(m => m.memberId === memberId && m.isActive) || null;
  } catch(e) { return null; }
}
function saveMemberSession(m) {
  localStorage.setItem(MEMBER_SESSION_KEY, JSON.stringify({ memberId: m.memberId, at: Date.now() }));
}
function clearMemberSession() { localStorage.removeItem(MEMBER_SESSION_KEY); }

function logMemberActivity(action, target) {
  if (!currentMember) return;
  if (!db.activityLog) db.activityLog = [];
  db.activityLog.unshift({
    id: uid(), userId: currentMember.memberId, userName: currentMember.fullName,
    action, target, type: 'member', timestamp: new Date().toISOString()
  });
  if (db.activityLog.length > 500) db.activityLog = db.activityLog.slice(0, 500);
  saveData();
}

function switchLoginTab(tab) {
  const staffTab   = document.querySelector('.login-tab[data-tab="staff"]');
  const memberTab  = document.querySelector('.login-tab[data-tab="member"]');
  const staffPanel = document.getElementById('staff-login-panel');
  const memberPanel= document.getElementById('member-login-panel');
  const errEl      = document.getElementById('login-error');
  if (errEl) errEl.classList.remove('show');
  if (tab === 'member') {
    staffTab.classList.remove('active'); memberTab.classList.add('active');
    staffPanel.style.display = 'none';   memberPanel.style.display = '';
  } else {
    memberTab.classList.remove('active'); staffTab.classList.add('active');
    memberPanel.style.display = 'none';   staffPanel.style.display = '';
  }
}

function attemptMemberLogin() {
  const username = document.getElementById('login-username-member').value.trim();
  const password = document.getElementById('login-password-member').value;
  const errEl = document.getElementById('login-error');
  const m = (db.members || []).find(x => x.username === username && x.password === password && x.isActive);
  if (!m) {
    errEl.textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة';
    errEl.classList.add('show');
    return;
  }
  errEl.classList.remove('show');
  currentMember = m;
  saveMemberSession(m);
  logMemberActivity('تسجيل دخول عضو', m.fullName);
  enterMemberPortal();
}

function quickMemberLogin(u, p) {
  document.getElementById('login-username-member').value = u;
  document.getElementById('login-password-member').value = p;
  attemptMemberLogin();
}

function memberLogout() {
  if (currentMember) logMemberActivity('تسجيل خروج عضو', currentMember.fullName);
  currentMember = null;
  clearMemberSession();
  document.getElementById('member-app').style.display = 'none';
  document.getElementById('main-app').style.display = 'none';
  const u = document.getElementById('login-username-member'); if (u) u.value = '';
  const p = document.getElementById('login-password-member'); if (p) p.value = '';
  window.location.hash = '';
  if (typeof showHome === 'function') showHome();
  else document.getElementById('login-screen').style.display = 'flex';
}

function enterMemberPortal() {
  document.getElementById('login-screen').style.display = 'none';
  const home = document.getElementById('home-app'); if (home) home.style.display = 'none';
  document.getElementById('main-app').style.display = 'none';
  document.getElementById('member-app').style.display = 'grid';
  // Set avatar/name
  const initial = currentMember.fullName.trim().charAt(0);
  const av = document.getElementById('member-avatar');
  av.textContent = initial;
  av.style.background = `linear-gradient(135deg, ${currentMember.avatarColor}, ${currentMember.avatarColor}cc)`;
  document.getElementById('member-name').textContent = currentMember.fullName;
  const hashRoute = (window.location.hash.replace('#/', '') || 'member-home');
  memberNavigate(memberRoutes[hashRoute] ? hashRoute : 'member-home');
}

function openMemberRegistration() {
  const body = `
    <div class="form-section">
      <div class="form-section-title">إنشاء حساب عضو / مستثمر جديد</div>
      <div class="form-grid">
        <div class="field"><label>الاسم الكامل</label><input class="input" id="reg-fullName" placeholder="مثال: علي أحمد الجبوري"></div>
        <div class="field"><label>اسم المستخدم</label><input class="input" id="reg-username" placeholder="بالحروف الإنكليزية"></div>
        <div class="field"><label>كلمة المرور</label><input class="input" id="reg-password" type="password" placeholder="6 خانات فأكثر"></div>
        <div class="field"><label>رقم الهاتف</label><input class="input" id="reg-phone" placeholder="07XXXXXXXXX"></div>
        <div class="field"><label>البريد الإلكتروني</label><input class="input" id="reg-email" placeholder="you@example.com"></div>
        <div class="field field-full"><label>اسم النشاط / الشركة</label><input class="input" id="reg-businessName" placeholder="مثال: مؤسسة النور للتجارة"></div>
      </div>
    </div>
  `;
  openModal('تسجيل عضو جديد', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="registerMember()">إنشاء الحساب</button>
  `);
}

function registerMember() {
  const data = {
    fullName: document.getElementById('reg-fullName').value.trim(),
    username: document.getElementById('reg-username').value.trim(),
    password: document.getElementById('reg-password').value,
    phone: document.getElementById('reg-phone').value.trim(),
    email: document.getElementById('reg-email').value.trim(),
    businessName: document.getElementById('reg-businessName').value.trim(),
  };
  if (!data.fullName || !data.username || !data.password) {
    toast('الرجاء تعبئة الاسم واسم المستخدم وكلمة المرور', 'error');
    return;
  }
  if (data.password.length < 6) { toast('كلمة المرور 6 خانات على الأقل', 'error'); return; }
  if ((db.members || []).some(m => m.username === data.username)) {
    toast('اسم المستخدم محجوز، جرّب اسماً آخر', 'error'); return;
  }
  const colors = ['#1a4376','#a0353a','#2d6e4e','#b58837','#213c27','#192a4a','#8a6e2c'];
  const newMember = {
    memberId: 'm-' + Math.random().toString(36).slice(2, 8),
    username: data.username, password: data.password,
    fullName: data.fullName, phone: data.phone, email: data.email,
    businessName: data.businessName,
    joinedAt: todayISO(), isActive: true,
    avatarColor: colors[Math.floor(Math.random() * colors.length)]
  };
  if (!db.members) db.members = [];
  db.members.push(newMember);
  saveData();
  closeModal();
  currentMember = newMember;
  saveMemberSession(newMember);
  logMemberActivity('تسجيل عضو جديد', newMember.fullName);
  toast('تم إنشاء حسابك بنجاح، أهلاً بك!', 'success');
  enterMemberPortal();
}

// ---------- Utils ----------
function $(sel) { return document.querySelector(sel); }
function $$(sel) { return [...document.querySelectorAll(sel)]; }
function escapeHtml(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function getCategoryName(id) { const c = db.categories.find(x => x.categoryId === id); return c ? c.nameAr : id; }
function formatNumber(n) { return new Intl.NumberFormat('ar-IQ').format(n); }
function formatDate(d) { if (!d) return '—'; return new Date(d).toLocaleDateString('ar-IQ', { year: 'numeric', month: 'long', day: 'numeric' }); }
function statusBadge(s) {
  const map = {
    'موافق': 'success', 'نشط': 'success', 'نشطة': 'success', 'محجوز': 'success',
    'قيد التدقيق': 'warning',
    'مرفوض': 'danger', 'منتهي': 'danger', 'منتهية': 'danger', 'معلّق': 'warning'
  };
  return `<span class="badge-pill badge-${map[s] || 'neutral'}">${s}</span>`;
}
function years() {
  const ys = new Set();
  db.merchants.forEach(m => m.registrationYear && ys.add(m.registrationYear));
  db.brokers.forEach(m => m.registrationYear && ys.add(m.registrationYear));
  db.companies.forEach(m => m.registrationYear && ys.add(m.registrationYear));
  return [...ys].sort((a,b)=>b-a);
}

function toast(msg, type='') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function openModal(title, bodyHtml, footerHtml = '') {
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = bodyHtml;
  $('#modal-footer').innerHTML = footerHtml;
  $('#modal').classList.add('active');
}
function closeModal() { $('#modal').classList.remove('active'); }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

function setPage(title, subtitle) {
  $('#page-title').textContent = title;
  $('#page-subtitle').textContent = subtitle;
}
function setNavCount(id, n) {
  const el = document.getElementById(id);
  if (el) el.textContent = n;
}
function setNavCounts() {
  const A = k => db[k] || [];
  setNavCount('nav-count-news', A('newsPosts').filter(p => p.status === 'published').length);
  setNavCount('nav-count-catalog', A('companyProfiles').filter(c => c.status === 'active').length);
  setNavCount('nav-count-inquiries', A('companyInquiries').filter(i => i.status === 'new').length);
  setNavCount('nav-count-events', A('events').filter(e => e.status === 'published').length);
  setNavCount('nav-count-participations', A('eventParticipations').filter(p => p.status === 'pending').length);
  setNavCount('nav-count-sponsorships', A('eventSponsorships').filter(s => s.status === 'pending').length);
  setNavCount('nav-count-opps', A('opportunities').filter(o => o.status === 'published').length);
  setNavCount('nav-count-oppapps', A('opportunityApplications').filter(a => a.status === 'pending').length);
  setNavCount('nav-count-courses', A('courses').filter(c => c.status === 'published').length);
  setNavCount('nav-count-courseregs', A('courseRegistrations').filter(r => r.status === 'registered').length);
  setNavCount('nav-count-export', A('originRequests').filter(r => r.status === 'pending' || r.status === 'processing').length);
  setNavCount('nav-count-support', A('complaints').filter(c => c.status === 'open' || c.status === 'in_progress').length);
  // Reused admin monitors
  setNavCount('nav-count-svc', A('serviceApplications').filter(a => a.status === 'pending' || a.status === 'in_review').length);
  setNavCount('nav-count-members', A('members').length);
  setNavCount('nav-count-projects', A('projects').length);
  setNavCount('nav-count-inv', A('investmentApplications').filter(i => i.status === 'pending').length);
}

// ---------- Router ----------
const routes = {};
function route(name, fn) { routes[name] = fn; }

function navigate(name) {
  if (!currentUser) return;
  // Searcher cannot access merchant/broker/company list directly — only via search
  // But we still let them navigate; the views themselves stay read-only because action buttons check can(...)
  $$('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.route === name));
  window.location.hash = '#/' + name;
  const fn = routes[name] || routes.dashboard;
  fn();
}
$$('.nav-item').forEach(el => el.addEventListener('click', () => navigate(el.dataset.route)));

// ---------- Views ----------

// DASHBOARD — dispatches to a role-specific renderer

// ---------- Shared status labels (services / investments / projects) ----------
function svcStatusLabel(s) {
  const map = {
    pending: 'قيد الانتظار', in_review: 'قيد المراجعة', assigned: 'مسند لمستشار',
    in_progress: 'قيد التنفيذ', completed: 'مكتمل', rejected: 'مرفوض'
  };
  return `<span class="badge-pill badge-${s}">${map[s] || s}</span>`;
}
function invStatusLabel(s) {
  const map = {
    pending: 'قيد المراجعة', shortlisted: 'قائمة قصيرة',
    accepted: 'مقبول', rejected: 'مرفوض'
  };
  return `<span class="badge-pill badge-${s}">${map[s] || s}</span>`;
}
function prjStatusLabel(s) {
  const map = { published: 'منشور', draft: 'مسودة', closed: 'مغلق' };
  return `<span class="badge-pill badge-${s}">${map[s] || s}</span>`;
}
function fmtIQD(n) {
  if (n == null || n === '') return '—';
  return formatNumber(Number(n)) + ' د.ع';
}
