// ============================================================
// ========== OPERATOR — لوحة المراقبة (dashboard + content) ==
// ============================================================
// Owns routes: 'dashboard', 'op-news', 'op-catalog', 'op-events',
//   'op-opportunities', 'op-courses', 'op-activity', 'op-settings'
// All function names prefixed op* to avoid collisions.

// ---------- minimal extra CSS (only what app.css lacks) ----------
(function opInjectCss() {
  if (document.getElementById('op-css')) return;
  const st = document.createElement('style');
  st.id = 'op-css';
  st.textContent = `
    .op-swatches { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .op-swatch {
      width: 30px; height: 30px; border-radius: 8px; cursor: pointer;
      border: 2px solid transparent; transition: transform .12s, border-color .12s;
    }
    .op-swatch:hover { transform: scale(1.1); }
    .op-swatch.selected { border-color: var(--gold, #b58837); box-shadow: 0 0 0 2px #fff inset; transform: scale(1.08); }
    .op-actions { display: flex; gap: 6px; flex-wrap: wrap; }
    .op-quick-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .op-quick-btn {
      display: flex; align-items: center; gap: 10px; text-align: right;
      padding: 12px 14px; border-radius: 10px; cursor: pointer;
      background: var(--ivory-warm, #f7f5ec); border: 1px solid var(--border, #d8d4c2);
      color: var(--text, #2b2b26); font-weight: 700; font-size: 13px;
      font-family: inherit; transition: background .12s, transform .12s, border-color .12s;
    }
    .op-quick-btn:hover { background: #fff; border-color: var(--gold, #b58837); transform: translateY(-1px); }
    .op-quick-btn .op-quick-ic { font-size: 20px; }
    .op-quick-btn .op-quick-badge {
      margin-right: auto; min-width: 22px; height: 22px; line-height: 22px; padding: 0 7px;
      border-radius: 11px; background: var(--green, #213c27); color: #fff;
      font-size: 12px; text-align: center; font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .op-tier-chip {
      display: inline-block; font-size: 12px; font-weight: 700; padding: 2px 9px;
      border-radius: 999px; background: #fbf3df; color: #8a6e2c;
    }
    .badge-hidden { background: #ece9e2; color: #5c5648; }
  `;
  document.head.appendChild(st);
})();

// ---------- module state ----------
let opChart = null;
const OP_COLORS = ['#213c27', '#b58837', '#a0353a', '#2d6e4e', '#192a4a', '#1a4376'];

// ---------- shared helpers ----------
function opGuard() { return !!currentUser; }
function opTrunc(s, n) { s = String(s ?? ''); return s.length > n ? s.slice(0, n) + '…' : s; }
function opNum(id) { const el = document.getElementById(id); const v = el ? parseInt(el.value, 10) : NaN; return Number.isFinite(v) ? v : null; }
function opVal(id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; }
function opChecked(id) { const el = document.getElementById(id); return !!(el && el.checked); }

function opContentStatus(s) {
  const map = {
    published: ['منشور', 'badge-published'],
    draft: ['مسودة', 'badge-draft'],
    closed: ['مغلق', 'badge-neutral'],
    active: ['نشط', 'badge-success'],
    hidden: ['مخفي', 'badge-hidden']
  };
  const m = map[s] || [s, 'badge-neutral'];
  return `<span class="badge-pill ${m[1]}">${m[0]}</span>`;
}

function opSwatches(sel) {
  return `<div class="op-swatches">
    ${OP_COLORS.map(c => `<div class="op-swatch ${c === sel ? 'selected' : ''}" data-color="${c}" style="background:${c};" onclick="opPickColor(this)" title="${c}"></div>`).join('')}
    <input type="hidden" class="op-color-input" value="${escapeHtml(sel)}">
  </div>`;
}
function opPickColor(el) {
  const wrap = el.closest('.op-swatches');
  if (!wrap) return;
  wrap.querySelectorAll('.op-swatch').forEach(s => s.classList.remove('selected'));
  el.classList.add('selected');
  const hidden = wrap.querySelector('.op-color-input');
  if (hidden) hidden.value = el.dataset.color;
}
function opPickedColor() {
  const hidden = document.querySelector('#modal .op-color-input');
  return (hidden && hidden.value) || OP_COLORS[0];
}

function opActivityIcon(type) {
  const map = {
    create: '➕', issue: '🪪', approve: '✅', reject: '⛔', edit: '✏️',
    search: '🔎', login: '🔑', logout: '🚪', info: '•'
  };
  return map[type] || '•';
}

