/* =========================================================
   صندوق وارد المشغّل — مراجعة وقرارات طلبات الأعضاء
   operator-inbox.js
   Owns routes: op-inquiries, op-participations, op-sponsorships,
                op-opp-apps, op-course-regs, op-export, op-support
   All function names prefixed op* to avoid collisions.
   ========================================================= */

// ---------- shared helpers (scoped to this module) ----------
function opGuard() { return !!currentUser; }

function opTruncate(s, n) {
  s = String(s ?? '');
  return s.length > n ? s.slice(0, n) + '…' : s;
}

// Re-run the currently active route to refresh stats + table
function opRerender(routeName) {
  if (routes[routeName] && window.location.hash.replace('#/', '').split('?')[0] === routeName) {
    routes[routeName]();
  }
}

// ---------- status → badge pill maps ----------
function opInqBadge(s) {
  const map = {
    new:    ['جديد', 'badge-pending'],
    read:   ['مقروء', 'badge-neutral'],
    closed: ['مغلق', 'badge-success'],
  };
  const [label, cls] = map[s] || [s, 'badge-neutral'];
  return `<span class="badge-pill ${cls}">${escapeHtml(label)}</span>`;
}
function opPartBadge(s) {
  const map = {
    pending:  ['قيد المراجعة', 'badge-pending'],
    approved: ['مقبول', 'badge-accepted'],
    rejected: ['مرفوض', 'badge-rejected'],
  };
  const [label, cls] = map[s] || [s, 'badge-neutral'];
  return `<span class="badge-pill ${cls}">${escapeHtml(label)}</span>`;
}
function opSponBadge(s) {
  const map = {
    pending:  ['قيد المراجعة', 'badge-pending'],
    accepted: ['مقبول', 'badge-accepted'],
    rejected: ['مرفوض', 'badge-rejected'],
  };
  const [label, cls] = map[s] || [s, 'badge-neutral'];
  return `<span class="badge-pill ${cls}">${escapeHtml(label)}</span>`;
}
function opOppBadge(s) {
  const map = {
    pending:  ['قيد المراجعة', 'badge-pending'],
    accepted: ['مقبول', 'badge-accepted'],
    rejected: ['مرفوض', 'badge-rejected'],
  };
  const [label, cls] = map[s] || [s, 'badge-neutral'];
  return `<span class="badge-pill ${cls}">${escapeHtml(label)}</span>`;
}
function opRegBadge(s) {
  const map = {
    registered: ['مُسجّل', 'badge-pending'],
    confirmed:  ['مؤكّد', 'badge-success'],
    cancelled:  ['ملغى', 'badge-rejected'],
  };
  const [label, cls] = map[s] || [s, 'badge-neutral'];
  return `<span class="badge-pill ${cls}">${escapeHtml(label)}</span>`;
}
function opOriginBadge(s) {
  const map = {
    pending:    ['قيد الانتظار', 'badge-pending'],
    processing: ['قيد المعالجة', 'badge-warning'],
    issued:     ['صادرة', 'badge-success'],
    rejected:   ['مرفوض', 'badge-rejected'],
  };
  const [label, cls] = map[s] || [s, 'badge-neutral'];
  return `<span class="badge-pill ${cls}">${escapeHtml(label)}</span>`;
}
function opTicketBadge(s) {
  const map = {
    open:        ['مفتوح', 'badge-pending'],
    in_progress: ['قيد المعالجة', 'badge-warning'],
    resolved:    ['تم الحل', 'badge-success'],
    closed:      ['مغلق', 'badge-neutral'],
  };
  const [label, cls] = map[s] || [s, 'badge-neutral'];
  return `<span class="badge-pill ${cls}">${escapeHtml(label)}</span>`;
}

// Latin-numeral wrapper for phones / amounts
function opLtr(s) {
  return `<span dir="ltr" style="font-family:'Plus Jakarta Sans',sans-serif;">${escapeHtml(String(s ?? ''))}</span>`;
}

// member lookup (for phone / email in modals)
function opMember(memberId) {
  return (db.members || []).find(m => m.memberId === memberId) || null;
}

