// ============================================================
// ========== ADMIN: INVESTMENT PROJECTS & APPLICATIONS =======
// ============================================================
// Owns routes: 'projects-admin' + 'investments-admin' (admin only)
// All function names prefixed prjAdmin* / invAdmin* to avoid collisions.

// ---------- minimal extra CSS (only what app.css lacks) ----------
(function prjAdminInjectCss() {
  if (document.getElementById('prj-admin-css')) return;
  const st = document.createElement('style');
  st.id = 'prj-admin-css';
  st.textContent = `
    .badge-closed { background: #ece9e2; color: #5c5648; }
    .prj-admin-swatches { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .prj-admin-swatch {
      width: 30px; height: 30px; border-radius: 8px; cursor: pointer;
      border: 2px solid transparent; transition: transform .12s, border-color .12s;
    }
    .prj-admin-swatch:hover { transform: scale(1.1); }
    .prj-admin-swatch.selected { border-color: var(--gold, #b58837); box-shadow: 0 0 0 2px #fff inset; transform: scale(1.08); }
    .prj-admin-actions { display: flex; gap: 6px; flex-wrap: wrap; }
    .prj-admin-appchip {
      display: inline-flex; align-items: center; gap: 5px;
      font-size: 12px; font-weight: 700; color: var(--navy, #192a4a);
    }
    .prj-admin-appchip .dot-pending {
      display: inline-block; min-width: 18px; height: 18px; line-height: 18px;
      padding: 0 5px; border-radius: 9px; background: #fbf3df; color: #8a6e2c;
      font-size: 11px; text-align: center;
    }
  `;
  document.head.appendChild(st);
})();

// ---------- shared helpers ----------
const PRJ_ADMIN_COLORS = ['#213c27','#b58837','#a0353a','#2d6e4e','#192a4a','#1a4376'];

function prjAdminTruncate(s, n) {
  s = String(s ?? '');
  return s.length > n ? s.slice(0, n) + '…' : s;
}
function prjAdminUserName(userId) {
  if (!userId) return '—';
  const u = (db.users || []).find(x => x.userId === userId);
  return u ? u.fullName : userId;
}
function prjAdminApps(projectId) {
  return (db.investmentApplications || []).filter(a => a.projectId === projectId);
}
function prjAdminGuard() {
  if (!currentUser) { return false; }
  return true;
}