// ============================================================
// 1) route('dashboard') — نظرة عامة
// ============================================================
route('dashboard', () => {
  if (!opGuard()) return;
  setPage('لوحة المراقبة', 'نظرة شاملة على نشاط الغرفة الرقمية — المحتوى، الطلبات، والتفاعل');

  const A = k => db[k] || [];
  const members = A('members').length;
  const news = A('newsPosts').filter(p => p.status === 'published').length;
  const profiles = A('companyProfiles').filter(c => c.status === 'active').length;
  const events = A('events').filter(e => e.status === 'published').length;
  const pendingParts = A('eventParticipations').filter(p => p.status === 'pending').length
    + A('eventSponsorships').filter(s => s.status === 'pending').length;
  const opps = A('opportunities').filter(o => o.status === 'published').length;
  const courses = A('courses').filter(c => c.status === 'published').length;
  const openComplaints = A('complaints').filter(c => c.status === 'open' || c.status === 'in_progress').length;
  const pendingSvc = A('serviceApplications').filter(a => a.status === 'pending').length;
  const pendingInv = A('investmentApplications').filter(i => i.status === 'pending').length;

  // submissions by type (all-time counts)
  const sub = {
    parts: A('eventParticipations').length,
    spons: A('eventSponsorships').length,
    oppApps: A('opportunityApplications').length,
    courseRegs: A('courseRegistrations').length,
    inquiries: A('companyInquiries').length,
    origin: A('originRequests').length,
    complaints: A('complaints').length
  };

  const log = A('activityLog').slice(0, 8);

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card"><div class="label">الأعضاء المسجّلون</div><div class="value">${members}</div><div class="hint">حسابات بوابة الأعضاء</div></div>
      <div class="stat-card stat-success"><div class="label">أخبار منشورة</div><div class="value">${news}</div><div class="hint">ظاهرة على البوابة</div></div>
      <div class="stat-card"><div class="label">شركات في الدليل</div><div class="value">${profiles}</div><div class="hint">ملفات نشطة</div></div>
      <div class="stat-card"><div class="label">فعاليات منشورة</div><div class="value">${events}</div><div class="hint">معارض وملتقيات</div></div>
      <div class="stat-card"><div class="label">طلبات مشاركة/رعاية</div><div class="value">${pendingParts}</div><div class="hint">قيد المراجعة</div></div>
      <div class="stat-card"><div class="label">فرص أعمال منشورة</div><div class="value">${opps}</div><div class="hint">مناقصات وشراكات</div></div>
      <div class="stat-card"><div class="label">دورات منشورة</div><div class="value">${courses}</div><div class="hint">تدريب وورش</div></div>
      <div class="stat-card"><div class="label">شكاوى مفتوحة</div><div class="value">${openComplaints}</div><div class="hint">تحتاج معالجة</div></div>
      <div class="stat-card"><div class="label">طلبات خدمات</div><div class="value">${pendingSvc}</div><div class="hint">قيد الانتظار</div></div>
      <div class="stat-card"><div class="label">طلبات استثمار</div><div class="value">${pendingInv}</div><div class="hint">قيد المراجعة</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">الطلبات والتفاعل حسب النوع</div>
          <div class="panel-subtitle">إجمالي ما ورد عبر البوابة منذ الإطلاق</div>
        </div>
      </div>
      <div class="panel-body">
        <div class="chart-container" style="height: 300px;">
          <canvas id="opSubmissionsChart"></canvas>
        </div>
      </div>
    </div>

    <div class="dashboard-grid">
      <div class="panel">
        <div class="panel-header">
          <div>
            <div class="panel-title">النشاط الأخير</div>
            <div class="panel-subtitle">آخر ٨ عمليات على النظام</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="navigate('op-activity')">عرض الكل</button>
        </div>
        <div class="panel-body">
          ${log.length === 0
            ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد نشاط بعد</div>`
            : log.map(l => `
              <div class="log-row">
                <div class="log-icon">${opActivityIcon(l.type)}</div>
                <div class="log-content">
                  <div class="log-action">${escapeHtml(l.action)} — <strong>${escapeHtml(l.target || '')}</strong></div>
                  <div class="log-meta">بواسطة ${escapeHtml(l.userName || '—')}</div>
                </div>
                <div class="log-time">${formatDate(l.timestamp)}</div>
              </div>
            `).join('')}
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <div class="panel-title">روابط سريعة</div>
            <div class="panel-subtitle">انتقل مباشرةً لإدارة المحتوى</div>
          </div>
        </div>
        <div class="panel-body">
          <div class="op-quick-grid">
            <button class="op-quick-btn" onclick="navigate('op-news')"><span class="op-quick-ic">📰</span> الأخبار والإعلانات <span class="op-quick-badge">${news}</span></button>
            <button class="op-quick-btn" onclick="navigate('op-events')"><span class="op-quick-ic">🎪</span> الفعاليات والمعارض <span class="op-quick-badge">${events}</span></button>
            <button class="op-quick-btn" onclick="navigate('op-participations')"><span class="op-quick-ic">🧾</span> طلبات المشاركة <span class="op-quick-badge">${A('eventParticipations').filter(p => p.status === 'pending').length}</span></button>
            <button class="op-quick-btn" onclick="navigate('op-sponsorships')"><span class="op-quick-ic">🏅</span> طلبات الرعاية <span class="op-quick-badge">${A('eventSponsorships').filter(s => s.status === 'pending').length}</span></button>
            <button class="op-quick-btn" onclick="navigate('op-catalog')"><span class="op-quick-ic">🏢</span> دليل الشركات <span class="op-quick-badge">${profiles}</span></button>
            <button class="op-quick-btn" onclick="navigate('op-opportunities')"><span class="op-quick-ic">💡</span> فرص الأعمال <span class="op-quick-badge">${opps}</span></button>
            <button class="op-quick-btn" onclick="navigate('op-courses')"><span class="op-quick-ic">🎓</span> الدورات والورش <span class="op-quick-badge">${courses}</span></button>
            <button class="op-quick-btn" onclick="navigate('op-support')"><span class="op-quick-ic">📣</span> الشكاوى والمقترحات <span class="op-quick-badge">${openComplaints}</span></button>
            <button class="op-quick-btn" onclick="navigate('members-admin')"><span class="op-quick-ic">👥</span> الأعضاء <span class="op-quick-badge">${members}</span></button>
            <button class="op-quick-btn" onclick="navigate('op-settings')"><span class="op-quick-ic">⚙️</span> النسخ والإعدادات</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // ---- submissions chart ----
  const canvas = document.getElementById('opSubmissionsChart');
  if (canvas && typeof Chart !== 'undefined') {
    if (opChart) { opChart.destroy(); opChart = null; }
    const ctx = canvas.getContext('2d');
    opChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['مشاركات', 'رعايات', 'طلبات فرص', 'تسجيلات دورات', 'رسائل تواصل', 'شهادات منشأ', 'شكاوى ومقترحات'],
        datasets: [{
          label: 'عدد الطلبات',
          data: [sub.parts, sub.spons, sub.oppApps, sub.courseRegs, sub.inquiries, sub.origin, sub.complaints],
          backgroundColor: ['#213c27', '#b58837', '#a0353a', '#2d6e4e', '#192a4a', '#1a4376', '#8a6e2c'],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { rtl: true, bodyFont: { family: 'IBM Plex Sans Arabic' }, titleFont: { family: 'IBM Plex Sans Arabic' } }
        },
        scales: {
          x: { ticks: { font: { family: 'IBM Plex Sans Arabic' } } },
          y: { beginAtZero: true, ticks: { precision: 0, font: { family: 'IBM Plex Sans Arabic' } } }
        }
      }
    });
  }
});

// ============================================================
// 2) route('op-news') — إدارة الأخبار والإعلانات
// ============================================================
route('op-news', () => {
  if (!opGuard()) return;
  const posts = db.newsPosts || [];
  setPage('الأخبار والإعلانات', `${posts.length} منشور — نشر وتحرير أخبار الغرفة الظاهرة على البوابة`);

  const published = posts.filter(p => p.status === 'published').length;
  const draft = posts.filter(p => p.status === 'draft').length;

  const list = [...posts].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(3, 1fr);">
      <div class="stat-card"><div class="label">إجمالي المنشورات</div><div class="value">${posts.length}</div><div class="hint">كل الأخبار</div></div>
      <div class="stat-card stat-success"><div class="label">منشور</div><div class="value">${published}</div><div class="hint">ظاهر للأعضاء</div></div>
      <div class="stat-card"><div class="label">مسودة</div><div class="value">${draft}</div><div class="hint">غير منشور</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">قائمة المنشورات</div>
          <div class="panel-subtitle">آخر ما نُشر يظهر أولاً</div>
        </div>
        <button class="btn btn-gold" onclick="opNewsForm()">➕ منشور جديد</button>
      </div>
      <div class="panel-body no-padding">
        ${list.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد منشورات بعد</div>`
          : `<table class="table">
              <thead><tr><th>العنوان</th><th>التصنيف</th><th>الحالة</th><th>تاريخ النشر</th><th>إجراءات</th></tr></thead>
              <tbody>
                ${list.map(p => `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;gap:10px;">
                        <span style="display:inline-block;width:10px;height:34px;border-radius:4px;background:${escapeHtml(p.coverColor || '#213c27')};"></span>
                        <div>
                          <strong>${escapeHtml(p.title)}</strong>${p.pinned ? ' <span class="op-tier-chip">مثبّت</span>' : ''}
                          <div class="text-muted text-small">${escapeHtml(opTrunc(p.excerpt, 70))}</div>
                        </div>
                      </div>
                    </td>
                    <td>${escapeHtml(p.category || '—')}</td>
                    <td>${opContentStatus(p.status)}</td>
                    <td><span class="text-small">${formatDate(p.publishedAt)}</span></td>
                    <td class="actions-cell">
                      <div class="op-actions">
                        <button class="btn btn-outline btn-sm" onclick="opNewsForm('${p.postId}')">✏️ تعديل</button>
                        <button class="btn ${p.status === 'published' ? 'btn-outline' : 'btn-primary'} btn-sm" onclick="opNewsToggle('${p.postId}')">${p.status === 'published' ? '⏸ إلى مسودة' : '📢 نشر'}</button>
                        <button class="btn btn-danger btn-sm" onclick="opNewsDelete('${p.postId}')">🗑 حذف</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>`}
      </div>
    </div>
  `;
});

function opNewsForm(postId) {
  const p = postId ? (db.newsPosts || []).find(x => x.postId === postId) : null;
  const sel = p ? (p.coverColor || OP_COLORS[0]) : OP_COLORS[0];
  const cats = ['أخبار', 'إعلان', 'تعميم', 'فعالية'];
  const body = `
    <div class="form-section">
      <div class="form-section-title">${p ? '✏️ تعديل المنشور' : '➕ منشور جديد'}</div>
      <div class="form-grid">
        <div class="field field-full"><label>العنوان *</label><input class="input" id="opf-nw-title" value="${p ? escapeHtml(p.title) : ''}" placeholder="مثال: إطلاق البوابة الرقمية الجديدة"></div>
        <div class="field"><label>التصنيف</label>
          <select class="select" id="opf-nw-cat">
            ${cats.map(c => `<option value="${c}" ${p && p.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>الحالة</label>
          <select class="select" id="opf-nw-status">
            <option value="published" ${p && p.status === 'published' ? 'selected' : ''}>منشور</option>
            <option value="draft" ${p && p.status === 'draft' ? 'selected' : ''}>مسودة</option>
          </select>
        </div>
        <div class="field field-full"><label>مقتطف قصير *</label><textarea class="input" id="opf-nw-excerpt" rows="2" placeholder="ملخّص يظهر في بطاقة الخبر">${p ? escapeHtml(p.excerpt) : ''}</textarea></div>
        <div class="field field-full"><label>النص الكامل *</label><textarea class="input" id="opf-nw-body" rows="6" placeholder="تفاصيل الخبر أو الإعلان">${p ? escapeHtml(p.body) : ''}</textarea></div>
        <div class="field field-full"><label>لون الغلاف</label>${opSwatches(sel)}</div>
      </div>
    </div>
  `;
  openModal(p ? 'تعديل منشور' : 'منشور جديد', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="opNewsSave(${p ? `'${p.postId}'` : 'null'})">${p ? '💾 حفظ التعديلات' : '➕ إنشاء المنشور'}</button>
  `);
}

function opNewsSave(postId) {
  const title = opVal('opf-nw-title');
  const category = opVal('opf-nw-cat');
  const status = opVal('opf-nw-status');
  const excerpt = opVal('opf-nw-excerpt');
  const bodyTxt = opVal('opf-nw-body');
  const coverColor = opPickedColor();
  if (!title || !excerpt || !bodyTxt) { toast('أكمل العنوان والمقتطف والنص', 'error'); return; }

  if (!db.newsPosts) db.newsPosts = [];
  if (postId) {
    const p = db.newsPosts.find(x => x.postId === postId);
    if (!p) { toast('المنشور غير موجود', 'error'); return; }
    Object.assign(p, { title, excerpt, body: bodyTxt, category, coverColor, status });
    logActivity('تعديل منشور', title, 'edit');
    toast('تم حفظ تعديلات المنشور', 'success');
  } else {
    db.newsPosts.unshift({
      postId: 'nw-' + Math.random().toString(36).slice(2, 8),
      title, excerpt, body: bodyTxt, category, coverColor,
      author: 'الإدارة', publishedAt: todayISO(), status, pinned: false
    });
    logActivity('نشر منشور جديد', title, 'create');
    toast('تم إنشاء المنشور' + (status === 'published' ? ' ونشره' : ' كمسودة'), 'success');
  }
  saveData();
  setNavCounts();
  closeModal();
  navigate('op-news');
}

function opNewsToggle(postId) {
  const p = (db.newsPosts || []).find(x => x.postId === postId);
  if (!p) return;
  p.status = p.status === 'published' ? 'draft' : 'published';
  saveData();
  logActivity(p.status === 'published' ? 'نشر منشور' : 'إيقاف نشر منشور', p.title, p.status === 'published' ? 'approve' : 'info');
  toast(p.status === 'published' ? 'تم نشر المنشور' : 'أُعيد المنشور إلى مسودة', 'success');
  setNavCounts();
  navigate('op-news');
}

function opNewsDelete(postId) {
  const p = (db.newsPosts || []).find(x => x.postId === postId);
  if (!p) return;
  if (!confirm(`حذف المنشور «${p.title}» نهائياً؟ لا يمكن التراجع.`)) return;
  db.newsPosts = (db.newsPosts || []).filter(x => x.postId !== postId);
  saveData();
  logActivity('حذف منشور', p.title, 'reject');
  toast('تم حذف المنشور', 'success');
  setNavCounts();
  navigate('op-news');
}

// ============================================================
// 3) route('op-catalog') — دليل الشركات
// ============================================================
route('op-catalog', () => {
  if (!opGuard()) return;
  const profiles = db.companyProfiles || [];
  setPage('دليل الشركات', `${profiles.length} ملف شركة — إدارة ملفات الأعضاء الظاهرة في الدليل العام`);

  const active = profiles.filter(c => c.status === 'active').length;
  const hidden = profiles.length - active;
  const featured = profiles.filter(c => c.isFeatured).length;

  const list = [...profiles].sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(3, 1fr);">
      <div class="stat-card stat-success"><div class="label">ملفات نشطة</div><div class="value">${active}</div><div class="hint">ظاهرة في الدليل</div></div>
      <div class="stat-card"><div class="label">ملفات مخفية</div><div class="value">${hidden}</div><div class="hint">غير ظاهرة</div></div>
      <div class="stat-card"><div class="label">مميّزة</div><div class="value">${featured}</div><div class="hint">في الواجهة</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">ملفات الشركات</div>
          <div class="panel-subtitle">الملفات المميّزة تظهر أولاً</div>
        </div>
        <button class="btn btn-gold" onclick="opCatForm()">➕ شركة جديدة</button>
      </div>
      <div class="panel-body">
        ${list.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد شركات بعد</div>`
          : `<div class="svc-grid">${list.map(c => {
              const color = c.logoColor || '#213c27';
              return `
              <div class="svc-card" style="--svc-color:${escapeHtml(color)};--svc-bg:${escapeHtml(color)}22;">
                <div class="svc-icon" style="color:${escapeHtml(color)};">🏢</div>
                <div class="svc-title">${escapeHtml(c.name)}${c.isFeatured ? ' <span class="op-tier-chip">مميّزة</span>' : ''}</div>
                <div class="svc-desc">${escapeHtml(opTrunc(c.description, 120))}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px;">
                  <span class="svc-fee">${escapeHtml(c.sector || '—')}</span>
                  ${c.memberTier ? `<span class="svc-fee">${escapeHtml(c.memberTier)}</span>` : ''}
                  <span class="svc-fee">${escapeHtml(c.location || '—')}</span>
                  ${opContentStatus(c.status)}
                </div>
                <div class="op-actions">
                  <button class="btn btn-outline btn-sm" onclick="opCatForm('${c.profileId}')">✏️ تعديل</button>
                  <button class="btn ${c.status === 'active' ? 'btn-outline' : 'btn-primary'} btn-sm" onclick="opCatToggle('${c.profileId}')">${c.status === 'active' ? '🙈 إخفاء' : '👁 إظهار'}</button>
                  <button class="btn btn-danger btn-sm" onclick="opCatDelete('${c.profileId}')">🗑 حذف</button>
                </div>
              </div>`;
            }).join('')}</div>`}
      </div>
    </div>
  `;
});

function opCatForm(profileId) {
  const c = profileId ? (db.companyProfiles || []).find(x => x.profileId === profileId) : null;
  const sel = c ? (c.logoColor || OP_COLORS[0]) : OP_COLORS[0];
  const tiers = ['', 'ذهبي', 'فضي', 'برونزي'];
  const body = `
    <div class="form-section">
      <div class="form-section-title">${c ? '✏️ تعديل ملف الشركة' : '➕ ملف شركة جديد'}</div>
      <div class="form-grid">
        <div class="field field-full"><label>اسم الشركة *</label><input class="input" id="opf-ct-name" value="${c ? escapeHtml(c.name) : ''}" placeholder="مثال: مؤسسة النجم للتجارة العامة"></div>
        <div class="field"><label>القطاع *</label><input class="input" id="opf-ct-sector" value="${c ? escapeHtml(c.sector) : ''}" placeholder="مثال: تجارة عامة، صناعة"></div>
        <div class="field"><label>فئة العضوية</label>
          <select class="select" id="opf-ct-tier">
            ${tiers.map(t => `<option value="${t}" ${c && (c.memberTier || '') === t ? 'selected' : ''}>${t || '— بدون —'}</option>`).join('')}
          </select>
        </div>
        <div class="field field-full"><label>الوصف *</label><textarea class="input" id="opf-ct-desc" rows="3" placeholder="نبذة عن نشاط الشركة">${c ? escapeHtml(c.description) : ''}</textarea></div>
        <div class="field"><label>الموقع</label><input class="input" id="opf-ct-location" value="${c ? escapeHtml(c.location || '') : ''}" placeholder="كربلاء — الحر"></div>
        <div class="field"><label>الهاتف</label><input class="input" id="opf-ct-phone" dir="ltr" value="${c ? escapeHtml(c.phone || '') : ''}" placeholder="07XXXXXXXXX"></div>
        <div class="field"><label>البريد الإلكتروني</label><input class="input" id="opf-ct-email" dir="ltr" value="${c ? escapeHtml(c.email || '') : ''}" placeholder="you@example.com"></div>
        <div class="field"><label>الموقع الإلكتروني</label><input class="input" id="opf-ct-website" dir="ltr" value="${c ? escapeHtml(c.website || '') : ''}" placeholder="example.iq"></div>
        <div class="field"><label>واتساب</label><input class="input" id="opf-ct-whatsapp" dir="ltr" value="${c ? escapeHtml(c.whatsapp || '') : ''}" placeholder="9647XXXXXXXXX"></div>
        <div class="field"><label>الحالة</label>
          <select class="select" id="opf-ct-status">
            <option value="active" ${c && c.status === 'active' ? 'selected' : ''}>نشط</option>
            <option value="hidden" ${c && c.status === 'hidden' ? 'selected' : ''}>مخفي</option>
          </select>
        </div>
        <div class="field field-full"><label>لون الشعار</label>${opSwatches(sel)}</div>
        <div class="field field-full">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input type="checkbox" id="opf-ct-featured" ${c && c.isFeatured ? 'checked' : ''}> عرض الشركة كملف مميّز في الواجهة
          </label>
        </div>
      </div>
    </div>
  `;
  openModal(c ? 'تعديل ملف شركة' : 'ملف شركة جديد', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="opCatSave(${c ? `'${c.profileId}'` : 'null'})">${c ? '💾 حفظ التعديلات' : '➕ إنشاء الملف'}</button>
  `);
}

function opCatSave(profileId) {
  const name = opVal('opf-ct-name');
  const sector = opVal('opf-ct-sector');
  const description = opVal('opf-ct-desc');
  if (!name || !sector || !description) { toast('أكمل الاسم والقطاع والوصف', 'error'); return; }
  const data = {
    name, sector, description,
    location: opVal('opf-ct-location'),
    phone: opVal('opf-ct-phone'),
    email: opVal('opf-ct-email'),
    website: opVal('opf-ct-website'),
    whatsapp: opVal('opf-ct-whatsapp'),
    memberTier: opVal('opf-ct-tier'),
    logoColor: opPickedColor(),
    isFeatured: opChecked('opf-ct-featured'),
    status: opVal('opf-ct-status')
  };

  if (!db.companyProfiles) db.companyProfiles = [];
  if (profileId) {
    const c = db.companyProfiles.find(x => x.profileId === profileId);
    if (!c) { toast('الملف غير موجود', 'error'); return; }
    Object.assign(c, data);
    logActivity('تعديل ملف شركة', name, 'edit');
    toast('تم حفظ تعديلات الملف', 'success');
  } else {
    db.companyProfiles.unshift(Object.assign({
      profileId: 'cp-' + Math.random().toString(36).slice(2, 8),
      joinedYear: new Date().getFullYear()
    }, data));
    logActivity('إضافة ملف شركة', name, 'create');
    toast('تم إنشاء ملف الشركة', 'success');
  }
  saveData();
  setNavCounts();
  closeModal();
  navigate('op-catalog');
}

function opCatToggle(profileId) {
  const c = (db.companyProfiles || []).find(x => x.profileId === profileId);
  if (!c) return;
  c.status = c.status === 'active' ? 'hidden' : 'active';
  saveData();
  logActivity(c.status === 'active' ? 'إظهار ملف شركة' : 'إخفاء ملف شركة', c.name, 'edit');
  toast(c.status === 'active' ? 'أصبح الملف ظاهراً في الدليل' : 'تم إخفاء الملف', 'success');
  setNavCounts();
  navigate('op-catalog');
}

function opCatDelete(profileId) {
  const c = (db.companyProfiles || []).find(x => x.profileId === profileId);
  if (!c) return;
  if (!confirm(`حذف ملف «${c.name}» نهائياً؟ لا يمكن التراجع.`)) return;
  db.companyProfiles = (db.companyProfiles || []).filter(x => x.profileId !== profileId);
  saveData();
  logActivity('حذف ملف شركة', c.name, 'reject');
  toast('تم حذف الملف', 'success');
  setNavCounts();
  navigate('op-catalog');
}

// ============================================================
// 4) route('op-events') — الفعاليات والمعارض
// ============================================================
route('op-events', () => {
  if (!opGuard()) return;
  const events = db.events || [];
  setPage('الفعاليات والمعارض', `${events.length} فعالية — إدارة المعارض والملتقيات وربطها بطلبات المشاركة والرعاية`);

  const published = events.filter(e => e.status === 'published').length;
  const draft = events.filter(e => e.status !== 'published').length;
  const parts = (db.eventParticipations || []).length;
  const spons = (db.eventSponsorships || []).length;

  const list = [...events].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card stat-success"><div class="label">فعاليات منشورة</div><div class="value">${published}</div><div class="hint">مفتوحة للتسجيل</div></div>
      <div class="stat-card"><div class="label">مسودات</div><div class="value">${draft}</div><div class="hint">قيد الإعداد</div></div>
      <div class="stat-card"><div class="label">طلبات مشاركة</div><div class="value">${parts}</div><div class="hint">إجمالي</div></div>
      <div class="stat-card"><div class="label">طلبات رعاية</div><div class="value">${spons}</div><div class="hint">إجمالي</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">قائمة الفعاليات</div>
          <div class="panel-subtitle">الأقرب موعداً أولاً</div>
        </div>
        <button class="btn btn-gold" onclick="opEventForm()">➕ فعالية جديدة</button>
      </div>
      <div class="panel-body">
        ${list.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد فعاليات بعد</div>`
          : `<div class="prj-grid">${list.map(e => {
              const pCount = (db.eventParticipations || []).filter(p => p.eventId === e.eventId).length;
              const sCount = (db.eventSponsorships || []).filter(s => s.eventId === e.eventId).length;
              return `
              <div class="prj-card">
                <div class="prj-cover" style="--prj-color:${escapeHtml(e.coverColor || '#213c27')};">
                  <div class="prj-sector">${escapeHtml(e.sector || '—')}</div>
                  <div class="prj-title">${escapeHtml(e.title)}</div>
                </div>
                <div class="prj-body">
                  <div class="prj-desc">${escapeHtml(opTrunc(e.description, 130))}</div>
                  <div class="prj-meta">
                    <div class="prj-meta-item"><div class="prj-meta-label">من</div><div class="prj-meta-value">${formatDate(e.startDate)}</div></div>
                    <div class="prj-meta-item"><div class="prj-meta-label">إلى</div><div class="prj-meta-value">${formatDate(e.endDate)}</div></div>
                    <div class="prj-meta-item"><div class="prj-meta-label">المكان</div><div class="prj-meta-value" style="font-size:12px;">${escapeHtml(e.venue || e.location || '—')}</div></div>
                    <div class="prj-meta-item"><div class="prj-meta-label">السعة</div><div class="prj-meta-value">${e.capacity != null ? formatNumber(e.capacity) : '—'}</div></div>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;">
                    ${opContentStatus(e.status)}
                    <div class="op-actions">
                      <button class="btn btn-outline btn-sm" onclick="navigate('op-participations')">🧾 مشاركات (${pCount})</button>
                      <button class="btn btn-outline btn-sm" onclick="navigate('op-sponsorships')">🏅 رعايات (${sCount})</button>
                    </div>
                  </div>
                </div>
                <div class="prj-foot">
                  <div class="op-actions">
                    <button class="btn btn-outline btn-sm" onclick="opEventForm('${e.eventId}')">✏️ تعديل</button>
                    <button class="btn ${e.status === 'published' ? 'btn-outline' : 'btn-primary'} btn-sm" onclick="opEventToggle('${e.eventId}')">${e.status === 'published' ? '⏸ إلى مسودة' : '📢 نشر'}</button>
                  </div>
                  <button class="btn btn-danger btn-sm" onclick="opEventDelete('${e.eventId}')">🗑 حذف</button>
                </div>
              </div>`;
            }).join('')}</div>`}
      </div>
    </div>
  `;
});

function opEventForm(eventId) {
  const e = eventId ? (db.events || []).find(x => x.eventId === eventId) : null;
  const sel = e ? (e.coverColor || OP_COLORS[0]) : OP_COLORS[0];
  const booths = e && Array.isArray(e.boothTypes) ? e.boothTypes.join('، ') : '';
  const tiersTxt = e && Array.isArray(e.sponsorTiers) ? e.sponsorTiers.map(t => `${t.tier}|${t.amount}`).join('\n') : '';
  const body = `
    <div class="form-section">
      <div class="form-section-title">${e ? '✏️ تعديل الفعالية' : '➕ فعالية جديدة'}</div>
      <div class="form-grid">
        <div class="field field-full"><label>عنوان الفعالية *</label><input class="input" id="opf-ev-title" value="${e ? escapeHtml(e.title) : ''}" placeholder="مثال: معرض كربلاء الدولي للتجارة"></div>
        <div class="field field-full"><label>الوصف *</label><textarea class="input" id="opf-ev-desc" rows="3" placeholder="نبذة عن الفعالية">${e ? escapeHtml(e.description) : ''}</textarea></div>
        <div class="field"><label>القطاع</label><input class="input" id="opf-ev-sector" value="${e ? escapeHtml(e.sector || '') : ''}" placeholder="مثال: متعدد القطاعات"></div>
        <div class="field"><label>الحالة</label>
          <select class="select" id="opf-ev-status">
            <option value="published" ${e && e.status === 'published' ? 'selected' : ''}>منشور</option>
            <option value="draft" ${!e || e.status !== 'published' ? 'selected' : ''}>مسودة</option>
          </select>
        </div>
        <div class="field"><label>تاريخ البدء *</label><input class="input" id="opf-ev-start" type="date" value="${e ? escapeHtml(e.startDate || '') : ''}"></div>
        <div class="field"><label>تاريخ الانتهاء *</label><input class="input" id="opf-ev-end" type="date" value="${e ? escapeHtml(e.endDate || '') : ''}"></div>
        <div class="field"><label>المدينة</label><input class="input" id="opf-ev-location" value="${e ? escapeHtml(e.location || '') : ''}" placeholder="كربلاء"></div>
        <div class="field"><label>القاعة / الموقع</label><input class="input" id="opf-ev-venue" value="${e ? escapeHtml(e.venue || '') : ''}" placeholder="قاعة معارض كربلاء الدولية"></div>
        <div class="field"><label>السعة</label><input class="input" id="opf-ev-capacity" type="number" min="0" value="${e && e.capacity != null ? e.capacity : ''}" placeholder="120"></div>
        <div class="field field-full"><label>أنواع الأجنحة (افصل بفاصلة)</label><input class="input" id="opf-ev-booths" value="${escapeHtml(booths)}" placeholder="جناح قياسي، جناح مميز، جناح ركني"></div>
        <div class="field field-full"><label>فئات الرعاية (سطر لكل فئة: الاسم|المبلغ)</label><textarea class="input" id="opf-ev-tiers" rows="3" placeholder="راعٍ بلاتيني|25000000&#10;راعٍ ذهبي|15000000">${escapeHtml(tiersTxt)}</textarea></div>
        <div class="field field-full"><label>لون الغلاف</label>${opSwatches(sel)}</div>
      </div>
    </div>
  `;
  openModal(e ? 'تعديل فعالية' : 'فعالية جديدة', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="opEventSave(${e ? `'${e.eventId}'` : 'null'})">${e ? '💾 حفظ التعديلات' : '➕ إنشاء الفعالية'}</button>
  `);
}

function opEventSave(eventId) {
  const title = opVal('opf-ev-title');
  const description = opVal('opf-ev-desc');
  const startDate = opVal('opf-ev-start');
  const endDate = opVal('opf-ev-end');
  if (!title || !description || !startDate || !endDate) { toast('أكمل العنوان والوصف وتاريخي البدء والانتهاء', 'error'); return; }

  const boothTypes = opVal('opf-ev-booths').split(/[،,]/).map(s => s.trim()).filter(Boolean);
  const sponsorTiers = opVal('opf-ev-tiers').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const parts = l.split('|');
    return { tier: (parts[0] || '').trim(), amount: Number((parts[1] || '').trim()) || 0 };
  }).filter(t => t.tier);

  const data = {
    title, description,
    sector: opVal('opf-ev-sector'),
    startDate, endDate,
    location: opVal('opf-ev-location'),
    venue: opVal('opf-ev-venue'),
    coverColor: opPickedColor(),
    boothTypes,
    sponsorTiers,
    capacity: opNum('opf-ev-capacity'),
    status: opVal('opf-ev-status')
  };

  if (!db.events) db.events = [];
  if (eventId) {
    const e = db.events.find(x => x.eventId === eventId);
    if (!e) { toast('الفعالية غير موجودة', 'error'); return; }
    Object.assign(e, data);
    logActivity('تعديل فعالية', title, 'edit');
    toast('تم حفظ تعديلات الفعالية', 'success');
  } else {
    db.events.unshift(Object.assign({ eventId: 'ev-' + Math.random().toString(36).slice(2, 8) }, data));
    logActivity('إنشاء فعالية', title, 'create');
    toast('تم إنشاء الفعالية' + (data.status === 'published' ? ' ونشرها' : ' كمسودة'), 'success');
  }
  saveData();
  setNavCounts();
  closeModal();
  navigate('op-events');
}

