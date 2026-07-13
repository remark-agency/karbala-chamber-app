// ============================================================
// ============ MEMBER PORTAL — COMMUNITY MODULE ==============
//  news feed · company catalog · events / exhibitions
// ============================================================

// -------- local status → Arabic label + badge helpers --------
function partStatusPill(status) {
  const map = {
    pending:  { txt: 'قيد المراجعة', cls: 'badge-pending' },
    approved: { txt: 'مقبول',        cls: 'badge-accepted' },
    accepted: { txt: 'مقبول',        cls: 'badge-accepted' },
    rejected: { txt: 'مرفوض',        cls: 'badge-rejected' },
  };
  const m = map[status] || { txt: status || '—', cls: 'badge-neutral' };
  return `<span class="badge-pill ${m.cls}">${escapeHtml(m.txt)}</span>`;
}
function sponsorStatusPill(status) {
  const map = {
    pending:  { txt: 'قيد المراجعة', cls: 'badge-pending' },
    accepted: { txt: 'مقبول',        cls: 'badge-accepted' },
    approved: { txt: 'مقبول',        cls: 'badge-accepted' },
    rejected: { txt: 'مرفوض',        cls: 'badge-rejected' },
  };
  const m = map[status] || { txt: status || '—', cls: 'badge-neutral' };
  return `<span class="badge-pill ${m.cls}">${escapeHtml(m.txt)}</span>`;
}

