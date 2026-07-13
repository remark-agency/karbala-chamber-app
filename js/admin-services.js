/* =========================================================
   إدارة طلبات الخدمات + إدارة الأعضاء — (admin only)
   admin-services.js
   ========================================================= */

// ---------- Local helpers (scoped to this module) ----------
const SVC_ADMIN_STATUSES = ['pending', 'in_review', 'assigned', 'in_progress', 'completed', 'rejected'];
const SVC_ADMIN_STATUS_AR = {
  pending: 'قيد الانتظار', in_review: 'قيد المراجعة', assigned: 'مسند',
  in_progress: 'قيد التنفيذ', completed: 'مكتمل', rejected: 'مرفوض'
};
const MEM_ADMIN_COLORS = ['#1a4376', '#a0353a', '#2d6e4e', '#b58837', '#213c27', '#192a4a'];

function svcAdminApps() { return db.serviceApplications || []; }
function memAdminList() { return db.members || []; }

function svcAdminCfg(type) {
  return (db.serviceConfig || {})[type] || { icon: '📄', label: type, feeLabel: '—', fee: 0 };
}

function svcAdminConsultantName(userId) {
  if (!userId) return null;
  const u = db.users.find(x => x.userId === userId);
  return u ? u.fullName : null;
}

// =========================================================
// 1) إدارة طلبات الخدمات — route('svc-requests')
// =========================================================
route('svc-requests', () => {
  if (!currentUser) { return; }
  const apps = svcAdminApps();
  setPage('إدارة طلبات الخدمات', `${apps.length} طلب خدمة مقدّم من الأعضاء — مراجعة، إسناد، ومتابعة`);

  const counts = {};
  SVC_ADMIN_STATUSES.forEach(s => counts[s] = apps.filter(a => a.status === s).length);

  const typeOpts = Object.entries(db.serviceConfig || {})
    .map(([k, v]) => `<option value="${k}">${v.icon} ${escapeHtml(v.label)}</option>`).join('');
  const statusOpts = SVC_ADMIN_STATUSES
    .map(s => `<option value="${s}">${SVC_ADMIN_STATUS_AR[s]}</option>`).join('');

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(6, 1fr);">
      <div class="stat-card"><div class="label">قيد الانتظار</div><div class="value">${counts.pending}</div><div class="hint">بانتظار المراجعة</div></div>
      <div class="stat-card"><div class="label">قيد المراجعة</div><div class="value">${counts.in_review}</div><div class="hint">تحت الدراسة</div></div>
      <div class="stat-card"><div class="label">مسند</div><div class="value">${counts.assigned}</div><div class="hint">لدى المستشارين</div></div>
      <div class="stat-card"><div class="label">قيد التنفيذ</div><div class="value">${counts.in_progress}</div><div class="hint">عمل جارٍ</div></div>
      <div class="stat-card stat-success"><div class="label">مكتمل</div><div class="value">${counts.completed}</div><div class="hint">أُنجز بنجاح</div></div>
      <div class="stat-card stat-decline"><div class="label">مرفوض</div><div class="value">${counts.rejected}</div><div class="hint">لم يُقبل</div></div>
    </div>

    <div class="panel">
      <div class="filter-bar">
        <div class="field"><label>بحث</label><input class="input" id="svcadm-q" placeholder="عنوان الطلب أو اسم العضو..." oninput="svcAdminRenderTable()"></div>
        <div class="field" style="min-width: 200px; flex: 0;"><label>نوع الخدمة</label>
          <select class="select" id="svcadm-type" onchange="svcAdminRenderTable()">
            <option value="">الكل</option>
            ${typeOpts}
          </select>
        </div>
        <div class="field" style="min-width: 170px; flex: 0;"><label>الحالة</label>
          <select class="select" id="svcadm-status" onchange="svcAdminRenderTable()">
            <option value="">الكل</option>
            ${statusOpts}
          </select>
        </div>
      </div>
      <div id="svcadm-wrap" class="panel-body no-padding"></div>
    </div>
  `;
  svcAdminRenderTable();
});

function svcAdminRenderTable() {
  const wrap = $('#svcadm-wrap');
  if (!wrap) return;
  const q = ($('#svcadm-q')?.value || '').toLowerCase();
  const typeF = $('#svcadm-type')?.value || '';
  const statusF = $('#svcadm-status')?.value || '';

  const filtered = svcAdminApps().filter(a => {
    if (typeF && a.type !== typeF) return false;
    if (statusF && a.status !== statusF) return false;
    if (q && !`${a.title} ${a.memberName}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (filtered.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">🛠️</div><div class="empty-title">لا طلبات مطابقة</div><div>جرّب تعديل الفلاتر أو البحث</div></div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="table">
      <thead>
        <tr>
          <th>العضو</th><th>النشاط التجاري</th><th>نوع الخدمة</th><th>عنوان الطلب</th>
          <th>الميزانية</th><th>المستشار المسند</th><th>الحالة</th><th>تاريخ التقديم</th><th>إجراءات</th>
        </tr>
      </thead>
      <tbody>
        ${filtered.map(a => {
          const cfg = svcAdminCfg(a.type);
          const member = memAdminList().find(m => m.memberId === a.memberId);
          const consultant = svcAdminConsultantName(a.assignedTo);
          return `
            <tr>
              <td><strong>${escapeHtml(a.memberName)}</strong></td>
              <td><span class="text-muted text-small">${escapeHtml(member?.businessName || '—')}</span></td>
              <td>${cfg.icon} ${escapeHtml(cfg.label)}</td>
              <td>${escapeHtml(a.title)}</td>
              <td>${a.budget ? `<strong style="color: var(--gold);">${fmtIQD(a.budget)}</strong>` : `<span class="text-muted text-small">${escapeHtml(cfg.feeLabel || '—')}</span>`}</td>
              <td>${consultant ? `🎓 ${escapeHtml(consultant)}` : '<span class="text-muted">غير مسند</span>'}</td>
              <td>${svcStatusLabel(a.status)}</td>
              <td><span class="text-small">${formatDate(a.createdAt)}</span></td>
              <td class="actions-cell">
                <button class="btn btn-primary btn-sm" onclick="svcAdminShowDetail('${a.appId}')">عرض وإجراء</button>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

function svcAdminShowDetail(appId) {
  const a = svcAdminApps().find(x => x.appId === appId);
  if (!a) return;
  const cfg = svcAdminCfg(a.type);
  const member = memAdminList().find(m => m.memberId === a.memberId);
  const consultantName = svcAdminConsultantName(a.assignedTo);
  a.notes = a.notes || [];

  const consultants = db.users.filter(u => u.role === 'consultant' && u.isActive);
  const consultantOpts = consultants.map(u => {
    const match = (u.specialties || []).includes(a.type);
    return `<option value="${u.userId}" ${a.assignedTo === u.userId ? 'selected' : ''}>${escapeHtml(u.fullName)} ${match ? '— ✓ مطابق للتخصص' : '— خارج التخصص'}</option>`;
  }).join('');

  const notesHtml = a.notes.length === 0
    ? `<div class="text-muted text-small" style="padding: 10px 0;">لا ملاحظات بعد — أضف أول ملاحظة للعضو أدناه.</div>`
    : a.notes.map(n => `
        <div class="log-row">
          <div class="log-icon">💬</div>
          <div class="log-content">
            <div class="log-action">${escapeHtml(n.text)}</div>
            <div class="log-meta">بواسطة <strong>${escapeHtml(n.byName || '—')}</strong></div>
          </div>
          <div class="log-time">${n.at ? new Date(n.at).toLocaleString('ar-IQ', { dateStyle: 'short', timeStyle: 'short' }) : ''}</div>
        </div>
      `).join('');

  const body = `
    <div class="form-section">
      <div class="form-section-title">${cfg.icon} ${escapeHtml(cfg.label)} — ${escapeHtml(a.title)}</div>
      <table class="receipt-table" style="width: 100%;">
        <tr><th>الوصف الكامل:</th><td>${escapeHtml(a.description)}</td></tr>
        <tr><th>الميزانية:</th><td>${a.budget ? fmtIQD(a.budget) : escapeHtml(cfg.feeLabel || 'غير محددة')}</td></tr>
        <tr><th>الحالة الحالية:</th><td>${svcStatusLabel(a.status)}</td></tr>
        <tr><th>المستشار المسند:</th><td>${consultantName ? '🎓 ' + escapeHtml(consultantName) : 'غير مسند'}</td></tr>
        <tr><th>تاريخ التقديم:</th><td>${formatDate(a.createdAt)}</td></tr>
        <tr><th>آخر تحديث:</th><td>${formatDate(a.updatedAt)}</td></tr>
      </table>
    </div>

    <div class="form-section">
      <div class="form-section-title">👤 بيانات العضو مقدّم الطلب</div>
      <table class="receipt-table" style="width: 100%;">
        <tr><th>الاسم:</th><td>${escapeHtml(a.memberName)}</td></tr>
        <tr><th>النشاط التجاري:</th><td>${escapeHtml(member?.businessName || '—')}</td></tr>
        <tr><th>الهاتف:</th><td dir="ltr" style="text-align: right;">${escapeHtml(member?.phone || '—')}</td></tr>
        <tr><th>البريد الإلكتروني:</th><td dir="ltr" style="text-align: right;">${escapeHtml(member?.email || '—')}</td></tr>
      </table>
    </div>

    <div class="form-section">
      <div class="form-section-title">⚙️ تغيير الحالة</div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <button class="btn btn-primary btn-sm" ${a.status === 'in_review' ? 'disabled' : ''} onclick="svcAdminSetStatus('${a.appId}', 'in_review')">🔎 قيد المراجعة</button>
        <button class="btn btn-danger btn-sm" ${a.status === 'rejected' ? 'disabled' : ''} onclick="svcAdminSetStatus('${a.appId}', 'rejected')">✗ رفض الطلب</button>
      </div>
    </div>

    <div class="form-section">
      <div class="form-section-title">🎓 إسناد لمستشار</div>
      ${consultants.length === 0 ? '<div class="text-muted">لا مستشارين نشطين في النظام</div>' : `
        <div class="form-grid">
          <div class="field"><label>اختر المستشار (✓ = تخصصه يطابق نوع الخدمة)</label>
            <select class="select" id="svcadm-assign">
              <option value="">— اختر مستشاراً —</option>
              ${consultantOpts}
            </select>
          </div>
          <div class="field" style="align-self: flex-end;">
            <button class="btn btn-gold" onclick="svcAdminAssign('${a.appId}')">إسناد الطلب ←</button>
          </div>
        </div>
      `}
    </div>

    <div class="form-section">
      <div class="form-section-title">💬 الملاحظات والمتابعة (${a.notes.length})</div>
      ${notesHtml}
      <div class="field" style="margin-top: 10px;">
        <label>إضافة ملاحظة للعضو</label>
        <textarea class="input" id="svcadm-note" rows="3" placeholder="اكتب ملاحظة تظهر للعضو في متابعة طلبه..."></textarea>
      </div>
      <button class="btn btn-primary btn-sm" style="margin-top: 8px;" onclick="svcAdminAddNote('${a.appId}')">+ إضافة الملاحظة</button>
    </div>
  `;

  openModal(`طلب خدمة — ${a.title}`, body, `
    <button class="btn btn-outline" onclick="closeModal()">إغلاق</button>
  `);
}

function svcAdminAfterMutation(appId, reopenModal = true) {
  saveData();
  setNavCounts();
  // Re-render the page beneath the modal (stats + table)
  if (routes['svc-requests'] && window.location.hash.replace('#/', '') === 'svc-requests') {
    routes['svc-requests']();
  }
  if (reopenModal) svcAdminShowDetail(appId);
}

function svcAdminSetStatus(appId, status) {
  const a = svcAdminApps().find(x => x.appId === appId);
  if (!a) return;
  if (status === 'rejected' && !confirm(`هل أنت متأكد من رفض طلب "${a.title}"؟ سيظهر الرفض للعضو ${a.memberName}.`)) return;
  a.status = status;
  a.updatedAt = new Date().toISOString();
  logActivity(status === 'rejected' ? 'رفض طلب خدمة' : 'تحويل طلب خدمة إلى قيد المراجعة', `${a.title} — ${a.memberName}`, status === 'rejected' ? 'reject' : 'edit');
  toast(status === 'rejected' ? 'تم رفض الطلب' : 'تم تحويل الطلب إلى قيد المراجعة', 'success');
  svcAdminAfterMutation(appId);
}

function svcAdminAssign(appId) {
  const a = svcAdminApps().find(x => x.appId === appId);
  if (!a) return;
  const sel = document.getElementById('svcadm-assign');
  const userId = sel ? sel.value : '';
  if (!userId) { toast('اختر مستشاراً أولاً', 'error'); return; }
  const consultant = db.users.find(u => u.userId === userId && u.role === 'consultant' && u.isActive);
  if (!consultant) { toast('المستشار غير متاح', 'error'); return; }
  a.assignedTo = userId;
  a.status = 'assigned';
  a.updatedAt = new Date().toISOString();
  logActivity('إسناد طلب خدمة لمستشار', `${a.title} ← ${consultant.fullName}`, 'approve');
  toast(`تم إسناد الطلب إلى ${consultant.fullName}`, 'success');
  svcAdminAfterMutation(appId);
}

function svcAdminAddNote(appId) {
  const a = svcAdminApps().find(x => x.appId === appId);
  if (!a) return;
  const ta = document.getElementById('svcadm-note');
  const text = ta ? ta.value.trim() : '';
  if (!text) { toast('اكتب نص الملاحظة أولاً', 'error'); return; }
  a.notes = a.notes || [];
  a.notes.push({
    id: uid(),
    by: currentUser.userId,
    byName: currentUser.fullName,
    text,
    at: new Date().toISOString()
  });
  a.updatedAt = new Date().toISOString();
  logActivity('إضافة ملاحظة على طلب خدمة', `${a.title} — ${a.memberName}`, 'edit');
  toast('تمت إضافة الملاحظة', 'success');
  svcAdminAfterMutation(appId);
}

// =========================================================
// 2) إدارة الأعضاء — route('members-admin')
// =========================================================
route('members-admin', () => {
  if (!currentUser) { return; }
  const members = memAdminList();
  setPage('إدارة الأعضاء', `${members.length} عضو مسجّل في بوابة الأعضاء والمستثمرين`);

  const active = members.filter(m => m.isActive).length;
  const suspended = members.length - active;
  const openReqs = svcAdminApps().filter(a => a.status !== 'completed' && a.status !== 'rejected').length;

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card"><div class="label">إجمالي الأعضاء</div><div class="value">${members.length}</div><div class="hint">حساب مسجّل</div></div>
      <div class="stat-card stat-success"><div class="label">نشط</div><div class="value">${active}</div><div class="hint">يمكنهم الدخول</div></div>
      <div class="stat-card stat-decline"><div class="label">موقوف</div><div class="value">${suspended}</div><div class="hint">دخول معطّل</div></div>
      <div class="stat-card"><div class="label">الطلبات المفتوحة</div><div class="value">${openReqs}</div><div class="hint">طلبات خدمة غير منجزة</div></div>
    </div>

    <div class="panel">
      <div class="filter-bar">
        <div class="field"><label>بحث</label><input class="input" id="memadm-q" placeholder="الاسم، اسم المستخدم، أو النشاط التجاري..." oninput="memAdminRenderTable()"></div>
        <button class="btn btn-gold" onclick="memAdminNewForm()">+ عضو جديد</button>
      </div>
      <div id="memadm-wrap" class="panel-body no-padding"></div>
    </div>
  `;
  memAdminRenderTable();
});

function memAdminRenderTable() {
  const wrap = $('#memadm-wrap');
  if (!wrap) return;
  const q = ($('#memadm-q')?.value || '').toLowerCase();
  const filtered = memAdminList().filter(m =>
    !q || `${m.fullName} ${m.username} ${m.businessName || ''}`.toLowerCase().includes(q)
  );

  if (filtered.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">👥</div><div class="empty-title">لا أعضاء مطابقين</div><div>جرّب بحثاً آخر أو أضف عضواً جديداً</div></div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="table">
      <thead>
        <tr>
          <th></th><th>الاسم</th><th>اسم المستخدم</th><th>النشاط التجاري</th><th>الهاتف</th>
          <th>تاريخ الانضمام</th><th>طلبات الخدمات</th><th>طلبات الاستثمار</th><th>الحالة</th><th>إجراءات</th>
        </tr>
      </thead>
      <tbody>
        ${filtered.map(m => {
          const svcCount = svcAdminApps().filter(a => a.memberId === m.memberId).length;
          const invCount = (db.investmentApplications || []).filter(i => i.memberId === m.memberId).length;
          const color = m.avatarColor || '#1a4376';
          return `
            <tr>
              <td><div class="user-row-avatar" style="width: 34px; height: 34px; font-size: 14px; background: linear-gradient(135deg, ${color}, ${color}cc);">${escapeHtml((m.fullName || '؟').trim().charAt(0))}</div></td>
              <td><strong>${escapeHtml(m.fullName)}</strong></td>
              <td><span class="id-cell" dir="ltr">@${escapeHtml(m.username)}</span></td>
              <td>${escapeHtml(m.businessName || '—')}</td>
              <td dir="ltr" style="text-align: right;">${escapeHtml(m.phone || '—')}</td>
              <td><span class="text-small">${formatDate(m.joinedAt)}</span></td>
              <td style="text-align: center;"><strong>${svcCount}</strong></td>
              <td style="text-align: center;"><strong>${invCount}</strong></td>
              <td>${m.isActive ? '<span class="badge-pill badge-success">نشط</span>' : '<span class="badge-pill badge-danger">موقوف</span>'}</td>
              <td class="actions-cell">
                <button class="btn btn-outline btn-sm" onclick="memAdminView('${m.memberId}')">عرض</button>
                <button class="btn btn-outline btn-sm" onclick="memAdminEditForm('${m.memberId}')">تعديل</button>
                <button class="btn btn-outline btn-sm" onclick="memAdminResetPwForm('${m.memberId}')">🔑 كلمة المرور</button>
                <button class="btn ${m.isActive ? 'btn-danger' : 'btn-primary'} btn-sm" onclick="memAdminToggle('${m.memberId}')">${m.isActive ? 'إيقاف' : 'تفعيل'}</button>
                <button class="btn btn-danger btn-sm" onclick="memAdminDelete('${m.memberId}')">🗑 حذف</button>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

function memAdminRefresh() {
  saveData();
  setNavCounts();
  if (routes['members-admin'] && window.location.hash.replace('#/', '') === 'members-admin') {
    routes['members-admin']();
  }
}

function memAdminView(memberId) {
  const m = memAdminList().find(x => x.memberId === memberId);
  if (!m) return;
  const svcApps = svcAdminApps().filter(a => a.memberId === memberId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const invApps = (db.investmentApplications || []).filter(i => i.memberId === memberId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const svcRows = svcApps.length === 0
    ? '<div class="text-muted text-small" style="padding: 8px 0;">لا طلبات خدمات</div>'
    : `<table class="table">
        <thead><tr><th>الخدمة</th><th>العنوان</th><th>الحالة</th><th>التاريخ</th></tr></thead>
        <tbody>${svcApps.map(a => {
          const cfg = svcAdminCfg(a.type);
          return `<tr>
            <td>${cfg.icon} ${escapeHtml(cfg.label)}</td>
            <td>${escapeHtml(a.title)}</td>
            <td>${svcStatusLabel(a.status)}</td>
            <td><span class="text-small">${formatDate(a.createdAt)}</span></td>
          </tr>`;
        }).join('')}</tbody>
      </table>`;

  const invRows = invApps.length === 0
    ? '<div class="text-muted text-small" style="padding: 8px 0;">لا طلبات استثمار</div>'
    : `<table class="table">
        <thead><tr><th>المشروع</th><th>المبلغ المقترح</th><th>الحالة</th><th>التاريخ</th></tr></thead>
        <tbody>${invApps.map(i => {
          const prj = (db.projects || []).find(p => p.projectId === i.projectId);
          return `<tr>
            <td>${escapeHtml(prj?.title || i.projectId)}</td>
            <td><strong style="color: var(--gold);">${fmtIQD(i.proposedAmount)}</strong></td>
            <td>${invStatusLabel(i.status)}</td>
            <td><span class="text-small">${formatDate(i.createdAt)}</span></td>
          </tr>`;
        }).join('')}</tbody>
      </table>`;

  const body = `
    <div class="form-section">
      <div class="form-section-title">👤 بيانات العضو</div>
      <table class="receipt-table" style="width: 100%;">
        <tr><th>الاسم الكامل:</th><td>${escapeHtml(m.fullName)}</td></tr>
        <tr><th>اسم المستخدم:</th><td dir="ltr" style="text-align: right;">@${escapeHtml(m.username)}</td></tr>
        <tr><th>النشاط التجاري:</th><td>${escapeHtml(m.businessName || '—')}</td></tr>
        <tr><th>الهاتف:</th><td dir="ltr" style="text-align: right;">${escapeHtml(m.phone || '—')}</td></tr>
        <tr><th>البريد الإلكتروني:</th><td dir="ltr" style="text-align: right;">${escapeHtml(m.email || '—')}</td></tr>
        <tr><th>تاريخ الانضمام:</th><td>${formatDate(m.joinedAt)}</td></tr>
        <tr><th>الحالة:</th><td>${m.isActive ? '<span class="badge-pill badge-success">نشط</span>' : '<span class="badge-pill badge-danger">موقوف</span>'}</td></tr>
      </table>
    </div>
    <div class="form-section">
      <div class="form-section-title">🛠️ طلبات الخدمات (${svcApps.length})</div>
      ${svcRows}
    </div>
    <div class="form-section">
      <div class="form-section-title">💼 طلبات الاستثمار (${invApps.length})</div>
      ${invRows}
    </div>
  `;
  openModal(`ملف العضو — ${m.fullName}`, body, `
    <button class="btn btn-outline" onclick="closeModal()">إغلاق</button>
    <button class="btn btn-primary" onclick="memAdminEditForm('${m.memberId}')">✏️ تعديل البيانات</button>
  `);
}

function memAdminEditForm(memberId) {
  const m = memAdminList().find(x => x.memberId === memberId);
  if (!m) return;
  const body = `
    <div class="form-section">
      <div class="form-section-title">تعديل بيانات العضو</div>
      <div class="form-grid">
        <div class="field"><label>الاسم الكامل *</label><input class="input" id="memadm-fullName" value="${escapeHtml(m.fullName)}"></div>
        <div class="field"><label>رقم الهاتف</label><input class="input" id="memadm-phone" value="${escapeHtml(m.phone || '')}"></div>
        <div class="field"><label>البريد الإلكتروني</label><input class="input" id="memadm-email" value="${escapeHtml(m.email || '')}"></div>
        <div class="field"><label>النشاط التجاري</label><input class="input" id="memadm-businessName" value="${escapeHtml(m.businessName || '')}"></div>
      </div>
      <div class="text-muted text-small" style="margin-top: 8px;">اسم المستخدم (@${escapeHtml(m.username)}) لا يمكن تغييره.</div>
    </div>
  `;
  openModal(`تعديل عضو — ${m.fullName}`, body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="memAdminSubmitEdit('${m.memberId}')">حفظ التعديلات</button>
  `);
}

function memAdminSubmitEdit(memberId) {
  const m = memAdminList().find(x => x.memberId === memberId);
  if (!m) return;
  const fullName = document.getElementById('memadm-fullName').value.trim();
  if (!fullName) { toast('الاسم الكامل مطلوب', 'error'); return; }
  m.fullName = fullName;
  m.phone = document.getElementById('memadm-phone').value.trim();
  m.email = document.getElementById('memadm-email').value.trim();
  m.businessName = document.getElementById('memadm-businessName').value.trim();
  // Keep denormalized member names in sync across applications
  svcAdminApps().forEach(a => { if (a.memberId === memberId) a.memberName = fullName; });
  (db.investmentApplications || []).forEach(i => { if (i.memberId === memberId) i.memberName = fullName; });
  logActivity('تعديل بيانات عضو', fullName, 'edit');
  closeModal();
  toast('تم حفظ تعديلات العضو', 'success');
  memAdminRefresh();
}

function memAdminResetPwForm(memberId) {
  const m = memAdminList().find(x => x.memberId === memberId);
  if (!m) return;
  const body = `
    <div class="form-section">
      <div class="form-section-title">إعادة تعيين كلمة مرور — ${escapeHtml(m.fullName)}</div>
      <div class="form-grid">
        <div class="field form-row-full"><label>كلمة المرور الجديدة * (6 خانات فأكثر)</label><input class="input" id="memadm-newpw" type="text" placeholder="حدد كلمة مرور جديدة"></div>
      </div>
      <div class="text-muted text-small" style="margin-top: 8px;">سيحتاج العضو لاستخدام كلمة المرور الجديدة في تسجيل الدخول القادم.</div>
    </div>
  `;
  openModal('إعادة تعيين كلمة المرور', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="memAdminSubmitResetPw('${m.memberId}')">🔑 تعيين كلمة المرور</button>
  `);
}

function memAdminSubmitResetPw(memberId) {
  const m = memAdminList().find(x => x.memberId === memberId);
  if (!m) return;
  const pw = document.getElementById('memadm-newpw').value;
  if (!pw || pw.length < 6) { toast('كلمة المرور 6 خانات على الأقل', 'error'); return; }
  m.password = pw;
  logActivity('إعادة تعيين كلمة مرور عضو', m.fullName, 'edit');
  closeModal();
  toast(`تم التعيين — بيانات الدخول: ${m.username} / ${pw}`, 'success');
  memAdminRefresh();
}

function memAdminToggle(memberId) {
  const m = memAdminList().find(x => x.memberId === memberId);
  if (!m) return;
  const q = m.isActive
    ? `هل تريد إيقاف حساب العضو "${m.fullName}"؟ لن يتمكن من تسجيل الدخول حتى إعادة التفعيل.`
    : `هل تريد تفعيل حساب العضو "${m.fullName}"؟ سيتمكن من تسجيل الدخول مجدداً.`;
  if (!confirm(q)) return;
  m.isActive = !m.isActive;
  logActivity(m.isActive ? 'تفعيل حساب عضو' : 'إيقاف حساب عضو', m.fullName, 'edit');
  toast(m.isActive ? 'تم تفعيل الحساب' : 'تم إيقاف الحساب', 'success');
  memAdminRefresh();
}

function memAdminNewForm() {
  const body = `
    <div class="form-section">
      <div class="form-section-title">المعلومات الشخصية</div>
      <div class="form-grid">
        <div class="field"><label>الاسم الكامل *</label><input class="input" id="memadm-new-fullName" placeholder="مثال: علي أحمد الجبوري"></div>
        <div class="field"><label>النشاط التجاري</label><input class="input" id="memadm-new-businessName" placeholder="مثال: مؤسسة النور للتجارة"></div>
        <div class="field"><label>رقم الهاتف</label><input class="input" id="memadm-new-phone" placeholder="07XXXXXXXXX"></div>
        <div class="field"><label>البريد الإلكتروني</label><input class="input" id="memadm-new-email" placeholder="you@example.com"></div>
      </div>
    </div>
    <div class="form-section">
      <div class="form-section-title">بيانات الدخول</div>
      <div class="form-grid">
        <div class="field"><label>اسم المستخدم * (بالحروف الإنكليزية)</label><input class="input" id="memadm-new-username" dir="ltr"></div>
        <div class="field"><label>كلمة المرور * (6 خانات فأكثر)</label><input class="input" id="memadm-new-password" type="text"></div>
      </div>
    </div>
  `;
  openModal('إضافة عضو جديد', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="memAdminSubmitNew()">إنشاء الحساب</button>
  `);
}

function memAdminSubmitNew() {
  const fullName = document.getElementById('memadm-new-fullName').value.trim();
  const username = document.getElementById('memadm-new-username').value.trim();
  const password = document.getElementById('memadm-new-password').value;
  const phone = document.getElementById('memadm-new-phone').value.trim();
  const email = document.getElementById('memadm-new-email').value.trim();
  const businessName = document.getElementById('memadm-new-businessName').value.trim();

  if (!fullName || !username || !password) { toast('الاسم واسم المستخدم وكلمة المرور حقول إلزامية', 'error'); return; }
  if (password.length < 6) { toast('كلمة المرور 6 خانات على الأقل', 'error'); return; }
  if (memAdminList().some(m => m.username === username)) { toast('اسم المستخدم محجوز، اختر اسماً آخر', 'error'); return; }

  const newMember = {
    memberId: 'm-' + uid(),
    username, password, fullName, phone, email, businessName,
    joinedAt: todayISO(), isActive: true,
    avatarColor: MEM_ADMIN_COLORS[Math.floor(Math.random() * MEM_ADMIN_COLORS.length)]
  };
  if (!db.members) db.members = [];
  db.members.push(newMember);
  logActivity('إضافة عضو جديد', fullName, 'create');
  closeModal();
  toast(`تم إنشاء الحساب — بيانات الدخول: ${username} / ${password}`, 'success');
  memAdminRefresh();
}

function memAdminDelete(memberId) {
  const m = memAdminList().find(x => x.memberId === memberId);
  if (!m) return;
  const svcCount = svcAdminApps().filter(a => a.memberId === memberId).length;
  const invCount = (db.investmentApplications || []).filter(i => i.memberId === memberId).length;
  if (!confirm(`تحذير: سيتم حذف العضو "${m.fullName}" نهائياً مع كل بياناته:\n• ${svcCount} طلب خدمة\n• ${invCount} طلب استثمار\n\nهذا الإجراء لا يمكن التراجع عنه. هل أنت متأكد؟`)) return;
  db.members = memAdminList().filter(x => x.memberId !== memberId);
  db.serviceApplications = svcAdminApps().filter(a => a.memberId !== memberId);
  db.investmentApplications = (db.investmentApplications || []).filter(i => i.memberId !== memberId);
  logActivity('حذف عضو وكامل طلباته', m.fullName, 'reject');
  toast(`تم حذف العضو ${m.fullName} وجميع طلباته`, 'success');
  memAdminRefresh();
}

// ---------- Expose onclick handlers ----------
window.svcAdminRenderTable = svcAdminRenderTable;
window.svcAdminShowDetail = svcAdminShowDetail;
window.svcAdminSetStatus = svcAdminSetStatus;
window.svcAdminAssign = svcAdminAssign;
window.svcAdminAddNote = svcAdminAddNote;
window.memAdminRenderTable = memAdminRenderTable;
window.memAdminView = memAdminView;
window.memAdminEditForm = memAdminEditForm;
window.memAdminSubmitEdit = memAdminSubmitEdit;
window.memAdminResetPwForm = memAdminResetPwForm;
window.memAdminSubmitResetPw = memAdminSubmitResetPw;
window.memAdminToggle = memAdminToggle;
window.memAdminNewForm = memAdminNewForm;
window.memAdminSubmitNew = memAdminSubmitNew;
window.memAdminDelete = memAdminDelete;
