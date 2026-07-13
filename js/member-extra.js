// ============================================================
// ====== MEMBER PORTAL — EXTRA MODULES ========================
//  الفرص، الدورات، خدمات التصدير والمنشأ، الشكاوى والمقترحات
// ============================================================

// ---------- Local status label helpers (map → nearest badge modifier) ----------
function oppAppStatusLabel(s) {
  const map = { pending: 'قيد المراجعة', shortlisted: 'قائمة قصيرة', approved: 'مقبول', accepted: 'مقبول', rejected: 'مرفوض' };
  const mod = { pending: 'pending', shortlisted: 'shortlisted', approved: 'accepted', accepted: 'accepted', rejected: 'rejected' };
  return `<span class="badge-pill badge-${mod[s] || 'neutral'}">${map[s] || s}</span>`;
}
function courseRegStatusLabel(s) {
  const map = { registered: 'مُسجّل', confirmed: 'مؤكّد', cancelled: 'ملغى' };
  const mod = { registered: 'pending', confirmed: 'success', cancelled: 'neutral' };
  return `<span class="badge-pill badge-${mod[s] || 'neutral'}">${map[s] || s}</span>`;
}
function originStatusLabel(s) {
  const map = { pending: 'قيد الانتظار', processing: 'قيد المعالجة', issued: 'صادرة', rejected: 'مرفوض' };
  const mod = { pending: 'pending', processing: 'warning', issued: 'success', rejected: 'rejected' };
  return `<span class="badge-pill badge-${mod[s] || 'neutral'}">${map[s] || s}</span>`;
}
function complaintStatusLabel(s) {
  const map = { open: 'مفتوح', in_progress: 'قيد المعالجة', resolved: 'تم الحل', closed: 'مغلق' };
  const mod = { open: 'pending', in_progress: 'warning', resolved: 'success', closed: 'neutral' };
  return `<span class="badge-pill badge-${mod[s] || 'neutral'}">${map[s] || s}</span>`;
}

// ============================================================
// -------------- member-opportunities ------------------------
// ============================================================
let _oppTab = 'available';
function switchOppTab(tab) { _oppTab = tab; if (memberRoutes['member-opportunities']) memberRoutes['member-opportunities'](); }