// ============================================================
// 1) route('op-inquiries') — استفسارات الشركات
// ============================================================
route('op-inquiries', () => {
  if (!opGuard()) return;
  const list = db.companyInquiries || [];
  setPage('استفسارات الشركات', `${list.length} استفسار وارد على صفحات الشركات — مراجعة والرد`);

  const nw = list.filter(x => x.status === 'new').length;
  const read = list.filter(x => x.status === 'read').length;
  const closed = list.filter(x => x.status === 'closed').length;

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card"><div class="label">إجمالي الاستفسارات</div><div class="value">${list.length}</div><div class="hint">كل ما ورد</div></div>
      <div class="stat-card"><div class="label">جديد</div><div class="value">${nw}</div><div class="hint">لم يُقرأ بعد</div></div>
      <div class="stat-card"><div class="label">مقروء</div><div class="value">${read}</div><div class="hint">تحت المتابعة</div></div>
      <div class="stat-card stat-success"><div class="label">مغلق</div><div class="value">${closed}</div><div class="hint">أُنجزت المعالجة</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div><div class="panel-title">صندوق الاستفسارات</div><div class="panel-subtitle">اضغط على أي استفسار لعرض الرسالة الكاملة</div></div>
      </div>
      <div id="opinq-wrap" class="panel-body no-padding"></div>
    </div>
  `;
  opInqRenderTable();
});

function opInqRenderTable() {
  const wrap = $('#opinq-wrap');
  if (!wrap) return;
  const list = (db.companyInquiries || []).slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">✉️</div><div class="empty-title">لا استفسارات بعد</div><div class="text-muted">لم يرد أي استفسار على صفحات الشركات</div></div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="table">
      <thead>
        <tr><th>الشركة</th><th>المُرسِل</th><th>الهاتف</th><th>الرسالة</th><th>التاريخ</th><th>الحالة</th><th>إجراءات</th></tr>
      </thead>
      <tbody>
        ${list.map(i => `
          <tr onclick="opInqView('${i.inquiryId}')" style="cursor:pointer;">
            <td><strong>${escapeHtml(i.companyName)}</strong></td>
            <td>${escapeHtml(i.senderName)}</td>
            <td style="text-align:right;">${opLtr(i.senderPhone || '—')}</td>
            <td style="max-width:280px;"><span class="text-small text-muted">${escapeHtml(opTruncate(i.message, 70))}</span></td>
            <td><span class="text-small">${formatDate(i.createdAt)}</span></td>
            <td>${opInqBadge(i.status)}</td>
            <td class="actions-cell" onclick="event.stopPropagation();">
              <button class="btn btn-outline btn-sm" onclick="opInqView('${i.inquiryId}')">عرض</button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function opInqView(inquiryId) {
  const i = (db.companyInquiries || []).find(x => x.inquiryId === inquiryId);
  if (!i) { toast('الاستفسار غير موجود', 'error'); return; }

  const body = `
    <div class="form-section">
      <div class="form-section-title">🏢 الشركة المستهدفة</div>
      <table class="receipt-table" style="width:100%;">
        <tr><th>اسم الشركة:</th><td><strong>${escapeHtml(i.companyName)}</strong></td></tr>
        <tr><th>الحالة:</th><td>${opInqBadge(i.status)}</td></tr>
        <tr><th>تاريخ الاستفسار:</th><td>${formatDate(i.createdAt)}</td></tr>
      </table>
    </div>

    <div class="form-section">
      <div class="form-section-title">👤 بيانات المُرسِل</div>
      <table class="receipt-table" style="width:100%;">
        <tr><th>الاسم:</th><td>${escapeHtml(i.senderName)}</td></tr>
        <tr><th>الهاتف:</th><td dir="ltr" style="text-align:right;">${escapeHtml(i.senderPhone || '—')}</td></tr>
        <tr><th>البريد الإلكتروني:</th><td dir="ltr" style="text-align:right;">${escapeHtml(i.senderEmail || '—')}</td></tr>
        ${i.memberName ? `<tr><th>العضو المرتبط:</th><td>${escapeHtml(i.memberName)}</td></tr>` : ''}
      </table>
    </div>

    <div class="form-section">
      <div class="form-section-title">📝 نص الرسالة</div>
      <div style="padding:12px 14px;background:var(--ivory-warm);border-radius:8px;font-size:14px;line-height:1.8;white-space:pre-wrap;">${escapeHtml(i.message)}</div>
    </div>
  `;

  const footer = `
    <button class="btn btn-outline" onclick="closeModal()">إغلاق</button>
    ${i.status !== 'read' && i.status !== 'closed' ? `<button class="btn btn-primary" onclick="opInqSetStatus('${i.inquiryId}','read')">✓ تعليم كمقروء</button>` : ''}
    ${i.status !== 'closed' ? `<button class="btn btn-gold" onclick="opInqSetStatus('${i.inquiryId}','closed')">🔒 إغلاق الاستفسار</button>` : ''}
  `;

  openModal(`استفسار — ${i.companyName}`, body, footer);
}

function opInqSetStatus(inquiryId, status) {
  const i = (db.companyInquiries || []).find(x => x.inquiryId === inquiryId);
  if (!i) return;
  i.status = status;
  i.decidedAt = new Date().toISOString();
  saveData();
  logActivity(status === 'closed' ? 'إغلاق استفسار شركة' : 'تعليم استفسار كمقروء', `${i.companyName} — ${i.senderName}`, status === 'closed' ? 'edit' : 'info');
  setNavCounts();
  toast(status === 'closed' ? 'تم إغلاق الاستفسار' : 'تم تعليم الاستفسار كمقروء', 'success');
  closeModal();
  opRerender('op-inquiries');
}

// ============================================================
// 2) route('op-participations') — طلبات المشاركة في الفعاليات
// ============================================================
let opPartEventFilter = '';

route('op-participations', () => {
  if (!opGuard()) return;
  const list = db.eventParticipations || [];
  setPage('طلبات المشاركة في الفعاليات', `${list.length} طلب حجز جناح من الأعضاء — موافقة أو رفض`);

  const pending = list.filter(x => x.status === 'pending').length;
  const approved = list.filter(x => x.status === 'approved').length;
  const rejected = list.filter(x => x.status === 'rejected').length;

  // build event chips from the participations present
  const eventIds = [...new Set(list.map(x => x.eventId))];
  const chips = [`<span class="chip ${opPartEventFilter === '' ? 'active' : ''}" onclick="opPartFilter('')">الكل</span>`]
    .concat(eventIds.map(eid => {
      const ev = (db.events || []).find(e => e.eventId === eid);
      const title = ev ? ev.title : (list.find(x => x.eventId === eid)?.eventTitle || eid);
      return `<span class="chip ${opPartEventFilter === eid ? 'active' : ''}" onclick="opPartFilter('${eid}')">${escapeHtml(opTruncate(title, 34))}</span>`;
    })).join('');

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card"><div class="label">إجمالي الطلبات</div><div class="value">${list.length}</div><div class="hint">طلبات المشاركة</div></div>
      <div class="stat-card"><div class="label">قيد المراجعة</div><div class="value">${pending}</div><div class="hint">بانتظار القرار</div></div>
      <div class="stat-card stat-success"><div class="label">مقبول</div><div class="value">${approved}</div><div class="hint">مشاركات مؤكدة</div></div>
      <div class="stat-card stat-decline"><div class="label">مرفوض</div><div class="value">${rejected}</div><div class="hint">لم تُقبل</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div><div class="panel-title">طلبات حجز الأجنحة</div><div class="panel-subtitle">تصفية حسب الفعالية</div></div>
      </div>
      <div style="padding:12px 16px 0;display:flex;gap:8px;flex-wrap:wrap;">${chips}</div>
      <div id="oppart-wrap" class="panel-body no-padding"></div>
    </div>
  `;
  opPartRenderTable();
});

function opPartFilter(eventId) {
  opPartEventFilter = eventId;
  opRerender('op-participations');
}

function opPartRenderTable() {
  const wrap = $('#oppart-wrap');
  if (!wrap) return;
  const list = (db.eventParticipations || []).filter(x => !opPartEventFilter || x.eventId === opPartEventFilter)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">🎪</div><div class="empty-title">لا طلبات مشاركة</div><div class="text-muted">لا توجد طلبات مطابقة للفلتر الحالي</div></div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="table">
      <thead>
        <tr><th>الفعالية</th><th>العضو</th><th>النشاط التجاري</th><th>نوع الجناح</th><th>التاريخ</th><th>الحالة</th><th>إجراءات</th></tr>
      </thead>
      <tbody>
        ${list.map(p => `
          <tr>
            <td><strong>${escapeHtml(p.eventTitle)}</strong></td>
            <td>${escapeHtml(p.memberName)}</td>
            <td><span class="text-muted text-small">${escapeHtml(p.businessName || '—')}</span></td>
            <td>${escapeHtml(p.boothType || '—')}</td>
            <td><span class="text-small">${formatDate(p.createdAt)}</span></td>
            <td>${opPartBadge(p.status)}</td>
            <td class="actions-cell">
              ${p.status === 'pending' ? `
                <button class="btn btn-primary btn-sm" onclick="opPartDecide('${p.partId}','approved')">✓ قبول</button>
                <button class="btn btn-danger btn-sm" onclick="opPartDecide('${p.partId}','rejected')">✗ رفض</button>
              ` : `<span class="text-muted text-small">تم اتخاذ القرار</span>`}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function opPartDecide(partId, status) {
  const p = (db.eventParticipations || []).find(x => x.partId === partId);
  if (!p) return;
  p.status = status;
  p.decidedAt = new Date().toISOString();
  saveData();
  logActivity(status === 'approved' ? 'قبول طلب مشاركة في فعالية' : 'رفض طلب مشاركة في فعالية', `${p.memberName} — ${p.eventTitle}`, status === 'approved' ? 'approve' : 'reject');
  setNavCounts();
  toast(status === 'approved' ? 'تم قبول طلب المشاركة ✓' : 'تم رفض طلب المشاركة', status === 'approved' ? 'success' : 'error');
  opRerender('op-participations');
}

// ============================================================
// 3) route('op-sponsorships') — طلبات رعاية الفعاليات
// ============================================================
route('op-sponsorships', () => {
  if (!opGuard()) return;
  const list = db.eventSponsorships || [];
  setPage('طلبات رعاية الفعاليات', `${list.length} عرض رعاية من الأعضاء — قبول أو رفض`);

  const pending = list.filter(x => x.status === 'pending').length;
  const accepted = list.filter(x => x.status === 'accepted');
  const rejected = list.filter(x => x.status === 'rejected').length;
  const totalAccepted = accepted.reduce((s, x) => s + (Number(x.proposedAmount) || 0), 0);

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card"><div class="label">إجمالي العروض</div><div class="value">${list.length}</div><div class="hint">عروض الرعاية</div></div>
      <div class="stat-card"><div class="label">قيد المراجعة</div><div class="value">${pending}</div><div class="hint">بانتظار القرار</div></div>
      <div class="stat-card stat-success"><div class="label">مقبول</div><div class="value">${accepted.length}</div><div class="hint">رعاة معتمدون</div></div>
      <div class="stat-card"><div class="label">إجمالي الرعاية المقبولة</div><div class="value" style="font-size:17px;">${fmtIQD(totalAccepted)}</div><div class="hint">التزامات مؤكدة</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div><div class="panel-title">عروض الرعاية</div><div class="panel-subtitle">مراجعة قيم الرعاية واتخاذ القرار</div></div>
      </div>
      <div id="opspon-wrap" class="panel-body no-padding"></div>
    </div>
  `;
  opSponRenderTable();
});

function opSponRenderTable() {
  const wrap = $('#opspon-wrap');
  if (!wrap) return;
  const list = (db.eventSponsorships || []).slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">🎖️</div><div class="empty-title">لا عروض رعاية</div><div class="text-muted">لم يرد أي عرض رعاية بعد</div></div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="table">
      <thead>
        <tr><th>الفعالية</th><th>العضو</th><th>النشاط التجاري</th><th>فئة الرعاية</th><th>المبلغ المعروض</th><th>الحالة</th><th>إجراءات</th></tr>
      </thead>
      <tbody>
        ${list.map(s => `
          <tr>
            <td><strong>${escapeHtml(s.eventTitle)}</strong></td>
            <td>${escapeHtml(s.memberName)}</td>
            <td><span class="text-muted text-small">${escapeHtml(s.businessName || '—')}</span></td>
            <td>${escapeHtml(s.tier || '—')}</td>
            <td><strong style="color:var(--gold);">${fmtIQD(s.proposedAmount)}</strong></td>
            <td>${opSponBadge(s.status)}</td>
            <td class="actions-cell">
              ${s.status === 'pending' ? `
                <button class="btn btn-primary btn-sm" onclick="opSponDecide('${s.sponsorId}','accepted')">✓ قبول</button>
                <button class="btn btn-danger btn-sm" onclick="opSponDecide('${s.sponsorId}','rejected')">✗ رفض</button>
              ` : `<span class="text-muted text-small">تم اتخاذ القرار</span>`}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function opSponDecide(sponsorId, status) {
  const s = (db.eventSponsorships || []).find(x => x.sponsorId === sponsorId);
  if (!s) return;
  s.status = status;
  s.decidedAt = new Date().toISOString();
  saveData();
  logActivity(status === 'accepted' ? 'قبول عرض رعاية' : 'رفض عرض رعاية', `${s.memberName} — ${s.eventTitle} (${fmtIQD(s.proposedAmount)})`, status === 'accepted' ? 'approve' : 'reject');
  setNavCounts();
  toast(status === 'accepted' ? 'تم قبول عرض الرعاية ✓' : 'تم رفض عرض الرعاية', status === 'accepted' ? 'success' : 'error');
  opRerender('op-sponsorships');
}

// ============================================================
// 4) route('op-opp-apps') — طلبات الفرص والمناقصات
// ============================================================
route('op-opp-apps', () => {
  if (!opGuard()) return;
  const list = db.opportunityApplications || [];
  setPage('طلبات الفرص والمناقصات', `${list.length} عرض على الفرص المنشورة — قبول أو رفض`);

  const pending = list.filter(x => x.status === 'pending').length;
  const accepted = list.filter(x => x.status === 'accepted').length;
  const rejected = list.filter(x => x.status === 'rejected').length;

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card"><div class="label">إجمالي العروض</div><div class="value">${list.length}</div><div class="hint">على كل الفرص</div></div>
      <div class="stat-card"><div class="label">قيد المراجعة</div><div class="value">${pending}</div><div class="hint">بانتظار القرار</div></div>
      <div class="stat-card stat-success"><div class="label">مقبول</div><div class="value">${accepted}</div><div class="hint">عروض فائزة</div></div>
      <div class="stat-card stat-decline"><div class="label">مرفوض</div><div class="value">${rejected}</div><div class="hint">لم تُقبل</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div><div class="panel-title">العروض المقدّمة</div><div class="panel-subtitle">مراجعة عروض الأعضاء على الفرص والمناقصات</div></div>
      </div>
      <div id="opopp-wrap" class="panel-body no-padding"></div>
    </div>
  `;
  opOppAppRenderTable();
});

function opOppAppRenderTable() {
  const wrap = $('#opopp-wrap');
  if (!wrap) return;
  const list = (db.opportunityApplications || []).slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">📑</div><div class="empty-title">لا عروض مقدّمة</div><div class="text-muted">لم يُقدَّم أي عرض على الفرص بعد</div></div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="table">
      <thead>
        <tr><th>الفرصة</th><th>العضو</th><th>النشاط التجاري</th><th>قيمة العرض</th><th>الحالة</th><th>إجراءات</th></tr>
      </thead>
      <tbody>
        ${list.map(a => `
          <tr>
            <td><strong>${escapeHtml(a.oppTitle)}</strong></td>
            <td>${escapeHtml(a.memberName)}</td>
            <td><span class="text-muted text-small">${escapeHtml(a.businessName || '—')}</span></td>
            <td>${a.offer ? `<strong style="color:var(--gold);">${fmtIQD(a.offer)}</strong>` : `<span class="text-muted text-small">—</span>`}</td>
            <td>${opOppBadge(a.status)}</td>
            <td class="actions-cell">
              ${a.status === 'pending' ? `
                <button class="btn btn-primary btn-sm" onclick="opOppAppDecide('${a.appId}','accepted')">✓ قبول</button>
                <button class="btn btn-danger btn-sm" onclick="opOppAppDecide('${a.appId}','rejected')">✗ رفض</button>
              ` : `<span class="text-muted text-small">تم اتخاذ القرار</span>`}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function opOppAppDecide(appId, status) {
  const a = (db.opportunityApplications || []).find(x => x.appId === appId);
  if (!a) return;
  a.status = status;
  a.decidedAt = new Date().toISOString();
  saveData();
  logActivity(status === 'accepted' ? 'قبول عرض على فرصة' : 'رفض عرض على فرصة', `${a.memberName} — ${a.oppTitle}`, status === 'accepted' ? 'approve' : 'reject');
  setNavCounts();
  toast(status === 'accepted' ? 'تم قبول العرض ✓' : 'تم رفض العرض', status === 'accepted' ? 'success' : 'error');
  opRerender('op-opp-apps');
}

// ============================================================
// 5) route('op-course-regs') — التسجيل في الدورات
// ============================================================
route('op-course-regs', () => {
  if (!opGuard()) return;
  const list = db.courseRegistrations || [];
  setPage('التسجيل في الدورات', `${list.length} طلب تسجيل في الدورات التدريبية — تأكيد أو إلغاء`);

  const registered = list.filter(x => x.status === 'registered').length;
  const confirmed = list.filter(x => x.status === 'confirmed').length;
  const cancelled = list.filter(x => x.status === 'cancelled').length;

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card"><div class="label">إجمالي التسجيلات</div><div class="value">${list.length}</div><div class="hint">كل الطلبات</div></div>
      <div class="stat-card"><div class="label">مُسجّل</div><div class="value">${registered}</div><div class="hint">بانتظار التأكيد</div></div>
      <div class="stat-card stat-success"><div class="label">مؤكّد</div><div class="value">${confirmed}</div><div class="hint">مقاعد مؤكدة</div></div>
      <div class="stat-card stat-decline"><div class="label">ملغى</div><div class="value">${cancelled}</div><div class="hint">تسجيلات ملغاة</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div><div class="panel-title">طلبات التسجيل</div><div class="panel-subtitle">تأكيد مقاعد المتدربين أو إلغاؤها</div></div>
      </div>
      <div id="opreg-wrap" class="panel-body no-padding"></div>
    </div>
  `;
  opRegRenderTable();
});

function opRegRenderTable() {
  const wrap = $('#opreg-wrap');
  if (!wrap) return;
  const list = (db.courseRegistrations || []).slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">🎓</div><div class="empty-title">لا تسجيلات بعد</div><div class="text-muted">لم يُسجّل أحد في الدورات بعد</div></div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="table">
      <thead>
        <tr><th>الدورة</th><th>العضو</th><th>المتدرّب</th><th>الهاتف</th><th>الحالة</th><th>إجراءات</th></tr>
      </thead>
      <tbody>
        ${list.map(r => `
          <tr>
            <td><strong>${escapeHtml(r.courseTitle)}</strong></td>
            <td>${escapeHtml(r.memberName)}</td>
            <td>${escapeHtml(r.attendeeName || '—')}</td>
            <td style="text-align:right;">${opLtr(r.phone || '—')}</td>
            <td>${opRegBadge(r.status)}</td>
            <td class="actions-cell">
              ${r.status !== 'confirmed' && r.status !== 'cancelled' ? `<button class="btn btn-primary btn-sm" onclick="opRegSetStatus('${r.regId}','confirmed')">✓ تأكيد</button>` : ''}
              ${r.status !== 'cancelled' ? `<button class="btn btn-danger btn-sm" onclick="opRegSetStatus('${r.regId}','cancelled')">✗ إلغاء</button>` : ''}
              ${r.status === 'cancelled' ? `<span class="text-muted text-small">تم الإلغاء</span>` : ''}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function opRegSetStatus(regId, status) {
  const r = (db.courseRegistrations || []).find(x => x.regId === regId);
  if (!r) return;
  r.status = status;
  r.decidedAt = new Date().toISOString();
  saveData();
  logActivity(status === 'confirmed' ? 'تأكيد تسجيل في دورة' : 'إلغاء تسجيل في دورة', `${r.memberName} — ${r.courseTitle}`, status === 'confirmed' ? 'approve' : 'reject');
  setNavCounts();
  toast(status === 'confirmed' ? 'تم تأكيد التسجيل ✓' : 'تم إلغاء التسجيل', status === 'confirmed' ? 'success' : 'error');
  opRerender('op-course-regs');
}

// ============================================================
// 6) route('op-export') — طلبات التصدير وشهادات المنشأ
// ============================================================
route('op-export', () => {
  if (!opGuard()) return;
  const list = db.originRequests || [];
  setPage('التصدير وشهادات المنشأ', `${list.length} طلب تصدير / شهادة منشأ — معالجة وإصدار`);

  const pending = list.filter(x => x.status === 'pending').length;
  const processing = list.filter(x => x.status === 'processing').length;
  const issued = list.filter(x => x.status === 'issued').length;
  const rejected = list.filter(x => x.status === 'rejected').length;

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card"><div class="label">قيد الانتظار</div><div class="value">${pending}</div><div class="hint">طلبات جديدة</div></div>
      <div class="stat-card"><div class="label">قيد المعالجة</div><div class="value">${processing}</div><div class="hint">تحت الإجراء</div></div>
      <div class="stat-card stat-success"><div class="label">صادرة</div><div class="value">${issued}</div><div class="hint">أُنجزت</div></div>
      <div class="stat-card stat-decline"><div class="label">مرفوض</div><div class="value">${rejected}</div><div class="hint">لم تُقبل</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div><div class="panel-title">طلبات التصدير</div><div class="panel-subtitle">اضغط على أي طلب لعرض تفاصيل الشحنة</div></div>
      </div>
      <div id="opexp-wrap" class="panel-body no-padding"></div>
    </div>
  `;
  opOriginRenderTable();
});

function opOriginRenderTable() {
  const wrap = $('#opexp-wrap');
  if (!wrap) return;
  const list = (db.originRequests || []).slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">🚢</div><div class="empty-title">لا طلبات تصدير</div><div class="text-muted">لم يرد أي طلب تصدير أو شهادة منشأ بعد</div></div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="table">
      <thead>
        <tr><th>العضو</th><th>النشاط التجاري</th><th>النوع</th><th>الوجهة</th><th>البضاعة</th><th>القيمة</th><th>الحالة</th><th>إجراءات</th></tr>
      </thead>
      <tbody>
        ${list.map(r => `
          <tr onclick="opOriginView('${r.reqId}')" style="cursor:pointer;">
            <td><strong>${escapeHtml(r.memberName)}</strong></td>
            <td><span class="text-muted text-small">${escapeHtml(r.businessName || '—')}</span></td>
            <td>${escapeHtml(r.type || '—')}</td>
            <td>${escapeHtml(r.destination || '—')}</td>
            <td style="max-width:220px;"><span class="text-small text-muted">${escapeHtml(opTruncate(r.goods, 40))}</span></td>
            <td><strong style="color:var(--gold);">${fmtIQD(r.value)}</strong></td>
            <td>${opOriginBadge(r.status)}</td>
            <td class="actions-cell" onclick="event.stopPropagation();">
              <button class="btn btn-outline btn-sm" onclick="opOriginView('${r.reqId}')">عرض وإجراء</button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function opOriginView(reqId) {
  const r = (db.originRequests || []).find(x => x.reqId === reqId);
  if (!r) { toast('الطلب غير موجود', 'error'); return; }
  const m = opMember(r.memberId);

  const body = `
    <div class="form-section">
      <div class="form-section-title">📦 تفاصيل الشحنة</div>
      <table class="receipt-table" style="width:100%;">
        <tr><th>نوع الطلب:</th><td><strong>${escapeHtml(r.type || '—')}</strong></td></tr>
        <tr><th>الوجهة:</th><td>${escapeHtml(r.destination || '—')}</td></tr>
        <tr><th>البضاعة:</th><td>${escapeHtml(r.goods || '—')}</td></tr>
        <tr><th>الكمية:</th><td>${escapeHtml(r.quantity || '—')}</td></tr>
        <tr><th>القيمة:</th><td><strong style="color:var(--gold);">${fmtIQD(r.value)}</strong></td></tr>
        <tr><th>الحالة:</th><td>${opOriginBadge(r.status)}</td></tr>
        <tr><th>تاريخ الطلب:</th><td>${formatDate(r.createdAt)}</td></tr>
      </table>
    </div>

    <div class="form-section">
      <div class="form-section-title">👤 مقدّم الطلب</div>
      <table class="receipt-table" style="width:100%;">
        <tr><th>العضو:</th><td>${escapeHtml(r.memberName)}</td></tr>
        <tr><th>النشاط التجاري:</th><td>${escapeHtml(r.businessName || '—')}</td></tr>
        <tr><th>الهاتف:</th><td dir="ltr" style="text-align:right;">${escapeHtml(m?.phone || '—')}</td></tr>
        <tr><th>البريد الإلكتروني:</th><td dir="ltr" style="text-align:right;">${escapeHtml(m?.email || '—')}</td></tr>
      </table>
    </div>

    ${r.note ? `
    <div class="form-section">
      <div class="form-section-title">📝 ملاحظة العضو</div>
      <div style="padding:12px 14px;background:var(--ivory-warm);border-radius:8px;font-size:14px;line-height:1.8;white-space:pre-wrap;">${escapeHtml(r.note)}</div>
    </div>` : ''}
  `;

  const footer = `
    <button class="btn btn-outline" onclick="closeModal()">إغلاق</button>
    ${r.status !== 'processing' && r.status !== 'issued' ? `<button class="btn btn-primary" onclick="opOriginSetStatus('${r.reqId}','processing')">⚙️ بدء المعالجة</button>` : ''}
    ${r.status !== 'issued' ? `<button class="btn btn-gold" onclick="opOriginSetStatus('${r.reqId}','issued')">📤 إصدار</button>` : ''}
    ${r.status !== 'rejected' && r.status !== 'issued' ? `<button class="btn btn-danger" onclick="opOriginSetStatus('${r.reqId}','rejected')">✗ رفض</button>` : ''}
  `;

  openModal(`طلب تصدير — ${r.memberName}`, body, footer);
}

function opOriginSetStatus(reqId, status) {
  const r = (db.originRequests || []).find(x => x.reqId === reqId);
  if (!r) return;
  r.status = status;
  r.decidedAt = new Date().toISOString();
  saveData();
  const actionMap = { processing: 'بدء معالجة طلب تصدير', issued: 'إصدار شهادة منشأ/تصدير', rejected: 'رفض طلب تصدير' };
  logActivity(actionMap[status] || 'تحديث طلب تصدير', `${r.memberName} — ${r.type} → ${r.destination}`, status === 'issued' ? 'approve' : status === 'rejected' ? 'reject' : 'info');
  setNavCounts();
  const toastMap = { processing: 'تم بدء معالجة الطلب', issued: 'تم إصدار الشهادة ✓', rejected: 'تم رفض الطلب' };
  toast(toastMap[status] || 'تم تحديث الطلب', status === 'rejected' ? 'error' : 'success');
  closeModal();
  opRerender('op-export');
}

// ============================================================
// 7) route('op-support') — الشكاوى والمقترحات
// ============================================================
route('op-support', () => {
  if (!opGuard()) return;
  const list = db.complaints || [];
  setPage('الشكاوى والمقترحات', `${list.length} تذكرة دعم من الأعضاء — رد ومعالجة`);

  const open = list.filter(x => x.status === 'open').length;
  const inProgress = list.filter(x => x.status === 'in_progress').length;
  const resolved = list.filter(x => x.status === 'resolved').length;

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card"><div class="label">إجمالي التذاكر</div><div class="value">${list.length}</div><div class="hint">شكاوى ومقترحات</div></div>
      <div class="stat-card"><div class="label">مفتوح</div><div class="value">${open}</div><div class="hint">بانتظار الرد</div></div>
      <div class="stat-card"><div class="label">قيد المعالجة</div><div class="value">${inProgress}</div><div class="hint">تمت الاستجابة</div></div>
      <div class="stat-card stat-success"><div class="label">تم الحل</div><div class="value">${resolved}</div><div class="hint">أُغلقت بنجاح</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div><div class="panel-title">صندوق الدعم</div><div class="panel-subtitle">اضغط على أي تذكرة لعرضها والرد عليها</div></div>
      </div>
      <div id="opsup-wrap" class="panel-body no-padding"></div>
    </div>
  `;
  opTicketRenderTable();
});

function opTicketRenderTable() {
  const wrap = $('#opsup-wrap');
  if (!wrap) return;
  const list = (db.complaints || []).slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty"><div class="empty-icon">💬</div><div class="empty-title">لا تذاكر دعم</div><div class="text-muted">لم ترد أي شكوى أو مقترح بعد</div></div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="table">
      <thead>
        <tr><th>العضو</th><th>النوع</th><th>الموضوع</th><th>التاريخ</th><th>الحالة</th><th>إجراءات</th></tr>
      </thead>
      <tbody>
        ${list.map(t => `
          <tr onclick="opTicketView('${t.ticketId}')" style="cursor:pointer;">
            <td><strong>${escapeHtml(t.memberName)}</strong></td>
            <td>${escapeHtml(t.kind || '—')}</td>
            <td style="max-width:260px;">${escapeHtml(opTruncate(t.subject, 50))}</td>
            <td><span class="text-small">${formatDate(t.createdAt)}</span></td>
            <td>${opTicketBadge(t.status)}</td>
            <td class="actions-cell" onclick="event.stopPropagation();">
              <button class="btn btn-outline btn-sm" onclick="opTicketView('${t.ticketId}')">عرض والرد</button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function opTicketView(ticketId) {
  const t = (db.complaints || []).find(x => x.ticketId === ticketId);
  if (!t) { toast('التذكرة غير موجودة', 'error'); return; }
  const m = opMember(t.memberId);

  const body = `
    <div class="form-section">
      <div class="form-section-title">🎫 بيانات التذكرة</div>
      <table class="receipt-table" style="width:100%;">
        <tr><th>النوع:</th><td><strong>${escapeHtml(t.kind || '—')}</strong></td></tr>
        <tr><th>الموضوع:</th><td>${escapeHtml(t.subject)}</td></tr>
        <tr><th>العضو:</th><td>${escapeHtml(t.memberName)}</td></tr>
        <tr><th>الهاتف:</th><td dir="ltr" style="text-align:right;">${escapeHtml(m?.phone || '—')}</td></tr>
        <tr><th>الحالة:</th><td>${opTicketBadge(t.status)}</td></tr>
        <tr><th>تاريخ الإرسال:</th><td>${formatDate(t.createdAt)}</td></tr>
      </table>
    </div>

    <div class="form-section">
      <div class="form-section-title">📝 نص التذكرة</div>
      <div style="padding:12px 14px;background:var(--ivory-warm);border-radius:8px;font-size:14px;line-height:1.8;white-space:pre-wrap;">${escapeHtml(t.body || '—')}</div>
    </div>

    ${t.response ? `
    <div class="form-section">
      <div class="form-section-title">📨 الرد الحالي</div>
      <div style="padding:12px 14px;background:#eef4ee;border-right:4px solid var(--success);border-radius:8px;font-size:14px;line-height:1.8;white-space:pre-wrap;">${escapeHtml(t.response)}</div>
      ${t.respondedAt ? `<div class="text-muted text-small" style="margin-top:6px;">📅 تاريخ الرد: ${formatDate(t.respondedAt)}</div>` : ''}
    </div>` : ''}

    <div class="form-section">
      <div class="form-section-title">✍️ كتابة رد</div>
      <div class="field field-full">
        <label>نص الرد (يظهر للعضو)</label>
        <textarea class="input" id="opsup-response" rows="4" placeholder="اكتب رداً على التذكرة...">${escapeHtml(t.response || '')}</textarea>
      </div>
    </div>
  `;

  const footer = `
    <button class="btn btn-outline" onclick="closeModal()">إغلاق</button>
    <button class="btn btn-primary" onclick="opTicketRespond('${t.ticketId}')">📨 إرسال الرد</button>
    ${t.status !== 'resolved' ? `<button class="btn btn-gold" onclick="opTicketResolve('${t.ticketId}')">✓ تم الحل</button>` : ''}
  `;

  openModal(`تذكرة دعم — ${t.subject}`, body, footer);
}

function opTicketRespond(ticketId) {
  const t = (db.complaints || []).find(x => x.ticketId === ticketId);
  if (!t) return;
  const ta = document.getElementById('opsup-response');
  const text = ta ? ta.value.trim() : '';
  if (!text) { toast('اكتب نص الرد أولاً', 'error'); return; }
  t.response = text;
  t.respondedAt = new Date().toISOString();
  t.status = 'in_progress';
  saveData();
  logActivity('الرد على تذكرة دعم', `${t.memberName} — ${t.subject}`, 'edit');
  setNavCounts();
  toast('تم إرسال الرد للعضو ✓', 'success');
  closeModal();
  opRerender('op-support');
}

function opTicketResolve(ticketId) {
  const t = (db.complaints || []).find(x => x.ticketId === ticketId);
  if (!t) return;
  t.status = 'resolved';
  t.resolvedAt = new Date().toISOString();
  saveData();
  logActivity('إغلاق تذكرة دعم — تم الحل', `${t.memberName} — ${t.subject}`, 'approve');
  setNavCounts();
  toast('تم تعليم التذكرة كمحلولة ✓', 'success');
  closeModal();
  opRerender('op-support');
}

// ---------- expose onclick handlers ----------
window.opInqRenderTable = opInqRenderTable;
window.opInqView = opInqView;
window.opInqSetStatus = opInqSetStatus;

window.opPartRenderTable = opPartRenderTable;
window.opPartFilter = opPartFilter;
window.opPartDecide = opPartDecide;

window.opSponRenderTable = opSponRenderTable;
window.opSponDecide = opSponDecide;

window.opOppAppRenderTable = opOppAppRenderTable;
window.opOppAppDecide = opOppAppDecide;

window.opRegRenderTable = opRegRenderTable;
window.opRegSetStatus = opRegSetStatus;

window.opOriginRenderTable = opOriginRenderTable;
window.opOriginView = opOriginView;
window.opOriginSetStatus = opOriginSetStatus;

window.opTicketRenderTable = opTicketRenderTable;
window.opTicketView = opTicketView;
window.opTicketRespond = opTicketRespond;
window.opTicketResolve = opTicketResolve;