// ============================================================
// ======================= NEWS FEED ==========================
// ============================================================
memberRoute('member-news', () => {
  if (!currentMember) return;
  setMemberPage('الأخبار والإعلانات', 'آخر أخبار وإعلانات غرفة تجارة كربلاء المقدسة');

  const posts = (db.newsPosts || [])
    .filter(p => p.status === 'published')
    .sort((a, b) => {
      if (!!b.pinned !== !!a.pinned) return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
      return new Date(b.publishedAt) - new Date(a.publishedAt);
    });

  const cards = posts.map(p => `
    <div class="prj-card" style="--prj-color:${p.coverColor || '#213c27'};">
      <div class="prj-cover" style="--prj-color:${p.coverColor || '#213c27'};">
        <div class="prj-sector">${escapeHtml(p.category || 'خبر')}</div>
        <div class="prj-title">${escapeHtml(p.title)}</div>
      </div>
      <div class="prj-body">
        <div class="prj-desc">${escapeHtml(p.excerpt || '')}</div>
        <div class="prj-meta">
          <div class="prj-meta-item">
            <div class="prj-meta-label">الجهة</div>
            <div class="prj-meta-value" style="font-size:12px;font-weight:600;">${escapeHtml(p.author || 'الغرفة')}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">تاريخ النشر</div>
            <div class="prj-meta-value">${formatDate(p.publishedAt)}</div>
          </div>
        </div>
      </div>
      <div class="prj-foot">
        <span style="font-size:12px;color:var(--muted);">${p.pinned ? '📌 مثبّت' : '📅 ' + formatDate(p.publishedAt)}</span>
        <button class="btn btn-primary btn-sm" onclick="openNewsDetail('${p.postId}')">اقرأ المزيد ←</button>
      </div>
    </div>
  `).join('');

  document.getElementById('member-view').innerHTML = `
    <div class="panel" style="padding:0;">
      <div class="panel-body" style="padding:22px;">
        <div class="panel-title" style="margin-bottom:6px;">آخر المستجدّات</div>
        <div class="panel-subtitle" style="margin-bottom:18px;">تابع أخبار الغرفة، الفعاليات، والتعاميم الرسمية أولاً بأول.</div>
        ${posts.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد أخبار منشورة بعد</div>`
          : `<div class="prj-grid">${cards}</div>`}
      </div>
    </div>
  `;
});

function openNewsDetail(postId) {
  const p = (db.newsPosts || []).find(x => x.postId === postId);
  if (!p) return;
  const body = `
    <div class="form-section">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <span class="badge-pill badge-gold">${escapeHtml(p.category || 'خبر')}</span>
        <span style="font-size:12px;color:var(--muted);">${escapeHtml(p.author || 'الغرفة')} · ${formatDate(p.publishedAt)}</span>
      </div>
      <div style="height:6px;border-radius:6px;background:${p.coverColor || '#213c27'};margin-bottom:16px;"></div>
      <div style="font-size:15px;line-height:1.9;color:var(--text);white-space:pre-line;">${escapeHtml(p.body || p.excerpt || '')}</div>
    </div>
  `;
  openModal(escapeHtml(p.title), body, `<button class="btn btn-outline" onclick="closeModal()">إغلاق</button>`);
}

// ============================================================
// ==================== COMPANY CATALOG =======================
// ============================================================
let _catalogSearch = '';
let _catalogSector = 'all';

function catalogCardsHtml() {
  const term = _catalogSearch.trim().toLowerCase();
  let list = (db.companyProfiles || []).filter(c => c.status === 'active');
  if (_catalogSector !== 'all') list = list.filter(c => c.sector === _catalogSector);
  if (term) list = list.filter(c =>
    (c.name || '').toLowerCase().includes(term) ||
    (c.sector || '').toLowerCase().includes(term) ||
    (c.location || '').toLowerCase().includes(term));

  if (list.length === 0) {
    return `<div style="padding:32px;text-align:center;color:var(--muted);">لا توجد شركات مطابقة بعد</div>`;
  }

  const cards = list.map(c => {
    const color = c.logoColor || '#213c27';
    const bg = color + '22';
    const initial = (c.name || '؟').trim().charAt(0);
    return `
      <div class="svc-card" style="--svc-color:${color};--svc-bg:${bg};">
        <div class="svc-icon" style="color:${color};background:${bg};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:24px;border-radius:12px;width:52px;height:52px;">${escapeHtml(initial)}</div>
        <div class="svc-title">${escapeHtml(c.name)}</div>
        <div class="svc-desc">${escapeHtml(c.description || '')}</div>
        <div class="svc-fee">${escapeHtml(c.sector || '')} · ${escapeHtml(c.location || '')}</div>
        <div style="margin-top:8px;display:flex;gap:8px;">
          <button class="btn btn-primary btn-sm" style="flex:1;justify-content:center;" onclick="openCompanyProfile('${c.profileId}')">الملف الكامل</button>
          <button class="btn btn-outline btn-sm" style="flex:1;justify-content:center;" onclick="openCompanyContactForm('${c.profileId}')">تواصل</button>
        </div>
      </div>
    `;
  }).join('');
  return `<div class="svc-grid">${cards}</div>`;
}

memberRoute('member-catalog', () => {
  if (!currentMember) return;
  setMemberPage('دليل الشركات', 'تصفّح الشركات الأعضاء وتواصل معها مباشرة');

  const active = (db.companyProfiles || []).filter(c => c.status === 'active');
  const sectors = [...new Set(active.map(c => c.sector).filter(Boolean))];
  const chips = [`<button class="chip ${_catalogSector === 'all' ? 'active' : ''}" onclick="setCatalogSector('all')">الكل</button>`]
    .concat(sectors.map(s =>
      `<button class="chip ${_catalogSector === s ? 'active' : ''}" onclick="setCatalogSector('${escapeHtml(s)}')">${escapeHtml(s)}</button>`
    )).join('');

  document.getElementById('member-view').innerHTML = `
    <div class="panel" style="padding:0;">
      <div class="panel-body" style="padding:22px;">
        <div class="panel-title" style="margin-bottom:6px;">دليل الشركات الأعضاء</div>
        <div class="panel-subtitle" style="margin-bottom:16px;">ابحث عن شريك أو مورّد ضمن شبكة أعضاء غرفة تجارة كربلاء المقدسة.</div>
        <div class="field" style="margin-bottom:14px;">
          <input class="input" id="catalog-search" placeholder="🔎 ابحث بالاسم أو القطاع أو الموقع..." value="${escapeHtml(_catalogSearch)}" oninput="filterCatalog(this.value)">
        </div>
        <div class="row gap-8" style="flex-wrap:wrap;margin-bottom:18px;">${chips}</div>
        <div id="catalog-grid">${catalogCardsHtml()}</div>
      </div>
    </div>
  `;
});

function filterCatalog(val) {
  _catalogSearch = val;
  const grid = document.getElementById('catalog-grid');
  if (grid) grid.innerHTML = catalogCardsHtml();
}
function setCatalogSector(sector) {
  _catalogSector = sector;
  memberRoutes['member-catalog']();
}

function openCompanyProfile(profileId) {
  const c = (db.companyProfiles || []).find(x => x.profileId === profileId);
  if (!c) return;
  const color = c.logoColor || '#213c27';
  const chips = [];
  if (c.phone)    chips.push(`<a class="contact-chip" href="tel:${escapeHtml(c.phone)}">📞 ${escapeHtml(c.phone)}</a>`);
  if (c.email)    chips.push(`<a class="contact-chip" href="mailto:${escapeHtml(c.email)}">✉️ ${escapeHtml(c.email)}</a>`);
  if (c.website)  chips.push(`<a class="contact-chip" href="https://${escapeHtml(c.website)}" target="_blank" rel="noopener">🌐 ${escapeHtml(c.website)}</a>`);
  if (c.whatsapp) chips.push(`<a class="contact-chip" href="https://wa.me/${escapeHtml(c.whatsapp)}" target="_blank" rel="noopener">💬 واتساب</a>`);

  const body = `
    <div class="form-section">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
        <div style="width:56px;height:56px;border-radius:12px;background:${color}22;color:${color};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:26px;">${escapeHtml((c.name || '؟').trim().charAt(0))}</div>
        <div>
          <div style="font-weight:800;font-size:17px;">${escapeHtml(c.name)}</div>
          <div style="font-size:12px;color:var(--muted);">${escapeHtml(c.sector || '')} · ${escapeHtml(c.location || '')}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        ${c.memberTier ? `<span class="badge-pill badge-gold">عضوية ${escapeHtml(c.memberTier)}</span>` : ''}
        ${c.joinedYear ? `<span class="badge-pill badge-neutral">عضو منذ ${escapeHtml(String(c.joinedYear))}</span>` : ''}
      </div>
      <div style="font-size:14px;line-height:1.9;color:var(--text);margin-bottom:16px;">${escapeHtml(c.description || '')}</div>
      <div class="form-section-title">معلومات التواصل</div>
      <div class="contact-row">${chips.length ? chips.join('') : '<span class="text-muted text-small">لا توجد بيانات تواصل</span>'}</div>
    </div>
  `;
  openModal('الملف التعريفي للشركة', body, `
    <button class="btn btn-outline" onclick="closeModal()">إغلاق</button>
    <button class="btn btn-primary" onclick="openCompanyContactForm('${c.profileId}')">تواصل مع الشركة</button>
  `);
}

function openCompanyContactForm(profileId) {
  const c = (db.companyProfiles || []).find(x => x.profileId === profileId);
  if (!c) return;
  const m = currentMember;
  const body = `
    <div class="form-section">
      <div class="form-section-title">✉️ مراسلة: ${escapeHtml(c.name)}</div>
      <div class="form-grid">
        <div class="field"><label>اسمك</label><input class="input" id="ci-name" value="${escapeHtml(m.fullName || '')}"></div>
        <div class="field"><label>رقم الهاتف</label><input class="input" id="ci-phone" value="${escapeHtml(m.phone || '')}"></div>
        <div class="field field-full"><label>البريد الإلكتروني</label><input class="input" id="ci-email" value="${escapeHtml(m.email || '')}"></div>
        <div class="field field-full">
          <label>الرسالة</label>
          <textarea class="input" id="ci-message" rows="5" placeholder="اكتب استفسارك أو طلبك للشركة..."></textarea>
        </div>
      </div>
    </div>
  `;
  openModal('تواصل مع الشركة', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="submitCompanyInquiry('${c.profileId}')">إرسال الرسالة</button>
  `);
}