memberRoute('member-opportunities', () => {
  if (!currentMember) return;
  setMemberPage('الفرص والمناقصات', 'فرص أعمال ومناقصات وشراكات مطروحة لأعضاء الغرفة');

  const seg = `
    <div class="seg-control">
      <button class="seg-btn ${_oppTab === 'available' ? 'active' : ''}" onclick="switchOppTab('available')">الفرص المتاحة</button>
      <button class="seg-btn ${_oppTab === 'mine' ? 'active' : ''}" onclick="switchOppTab('mine')">تقديماتي</button>
    </div>`;

  let content = '';
  if (_oppTab === 'available') {
    const published = (db.opportunities || []).filter(o => o.status === 'published');
    const cards = published.map(o => `
      <div class="prj-card" style="--prj-color:${o.coverColor || '#213c27'};">
        <div class="prj-cover" style="--prj-color:${o.coverColor || '#213c27'};">
          <div class="prj-sector">${escapeHtml(o.type)}</div>
          <div class="prj-title">${escapeHtml(o.title)}</div>
        </div>
        <div class="prj-body">
          <div class="prj-desc">${escapeHtml(o.description)}</div>
          <div class="prj-meta">
            <div class="prj-meta-item">
              <div class="prj-meta-label">القطاع</div>
              <div class="prj-meta-value">${escapeHtml(o.sector)}</div>
            </div>
            <div class="prj-meta-item">
              <div class="prj-meta-label">الموقع</div>
              <div class="prj-meta-value">${escapeHtml(o.location || '—')}</div>
            </div>
            <div class="prj-meta-item">
              <div class="prj-meta-label">القيمة التقديرية</div>
              <div class="prj-meta-value">${o.budget ? fmtIQD(o.budget) : 'غير محدد'}</div>
            </div>
            <div class="prj-meta-item">
              <div class="prj-meta-label">آخر موعد للتقديم</div>
              <div class="prj-meta-value">${formatDate(o.deadline)}</div>
            </div>
          </div>
        </div>
        <div class="prj-foot">
          <span style="font-size:12px;color:var(--muted);">📅 ${formatDate(o.deadline)}</span>
          <button class="btn btn-gold btn-sm" onclick="openOpportunityForm('${o.oppId}')">تقديم على الفرصة ←</button>
        </div>
      </div>
    `).join('');
    content = `
      <div class="panel" style="padding:0;">
        <div class="panel-body" style="padding:22px;">
          <div class="panel-title" style="margin-bottom:6px;">فرص أعمال ومناقصات مطروحة</div>
          <div class="panel-subtitle" style="margin-bottom:18px;">تصفّح الفرص التجارية والمناقصات وقدّم عرضك مباشرةً عبر البوابة.</div>
          ${published.length === 0
            ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد فرص متاحة بعد.</div>`
            : `<div class="prj-grid">${cards}</div>`}
        </div>
      </div>`;
  } else {
    const mine = (db.opportunityApplications || []).filter(a => a.memberId === currentMember.memberId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const rows = mine.map(a => `
      <tr>
        <td><strong>${escapeHtml(a.oppTitle)}</strong></td>
        <td>${a.offer ? fmtIQD(a.offer) : '—'}</td>
        <td>${a.note ? escapeHtml(a.note) : '—'}</td>
        <td>${oppAppStatusLabel(a.status)}</td>
        <td style="color:var(--muted);font-size:12px;">${formatDate(a.createdAt)}</td>
      </tr>
    `).join('');
    content = `
      <div class="panel">
        <div class="panel-header">
          <div>
            <div class="panel-title">تقديماتي على الفرص</div>
            <div class="panel-subtitle">${mine.length} تقديم</div>
          </div>
          <button class="btn btn-gold btn-sm" onclick="switchOppTab('available')">تصفّح الفرص</button>
        </div>
        <div class="panel-body no-padding">
          ${mine.length === 0
            ? `<div style="padding:32px;text-align:center;color:var(--muted);">لم تقدّم على أي فرصة بعد.</div>`
            : `<table class="table">
                 <thead><tr><th>الفرصة</th><th>قيمة العرض</th><th>ملاحظة</th><th>الحالة</th><th>تاريخ التقديم</th></tr></thead>
                 <tbody>${rows}</tbody>
               </table>`}
        </div>
      </div>`;
  }

  document.getElementById('member-view').innerHTML = seg + content;
});

function openOpportunityForm(oppId) {
  const o = (db.opportunities || []).find(x => x.oppId === oppId);
  if (!o) return;
  const body = `
    <div class="form-section">
      <div class="form-section-title">📌 التقديم على: ${escapeHtml(o.title)}</div>
      <div style="padding:12px;background:var(--ivory-warm);border-radius:8px;margin-bottom:14px;font-size:13px;">
        <div><strong>النوع:</strong> ${escapeHtml(o.type)}</div>
        <div><strong>القطاع:</strong> ${escapeHtml(o.sector)}</div>
        <div><strong>القيمة التقديرية:</strong> ${o.budget ? fmtIQD(o.budget) : 'غير محدد'}</div>
        <div><strong>آخر موعد:</strong> ${formatDate(o.deadline)}</div>
      </div>
      <div class="form-grid">
        <div class="field field-full">
          <label>اسم النشاط / الشركة</label>
          <input class="input" id="opp-business" value="${escapeHtml(currentMember.businessName || '')}" placeholder="اسم نشاطك التجاري">
        </div>
        <div class="field field-full">
          <label>قيمة العرض (د.ع) — اختياري</label>
          <input class="input" id="opp-offer" type="number" placeholder="مثال: 42000000">
        </div>
        <div class="field field-full">
          <label>ملاحظة / تفاصيل العرض</label>
          <textarea class="input" id="opp-note" rows="4" placeholder="اذكر تفاصيل عرضك، مزاياك التنافسية، ومدة التنفيذ..."></textarea>
        </div>
      </div>
    </div>
  `;
  openModal('تقديم على فرصة', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-gold" onclick="submitOpportunityApp('${oppId}')">إرسال التقديم</button>
  `);
}