function opEventToggle(eventId) {
  const e = (db.events || []).find(x => x.eventId === eventId);
  if (!e) return;
  e.status = e.status === 'published' ? 'draft' : 'published';
  saveData();
  logActivity(e.status === 'published' ? 'نشر فعالية' : 'إيقاف نشر فعالية', e.title, e.status === 'published' ? 'approve' : 'info');
  toast(e.status === 'published' ? 'تم نشر الفعالية' : 'أُعيدت الفعالية إلى مسودة', 'success');
  setNavCounts();
  navigate('op-events');
}

function opEventDelete(eventId) {
  const e = (db.events || []).find(x => x.eventId === eventId);
  if (!e) return;
  const pCount = (db.eventParticipations || []).filter(p => p.eventId === eventId).length;
  const sCount = (db.eventSponsorships || []).filter(s => s.eventId === eventId).length;
  const linked = pCount + sCount;
  const msg = linked
    ? `حذف الفعالية «${e.title}»؟\nتنبيه: سيُحذف أيضاً ${pCount} طلب مشاركة و${sCount} طلب رعاية مرتبطة. لا يمكن التراجع.`
    : `حذف الفعالية «${e.title}» نهائياً؟ لا يمكن التراجع.`;
  if (!confirm(msg)) return;
  db.events = (db.events || []).filter(x => x.eventId !== eventId);
  if (linked) {
    db.eventParticipations = (db.eventParticipations || []).filter(p => p.eventId !== eventId);
    db.eventSponsorships = (db.eventSponsorships || []).filter(s => s.eventId !== eventId);
  }
  saveData();
  logActivity('حذف فعالية', `${e.title}${linked ? ` (مع ${linked} طلب مرتبط)` : ''}`, 'reject');
  toast(linked ? `تم حذف الفعالية و${linked} طلب مرتبط` : 'تم حذف الفعالية', 'success');
  setNavCounts();
  navigate('op-events');
}

