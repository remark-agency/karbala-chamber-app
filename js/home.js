// ============================================================
// ============== PUBLIC HOME (news feed landing) =============
// ============================================================
// Plain global functions (NOT operator/member routes). The public
// landing renders into #home-view inside the #home-app region.

// -------------- view switching --------------
function showHome() {
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('main-app').style.display = 'none';
  const mem = document.getElementById('member-app');
  if (mem) mem.style.display = 'none';
  const home = document.getElementById('home-app');
  if (home) home.style.display = '';
  renderPublicHome();
}

function showLogin(tab) {
  const home = document.getElementById('home-app');
  if (home) home.style.display = 'none';
  document.getElementById('login-screen').style.display = 'flex';
  switchLoginTab(tab || 'member');
}

// -------------- mobile nav helpers --------------
function toggleHomeNav() {
  const nav = document.getElementById('home-nav');
  if (nav) nav.classList.toggle('open');
}

function homeGo(section) {
  const el = document.getElementById(section);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const nav = document.getElementById('home-nav');
  if (nav) nav.classList.remove('open');
}

// -------------- news detail --------------
function openHomeNews(postId) {
  const post = (db.newsPosts || []).find(p => p.postId === postId);
  if (!post) return;
  const body = `
    <div class="form-section">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px;">
        <span class="badge-pill badge-gold">${escapeHtml(post.category)}</span>
        <span class="text-muted text-small">${escapeHtml(post.author)}</span>
        <span class="text-muted text-small">•</span>
        <span class="text-muted text-small">${formatDate(post.publishedAt)}</span>
      </div>
      <div style="height:6px;border-radius:4px;background:${escapeHtml(post.coverColor || '#213c27')};margin-bottom:16px;"></div>
      <p style="font-size:15px;line-height:1.9;color:var(--text);">${escapeHtml(post.body)}</p>
    </div>
    <div style="margin-top:16px;padding:14px 16px;background:var(--ivory-warm);border-radius:10px;text-align:center;">
      <div class="text-small text-muted mb-12">للاطلاع على كامل الخدمات والتفاعل مع الغرفة</div>
      <button class="btn btn-gold" onclick="closeModal();showLogin('member')">سجّل الدخول للأعضاء ←</button>
    </div>
  `;
  openModal(escapeHtml(post.title), body, `<button class="btn btn-outline" onclick="closeModal()">إغلاق</button>`);
}