function submitOpportunityApp(oppId) {
  const o = (db.opportunities || []).find(x => x.oppId === oppId);
  if (!o) return;
  const businessName = document.getElementById('opp-business').value.trim();
  const offerRaw = document.getElementById('opp-offer').value.trim();
  const note = document.getElementById('opp-note').value.trim();
  if (!note) { toast('الرجاء كتابة تفاصيل العرض', 'error'); return; }
  const offer = offerRaw ? Number(offerRaw) : null;
  if (offerRaw && (isNaN(offer) || offer <= 0)) { toast('أدخل قيمة عرض صحيحة', 'error'); return; }
  const app = {
    appId: 'oa-' + Math.random().toString(36).slice(2, 8),
    oppId, oppTitle: o.title,
    memberId: currentMember.memberId, memberName: currentMember.fullName,
    businessName: businessName || currentMember.businessName || '',
    offer, note,
    createdAt: new Date().toISOString(), status: 'pending'
  };
  if (!db.opportunityApplications) db.opportunityApplications = [];
  db.opportunityApplications.unshift(app);
  saveData();
  logMemberActivity('تقديم على فرصة', o.title);
  closeModal();
  toast('تم إرسال تقديمك بنجاح — ستتم مراجعته من قبل الغرفة', 'success');
  _oppTab = 'mine';
  memberNavigate('member-opportunities');
}

// ============================================================
// -------------- member-courses ------------------------------
// ============================================================
let _courseTab = 'available';
function switchCourseTab(tab) { _courseTab = tab; if (memberRoutes['member-courses']) memberRoutes['member-courses'](); }

memberRoute('member-courses', () => {
  if (!currentMember) return;
  setMemberPage('الدورات والورش التدريبية', 'طوّر مهاراتك عبر برامج الغرفة التدريبية');

  const seg = `
    <div class="seg-control">
      <button class="seg-btn ${_courseTab === 'available' ? 'active' : ''}" onclick="switchCourseTab('available')">الدورات المتاحة</button>
      <button class="seg-btn ${_courseTab === 'mine' ? 'active' : ''}" onclick="switchCourseTab('mine')">دوراتي</button>
    </div>`;

  let content = '';
  if (_courseTab === 'available') {
    const published = (db.courses || []).filter(c => c.status === 'published');
    const cards = published.map(c => `
      <div class="prj-card" style="--prj-color:${c.coverColor || '#213c27'};">
        <div class="prj-cover" style="--prj-color:${c.coverColor || '#213c27'};">
          <div class="prj-sector">${escapeHtml(c.category)}</div>
          <div class="prj-title">${escapeHtml(c.title)}</div>
        </div>
        <div class="prj-body">
          <div class="prj-desc">${escapeHtml(c.description)}</div>
          <div class="prj-meta">
            <div class="prj-meta-item">
              <div class="prj-meta-label">المدرّب</div>
              <div class="prj-meta-value" style="font-size:12px;font-weight:600;">${escapeHtml(c.instructor)}</div>
            </div>
            <div class="prj-meta-item">
              <div class="prj-meta-label">تاريخ البدء</div>
              <div class="prj-meta-value">${formatDate(c.startDate)}</div>
            </div>
            <div class="prj-meta-item">
              <div class="prj-meta-label">المدة</div>
              <div class="prj-meta-value">${formatNumber(c.durationHours)} ساعة — ${formatNumber(c.sessions)} جلسات</div>
            </div>
            <div class="prj-meta-item">
              <div class="prj-meta-label">المقاعد</div>
              <div class="prj-meta-value">${formatNumber(c.capacity)} مقعد</div>
            </div>
          </div>
        </div>
        <div class="prj-foot">
          <span class="svc-fee">${c.fee ? fmtIQD(c.fee) : 'مجاني'}</span>
          <button class="btn btn-gold btn-sm" onclick="openCourseRegForm('${c.courseId}')">التسجيل في الدورة ←</button>
        </div>
      </div>
    `).join('');
    content = `
      <div class="panel" style="padding:0;">
        <div class="panel-body" style="padding:22px;">
          <div class="panel-title" style="margin-bottom:6px;">الدورات والورش المتاحة</div>
          <div class="panel-subtitle" style="margin-bottom:18px;">برامج تدريبية معتمدة تُقدّمها الغرفة لتطوير قدرات أعضائها.</div>
          ${published.length === 0
            ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد دورات متاحة بعد.</div>`
            : `<div class="prj-grid">${cards}</div>`}
        </div>
      </div>`;
  } else {
    const mine = (db.courseRegistrations || []).filter(r => r.memberId === currentMember.memberId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const rows = mine.map(r => `
      <tr>
        <td><strong>${escapeHtml(r.courseTitle)}</strong></td>
        <td>${escapeHtml(r.attendeeName)}</td>
        <td><span style="font-family:'Plus Jakarta Sans',sans-serif;">${escapeHtml(r.phone || '—')}</span></td>
        <td>${courseRegStatusLabel(r.status)}</td>
        <td style="color:var(--muted);font-size:12px;">${formatDate(r.createdAt)}</td>
      </tr>
    `).join('');
    content = `
      <div class="panel">
        <div class="panel-header">
          <div>
            <div class="panel-title">دوراتي المسجّلة</div>
            <div class="panel-subtitle">${mine.length} تسجيل</div>
          </div>
          <button class="btn btn-gold btn-sm" onclick="switchCourseTab('available')">تصفّح الدورات</button>
        </div>
        <div class="panel-body no-padding">
          ${mine.length === 0
            ? `<div style="padding:32px;text-align:center;color:var(--muted);">لم تسجّل في أي دورة بعد.</div>`
            : `<table class="table">
                 <thead><tr><th>الدورة</th><th>المشارك</th><th>الهاتف</th><th>الحالة</th><th>تاريخ التسجيل</th></tr></thead>
                 <tbody>${rows}</tbody>
               </table>`}
        </div>
      </div>`;
  }

  document.getElementById('member-view').innerHTML = seg + content;
});

function openCourseRegForm(courseId) {
  const c = (db.courses || []).find(x => x.courseId === courseId);
  if (!c) return;
  const body = `
    <div class="form-section">
      <div class="form-section-title">🎓 التسجيل في: ${escapeHtml(c.title)}</div>
      <div style="padding:12px;background:var(--ivory-warm);border-radius:8px;margin-bottom:14px;font-size:13px;">
        <div><strong>المدرّب:</strong> ${escapeHtml(c.instructor)}</div>
        <div><strong>تاريخ البدء:</strong> ${formatDate(c.startDate)}</div>
        <div><strong>المدة:</strong> ${formatNumber(c.durationHours)} ساعة — ${formatNumber(c.sessions)} جلسات</div>
        <div><strong>الرسوم:</strong> ${c.fee ? fmtIQD(c.fee) : 'مجاني'}</div>
      </div>
      <div class="form-grid">
        <div class="field field-full">
          <label>اسم المشارك</label>
          <input class="input" id="crs-attendee" value="${escapeHtml(currentMember.fullName)}" placeholder="اسم من سيحضر الدورة">
        </div>
        <div class="field field-full">
          <label>رقم الهاتف</label>
          <input class="input" id="crs-phone" value="${escapeHtml(currentMember.phone || '')}" placeholder="مثال: 07701234567">
        </div>
        <div class="field field-full">
          <label>ملاحظة — اختياري</label>
          <textarea class="input" id="crs-note" rows="3" placeholder="أي ملاحظات أو متطلبات خاصة..."></textarea>
        </div>
      </div>
    </div>
  `;
  openModal('التسجيل في دورة', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-gold" onclick="submitCourseReg('${courseId}')">تأكيد التسجيل</button>
  `);
}