// ============================================================
// 5) route('op-opportunities') — فرص الأعمال والمناقصات
// ============================================================
route('op-opportunities', () => {
  if (!opGuard()) return;
  const opps = db.opportunities || [];
  setPage('فرص الأعمال والمناقصات', `${opps.length} فرصة — نشر المناقصات وفرص العمل والشراكات والتوريد`);

  const published = opps.filter(o => o.status === 'published').length;
  const draft = opps.filter(o => o.status !== 'published').length;
  const apps = (db.opportunityApplications || []).length;

  const list = [...opps].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(3, 1fr);">
      <div class="stat-card stat-success"><div class="label">فرص منشورة</div><div class="value">${published}</div><div class="hint">مفتوحة للتقديم</div></div>
      <div class="stat-card"><div class="label">مسودات</div><div class="value">${draft}</div><div class="hint">قيد الإعداد</div></div>
      <div class="stat-card"><div class="label">طلبات التقديم</div><div class="value">${apps}</div><div class="hint">إجمالي المتقدمين</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">قائمة الفرص</div>
          <div class="panel-subtitle">الأقرب انتهاءً أولاً</div>
        </div>
        <button class="btn btn-gold" onclick="opOppForm()">➕ فرصة جديدة</button>
      </div>
      <div class="panel-body">
        ${list.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد فرص بعد</div>`
          : `<div class="prj-grid">${list.map(o => `
              <div class="prj-card">
                <div class="prj-cover" style="--prj-color:${escapeHtml(o.coverColor || '#213c27')};">
                  <div class="prj-sector">${escapeHtml(o.type || '—')}</div>
                  <div class="prj-title">${escapeHtml(o.title)}</div>
                </div>
                <div class="prj-body">
                  <div class="prj-desc">${escapeHtml(opTrunc(o.description, 130))}</div>
                  <div class="prj-meta">
                    <div class="prj-meta-item"><div class="prj-meta-label">القطاع</div><div class="prj-meta-value" style="font-size:12px;">${escapeHtml(o.sector || '—')}</div></div>
                    <div class="prj-meta-item"><div class="prj-meta-label">الميزانية</div><div class="prj-meta-value">${o.budget != null ? fmtIQD(o.budget) : 'غير محدد'}</div></div>
                    <div class="prj-meta-item"><div class="prj-meta-label">الموقع</div><div class="prj-meta-value" style="font-size:12px;">${escapeHtml(o.location || '—')}</div></div>
                    <div class="prj-meta-item"><div class="prj-meta-label">آخر موعد</div><div class="prj-meta-value">${formatDate(o.deadline)}</div></div>
                  </div>
                  <div style="margin-top:6px;">${opContentStatus(o.status)}</div>
                </div>
                <div class="prj-foot">
                  <div class="op-actions">
                    <button class="btn btn-outline btn-sm" onclick="opOppForm('${o.oppId}')">✏️ تعديل</button>
                    <button class="btn ${o.status === 'published' ? 'btn-outline' : 'btn-primary'} btn-sm" onclick="opOppToggle('${o.oppId}')">${o.status === 'published' ? '⏸ إلى مسودة' : '📢 نشر'}</button>
                  </div>
                  <button class="btn btn-danger btn-sm" onclick="opOppDelete('${o.oppId}')">🗑 حذف</button>
                </div>
              </div>`).join('')}</div>`}
      </div>
    </div>
  `;
});

function opOppForm(oppId) {
  const o = oppId ? (db.opportunities || []).find(x => x.oppId === oppId) : null;
  const sel = o ? (o.coverColor || OP_COLORS[0]) : OP_COLORS[0];
  const types = ['مناقصة', 'فرصة عمل', 'شراكة', 'توريد'];
  const body = `
    <div class="form-section">
      <div class="form-section-title">${o ? '✏️ تعديل الفرصة' : '➕ فرصة جديدة'}</div>
      <div class="form-grid">
        <div class="field field-full"><label>العنوان *</label><input class="input" id="opf-op-title" value="${o ? escapeHtml(o.title) : ''}" placeholder="مثال: مناقصة توريد أثاث مكتبي"></div>
        <div class="field field-full"><label>الوصف *</label><textarea class="input" id="opf-op-desc" rows="3" placeholder="تفاصيل الفرصة والشروط">${o ? escapeHtml(o.description) : ''}</textarea></div>
        <div class="field"><label>النوع</label>
          <select class="select" id="opf-op-type">
            ${types.map(t => `<option value="${t}" ${o && o.type === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>القطاع</label><input class="input" id="opf-op-sector" value="${o ? escapeHtml(o.sector || '') : ''}" placeholder="مثال: مواد إنشائية"></div>
        <div class="field"><label>الميزانية (د.ع — اتركه فارغاً إن لم تُحدد)</label><input class="input" id="opf-op-budget" type="number" min="0" value="${o && o.budget != null ? o.budget : ''}" placeholder="45000000"></div>
        <div class="field"><label>آخر موعد للتقديم *</label><input class="input" id="opf-op-deadline" type="date" value="${o ? escapeHtml(o.deadline || '') : ''}"></div>
        <div class="field"><label>الموقع</label><input class="input" id="opf-op-location" value="${o ? escapeHtml(o.location || '') : ''}" placeholder="كربلاء"></div>
        <div class="field"><label>الحالة</label>
          <select class="select" id="opf-op-status">
            <option value="published" ${o && o.status === 'published' ? 'selected' : ''}>منشور</option>
            <option value="draft" ${!o || o.status !== 'published' ? 'selected' : ''}>مسودة</option>
          </select>
        </div>
        <div class="field field-full"><label>لون الغلاف</label>${opSwatches(sel)}</div>
      </div>
    </div>
  `;
  openModal(o ? 'تعديل فرصة' : 'فرصة جديدة', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="opOppSave(${o ? `'${o.oppId}'` : 'null'})">${o ? '💾 حفظ التعديلات' : '➕ إنشاء الفرصة'}</button>
  `);
}

function opOppSave(oppId) {
  const title = opVal('opf-op-title');
  const description = opVal('opf-op-desc');
  const deadline = opVal('opf-op-deadline');
  if (!title || !description || !deadline) { toast('أكمل العنوان والوصف وآخر موعد', 'error'); return; }
  const data = {
    title, description,
    type: opVal('opf-op-type'),
    sector: opVal('opf-op-sector'),
    budget: opNum('opf-op-budget'),
    deadline,
    location: opVal('opf-op-location'),
    coverColor: opPickedColor(),
    status: opVal('opf-op-status')
  };

  if (!db.opportunities) db.opportunities = [];
  if (oppId) {
    const o = db.opportunities.find(x => x.oppId === oppId);
    if (!o) { toast('الفرصة غير موجودة', 'error'); return; }
    Object.assign(o, data);
    logActivity('تعديل فرصة عمل', title, 'edit');
    toast('تم حفظ تعديلات الفرصة', 'success');
  } else {
    db.opportunities.unshift(Object.assign({ oppId: 'op-' + Math.random().toString(36).slice(2, 8) }, data));
    logActivity('نشر فرصة عمل', title, 'create');
    toast('تم إنشاء الفرصة' + (data.status === 'published' ? ' ونشرها' : ' كمسودة'), 'success');
  }
  saveData();
  setNavCounts();
  closeModal();
  navigate('op-opportunities');
}

function opOppToggle(oppId) {
  const o = (db.opportunities || []).find(x => x.oppId === oppId);
  if (!o) return;
  o.status = o.status === 'published' ? 'draft' : 'published';
  saveData();
  logActivity(o.status === 'published' ? 'نشر فرصة عمل' : 'إيقاف نشر فرصة', o.title, o.status === 'published' ? 'approve' : 'info');
  toast(o.status === 'published' ? 'تم نشر الفرصة' : 'أُعيدت الفرصة إلى مسودة', 'success');
  setNavCounts();
  navigate('op-opportunities');
}

function opOppDelete(oppId) {
  const o = (db.opportunities || []).find(x => x.oppId === oppId);
  if (!o) return;
  const apps = (db.opportunityApplications || []).filter(a => a.oppId === oppId).length;
  const msg = apps
    ? `حذف الفرصة «${o.title}»؟\nتنبيه: سيُحذف أيضاً ${apps} طلب تقديم مرتبط. لا يمكن التراجع.`
    : `حذف الفرصة «${o.title}» نهائياً؟ لا يمكن التراجع.`;
  if (!confirm(msg)) return;
  db.opportunities = (db.opportunities || []).filter(x => x.oppId !== oppId);
  if (apps) db.opportunityApplications = (db.opportunityApplications || []).filter(a => a.oppId !== oppId);
  saveData();
  logActivity('حذف فرصة عمل', `${o.title}${apps ? ` (مع ${apps} طلب)` : ''}`, 'reject');
  toast(apps ? `تم حذف الفرصة و${apps} طلب مرتبط` : 'تم حذف الفرصة', 'success');
  setNavCounts();
  navigate('op-opportunities');
}

// ============================================================
// 6) route('op-courses') — الدورات والورش
// ============================================================
route('op-courses', () => {
  if (!opGuard()) return;
  const courses = db.courses || [];
  setPage('الدورات والورش', `${courses.length} دورة — إدارة البرامج التدريبية ومتابعة التسجيلات`);

  const published = courses.filter(c => c.status === 'published').length;
  const draft = courses.filter(c => c.status !== 'published').length;
  const regs = (db.courseRegistrations || []).length;

  const list = [...courses].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

  $('#view').innerHTML = `
    <div class="stat-grid" style="grid-template-columns: repeat(3, 1fr);">
      <div class="stat-card stat-success"><div class="label">دورات منشورة</div><div class="value">${published}</div><div class="hint">مفتوحة للتسجيل</div></div>
      <div class="stat-card"><div class="label">مسودات</div><div class="value">${draft}</div><div class="hint">قيد الإعداد</div></div>
      <div class="stat-card"><div class="label">إجمالي التسجيلات</div><div class="value">${regs}</div><div class="hint">عبر كل الدورات</div></div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">قائمة الدورات</div>
          <div class="panel-subtitle">الأقرب بدءاً أولاً</div>
        </div>
        <button class="btn btn-gold" onclick="opCourseForm()">➕ دورة جديدة</button>
      </div>
      <div class="panel-body">
        ${list.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد دورات بعد</div>`
          : `<div class="prj-grid">${list.map(c => {
              const regCount = (db.courseRegistrations || []).filter(r => r.courseId === c.courseId).length;
              return `
              <div class="prj-card">
                <div class="prj-cover" style="--prj-color:${escapeHtml(c.coverColor || '#213c27')};">
                  <div class="prj-sector">${escapeHtml(c.category || '—')}</div>
                  <div class="prj-title">${escapeHtml(c.title)}</div>
                </div>
                <div class="prj-body">
                  <div class="prj-desc">${escapeHtml(opTrunc(c.description, 120))}</div>
                  <div class="prj-meta">
                    <div class="prj-meta-item"><div class="prj-meta-label">المدرّب</div><div class="prj-meta-value" style="font-size:12px;">${escapeHtml(c.instructor || '—')}</div></div>
                    <div class="prj-meta-item"><div class="prj-meta-label">تاريخ البدء</div><div class="prj-meta-value">${formatDate(c.startDate)}</div></div>
                    <div class="prj-meta-item"><div class="prj-meta-label">المدة</div><div class="prj-meta-value">${c.durationHours != null ? formatNumber(c.durationHours) + ' ساعة' : '—'}</div></div>
                    <div class="prj-meta-item"><div class="prj-meta-label">الرسوم</div><div class="prj-meta-value">${c.fee ? fmtIQD(c.fee) : 'مجاناً'}</div></div>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;">
                    ${opContentStatus(c.status)}
                    <span class="op-tier-chip">👥 ${regCount} / ${c.capacity != null ? formatNumber(c.capacity) : '—'} مسجّل</span>
                  </div>
                </div>
                <div class="prj-foot">
                  <div class="op-actions">
                    <button class="btn btn-outline btn-sm" onclick="opCourseForm('${c.courseId}')">✏️ تعديل</button>
                    <button class="btn ${c.status === 'published' ? 'btn-outline' : 'btn-primary'} btn-sm" onclick="opCourseToggle('${c.courseId}')">${c.status === 'published' ? '⏸ إلى مسودة' : '📢 نشر'}</button>
                  </div>
                  <button class="btn btn-danger btn-sm" onclick="opCourseDelete('${c.courseId}')">🗑 حذف</button>
                </div>
              </div>`;
            }).join('')}</div>`}
      </div>
    </div>
  `;
});

function opCourseForm(courseId) {
  const c = courseId ? (db.courses || []).find(x => x.courseId === courseId) : null;
  const sel = c ? (c.coverColor || OP_COLORS[0]) : OP_COLORS[0];
  const body = `
    <div class="form-section">
      <div class="form-section-title">${c ? '✏️ تعديل الدورة' : '➕ دورة جديدة'}</div>
      <div class="form-grid">
        <div class="field field-full"><label>عنوان الدورة *</label><input class="input" id="opf-cr-title" value="${c ? escapeHtml(c.title) : ''}" placeholder="مثال: دورة التسويق الرقمي للأعمال"></div>
        <div class="field field-full"><label>الوصف *</label><textarea class="input" id="opf-cr-desc" rows="3" placeholder="محاور الدورة والفئة المستهدفة">${c ? escapeHtml(c.description) : ''}</textarea></div>
        <div class="field"><label>المدرّب *</label><input class="input" id="opf-cr-instructor" value="${c ? escapeHtml(c.instructor || '') : ''}" placeholder="مثال: أ. مصطفى العابدي"></div>
        <div class="field"><label>التصنيف</label><input class="input" id="opf-cr-category" value="${c ? escapeHtml(c.category || '') : ''}" placeholder="مثال: تسويق، إدارة أعمال"></div>
        <div class="field"><label>تاريخ البدء *</label><input class="input" id="opf-cr-start" type="date" value="${c ? escapeHtml(c.startDate || '') : ''}"></div>
        <div class="field"><label>عدد الساعات</label><input class="input" id="opf-cr-hours" type="number" min="0" value="${c && c.durationHours != null ? c.durationHours : ''}" placeholder="18"></div>
        <div class="field"><label>عدد الجلسات</label><input class="input" id="opf-cr-sessions" type="number" min="0" value="${c && c.sessions != null ? c.sessions : ''}" placeholder="6"></div>
        <div class="field"><label>المكان</label><input class="input" id="opf-cr-location" value="${c ? escapeHtml(c.location || '') : ''}" placeholder="مركز تدريب الغرفة"></div>
        <div class="field"><label>السعة</label><input class="input" id="opf-cr-capacity" type="number" min="0" value="${c && c.capacity != null ? c.capacity : ''}" placeholder="30"></div>
        <div class="field"><label>الرسوم (د.ع — 0 للمجاني)</label><input class="input" id="opf-cr-fee" type="number" min="0" value="${c && c.fee != null ? c.fee : ''}" placeholder="0"></div>
        <div class="field"><label>الحالة</label>
          <select class="select" id="opf-cr-status">
            <option value="published" ${c && c.status === 'published' ? 'selected' : ''}>منشور</option>
            <option value="draft" ${!c || c.status !== 'published' ? 'selected' : ''}>مسودة</option>
          </select>
        </div>
        <div class="field field-full"><label>لون الغلاف</label>${opSwatches(sel)}</div>
      </div>
    </div>
  `;
  openModal(c ? 'تعديل دورة' : 'دورة جديدة', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="opCourseSave(${c ? `'${c.courseId}'` : 'null'})">${c ? '💾 حفظ التعديلات' : '➕ إنشاء الدورة'}</button>
  `);
}