// ============================================================
// 1) route('projects-admin') — إدارة المشاريع الاستثمارية
// ============================================================
route('projects-admin', () => {
  if (!prjAdminGuard()) return;
  setPage('إدارة المشاريع الاستثمارية', 'الغرفة تنشر مشاريع مؤهّلة وتبحث عن مستثمرين للمشاركة');

  const projects = db.projects || [];
  const apps = db.investmentApplications || [];
  const published = projects.filter(p => p.status === 'published').length;
  const draft = projects.filter(p => p.status === 'draft').length;
  const closed = projects.filter(p => p.status === 'closed').length;
  const totalRequired = projects.reduce((s, p) => s + (Number(p.requiredInvestment) || 0), 0);

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(6, 1fr);">
      <div class="stat-card"><div class="label">عدد المشاريع</div><div class="value">${projects.length}</div><div class="hint">كل المشاريع المسجّلة</div></div>
      <div class="stat-card stat-success"><div class="label">منشور</div><div class="value">${published}</div><div class="hint">ظاهر للمستثمرين</div></div>
      <div class="stat-card"><div class="label">مسودة</div><div class="value">${draft}</div><div class="hint">غير منشور بعد</div></div>
      <div class="stat-card"><div class="label">مغلق</div><div class="value">${closed}</div><div class="hint">انتهى التقديم</div></div>
      <div class="stat-card"><div class="label">إجمالي الاستثمار المطلوب</div><div class="value" style="font-size:17px;">${fmtIQD(totalRequired)}</div><div class="hint">مجموع رؤوس الأموال</div></div>
      <div class="stat-card"><div class="label">طلبات الاستثمار</div><div class="value">${apps.length}</div><div class="hint">${apps.filter(a => a.status === 'pending').length} قيد المراجعة</div></div>
    </div>

    <div class="panel">
      <div class="filter-bar">
        <div class="field"><label>بحث</label><input class="input" id="prjadm-q" placeholder="عنوان، قطاع، وصف..." oninput="prjAdminRenderCards()"></div>
        <div class="field" style="min-width: 160px; flex: 0;"><label>الحالة</label>
          <select class="select" id="prjadm-status" onchange="prjAdminRenderCards()">
            <option value="">الكل</option>
            <option value="published">منشور</option>
            <option value="draft">مسودة</option>
            <option value="closed">مغلق</option>
          </select>
        </div>
        <button class="btn btn-gold" onclick="prjAdminOpenForm()">➕ مشروع جديد</button>
      </div>
      <div id="prjadm-cards-wrap" class="panel-body"></div>
    </div>
  `;
  prjAdminRenderCards();
});

function prjAdminRenderCards() {
  const wrap = $('#prjadm-cards-wrap');
  if (!wrap) return;
  const q = ($('#prjadm-q')?.value || '').trim().toLowerCase();
  const status = $('#prjadm-status')?.value || '';
  const list = (db.projects || []).filter(p => {
    if (status && p.status !== status) return false;
    if (q && !`${p.title} ${p.sector} ${p.description}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">💼</div><div class="empty-title">لا مشاريع مطابقة</div><div class="text-muted">جرّب تعديل البحث أو أضف مشروعاً جديداً</div></div>`;
    return;
  }

  wrap.innerHTML = `<div class="prj-grid">${list.map(p => {
    const pApps = prjAdminApps(p.projectId);
    const pending = pApps.filter(a => a.status === 'pending').length;
    return `
    <div class="prj-card">
      <div class="prj-cover" style="--prj-color:${p.coverColor || '#213c27'};">
        <div class="prj-sector">${escapeHtml(p.sector)}</div>
        <div class="prj-title">${escapeHtml(p.title)}</div>
      </div>
      <div class="prj-body">
        <div class="prj-desc">${escapeHtml(prjAdminTruncate(p.description, 140))}</div>
        <div class="prj-meta">
          <div class="prj-meta-item">
            <div class="prj-meta-label">المبلغ المطلوب</div>
            <div class="prj-meta-value">${fmtIQD(p.requiredInvestment)}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">العائد المتوقع</div>
            <div class="prj-meta-value">${escapeHtml(p.expectedReturns)}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">المدة</div>
            <div class="prj-meta-value" style="font-size:12px;font-weight:600;">${escapeHtml(p.timeline)}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">آخر موعد للتقديم</div>
            <div class="prj-meta-value">${formatDate(p.deadline)}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          ${prjStatusLabel(p.status)}
          <span class="prj-admin-appchip">👥 ${pApps.length} متقدم${pending ? ` <span class="dot-pending">${pending} جديد</span>` : ''}</span>
        </div>
      </div>
      <div class="prj-foot">
        <div class="prj-admin-actions">
          <button class="btn btn-outline btn-sm" onclick="prjAdminOpenForm('${p.projectId}')">✏️ تعديل</button>
          ${p.status === 'draft' ? `<button class="btn btn-primary btn-sm" onclick="prjAdminSetStatus('${p.projectId}','published')">📢 نشر</button>` : ''}
          ${p.status === 'published' ? `<button class="btn btn-outline btn-sm" onclick="prjAdminSetStatus('${p.projectId}','draft')">⏸ إيقاف</button>` : ''}
          ${p.status !== 'closed' ? `<button class="btn btn-outline btn-sm" onclick="prjAdminSetStatus('${p.projectId}','closed')">🔒 إغلاق</button>` : ''}
        </div>
        <div class="prj-admin-actions">
          <button class="btn btn-gold btn-sm" onclick="prjAdminShowApplicants('${p.projectId}')">👥 المتقدمون</button>
          <button class="btn btn-danger btn-sm" onclick="prjAdminDelete('${p.projectId}')">🗑 حذف</button>
        </div>
      </div>
    </div>`;
  }).join('')}</div>`;
}