function submitCompanyInquiry(profileId) {
  const c = (db.companyProfiles || []).find(x => x.profileId === profileId);
  if (!c) return;
  const senderName  = document.getElementById('ci-name').value.trim();
  const senderPhone = document.getElementById('ci-phone').value.trim();
  const senderEmail = document.getElementById('ci-email').value.trim();
  const message     = document.getElementById('ci-message').value.trim();
  if (!senderName || !message) { toast('الرجاء تعبئة الاسم والرسالة', 'error'); return; }
  const inquiry = {
    inquiryId: 'ci-' + Math.random().toString(36).slice(2, 8),
    profileId, companyName: c.name,
    memberId: currentMember.memberId, memberName: currentMember.fullName,
    senderName, senderPhone, senderEmail, message,
    createdAt: new Date().toISOString(), status: 'new'
  };
  if (!db.companyInquiries) db.companyInquiries = [];
  db.companyInquiries.unshift(inquiry);
  saveData();
  logMemberActivity('مراسلة شركة', c.name);
  closeModal();
  toast('تم إرسال رسالتك — ستتلقى الشركة استفسارك قريباً', 'success');
  memberNavigate('member-catalog');
}

// ============================================================
// ================= EVENTS / EXHIBITIONS =====================
// ============================================================
let _eventsTab = 'events';
let _sponsorTier = null;