function opCourseSave(courseId) {
  const title = opVal('opf-cr-title');
  const description = opVal('opf-cr-desc');
  const instructor = opVal('opf-cr-instructor');
  const startDate = opVal('opf-cr-start');
  if (!title || !description || !instructor || !startDate) { toast('أكمل العنوان والوصف والمدرّب وتاريخ البدء', 'error'); return; }
  const feeVal = opNum('opf-cr-fee');
  const data = {
    title, description, instructor,
    category: opVal('opf-cr-category'),
    startDate,
    durationHours: opNum('opf-cr-hours'),
    sessions: opNum('opf-cr-sessions'),
    location: opVal('opf-cr-location'),
    capacity: opNum('opf-cr-capacity'),
    fee: feeVal == null ? 0 : feeVal,
    coverColor: opPickedColor(),
    status: opVal('opf-cr-status')
  };

  if (!db.courses) db.courses = [];
  if (courseId) {
    const c = db.courses.find(x => x.courseId === courseId);
    if (!c) { toast('الدورة غير موجودة', 'error'); return; }
    Object.assign(c, data);
    logActivity('تعديل دورة تدريبية', title, 'edit');
    toast('تم حفظ تعديلات الدورة', 'success');
  } else {
    db.courses.unshift(Object.assign({ courseId: 'cr-' + Math.random().toString(36).slice(2, 8) }, data));
    logActivity('إنشاء دورة تدريبية', title, 'create');
    toast('تم إنشاء الدورة' + (data.status === 'published' ? ' ونشرها' : ' كمسودة'), 'success');
  }
  saveData();
  setNavCounts();
  closeModal();
  navigate('op-courses');
}