// ---------- create / edit modal ----------
function prjAdminOpenForm(projectId) {
  const p = projectId ? (db.projects || []).find(x => x.projectId === projectId) : null;
  const selColor = p ? (p.coverColor || PRJ_ADMIN_COLORS[0]) : PRJ_ADMIN_COLORS[0];
  const body = `
    <div class="form-section">
      <div class="form-section-title">${p ? '✏️ تعديل بيانات المشروع' : '➕ بيانات المشروع الجديد'}</div>
      <div class="form-grid">
        <div class="field field-full"><label>عنوان المشروع *</label><input class="input" id="prjadm-f-title" value="${p ? escapeHtml(p.title) : ''}" placeholder="مثال: مصنع إنتاج مواد بناء متطورة"></div>
        <div class="field"><label>القطاع *</label><input class="input" id="prjadm-f-sector" value="${p ? escapeHtml(p.sector) : ''}" placeholder="مثال: الصناعة، السياحة، الصحة"></div>
        <div class="field"><label>الحالة</label>
          <select class="select" id="prjadm-f-status">
            <option value="draft" ${p && p.status === 'draft' ? 'selected' : ''}>مسودة</option>
            <option value="published" ${p && p.status === 'published' ? 'selected' : ''}>منشور</option>
            ${p && p.status === 'closed' ? '<option value="closed" selected>مغلق</option>' : ''}
          </select>
        </div>
        <div class="field field-full"><label>وصف المشروع *</label><textarea class="input" id="prjadm-f-desc" rows="4" placeholder="نبذة عن المشروع، الموقع، الجدوى...">${p ? escapeHtml(p.description) : ''}</textarea></div>
        <div class="field"><label>رأس المال المطلوب (د.ع) *</label><input class="input" id="prjadm-f-amount" type="number" min="1" value="${p ? Number(p.requiredInvestment) || '' : ''}" placeholder="مثال: 500000000"></div>
        <div class="field"><label>العائد المتوقع *</label><input class="input" id="prjadm-f-returns" value="${p ? escapeHtml(p.expectedReturns) : ''}" placeholder="مثال: 18% سنوياً"></div>
        <div class="field"><label>الجدول الزمني / المدة *</label><input class="input" id="prjadm-f-timeline" value="${p ? escapeHtml(p.timeline) : ''}" placeholder="مثال: سنتان إنشاء + استرداد 4 سنوات"></div>
        <div class="field"><label>آخر موعد للتقديم *</label><input class="input" id="prjadm-f-deadline" type="date" value="${p ? escapeHtml(p.deadline || '') : ''}"></div>
        <div class="field field-full"><label>لون بطاقة المشروع</label>
          <div class="prj-admin-swatches" id="prjadm-f-swatches">
            ${PRJ_ADMIN_COLORS.map(c => `<div class="prj-admin-swatch ${c === selColor ? 'selected' : ''}" data-color="${c}" style="background:${c};" onclick="prjAdminPickColor(this)" title="${c}"></div>`).join('')}
            <input type="hidden" id="prjadm-f-color" value="${selColor}">
          </div>
        </div>
      </div>
    </div>
  `;
  openModal(p ? 'تعديل مشروع استثماري' : 'مشروع استثماري جديد', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="prjAdminSubmitForm(${p ? `'${p.projectId}'` : 'null'})">${p ? '💾 حفظ التعديلات' : '➕ إنشاء المشروع'}</button>
  `);
}

function prjAdminPickColor(el) {
  $$('#prjadm-f-swatches .prj-admin-swatch').forEach(s => s.classList.remove('selected'));
  el.classList.add('selected');
  const hidden = document.getElementById('prjadm-f-color');
  if (hidden) hidden.value = el.dataset.color;
}

function prjAdminSubmitForm(projectId) {
  const title = document.getElementById('prjadm-f-title').value.trim();
  const sector = document.getElementById('prjadm-f-sector').value.trim();
  const description = document.getElementById('prjadm-f-desc').value.trim();
  const requiredInvestment = parseInt(document.getElementById('prjadm-f-amount').value, 10);
  const expectedReturns = document.getElementById('prjadm-f-returns').value.trim();
  const timeline = document.getElementById('prjadm-f-timeline').value.trim();
  const deadline = document.getElementById('prjadm-f-deadline').value;
  const status = document.getElementById('prjadm-f-status').value;
  const coverColor = document.getElementById('prjadm-f-color').value || PRJ_ADMIN_COLORS[0];

  if (!title || !sector || !description || !expectedReturns || !timeline || !deadline) {
    toast('أكمل جميع الحقول الإلزامية (*)', 'error'); return;
  }
  if (!requiredInvestment || requiredInvestment <= 0) {
    toast('أدخل مبلغ استثمار صحيح أكبر من صفر', 'error'); return;
  }

  if (!db.projects) db.projects = [];
  if (projectId) {
    const p = db.projects.find(x => x.projectId === projectId);
    if (!p) { toast('المشروع غير موجود', 'error'); return; }
    Object.assign(p, { title, sector, description, requiredInvestment, expectedReturns, timeline, deadline, status, coverColor });
    saveData();
    logActivity('تعديل مشروع استثماري', title, 'info');
    toast('تم حفظ تعديلات المشروع', 'success');
  } else {
    db.projects.unshift({
      projectId: 'p-' + uid(),
      title, sector, description, requiredInvestment, expectedReturns, timeline, deadline, status,
      createdBy: currentUser.userId,
      createdAt: todayISO(),
      coverColor
    });
    saveData();
    logActivity('إنشاء مشروع استثماري', title, 'create');
    toast('تم إنشاء المشروع' + (status === 'published' ? ' ونشره للمستثمرين' : ' كمسودة'), 'success');
  }
  closeModal();
  setNavCounts();
  navigate('projects-admin');
}

// ---------- quick status actions ----------
function prjAdminSetStatus(projectId, status) {
  const p = (db.projects || []).find(x => x.projectId === projectId);
  if (!p) return;
  if (status === 'closed' && !confirm(`إغلاق المشروع «${p.title}»؟ لن يستقبل طلبات استثمار جديدة.`)) return;
  p.status = status;
  saveData();
  const labels = { published: 'نشر مشروع', draft: 'إيقاف نشر مشروع', closed: 'إغلاق مشروع' };
  logActivity(labels[status] || 'تغيير حالة مشروع', p.title, status === 'closed' ? 'reject' : 'info');
  toast(status === 'published' ? 'تم نشر المشروع — أصبح ظاهراً للمستثمرين' : status === 'draft' ? 'تم إيقاف النشر — عاد المشروع مسودة' : 'تم إغلاق المشروع', 'success');
  setNavCounts();
  navigate('projects-admin');
}

// ---------- delete with cascade ----------
function prjAdminDelete(projectId) {
  const p = (db.projects || []).find(x => x.projectId === projectId);
  if (!p) return;
  const pApps = prjAdminApps(projectId);
  const msg = pApps.length
    ? `حذف المشروع «${p.title}»؟\nتنبيه: سيتم أيضاً حذف ${pApps.length} طلب استثمار مرتبط به نهائياً. لا يمكن التراجع.`
    : `حذف المشروع «${p.title}» نهائياً؟ لا يمكن التراجع.`;
  if (!confirm(msg)) return;
  db.projects = (db.projects || []).filter(x => x.projectId !== projectId);
  if (pApps.length) {
    db.investmentApplications = (db.investmentApplications || []).filter(a => a.projectId !== projectId);
  }
  saveData();
  logActivity('حذف مشروع استثماري', `${p.title}${pApps.length ? ` (مع ${pApps.length} طلب استثمار)` : ''}`, 'reject');
  toast(pApps.length ? `تم حذف المشروع و${pApps.length} طلب استثمار مرتبط` : 'تم حذف المشروع', 'success');
  setNavCounts();
  navigate('projects-admin');
}

// ---------- applicants modal (per project) ----------
function prjAdminShowApplicants(projectId) {
  const p = (db.projects || []).find(x => x.projectId === projectId);
  if (!p) return;
  const pApps = prjAdminApps(projectId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const body = `
    <div class="form-section">
      <div class="form-section-title">👥 المتقدمون على: ${escapeHtml(p.title)}</div>
      <div style="padding:10px 12px;background:var(--ivory-warm);border-radius:8px;margin-bottom:12px;font-size:13px;display:flex;gap:18px;flex-wrap:wrap;">
        <div>رأس المال المطلوب: <strong>${fmtIQD(p.requiredInvestment)}</strong></div>
        <div>عدد الطلبات: <strong>${pApps.length}</strong></div>
        <div>مجموع المعروض: <strong>${fmtIQD(pApps.reduce((s, a) => s + (Number(a.proposedAmount) || 0), 0))}</strong></div>
      </div>
      ${pApps.length === 0 ? `<div style="padding:26px;text-align:center;color:var(--muted);">لا طلبات استثمار على هذا المشروع بعد.</div>` : `
      <table class="table">
        <thead><tr><th>المستثمر</th><th>المبلغ المقترح</th><th>الحالة</th><th>التاريخ</th><th>إجراءات</th></tr></thead>
        <tbody>
          ${pApps.map(a => `
            <tr>
              <td><strong>${escapeHtml(a.memberName)}</strong></td>
              <td>${fmtIQD(a.proposedAmount)}</td>
              <td>${invStatusLabel(a.status)}</td>
              <td style="color:var(--muted);font-size:12px;">${formatDate(a.createdAt)}</td>
              <td class="actions-cell">
                <button class="btn btn-outline btn-sm" onclick="invAdminShowDetail('${a.invAppId}', '${projectId}')">عرض وقرار</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>`}
    </div>
  `;
  openModal('المتقدمون على المشروع', body, `<button class="btn btn-outline" onclick="closeModal()">إغلاق</button>`);
}

// ============================================================
// 2) route('investments-admin') — مراجعة طلبات الاستثمار
// ============================================================
route('investments-admin', () => {
  if (!prjAdminGuard()) return;
  setPage('مراجعة طلبات الاستثمار', 'دراسة عروض المستثمرين واتخاذ القرارات');

  const apps = db.investmentApplications || [];
  const pending = apps.filter(a => a.status === 'pending');
  const shortlisted = apps.filter(a => a.status === 'shortlisted');
  const accepted = apps.filter(a => a.status === 'accepted');
  const rejected = apps.filter(a => a.status === 'rejected');
  const totalProposed = apps.reduce((s, a) => s + (Number(a.proposedAmount) || 0), 0);
  const totalAccepted = accepted.reduce((s, a) => s + (Number(a.proposedAmount) || 0), 0);

  const projectOpts = (db.projects || []).map(p => `<option value="${p.projectId}">${escapeHtml(p.title)}</option>`).join('');

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(6, 1fr);">
      <div class="stat-card"><div class="label">قيد المراجعة</div><div class="value">${pending.length}</div><div class="hint">بانتظار قرارك</div></div>
      <div class="stat-card"><div class="label">قائمة قصيرة</div><div class="value">${shortlisted.length}</div><div class="hint">مرشّحون واعدون</div></div>
      <div class="stat-card stat-success"><div class="label">مقبول</div><div class="value">${accepted.length}</div><div class="hint">شركاء معتمدون</div></div>
      <div class="stat-card stat-decline"><div class="label">مرفوض</div><div class="value">${rejected.length}</div><div class="hint">طلبات معتذَر عنها</div></div>
      <div class="stat-card"><div class="label">إجمالي المبالغ المعروضة</div><div class="value" style="font-size:17px;">${fmtIQD(totalProposed)}</div><div class="hint">كل الطلبات</div></div>
      <div class="stat-card stat-success"><div class="label">إجمالي المقبول</div><div class="value" style="font-size:17px;">${fmtIQD(totalAccepted)}</div><div class="hint">التزامات مؤكدة</div></div>
    </div>

    <div class="panel">
      <div class="filter-bar">
        <div class="field"><label>بحث باسم المستثمر</label><input class="input" id="invadm-q" placeholder="اسم المستثمر..." oninput="invAdminRenderTable()"></div>
        <div class="field" style="min-width: 220px; flex: 0;"><label>المشروع</label>
          <select class="select" id="invadm-project" onchange="invAdminRenderTable()">
            <option value="">كل المشاريع</option>
            ${projectOpts}
          </select>
        </div>
        <div class="field" style="min-width: 160px; flex: 0;"><label>الحالة</label>
          <select class="select" id="invadm-status" onchange="invAdminRenderTable()">
            <option value="">الكل</option>
            <option value="pending">قيد المراجعة</option>
            <option value="shortlisted">قائمة قصيرة</option>
            <option value="accepted">مقبول</option>
            <option value="rejected">مرفوض</option>
          </select>
        </div>
      </div>
      <div id="invadm-table-wrap" class="panel-body no-padding"></div>
    </div>
  `;
  invAdminRenderTable();
});

function invAdminRenderTable() {
  const wrap = $('#invadm-table-wrap');
  if (!wrap) return;
  const q = ($('#invadm-q')?.value || '').trim().toLowerCase();
  const projectId = $('#invadm-project')?.value || '';
  const status = $('#invadm-status')?.value || '';
  const list = (db.investmentApplications || []).filter(a => {
    if (projectId && a.projectId !== projectId) return false;
    if (status && a.status !== status) return false;
    if (q && !String(a.memberName || '').toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">💼</div><div class="empty-title">لا طلبات استثمار مطابقة</div></div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="table">
      <thead><tr><th>المستثمر</th><th>المشروع</th><th>المبلغ المقترح</th><th>العرض / الرؤية</th><th>الحالة</th><th>التاريخ</th><th>إجراءات</th></tr></thead>
      <tbody>
        ${list.map(a => {
          const m = (db.members || []).find(x => x.memberId === a.memberId);
          const p = (db.projects || []).find(x => x.projectId === a.projectId);
          return `
          <tr>
            <td><strong>${escapeHtml(a.memberName)}</strong>${m && m.businessName ? `<br><span class="text-muted text-small">${escapeHtml(m.businessName)}</span>` : ''}</td>
            <td>${p ? escapeHtml(p.title) : '<span class="text-muted">مشروع محذوف</span>'}</td>
            <td><strong style="color: var(--gold);">${fmtIQD(a.proposedAmount)}</strong></td>
            <td style="max-width:220px;"><span class="text-small">${escapeHtml(prjAdminTruncate(a.pitch, 60))}</span></td>
            <td>${invStatusLabel(a.status)}</td>
            <td style="color:var(--muted);font-size:12px;">${formatDate(a.createdAt)}</td>
            <td class="actions-cell">
              <button class="btn btn-primary btn-sm" onclick="invAdminShowDetail('${a.invAppId}')">📄 التفاصيل والقرار</button>
            </td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  `;
}

// ---------- detail modal + decisions ----------
// backToProjectId: optional — when opened from the project applicants modal,
// decisions/back return to that modal instead of just closing.
function invAdminShowDetail(invAppId, backToProjectId) {
  const a = (db.investmentApplications || []).find(x => x.invAppId === invAppId);
  if (!a) { toast('الطلب غير موجود', 'error'); return; }
  const m = (db.members || []).find(x => x.memberId === a.memberId);
  const p = (db.projects || []).find(x => x.projectId === a.projectId);
  const decided = a.status === 'accepted' || a.status === 'rejected';

  const body = `
    <div class="form-section">
      <div class="form-section-title">👤 المستثمر</div>
      <table class="receipt-table" style="width:100%;">
        <tr><th>الاسم:</th><td><strong>${escapeHtml(a.memberName)}</strong></td></tr>
        ${m && m.businessName ? `<tr><th>النشاط / الشركة:</th><td>${escapeHtml(m.businessName)}</td></tr>` : ''}
        <tr><th>الهاتف:</th><td>${m && m.phone ? escapeHtml(m.phone) : '—'}</td></tr>
        <tr><th>البريد الإلكتروني:</th><td>${m && m.email ? escapeHtml(m.email) : '—'}</td></tr>
      </table>
    </div>

    <div class="form-section">
      <div class="form-section-title">💼 المشروع</div>
      ${p ? `
      <div style="padding:12px;background:var(--ivory-warm);border-radius:8px;font-size:13px;border-right:4px solid ${p.coverColor || '#213c27'};">
        <div style="font-weight:800;margin-bottom:4px;">${escapeHtml(p.title)} ${prjStatusLabel(p.status)}</div>
        <div><strong>القطاع:</strong> ${escapeHtml(p.sector)}</div>
        <div><strong>رأس المال المطلوب:</strong> ${fmtIQD(p.requiredInvestment)}</div>
        <div><strong>العائد المتوقع:</strong> ${escapeHtml(p.expectedReturns)}</div>
        <div><strong>آخر موعد:</strong> ${formatDate(p.deadline)}</div>
      </div>` : `<div class="text-muted">المشروع المرتبط لم يعد موجوداً.</div>`}
    </div>

    <div class="form-section">
      <div class="form-section-title">📝 عرض المستثمر</div>
      <div style="padding:10px 12px;background:var(--ivory-warm);border-radius:8px;margin-bottom:8px;">
        <div class="text-muted text-small">المبلغ المُقترح للمساهمة</div>
        <div style="font-size:18px;font-weight:800;color:var(--gold);">${fmtIQD(a.proposedAmount)}</div>
      </div>
      <div style="font-size:13px;line-height:1.7;white-space:pre-wrap;">${escapeHtml(a.pitch)}</div>
      <div class="text-muted text-small" style="margin-top:8px;">📅 قُدّم الطلب: ${formatDate(a.createdAt)} — الحالة الحالية: ${invStatusLabel(a.status)}</div>
    </div>

    ${a.decidedBy || a.decidedAt || a.decisionNote ? `
    <div class="form-section">
      <div class="form-section-title">🗂 سجل القرار</div>
      <table class="receipt-table" style="width:100%;">
        <tr><th>القرار اتخذه:</th><td>${escapeHtml(prjAdminUserName(a.decidedBy))}</td></tr>
        <tr><th>تاريخ القرار:</th><td>${a.decidedAt ? formatDate(a.decidedAt) : '—'}</td></tr>
        <tr><th>ملاحظة القرار:</th><td>${a.decisionNote ? escapeHtml(a.decisionNote) : '—'}</td></tr>
      </table>
    </div>` : ''}

    ${decided ? '' : `
    <div class="form-section">
      <div class="form-section-title">⚖️ اتخاذ القرار</div>
      <div class="field field-full">
        <label>ملاحظة القرار (اختياري — تظهر للمستثمر)</label>
        <textarea class="input" id="invadm-decision-note" rows="3" placeholder="مثال: شريك مؤسس مقبول / نعتذر لاكتمال رأس المال..."></textarea>
      </div>
    </div>`}
  `;

  const backArg = backToProjectId ? `'${backToProjectId}'` : 'null';
  const backBtn = backToProjectId
    ? `<button class="btn btn-outline" onclick="prjAdminShowApplicants('${backToProjectId}')">← رجوع للمتقدمين</button>`
    : `<button class="btn btn-outline" onclick="closeModal()">${decided ? 'إغلاق' : 'إلغاء'}</button>`;
  const footer = decided ? backBtn : `
      ${backBtn}
      ${a.status !== 'shortlisted' ? `<button class="btn btn-gold" onclick="invAdminDecide('${invAppId}','shortlisted',${backArg})">⭐ قائمة قصيرة</button>` : ''}
      <button class="btn btn-primary" onclick="invAdminDecide('${invAppId}','accepted',${backArg})">✅ قبول</button>
      <button class="btn btn-danger" onclick="invAdminDecide('${invAppId}','rejected',${backArg})">❌ رفض</button>
    `;

  openModal('تفاصيل طلب الاستثمار', body, footer);
}

function invAdminDecide(invAppId, status, backToProjectId) {
  const a = (db.investmentApplications || []).find(x => x.invAppId === invAppId);
  if (!a) return;
  const noteEl = document.getElementById('invadm-decision-note');
  const note = noteEl ? noteEl.value.trim() : '';
  const p = (db.projects || []).find(x => x.projectId === a.projectId);
  const target = `${a.memberName} — ${p ? p.title : a.projectId} (${fmtIQD(a.proposedAmount)})`;

  a.status = status;
  a.decidedBy = currentUser.userId;
  a.decidedAt = new Date().toISOString();
  a.decisionNote = note || null;
  saveData();

  if (status === 'accepted') {
    logActivity('قبول طلب استثمار', target, 'approve');
    toast('تم قبول طلب الاستثمار ✓', 'success');
  } else if (status === 'rejected') {
    logActivity('رفض طلب استثمار', target, 'reject');
    toast('تم رفض طلب الاستثمار', 'error');
  } else {
    logActivity('إدراج طلب استثمار في القائمة القصيرة', target, 'info');
    toast('أُدرج الطلب في القائمة القصيرة ⭐', 'success');
  }

  setNavCounts();
  closeModal();
  if (backToProjectId) {
    // re-open the applicants modal with fresh data + refresh the cards behind it
    prjAdminRenderCards();
    prjAdminShowApplicants(backToProjectId);
  } else {
    // re-render whichever admin page is active
    const hash = window.location.hash.replace('#/', '');
    if (hash === 'projects-admin') { prjAdminRenderCards(); }
    else { invAdminRenderTable(); }
  }
}

// ---------- expose handlers ----------
window.prjAdminRenderCards = prjAdminRenderCards;
window.prjAdminOpenForm = prjAdminOpenForm;
window.prjAdminPickColor = prjAdminPickColor;
window.prjAdminSubmitForm = prjAdminSubmitForm;
window.prjAdminSetStatus = prjAdminSetStatus;
window.prjAdminDelete = prjAdminDelete;
window.prjAdminShowApplicants = prjAdminShowApplicants;
window.invAdminRenderTable = invAdminRenderTable;
window.invAdminShowDetail = invAdminShowDetail;
window.invAdminDecide = invAdminDecide;