// -------------- landing render --------------
function renderPublicHome() {
  const view = document.getElementById('home-view');
  if (!view) return;

  const activeCompanies = (db.companyProfiles || []).filter(c => c.status === 'active');
  const publishedEvents = (db.events || []).filter(e => e.status === 'published');
  const publishedOpps   = (db.opportunities || []).filter(o => o.status === 'published');
  const membersCount    = (db.members || []).length;

  const news = (db.newsPosts || [])
    .filter(p => p.status === 'published')
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, 6);

  const featured = (db.companyProfiles || []).filter(c => c.isFeatured);

  // ---- news grid ----
  const newsHtml = news.length ? `<div class="home-news-grid">${news.map(p => `
    <div class="news-card" onclick="openHomeNews('${p.postId}')">
      <div class="news-card-cover" style="background:${escapeHtml(p.coverColor || '#213c27')};">
        <span class="news-cat">${escapeHtml(p.category)}</span>
      </div>
      <div class="news-card-body">
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.excerpt)}</p>
      </div>
      <div class="news-card-foot">
        <span>${escapeHtml(p.author)}</span>
        <span>${formatDate(p.publishedAt)}</span>
      </div>
    </div>
  `).join('')}</div>` : `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد أخبار منشورة بعد</div>`;

  // ---- featured companies (svc-grid) ----
  const catalogHtml = featured.length ? `<div class="svc-grid">${featured.map(c => {
    const color = c.logoColor || '#213c27';
    return `
      <div class="svc-card" style="--svc-color:${escapeHtml(color)};--svc-bg:${escapeHtml(color)}22;">
        <div class="svc-icon" style="color:${escapeHtml(color)};font-weight:800;font-size:26px;">${escapeHtml((c.name || '؟').trim().charAt(0))}</div>
        <div class="svc-title">${escapeHtml(c.name)}</div>
        <div class="svc-desc">${escapeHtml(c.description)}</div>
        <div class="svc-fee">${escapeHtml(c.sector)} • ${escapeHtml(c.location)}</div>
        <div style="margin-top:6px;"><button class="btn btn-primary" style="width:100%;justify-content:center;" onclick="showLogin('member')">سجّل الدخول للتواصل</button></div>
      </div>
    `;
  }).join('')}</div>` : `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد شركات مميزة بعد</div>`;

  // ---- upcoming events (prj-grid) ----
  const eventsHtml = publishedEvents.length ? `<div class="prj-grid">${publishedEvents.map(e => `
    <div class="prj-card" style="--prj-color:${escapeHtml(e.coverColor || '#213c27')};">
      <div class="prj-cover" style="--prj-color:${escapeHtml(e.coverColor || '#213c27')};">
        <div class="prj-sector">${escapeHtml(e.sector)}</div>
        <div class="prj-title">${escapeHtml(e.title)}</div>
      </div>
      <div class="prj-body">
        <div class="prj-desc">${escapeHtml(e.description)}</div>
        <div class="prj-meta">
          <div class="prj-meta-item">
            <div class="prj-meta-label">التاريخ</div>
            <div class="prj-meta-value">${formatDate(e.startDate)}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">المكان</div>
            <div class="prj-meta-value" style="font-size:12px;font-weight:600;">${escapeHtml(e.venue || e.location)}</div>
          </div>
        </div>
      </div>
      <div class="prj-foot">
        <span style="font-size:12px;color:var(--muted);">📅 ${formatDate(e.startDate)}</span>
        <button class="btn btn-gold btn-sm" onclick="showLogin('member')">سجّل الدخول للمشاركة والرعاية ←</button>
      </div>
    </div>
  `).join('')}</div>` : `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد معارض أو فعاليات قادمة بعد</div>`;

  // ---- business opportunities (prj-grid) ----
  const oppsHtml = publishedOpps.length ? `<div class="prj-grid">${publishedOpps.map(o => `
    <div class="prj-card" style="--prj-color:${escapeHtml(o.coverColor || '#192a4a')};">
      <div class="prj-cover" style="--prj-color:${escapeHtml(o.coverColor || '#192a4a')};">
        <div class="prj-sector">${escapeHtml(o.type)}</div>
        <div class="prj-title">${escapeHtml(o.title)}</div>
      </div>
      <div class="prj-body">
        <div class="prj-desc">${escapeHtml(o.description)}</div>
        <div class="prj-meta">
          <div class="prj-meta-item">
            <div class="prj-meta-label">القطاع</div>
            <div class="prj-meta-value" style="font-size:12px;font-weight:600;">${escapeHtml(o.sector)}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">القيمة التقديرية</div>
            <div class="prj-meta-value">${o.budget ? fmtIQD(o.budget) : 'حسب الاتفاق'}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">آخر موعد</div>
            <div class="prj-meta-value">${formatDate(o.deadline)}</div>
          </div>
        </div>
      </div>
      <div class="prj-foot">
        <span style="font-size:12px;color:var(--muted);">📍 ${escapeHtml(o.location)}</span>
        <button class="btn btn-gold btn-sm" onclick="showLogin('member')">سجّل الدخول للتقديم ←</button>
      </div>
    </div>
  `).join('')}</div>` : `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد فرص أعمال منشورة بعد</div>`;

  view.innerHTML = `
    <div class="home-container">
      <section class="home-hero">
        <div class="home-hero-tag">غرفة تجارة كربلاء المقدسة</div>
        <h1>بوابتك إلى مجتمع الأعمال في كربلاء المقدسة</h1>
        <p>انضمّ إلى شبكة تضمّ آلاف التجار والشركات والمستثمرين. تابع أخبار الغرفة، استكشف الفرص الاستثمارية والمعارض، وتواصل مع شركاء الأعمال في مكان واحد.</p>
        <div class="home-hero-actions">
          <button class="btn btn-gold" onclick="showLogin('member')">دخول الأعضاء</button>
          <button class="btn btn-outline" onclick="showLogin('staff')">لوحة المراقبة</button>
        </div>
      </section>

      <div class="home-stats">
        <div class="home-stat">
          <div class="num">${formatNumber(activeCompanies.length)}</div>
          <div class="lbl">شركة نشطة في الدليل</div>
        </div>
        <div class="home-stat">
          <div class="num">${formatNumber(publishedEvents.length)}</div>
          <div class="lbl">معرض وفعالية قادمة</div>
        </div>
        <div class="home-stat">
          <div class="num">${formatNumber(membersCount)}</div>
          <div class="lbl">عضو في الغرفة</div>
        </div>
        <div class="home-stat">
          <div class="num">${formatNumber(publishedOpps.length)}</div>
          <div class="lbl">فرصة أعمال ومناقصة</div>
        </div>
      </div>

      <section class="home-section" id="feed">
        <div class="home-section-head">
          <h2>آخر أخبار الغرفة</h2>
          <span class="home-section-link" onclick="showLogin('member')">دخول الأعضاء ←</span>
        </div>
        ${newsHtml}
      </section>

      <section class="home-section" id="catalog">
        <div class="home-section-head">
          <h2>شركات مميزة</h2>
          <span class="home-section-link" onclick="showLogin('member')">دليل الشركات الكامل ←</span>
        </div>
        ${catalogHtml}
      </section>

      <section class="home-section" id="events">
        <div class="home-section-head">
          <h2>معارض وفعاليات قادمة</h2>
          <span class="home-section-link" onclick="showLogin('member')">سجّل الدخول ←</span>
        </div>
        ${eventsHtml}
      </section>

      <section class="home-section" id="opps">
        <div class="home-section-head">
          <h2>فرص أعمال ومناقصات</h2>
          <span class="home-section-link" onclick="showLogin('member')">سجّل الدخول ←</span>
        </div>
        ${oppsHtml}
      </section>

      <div class="home-footer">
        <div style="font-weight:800;color:var(--green);font-size:15px;margin-bottom:6px;">غرفة تجارة كربلاء المقدسة</div>
        <div>جميع الحقوق محفوظة — غرفة تجارة كربلاء المقدسة</div>
      </div>
    </div>
  `;
}

// -------------- exports (inline onclick handlers resolve against window) --------------
window.showHome = showHome;
window.showLogin = showLogin;
window.renderPublicHome = renderPublicHome;
window.homeGo = homeGo;
window.toggleHomeNav = toggleHomeNav;
window.openHomeNews = openHomeNews;