function opCourseToggle(courseId) {
  const c = (db.courses || []).find(x => x.courseId === courseId);
  if (!c) return;
  c.status = c.status === 'published' ? 'draft' : 'published';
  saveData();
  logActivity(c.status === 'published' ? 'نشر دورة تدريبية' : 'إيقاف نشر دورة', c.title, c.status === 'published' ? 'approve' : 'info');
  toast(c.status === 'published' ? 'تم نشر الدورة' : 'أُعيدت الدورة إلى مسودة', 'success');
  setNavCounts();
  navigate('op-courses');
}

function opCourseDelete(courseId) {
  const c = (db.courses || []).find(x => x.courseId === courseId);
  if (!c) return;
  const regs = (db.courseRegistrations || []).filter(r => r.courseId === courseId).length;
  const msg = regs
    ? `حذف الدورة «${c.title}»؟\nتنبيه: سيُحذف أيضاً ${regs} تسجيل مرتبط. لا يمكن التراجع.`
    : `حذف الدورة «${c.title}» نهائياً؟ لا يمكن التراجع.`;
  if (!confirm(msg)) return;
  db.courses = (db.courses || []).filter(x => x.courseId !== courseId);
  if (regs) db.courseRegistrations = (db.courseRegistrations || []).filter(r => r.courseId !== courseId);
  saveData();
  logActivity('حذف دورة تدريبية', `${c.title}${regs ? ` (مع ${regs} تسجيل)` : ''}`, 'reject');
  toast(regs ? `تم حذف الدورة و${regs} تسجيل مرتبط` : 'تم حذف الدورة', 'success');
  setNavCounts();
  navigate('op-courses');
}