function submitCourseReg(courseId) {
  const c = (db.courses || []).find(x => x.courseId === courseId);
  if (!c) return;
  const attendeeName = document.getElementById('crs-attendee').value.trim() || currentMember.fullName;
  const phone = document.getElementById('crs-phone').value.trim();
  const note = document.getElementById('crs-note').value.trim();
  if (!phone) { toast('الرجاء إدخال رقم الهاتف', 'error'); return; }
  const reg = {
    regId: 'cg-' + Math.random().toString(36).slice(2, 8),
    courseId, courseTitle: c.title,
    memberId: currentMember.memberId, memberName: currentMember.fullName,
    attendeeName, phone, note,
    createdAt: new Date().toISOString(), status: 'registered'
  };
  if (!db.courseRegistrations) db.courseRegistrations = [];
  db.courseRegistrations.unshift(reg);
  saveData();
  logMemberActivity('التسجيل في دورة', c.title);
  closeModal();
  toast('تم تسجيلك في الدورة بنجاح', 'success');
  _courseTab = 'mine';
  memberNavigate('member-courses');
}

// ============================================================
// -------------- member-export -------------------------------
//  شهادة منشأ / تصديق فاتورة / خدمات تصدير واستيراد
// ============================================================
memberRoute('member-export', () => {
  if (!currentMember) return;
  setMemberPage('شهادة المنشأ وخدمات التصدير', 'خدمات تسهّل تصدير واستيراد منتجاتك');

  const mine = (db.originRequests || []).filter(r => r.memberId === currentMember.memberId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const rows = mine.map(r => `
    <tr>
      <td><strong>${escapeHtml(r.type)}</strong></td>
      <td>${escapeHtml(r.destination)}</td>
      <td>${escapeHtml(r.goods)}</td>
      <td>${escapeHtml(r.quantity || '—')}</td>
      <td>${r.value ? fmtIQD(r.value) : '—'}</td>
      <td>${originStatusLabel(r.status)}</td>
      <td style="color:var(--muted);font-size:12px;">${formatDate(r.createdAt)}</td>
    </tr>
  `).join('');

  document.getElementById('member-view').innerHTML = `
    <div class="member-hero">
      <h1>شهادة المنشأ وخدمات التصدير والاستيراد</h1>
      <p>تصدر غرفة تجارة كربلاء المقدسة شهادات المنشأ وتصدّق الفواتير التجارية، وتقدّم خدمات مساندة لتسهيل عمليات التصدير والاستيراد لأعضائها.</p>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">تقديم طلب جديد</div>
          <div class="panel-subtitle">اختر نوع الخدمة واملأ بيانات الشحنة</div>
        </div>
      </div>
      <div class="panel-body">
        <div class="form-section">
          <div class="form-grid">
            <div class="field">
              <label>نوع الخدمة</label>
              <select class="select" id="or-type">
                <option value="شهادة منشأ">شهادة منشأ</option>
                <option value="تصديق فاتورة">تصديق فاتورة</option>
                <option value="خدمة تصدير">خدمة تصدير</option>
                <option value="خدمة استيراد">خدمة استيراد</option>
              </select>
            </div>
            <div class="field">
              <label>الوجهة / بلد المقصد</label>
              <input class="input" id="or-destination" placeholder="مثال: الكويت">
            </div>
            <div class="field field-full">
              <label>وصف البضاعة</label>
              <input class="input" id="or-goods" placeholder="مثال: تمور معبّأة ومنتجات غذائية محلية">
            </div>
            <div class="field">
              <label>الكمية</label>
              <input class="input" id="or-quantity" placeholder="مثال: 5 أطنان">
            </div>
            <div class="field">
              <label>القيمة التقديرية (د.ع)</label>
              <input class="input" id="or-value" type="number" placeholder="مثال: 12000000">
            </div>
            <div class="field field-full">
              <label>ملاحظات — اختياري</label>
              <textarea class="input" id="or-note" rows="3" placeholder="أي تفاصيل إضافية حول الشحنة أو الطلب..."></textarea>
            </div>
          </div>
          <div style="display:flex;gap:10px;margin-top:16px;">
            <button class="btn btn-gold" onclick="submitOriginRequest()">📤 إرسال الطلب</button>
          </div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">طلباتي السابقة</div>
          <div class="panel-subtitle">${mine.length} طلب</div>
        </div>
      </div>
      <div class="panel-body no-padding">
        ${mine.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد طلبات بعد.</div>`
          : `<table class="table">
               <thead><tr><th>الخدمة</th><th>الوجهة</th><th>البضاعة</th><th>الكمية</th><th>القيمة</th><th>الحالة</th><th>التاريخ</th></tr></thead>
               <tbody>${rows}</tbody>
             </table>`}
      </div>
    </div>
  `;
});

function submitOriginRequest() {
  const type = document.getElementById('or-type').value;
  const destination = document.getElementById('or-destination').value.trim();
  const goods = document.getElementById('or-goods').value.trim();
  const quantity = document.getElementById('or-quantity').value.trim();
  const valueRaw = document.getElementById('or-value').value.trim();
  const note = document.getElementById('or-note').value.trim();
  if (!destination || !goods) { toast('الرجاء تعبئة الوجهة ووصف البضاعة', 'error'); return; }
  const value = valueRaw ? Number(valueRaw) : null;
  if (valueRaw && (isNaN(value) || value < 0)) { toast('أدخل قيمة صحيحة', 'error'); return; }
  const req = {
    reqId: 'or-' + Math.random().toString(36).slice(2, 8),
    memberId: currentMember.memberId, memberName: currentMember.fullName,
    businessName: currentMember.businessName || '',
    type, destination, goods, quantity, value, note,
    createdAt: new Date().toISOString(), status: 'pending'
  };
  if (!db.originRequests) db.originRequests = [];
  db.originRequests.unshift(req);
  saveData();
  logMemberActivity('طلب خدمة تصدير/منشأ', type + ' — ' + destination);
  toast('تم إرسال طلبك بنجاح — ستتم معالجته من قبل الغرفة', 'success');
  memberNavigate('member-export');
}

// ============================================================
// -------------- member-support ------------------------------
//  الشكاوى والمقترحات
// ============================================================
memberRoute('member-support', () => {
  if (!currentMember) return;
  setMemberPage('الشكاوى والمقترحات', 'رأيك يهمّنا — شاركنا شكواك أو اقتراحك');

  const mine = (db.complaints || []).filter(c => c.memberId === currentMember.memberId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const items = mine.map(c => `
    <div class="panel" style="margin-bottom:14px;">
      <div class="panel-body">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <span class="badge-pill badge-gold">${escapeHtml(c.kind)}</span>
          ${complaintStatusLabel(c.status)}
          <span style="margin-right:auto;color:var(--muted);font-size:12px;">${formatDate(c.createdAt)}</span>
        </div>
        <div style="font-weight:700;font-size:15px;margin-bottom:4px;">${escapeHtml(c.subject)}</div>
        <div style="font-size:13px;color:var(--text);line-height:1.7;">${escapeHtml(c.body)}</div>
        ${c.response ? `
          <div style="border-inline-start:3px solid var(--gold);background:var(--gold-soft, rgba(181,136,55,0.12));border-radius:8px;padding:10px 12px;margin-top:12px;">
            <div style="font-weight:700;font-size:12px;color:var(--gold);margin-bottom:4px;">📩 ردّ الغرفة</div>
            <div style="font-size:13px;line-height:1.7;">${escapeHtml(c.response)}</div>
            ${c.respondedAt ? `<div style="font-size:11px;opacity:0.6;margin-top:6px;">${formatDate(c.respondedAt)}</div>` : ''}
          </div>` : ''}
      </div>
    </div>
  `).join('');

  document.getElementById('member-view').innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">تقديم شكوى أو مقترح</div>
          <div class="panel-subtitle">سنراجع رسالتك ونردّ عليك في أقرب وقت</div>
        </div>
      </div>
      <div class="panel-body">
        <div class="form-section">
          <div class="form-grid">
            <div class="field">
              <label>النوع</label>
              <select class="select" id="cmp-kind">
                <option value="شكوى">شكوى</option>
                <option value="مقترح">مقترح</option>
              </select>
            </div>
            <div class="field">
              <label>الموضوع</label>
              <input class="input" id="cmp-subject" placeholder="عنوان مختصر للرسالة">
            </div>
            <div class="field field-full">
              <label>التفاصيل</label>
              <textarea class="input" id="cmp-body" rows="5" placeholder="اشرح شكواك أو اقتراحك بالتفصيل..."></textarea>
            </div>
          </div>
          <div style="display:flex;gap:10px;margin-top:16px;">
            <button class="btn btn-primary" onclick="submitComplaint()">📨 إرسال</button>
          </div>
        </div>
      </div>
    </div>

    <div class="panel" style="padding:0;">
      <div class="panel-body" style="padding:22px;">
        <div class="panel-title" style="margin-bottom:6px;">رسائلي السابقة</div>
        <div class="panel-subtitle" style="margin-bottom:18px;">${mine.length} رسالة</div>
        ${mine.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد رسائل بعد.</div>`
          : items}
      </div>
    </div>
  `;
});

function submitComplaint() {
  const kind = document.getElementById('cmp-kind').value;
  const subject = document.getElementById('cmp-subject').value.trim();
  const bodyText = document.getElementById('cmp-body').value.trim();
  if (!subject || !bodyText) { toast('الرجاء تعبئة الموضوع والتفاصيل', 'error'); return; }
  const ticket = {
    ticketId: 'tk-' + Math.random().toString(36).slice(2, 8),
    memberId: currentMember.memberId, memberName: currentMember.fullName,
    kind, subject, body: bodyText,
    createdAt: new Date().toISOString(), status: 'open',
    response: '', respondedAt: null
  };
  if (!db.complaints) db.complaints = [];
  db.complaints.unshift(ticket);
  saveData();
  logMemberActivity('تقديم ' + kind, subject);
  toast('تم إرسال رسالتك بنجاح — شكراً لتواصلك', 'success');
  memberNavigate('member-support');
}

// ---------- Expose inline-onclick handlers ----------
window.switchOppTab = switchOppTab;
window.openOpportunityForm = openOpportunityForm;
window.submitOpportunityApp = submitOpportunityApp;
window.switchCourseTab = switchCourseTab;
window.openCourseRegForm = openCourseRegForm;
window.submitCourseReg = submitCourseReg;
window.submitOriginRequest = submitOriginRequest;
window.submitComplaint = submitComplaint;