memberRoute('member-events', () => {
  if (!currentMember) return;
  setMemberPage('المعارض والفعاليات', 'شارك في معارض الغرفة أو ادخل كراعٍ');

  const seg = `
    <div class="seg-control">
      <button class="seg-btn ${_eventsTab === 'events' ? 'active' : ''}" onclick="setEventsTab('events')">المعارض والفعاليات</button>
      <button class="seg-btn ${_eventsTab === 'mine' ? 'active' : ''}" onclick="setEventsTab('mine')">مشاركاتي</button>
    </div>
  `;
  document.getElementById('member-view').innerHTML = seg +
    (_eventsTab === 'events' ? eventsListHtml() : myParticipationsHtml());
});

function setEventsTab(tab) {
  _eventsTab = tab;
  memberRoutes['member-events']();
}

function eventsListHtml() {
  const events = (db.events || []).filter(e => e.status === 'published')
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

  const cards = events.map(e => `
    <div class="prj-card" style="--prj-color:${e.coverColor || '#213c27'};">
      <div class="prj-cover" style="--prj-color:${e.coverColor || '#213c27'};">
        <div class="prj-sector">${escapeHtml(e.sector || 'فعالية')}</div>
        <div class="prj-title">${escapeHtml(e.title)}</div>
      </div>
      <div class="prj-body">
        <div class="prj-desc">${escapeHtml(e.description || '')}</div>
        <div class="prj-meta">
          <div class="prj-meta-item">
            <div class="prj-meta-label">التاريخ</div>
            <div class="prj-meta-value" style="font-size:12px;font-weight:600;">${formatDate(e.startDate)} — ${formatDate(e.endDate)}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">المكان</div>
            <div class="prj-meta-value" style="font-size:12px;font-weight:600;">${escapeHtml(e.venue || e.location || '—')}</div>
          </div>
        </div>
      </div>
      <div class="prj-foot" style="gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" onclick="openEventParticipationForm('${e.eventId}')">تقديم للمشاركة</button>
        <button class="btn btn-gold btn-sm" onclick="openSponsorForm('${e.eventId}')">الدخول كراعٍ</button>
      </div>
    </div>
  `).join('');

  return `
    <div class="panel" style="padding:0;">
      <div class="panel-body" style="padding:22px;">
        <div class="panel-title" style="margin-bottom:6px;">المعارض والفعاليات القادمة</div>
        <div class="panel-subtitle" style="margin-bottom:18px;">احجز جناحك أو ادعم فعاليات الغرفة برعايتك.</div>
        ${events.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا توجد فعاليات منشورة بعد</div>`
          : `<div class="prj-grid">${cards}</div>`}
      </div>
    </div>
  `;
}

function myParticipationsHtml() {
  const parts = (db.eventParticipations || []).filter(p => p.memberId === currentMember.memberId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const sponsors = (db.eventSponsorships || []).filter(s => s.memberId === currentMember.memberId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const partRows = parts.map(p => `
    <tr>
      <td><strong>${escapeHtml(p.eventTitle)}</strong></td>
      <td>${escapeHtml(p.boothType || '—')}</td>
      <td>${partStatusPill(p.status)}</td>
      <td style="color:var(--muted);font-size:12px;">${formatDate(p.createdAt)}</td>
    </tr>
  `).join('');

  const sponsorRows = sponsors.map(s => `
    <tr>
      <td><strong>${escapeHtml(s.eventTitle)}</strong></td>
      <td>${escapeHtml(s.tier || '—')}</td>
      <td>${s.proposedAmount ? fmtIQD(s.proposedAmount) : '—'}</td>
      <td>${sponsorStatusPill(s.status)}</td>
      <td style="color:var(--muted);font-size:12px;">${formatDate(s.createdAt)}</td>
    </tr>
  `).join('');

  return `
    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">طلبات المشاركة</div>
          <div class="panel-subtitle">${parts.length} طلب مشاركة في المعارض</div>
        </div>
      </div>
      <div class="panel-body no-padding">
        ${parts.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لم تقدّم على أي مشاركة بعد</div>`
          : `<table class="table">
              <thead><tr><th>الفعالية</th><th>نوع الجناح</th><th>الحالة</th><th>تاريخ التقديم</th></tr></thead>
              <tbody>${partRows}</tbody>
            </table>`}
      </div>
    </div>
    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">طلبات الرعاية</div>
          <div class="panel-subtitle">${sponsors.length} طلب رعاية</div>
        </div>
      </div>
      <div class="panel-body no-padding">
        ${sponsors.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لم تتقدّم برعاية بعد</div>`
          : `<table class="table">
              <thead><tr><th>الفعالية</th><th>فئة الرعاية</th><th>المبلغ المقترح</th><th>الحالة</th><th>تاريخ التقديم</th></tr></thead>
              <tbody>${sponsorRows}</tbody>
            </table>`}
      </div>
    </div>
  `;
}

// -------- participation form --------
function openEventParticipationForm(eventId) {
  const e = (db.events || []).find(x => x.eventId === eventId);
  if (!e) return;
  const booths = (e.boothTypes || []).map(b => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join('');
  const body = `
    <div class="form-section">
      <div class="form-section-title">🎪 تقديم للمشاركة: ${escapeHtml(e.title)}</div>
      <div style="padding:12px;background:var(--ivory-warm);border-radius:8px;margin-bottom:14px;font-size:13px;">
        <div><strong>التاريخ:</strong> ${formatDate(e.startDate)} — ${formatDate(e.endDate)}</div>
        <div><strong>المكان:</strong> ${escapeHtml(e.venue || e.location || '—')}</div>
      </div>
      <div class="form-grid">
        <div class="field field-full"><label>اسم النشاط / الشركة</label><input class="input" id="ep-business" value="${escapeHtml(currentMember.businessName || '')}"></div>
        <div class="field field-full">
          <label>نوع الجناح</label>
          <select class="select" id="ep-booth">${booths || '<option value="">—</option>'}</select>
        </div>
        <div class="field field-full">
          <label>ملاحظات (اختياري)</label>
          <textarea class="input" id="ep-note" rows="4" placeholder="متطلبات خاصة، تفضيل الموقع، عدد المنتجات المعروضة..."></textarea>
        </div>
      </div>
    </div>
  `;
  openModal('طلب مشاركة في فعالية', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="submitEventParticipation('${e.eventId}')">إرسال الطلب</button>
  `);
}