// ============================================================
// 7) route('op-activity') — سجل النشاط الكامل
// ============================================================
route('op-activity', () => {
  if (!opGuard()) return;
  const log = db.activityLog || [];
  setPage('سجل النشاط', `${log.length} عملية مسجّلة على النظام`);

  $('#view').innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">كل العمليات</div>
          <div class="panel-subtitle">الأحدث أولاً — يحتفظ النظام بآخر ٥٠٠ عملية</div>
        </div>
      </div>
      <div class="panel-body no-padding">
        ${log.length === 0
          ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد نشاط بعد</div>`
          : `<table class="table">
              <thead><tr><th>العملية</th><th>المستخدم</th><th>الهدف</th><th>النوع</th><th>الوقت</th></tr></thead>
              <tbody>
                ${log.map(l => `
                  <tr>
                    <td><strong>${opActivityIcon(l.type)} ${escapeHtml(l.action)}</strong></td>
                    <td>${escapeHtml(l.userName || '—')}</td>
                    <td>${escapeHtml(l.target || '—')}</td>
                    <td><span class="text-muted text-small">${escapeHtml(l.type || 'info')}</span></td>
                    <td><span class="text-small">${formatDate(l.timestamp)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>`}
      </div>
    </div>
  `;
});

// ============================================================
// 8) route('op-settings') — النسخ الاحتياطي والإعدادات
// ============================================================
route('op-settings', () => {
  if (!opGuard()) return;
  setPage('النسخ الاحتياطي والإعدادات', 'تصدير واستيراد بيانات النظام وإدارة حساب المشغّل');

  const u = currentUser || {};
  const collections = [
    ['members', 'الأعضاء'], ['newsPosts', 'الأخبار'], ['companyProfiles', 'دليل الشركات'],
    ['events', 'الفعاليات'], ['opportunities', 'الفرص'], ['courses', 'الدورات'],
    ['serviceApplications', 'طلبات الخدمات'], ['projects', 'المشاريع'], ['activityLog', 'سجل النشاط']
  ];

  $('#view').innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">النسخ الاحتياطي والاستعادة</div>
          <div class="panel-subtitle">جميع بيانات النظام محفوظة محلياً في هذا المتصفح</div>
        </div>
      </div>
      <div class="panel-body">
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
          <button class="btn btn-primary" onclick="exportData()">⬇️ تصدير نسخة احتياطية</button>
          <button class="btn btn-outline" onclick="importData()">⬆️ استيراد نسخة</button>
          <button class="btn btn-danger" onclick="resetData()">♻️ إعادة تعيين البيانات</button>
        </div>
        <div style="padding:12px 14px;background:var(--ivory-warm);border-radius:10px;font-size:13px;line-height:1.7;color:var(--muted);">
          <div><strong>⬇️ التصدير:</strong> يحفظ كامل قاعدة البيانات في ملف <span style="font-family:'Plus Jakarta Sans',sans-serif;">kcc-backup.json</span> على جهازك.</div>
          <div><strong>⬆️ الاستيراد:</strong> يستبدل البيانات الحالية بمحتوى ملف نسخة احتياطية سابقة ثم يعيد تحميل الصفحة.</div>
          <div><strong>♻️ إعادة التعيين:</strong> يمسح كل البيانات المحلية ويعيد النظام إلى البيانات التجريبية الأصلية. لا يمكن التراجع.</div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">محتوى قاعدة البيانات</div>
          <div class="panel-subtitle">عدد السجلات في كل مجموعة</div>
        </div>
      </div>
      <div class="panel-body">
        <div class="stat-grid" style="grid-template-columns: repeat(3, 1fr);">
          ${collections.map(([k, label]) => `
            <div class="stat-card"><div class="label">${label}</div><div class="value">${(db[k] || []).length}</div><div class="hint">${escapeHtml(k)}</div></div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">حساب المشغّل</div>
          <div class="panel-subtitle">بيانات الحساب الحالي</div>
        </div>
      </div>
      <div class="panel-body">
        <table class="receipt-table" style="width:100%;">
          <tr><th>الاسم:</th><td><strong>${escapeHtml(u.fullName || '—')}</strong></td></tr>
          <tr><th>المسمى الوظيفي:</th><td>${escapeHtml(u.jobTitle || '—')}</td></tr>
          <tr><th>اسم المستخدم:</th><td dir="ltr" style="text-align:right;">@${escapeHtml(u.username || '—')}</td></tr>
          <tr><th>الدور:</th><td>${escapeHtml((typeof ROLE_LABELS !== 'undefined' && ROLE_LABELS[u.role]) || u.role || '—')}</td></tr>
          <tr><th>آخر دخول:</th><td>${u.lastLogin ? formatDate(u.lastLogin) : '—'}</td></tr>
        </table>
      </div>
    </div>
  `;
});

// ---------- backup / restore actions ----------
function exportData() {
  try {
    const json = JSON.stringify(db, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kcc-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (typeof logActivity === 'function') logActivity('تصدير نسخة احتياطية', 'kcc-backup.json', 'info');
    toast('تم تصدير النسخة الاحتياطية', 'success');
  } catch (e) {
    toast('تعذّر التصدير', 'error');
  }
}

function importData() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.style.display = 'none';
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== 'object') { toast('ملف غير صالح', 'error'); return; }
        Object.keys(parsed).forEach(k => { db[k] = parsed[k]; });
        saveData();
        toast('تم استيراد النسخة — جارٍ إعادة التحميل', 'success');
        setTimeout(() => location.reload(), 600);
      } catch (e) {
        toast('تعذّر قراءة الملف — تأكد أنه نسخة صالحة', 'error');
      }
    };
    reader.readAsText(file);
  });
  document.body.appendChild(input);
  input.click();
  setTimeout(() => { if (input.parentNode) input.parentNode.removeChild(input); }, 1000);
}

function resetData() {
  if (!confirm('إعادة تعيين كل البيانات إلى الحالة التجريبية الأصلية؟\nسيتم مسح جميع التعديلات المحلية نهائياً ولا يمكن التراجع.')) return;
  try { localStorage.removeItem('kcc_data_v2'); } catch (e) {}
  location.reload();
}

// ============================================================
// ---------- expose onclick handlers to window ----------
// ============================================================
window.opPickColor = opPickColor;
// news
window.opNewsForm = opNewsForm;
window.opNewsSave = opNewsSave;
window.opNewsToggle = opNewsToggle;
window.opNewsDelete = opNewsDelete;
// catalog
window.opCatForm = opCatForm;
window.opCatSave = opCatSave;
window.opCatToggle = opCatToggle;
window.opCatDelete = opCatDelete;
// events
window.opEventForm = opEventForm;
window.opEventSave = opEventSave;
window.opEventToggle = opEventToggle;
window.opEventDelete = opEventDelete;
// opportunities
window.opOppForm = opOppForm;
window.opOppSave = opOppSave;
window.opOppToggle = opOppToggle;
window.opOppDelete = opOppDelete;
// courses
window.opCourseForm = opCourseForm;
window.opCourseSave = opCourseSave;
window.opCourseToggle = opCourseToggle;
window.opCourseDelete = opCourseDelete;
// settings / backup
window.exportData = exportData;
window.importData = importData;
window.resetData = resetData;