function submitEventParticipation(eventId) {
  const e = (db.events || []).find(x => x.eventId === eventId);
  if (!e) return;
  const businessName = document.getElementById('ep-business').value.trim();
  const boothType    = document.getElementById('ep-booth').value;
  const note         = document.getElementById('ep-note').value.trim();
  if (!businessName) { toast('الرجاء إدخال اسم النشاط', 'error'); return; }
  const part = {
    partId: 'ep-' + Math.random().toString(36).slice(2, 8),
    eventId, eventTitle: e.title,
    memberId: currentMember.memberId, memberName: currentMember.fullName,
    businessName, boothType, note,
    createdAt: new Date().toISOString(), status: 'pending'
  };
  if (!db.eventParticipations) db.eventParticipations = [];
  db.eventParticipations.unshift(part);
  saveData();
  logMemberActivity('طلب مشاركة في فعالية', e.title);
  closeModal();
  toast('تم إرسال طلب المشاركة — سيتم التواصل معك قريباً', 'success');
  _eventsTab = 'mine';
  memberNavigate('member-events');
}

// -------- sponsor form --------
function openSponsorForm(eventId) {
  const e = (db.events || []).find(x => x.eventId === eventId);
  if (!e) return;
  _sponsorTier = null;
  const tiers = (e.sponsorTiers || []).map((t, i) => `
    <div class="tier-card" data-tier-index="${i}" data-tier-amount="${t.amount}" onclick="selectSponsorTier(${i}, '${escapeHtml(t.tier)}', ${t.amount})" style="cursor:pointer;">
      <div class="tier-name">${escapeHtml(t.tier)}</div>
      <div class="tier-amount">${fmtIQD(t.amount)}</div>
    </div>
  `).join('');
  const body = `
    <div class="form-section">
      <div class="form-section-title">🏆 الدخول كراعٍ: ${escapeHtml(e.title)}</div>
      <div class="panel-subtitle" style="margin-bottom:12px;">اختر فئة الرعاية المناسبة، ثم حدّد المبلغ المقترح.</div>
      <div class="tier-grid">${tiers || '<span class="text-muted text-small">لا توجد فئات رعاية</span>'}</div>
      <div class="form-grid" style="margin-top:14px;">
        <div class="field field-full"><label>اسم النشاط / الشركة</label><input class="input" id="sp-business" value="${escapeHtml(currentMember.businessName || '')}"></div>
        <div class="field field-full"><label>المبلغ المقترح للرعاية (د.ع)</label><input class="input" id="sp-amount" type="number" placeholder="مثال: 15000000"></div>
        <div class="field field-full"><label>ملاحظات (اختياري)</label><textarea class="input" id="sp-note" rows="4" placeholder="ما الذي ترغب بالحصول عليه مقابل الرعاية؟ (شعار، جناح، كلمة...)"></textarea></div>
      </div>
    </div>
  `;
  openModal('طلب رعاية فعالية', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-gold" onclick="submitSponsorship('${e.eventId}')">إرسال طلب الرعاية</button>
  `);
}

function selectSponsorTier(index, tierName, amount) {
  _sponsorTier = tierName;
  document.querySelectorAll('.tier-card').forEach(el => {
    el.classList.toggle('active', el.dataset.tierIndex === String(index));
  });
  const amtEl = document.getElementById('sp-amount');
  if (amtEl && !amtEl.value) amtEl.value = amount;
}

function submitSponsorship(eventId) {
  const e = (db.events || []).find(x => x.eventId === eventId);
  if (!e) return;
  const businessName   = document.getElementById('sp-business').value.trim();
  const proposedAmount = parseInt(document.getElementById('sp-amount').value, 10);
  const note           = document.getElementById('sp-note').value.trim();
  if (!_sponsorTier) { toast('الرجاء اختيار فئة الرعاية', 'error'); return; }
  if (!businessName) { toast('الرجاء إدخال اسم النشاط', 'error'); return; }
  if (!proposedAmount || proposedAmount <= 0) { toast('أدخل مبلغ رعاية صحيح', 'error'); return; }
  const sponsor = {
    sponsorId: 'sp-' + Math.random().toString(36).slice(2, 8),
    eventId, eventTitle: e.title,
    memberId: currentMember.memberId, memberName: currentMember.fullName,
    businessName, tier: _sponsorTier, proposedAmount, note,
    createdAt: new Date().toISOString(), status: 'pending'
  };
  if (!db.eventSponsorships) db.eventSponsorships = [];
  db.eventSponsorships.unshift(sponsor);
  saveData();
  logMemberActivity('طلب رعاية فعالية', e.title);
  closeModal();
  toast('تم إرسال طلب الرعاية — شكراً لدعمك', 'success');
  _eventsTab = 'mine';
  memberNavigate('member-events');
}

// ============================================================
// ==================== window exports ========================
// ============================================================
window.openNewsDetail = openNewsDetail;
window.filterCatalog = filterCatalog;
window.setCatalogSector = setCatalogSector;
window.openCompanyProfile = openCompanyProfile;
window.openCompanyContactForm = openCompanyContactForm;
window.submitCompanyInquiry = submitCompanyInquiry;
window.setEventsTab = setEventsTab;
window.openEventParticipationForm = openEventParticipationForm;
window.submitEventParticipation = submitEventParticipation;
window.openSponsorForm = openSponsorForm;
window.selectSponsorTier = selectSponsorTier;
window.submitSponsorship = submitSponsorship;
