// ============================================================
// ================ MEMBER PORTAL ROUTES & VIEWS ==============
// ============================================================
const memberRoutes = {};
function memberRoute(name, fn) { memberRoutes[name] = fn; }

function memberNavigate(name) {
  if (!currentMember) return;
  document.querySelectorAll('.member-nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.route === name);
  });
  window.location.hash = '#/' + name;
  const fn = memberRoutes[name] || memberRoutes['member-home'];
  fn();
}

function setMemberPage(title, subtitle) {
  document.getElementById('member-page-title').textContent = title;
  document.getElementById('member-page-subtitle').textContent = subtitle;
}


// SVG icons per service type (matches the sprite in index.html)
const SVC_ICONS = { financial: 'i-coins', legal: 'i-scale', website: 'i-globe', app: 'i-device' };
function svcIconSvg(type, size = 26) {
  const id = SVC_ICONS[type] || 'i-doc';
  return `<svg style="width:${size}px;height:${size}px;" fill="none"><use href="#${id}"/></svg>`;
}

// -------------- member-home --------------
memberRoute('member-home', () => {
  if (!currentMember) return;
  setMemberPage(`أهلاً ${currentMember.fullName.split(' ')[0]} 👋`, 'نظرة سريعة على نشاطك في الغرفة');
  const myApps = (db.serviceApplications || []).filter(a => a.memberId === currentMember.memberId);
  const openApps = myApps.filter(a => a.status !== 'completed' && a.status !== 'rejected');
  const myInvs = (db.investmentApplications || []).filter(i => i.memberId === currentMember.memberId);
  const activeInvs = myInvs.filter(i => i.status !== 'rejected');
  const publishedProjects = (db.projects || []).filter(p => p.status === 'published');
  const latestNews = (db.newsPosts || [])
    .filter(n => n.status === 'published')
    .sort((a, b) => (b.pinned - a.pinned) || (new Date(b.publishedAt) - new Date(a.publishedAt)))
    .slice(0, 3);

  document.getElementById('member-view').innerHTML = `
    <div class="member-hero">
      <h1>مرحباً ${escapeHtml(currentMember.fullName)}</h1>
      <p>${escapeHtml(currentMember.businessName || 'عضو في غرفة تجارة كربلاء المقدسة')} — عضويتك فعّالة منذ ${formatDate(currentMember.joinedAt)}</p>
    </div>

    <div class="stat-grid" style="grid-template-columns: repeat(4, 1fr);">
      <div class="stat-card">
        <div class="label">طلبات خدمة نشطة</div>
        <div class="value">${openApps.length}</div>
        <div class="hint">من إجمالي ${myApps.length} طلب</div>
      </div>
      <div class="stat-card stat-success">
        <div class="label">طلبات استثمار مقدمة</div>
        <div class="value">${activeInvs.length}</div>
        <div class="hint">${myInvs.filter(i=>i.status==='accepted').length} مقبولة</div>
      </div>
      <div class="stat-card">
        <div class="label">فرص استثمارية متاحة</div>
        <div class="value">${publishedProjects.length}</div>
        <div class="hint">مشاريع مؤهّلة للاستثمار</div>
      </div>
      <div class="stat-card">
        <div class="label">حالة العضوية</div>
        <div class="value" style="font-size:20px;">${currentMember.isActive ? 'فعّالة ✓' : 'موقوفة'}</div>
        <div class="hint">${formatDate(currentMember.joinedAt)}</div>
      </div>
    </div>

    <div class="panel" style="margin-bottom:18px;">
      <div class="panel-header">
        <div>
          <div class="panel-title">📰 آخر أخبار الغرفة</div>
          <div class="panel-subtitle">أحدث الإعلانات والمستجدات المنشورة</div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="memberNavigate('member-news')">كل الأخبار ←</button>
      </div>
      <div class="panel-body">
        ${latestNews.length === 0 ? `<div style="padding:20px;text-align:center;color:var(--muted);">لا توجد أخبار منشورة حالياً.</div>` : `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;">
          ${latestNews.map(n => `
            <div onclick="openNewsDetail('${n.postId}')" style="cursor:pointer;border:1px solid var(--border);border-radius:12px;overflow:hidden;background:#fff;">
              <div style="height:8px;background:${n.coverColor || 'var(--green)'};"></div>
              <div style="padding:14px;">
                <span class="badge-pill badge-neutral" style="font-size:11px;">${escapeHtml(n.category || 'أخبار')}</span>
                <div style="font-weight:700;margin:8px 0 6px;line-height:1.5;">${escapeHtml(n.title)}</div>
                <div style="font-size:12.5px;color:var(--muted);line-height:1.6;">${escapeHtml(n.excerpt || '')}</div>
                <div style="font-size:11px;color:var(--muted);margin-top:8px;">🗓 ${formatDate(n.publishedAt)}</div>
              </div>
            </div>
          `).join('')}
        </div>`}
      </div>
    </div>

    <div class="dashboard-grid">
      <div class="panel">
        <div class="panel-header">
          <div>
            <div class="panel-title">آخر طلباتي</div>
            <div class="panel-subtitle">أحدث طلبات الخدمة</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="memberNavigate('member-my-requests')">عرض الكل</button>
        </div>
        <div class="panel-body no-padding">
          ${myApps.length === 0 ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد طلبات بعد — <a onclick="memberNavigate('member-services')" style="color:var(--gold);cursor:pointer;font-weight:700;">قدّم طلبك الأول</a></div>` : `
          <table class="table">
            <thead><tr><th>الخدمة</th><th>العنوان</th><th>الحالة</th><th>التاريخ</th></tr></thead>
            <tbody>
              ${myApps.slice(0,5).map(a => `
                <tr>
                  <td>${(db.serviceConfig[a.type]||{}).icon||'📄'} ${escapeHtml((db.serviceConfig[a.type]||{}).label||a.type)}</td>
                  <td>${escapeHtml(a.title)}</td>
                  <td>${svcStatusLabel(a.status)}</td>
                  <td style="color:var(--muted);font-size:12px;">${formatDate(a.createdAt)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>`}
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <div class="panel-title">إجراءات سريعة</div>
            <div class="panel-subtitle">ابدأ من هنا</div>
          </div>
        </div>
        <div class="panel-body" style="display:flex;flex-direction:column;gap:10px;">
          <button class="btn btn-primary" onclick="memberNavigate('member-services')">🛍️ تصفح الخدمات المتاحة</button>
          <button class="btn btn-gold" onclick="memberNavigate('member-projects')">💼 استكشف الفرص الاستثمارية</button>
          <button class="btn btn-outline" onclick="memberNavigate('member-my-requests')">📋 متابعة طلباتي</button>
          <button class="btn btn-outline" onclick="memberNavigate('member-profile')">👤 تحديث بياناتي</button>
        </div>
      </div>
    </div>
  `;
});

// -------------- member-services --------------
memberRoute('member-services', () => {
  if (!currentMember) return;
  setMemberPage('الخدمات المتاحة', 'اختر خدمة وقدّم طلبك بسهولة');
  const cfg = db.serviceConfig || {};
  const cards = Object.keys(cfg).map(key => {
    const s = cfg[key];
    const bg = s.color + '22';
    return `
      <div class="svc-card" style="--svc-color:${s.color};--svc-bg:${bg};">
        <div class="svc-icon" style="color:${s.color};">${svcIconSvg(key, 30)}</div>
        <div class="svc-title">${escapeHtml(s.label)}</div>
        <div class="svc-desc">${escapeHtml(s.description)}</div>
        <div class="svc-fee">${s.fee ? 'رسوم: ' + s.feeLabel : s.feeLabel}</div>
        <div style="margin-top:6px;"><button class="btn btn-primary" style="width:100%;justify-content:center;" onclick="openServiceApplicationForm('${key}')">تقديم طلب</button></div>
      </div>
    `;
  }).join('');
  document.getElementById('member-view').innerHTML = `
    <div class="panel" style="padding:0;">
      <div class="panel-body" style="padding:22px;">
        <div class="panel-title" style="margin-bottom:6px;">خدمات غرفة تجارة كربلاء المقدسة لأعضائها</div>
        <div class="panel-subtitle" style="margin-bottom:18px;">استفد من شبكة الخبراء المعتمدين لدى الغرفة في المجالات المالية والقانونية والتقنية.</div>
        <div class="svc-grid">${cards}</div>
      </div>
    </div>
  `;
});

function openServiceApplicationForm(type) {
  const cfg = (db.serviceConfig || {})[type];
  if (!cfg) return;
  const showBudget = (type === 'website' || type === 'app');
  const body = `
    <div class="form-section">
      <div class="form-section-title">${cfg.icon} تقديم طلب — ${escapeHtml(cfg.label)}</div>
      <div class="form-grid">
        <div class="field field-full">
          <label>عنوان الطلب</label>
          <input class="input" id="svcapp-title" placeholder="مثال: مراجعة عقد شراكة">
        </div>
        <div class="field field-full">
          <label>وصف مفصل</label>
          <textarea class="input" id="svcapp-desc" rows="5" placeholder="اشرح التفاصيل والمتطلبات..."></textarea>
        </div>
        ${showBudget ? `
        <div class="field field-full">
          <label>الميزانية التقديرية (د.ع) — اختياري</label>
          <input class="input" id="svcapp-budget" type="number" placeholder="مثال: 3000000">
        </div>` : ''}
      </div>
      <div style="margin-top:12px;padding:10px 12px;background:var(--ivory-warm);border-radius:8px;font-size:12px;color:var(--muted);">
        💡 ${cfg.fee ? 'الرسوم: ' + cfg.feeLabel : cfg.feeLabel}
      </div>
    </div>
  `;
  openModal('تقديم طلب خدمة جديدة', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-primary" onclick="submitServiceApplication('${type}')">إرسال الطلب</button>
  `);
}

function submitServiceApplication(type) {
  const title = document.getElementById('svcapp-title').value.trim();
  const description = document.getElementById('svcapp-desc').value.trim();
  const budgetEl = document.getElementById('svcapp-budget');
  const budget = budgetEl ? budgetEl.value.trim() : null;
  if (!title || !description) { toast('الرجاء تعبئة العنوان والوصف', 'error'); return; }
  const app = {
    appId: 'sa-' + Math.random().toString(36).slice(2, 8),
    memberId: currentMember.memberId, memberName: currentMember.fullName,
    type, title, description, budget: budget || null,
    status: 'pending', assignedTo: null,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    notes: []
  };
  if (!db.serviceApplications) db.serviceApplications = [];
  db.serviceApplications.unshift(app);
  saveData();
  logMemberActivity('تقديم طلب خدمة', title);
  closeModal();
  toast('تم إرسال طلبك بنجاح — سيتواصل معك المستشار قريباً', 'success');
  memberNavigate('member-my-requests');
}

// -------------- member-my-requests --------------
memberRoute('member-my-requests', () => {
  if (!currentMember) return;
  setMemberPage('طلباتي', 'متابعة جميع طلبات الخدمات المقدمة');
  const myApps = (db.serviceApplications || []).filter(a => a.memberId === currentMember.memberId)
    .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  const rows = myApps.map(a => {
    const svc = (db.serviceConfig || {})[a.type] || { icon: '📄', label: a.type };
    return `
      <tr onclick="showServiceApplicationDetail('${a.appId}')" style="cursor:pointer;">
        <td>${svc.icon} <strong>${escapeHtml(svc.label)}</strong></td>
        <td>${escapeHtml(a.title)}</td>
        <td>${a.budget ? fmtIQD(a.budget) : '—'}</td>
        <td>${svcStatusLabel(a.status)}</td>
        <td style="color:var(--muted);font-size:12px;">${formatDate(a.createdAt)}</td>
      </tr>
    `;
  }).join('');
  document.getElementById('member-view').innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">جميع طلبات الخدمة الخاصة بي</div>
          <div class="panel-subtitle">${myApps.length} طلب — انقر على أي صف لعرض التفاصيل</div>
        </div>
        <button class="btn btn-gold btn-sm" onclick="memberNavigate('member-services')">+ طلب جديد</button>
      </div>
      <div class="panel-body no-padding">
        ${myApps.length === 0 ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد طلبات بعد.</div>` : `
        <table class="table">
          <thead><tr><th>الخدمة</th><th>العنوان</th><th>الميزانية</th><th>الحالة</th><th>تاريخ التقديم</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>`}
      </div>
    </div>
  `;
});

function showServiceApplicationDetail(appId) {
  const a = (db.serviceApplications || []).find(x => x.appId === appId);
  if (!a) return;
  const svc = (db.serviceConfig || {})[a.type] || { icon: '📄', label: a.type };
  const body = `
    <div class="form-section">
      <div class="form-section-title">${svc.icon} ${escapeHtml(svc.label)}</div>
      <table class="receipt-table" style="width:100%;">
        <tr><th>العنوان:</th><td>${escapeHtml(a.title)}</td></tr>
        <tr><th>الوصف:</th><td>${escapeHtml(a.description)}</td></tr>
        <tr><th>الميزانية:</th><td>${a.budget ? fmtIQD(a.budget) : 'غير محددة'}</td></tr>
        <tr><th>الحالة:</th><td>${svcStatusLabel(a.status)}</td></tr>
        <tr><th>تاريخ التقديم:</th><td>${formatDate(a.createdAt)}</td></tr>
        <tr><th>آخر تحديث:</th><td>${formatDate(a.updatedAt)}</td></tr>
      </table>
    </div>
    ${(a.notes && a.notes.length) ? `
    <div class="form-section">
      <div class="form-section-title">📝 تحديثات وملاحظات الغرفة (${a.notes.length})</div>
      ${a.notes.map(n => `
        <div style="border-inline-start:3px solid var(--gold, #c9a961); background:rgba(0,0,0,0.03); border-radius:8px; padding:10px 12px; margin-bottom:8px;">
          <div style="font-weight:700; font-size:13px;">${escapeHtml(n.byName || 'الغرفة')}</div>
          <div style="font-size:13px; margin:4px 0;">${escapeHtml(n.text)}</div>
          <div style="font-size:11px; opacity:0.6;">${formatDate(n.at)}</div>
        </div>
      `).join('')}
    </div>` : ''}
  `;
  openModal('تفاصيل الطلب', body, `<button class="btn btn-outline" onclick="closeModal()">إغلاق</button>`);
}

// -------------- member-projects --------------
memberRoute('member-projects', () => {
  if (!currentMember) return;
  setMemberPage('فرص استثمارية', 'مشاريع مؤهّلة للاستثمار من الغرفة');
  const published = (db.projects || []).filter(p => p.status === 'published');
  const cards = published.map(p => `
    <div class="prj-card">
      <div class="prj-cover" style="--prj-color:${p.coverColor || '#213c27'};">
        <div class="prj-sector">${escapeHtml(p.sector)}</div>
        <div class="prj-title">${escapeHtml(p.title)}</div>
      </div>
      <div class="prj-body">
        <div class="prj-desc">${escapeHtml(p.description)}</div>
        <div class="prj-meta">
          <div class="prj-meta-item">
            <div class="prj-meta-label">رأس المال المطلوب</div>
            <div class="prj-meta-value">${fmtIQD(p.requiredInvestment)}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">العائد المتوقع</div>
            <div class="prj-meta-value">${escapeHtml(p.expectedReturns)}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">الجدول الزمني</div>
            <div class="prj-meta-value" style="font-size:12px;font-weight:600;">${escapeHtml(p.timeline)}</div>
          </div>
          <div class="prj-meta-item">
            <div class="prj-meta-label">آخر موعد للتقديم</div>
            <div class="prj-meta-value">${formatDate(p.deadline)}</div>
          </div>
        </div>
      </div>
      <div class="prj-foot">
        <span style="font-size:12px;color:var(--muted);">📅 ${formatDate(p.createdAt)}</span>
        <button class="btn btn-gold btn-sm" onclick="openInvestmentApplicationForm('${p.projectId}')">قدّم كمستثمر ←</button>
      </div>
    </div>
  `).join('');
  document.getElementById('member-view').innerHTML = `
    <div class="seg-control">
      <button class="seg-btn active" onclick="memberNavigate('member-projects')">الفرص المتاحة</button>
      <button class="seg-btn" onclick="memberNavigate('member-my-investments')">استثماراتي</button>
    </div>
    
    <div class="panel" style="padding:0;">
      <div class="panel-body" style="padding:22px;">
        <div class="panel-title" style="margin-bottom:6px;">مشاريع مطروحة للاستثمار</div>
        <div class="panel-subtitle" style="margin-bottom:18px;">مشاريع مؤهّلة ومدروسة من قبل غرفة تجارة كربلاء، بشراكات استراتيجية.</div>
        ${published.length === 0 ? `<div style="padding:32px;text-align:center;color:var(--muted);">لا يوجد مشاريع منشورة حالياً.</div>` : `<div class="prj-grid">${cards}</div>`}
      </div>
    </div>
  `;
});

function openInvestmentApplicationForm(projectId) {
  const p = (db.projects || []).find(x => x.projectId === projectId);
  if (!p) return;
  const body = `
    <div class="form-section">
      <div class="form-section-title">💼 التقديم على مشروع: ${escapeHtml(p.title)}</div>
      <div style="padding:12px;background:var(--ivory-warm);border-radius:8px;margin-bottom:14px;font-size:13px;">
        <div><strong>القطاع:</strong> ${escapeHtml(p.sector)}</div>
        <div><strong>رأس المال المطلوب:</strong> ${fmtIQD(p.requiredInvestment)}</div>
        <div><strong>العائد المتوقع:</strong> ${escapeHtml(p.expectedReturns)}</div>
      </div>
      <div class="form-grid">
        <div class="field field-full">
          <label>المبلغ المُقترح للمساهمة (د.ع)</label>
          <input class="input" id="invapp-amount" type="number" placeholder="مثال: 150000000">
        </div>
        <div class="field field-full">
          <label>لماذا أنت الشريك الأنسب؟ (Pitch)</label>
          <textarea class="input" id="invapp-pitch" rows="5" placeholder="اذكر خبراتك، رؤيتك للمشروع، والقيمة المضافة التي ستقدمها..."></textarea>
        </div>
      </div>
    </div>
  `;
  openModal('تقديم طلب استثمار', body, `
    <button class="btn btn-outline" onclick="closeModal()">إلغاء</button>
    <button class="btn btn-gold" onclick="submitInvestmentApplication('${projectId}')">إرسال الطلب</button>
  `);
}

function submitInvestmentApplication(projectId) {
  const proposedAmount = parseInt(document.getElementById('invapp-amount').value, 10);
  const pitch = document.getElementById('invapp-pitch').value.trim();
  if (!proposedAmount || proposedAmount <= 0) { toast('أدخل مبلغ استثمار صحيح', 'error'); return; }
  if (!pitch) { toast('الرجاء كتابة عرضك للمشروع', 'error'); return; }
  const app = {
    invAppId: 'ia-' + Math.random().toString(36).slice(2, 8),
    projectId, memberId: currentMember.memberId, memberName: currentMember.fullName,
    proposedAmount, pitch, status: 'pending',
    createdAt: new Date().toISOString(),
    decidedBy: null, decidedAt: null, decisionNote: null
  };
  if (!db.investmentApplications) db.investmentApplications = [];
  db.investmentApplications.unshift(app);
  saveData();
  const prj = (db.projects || []).find(p => p.projectId === projectId);
  logMemberActivity('تقديم طلب استثمار', prj ? prj.title : projectId);
  closeModal();
  toast('تم إرسال طلب الاستثمار — سيتم التواصل معك قريباً', 'success');
  memberNavigate('member-my-investments');
}

// -------------- member-my-investments --------------
memberRoute('member-my-investments', () => {
  if (!currentMember) return;
  setMemberPage('استثماراتي', 'متابعة طلباتك على المشاريع الاستثمارية');
  const mine = (db.investmentApplications || []).filter(i => i.memberId === currentMember.memberId)
    .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  const rows = mine.map(i => {
    const p = (db.projects || []).find(pp => pp.projectId === i.projectId) || { title: '—', sector: '—' };
    return `
      <tr>
        <td><strong>${escapeHtml(p.title)}</strong><br><span style="color:var(--muted);font-size:12px;">${escapeHtml(p.sector)}</span></td>
        <td>${fmtIQD(i.proposedAmount)}</td>
        <td>${invStatusLabel(i.status)}</td>
        <td style="color:var(--muted);font-size:12px;">${formatDate(i.createdAt)}</td>
        <td>${i.decisionNote ? escapeHtml(i.decisionNote) : (i.status === 'pending' ? '—' : '—')}</td>
      </tr>
    `;
  }).join('');
  document.getElementById('member-view').innerHTML = `
    <div class="seg-control">
      <button class="seg-btn" onclick="memberNavigate('member-projects')">الفرص المتاحة</button>
      <button class="seg-btn active" onclick="memberNavigate('member-my-investments')">استثماراتي</button>
    </div>
    
    <div class="stat-grid" style="grid-template-columns: repeat(3, 1fr);">
      <div class="stat-card"><div class="label">إجمالي الطلبات</div><div class="value">${mine.length}</div></div>
      <div class="stat-card stat-success"><div class="label">طلبات مقبولة</div><div class="value">${mine.filter(x=>x.status==='accepted').length}</div></div>
      <div class="stat-card"><div class="label">قيد المراجعة</div><div class="value">${mine.filter(x=>x.status==='pending' || x.status==='shortlisted').length}</div></div>
    </div>
    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">طلبات الاستثمار المُقدمة</div>
          <div class="panel-subtitle">${mine.length} طلب</div>
        </div>
        <button class="btn btn-gold btn-sm" onclick="memberNavigate('member-projects')">تصفح المشاريع</button>
      </div>
      <div class="panel-body no-padding">
        ${mine.length === 0 ? `<div style="padding:32px;text-align:center;color:var(--muted);">لم تقدم على أي مشروع بعد.</div>` : `
        <table class="table">
          <thead><tr><th>المشروع</th><th>المبلغ المُقترح</th><th>الحالة</th><th>تاريخ التقديم</th><th>ملاحظة الغرفة</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>`}
      </div>
    </div>
  `;
});

// -------------- member-profile --------------
memberRoute('member-profile', () => {
  if (!currentMember) return;
  setMemberPage('ملفي الشخصي', 'تحديث بياناتك ومعلومات التواصل');
  const m = currentMember;
  document.getElementById('member-view').innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">بيانات الحساب</div>
          <div class="panel-subtitle">يمكنك تعديل بياناتك في أي وقت</div>
        </div>
      </div>
      <div class="panel-body">
        <div class="form-section">
          <div class="form-section-title">المعلومات الأساسية</div>
          <div class="form-grid">
            <div class="field"><label>الاسم الكامل</label><input class="input" id="prof-fullName" value="${escapeHtml(m.fullName)}"></div>
            <div class="field"><label>اسم المستخدم</label><input class="input" value="${escapeHtml(m.username)}" disabled style="background:#f5f5f5;"></div>
            <div class="field"><label>رقم الهاتف</label><input class="input" id="prof-phone" value="${escapeHtml(m.phone||'')}"></div>
            <div class="field"><label>البريد الإلكتروني</label><input class="input" id="prof-email" value="${escapeHtml(m.email||'')}"></div>
            <div class="field field-full"><label>اسم النشاط / الشركة</label><input class="input" id="prof-businessName" value="${escapeHtml(m.businessName||'')}"></div>
          </div>
        </div>
        <div class="form-section" style="margin-top:14px;">
          <div class="form-section-title">تغيير كلمة المرور (اختياري)</div>
          <div class="form-grid">
            <div class="field field-full"><label>كلمة المرور الجديدة</label><input class="input" id="prof-password" type="password" placeholder="اتركها فارغة إذا لم ترغب بتغييرها"></div>
          </div>
        </div>
        <div style="display:flex;gap:10px;margin-top:16px;">
          <button class="btn btn-primary" onclick="saveMemberProfile()">💾 حفظ التغييرات</button>
          <button class="btn btn-outline" onclick="memberNavigate('member-home')">إلغاء</button>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <div class="panel-title">معلومات العضوية</div>
        </div>
      </div>
      <div class="panel-body">
        <table class="receipt-table" style="width:100%;">
          <tr><th>رقم العضوية:</th><td class="id-cell">${escapeHtml(m.memberId)}</td></tr>
          <tr><th>تاريخ الانضمام:</th><td>${formatDate(m.joinedAt)}</td></tr>
          <tr><th>حالة العضوية:</th><td>${m.isActive ? '<span class="badge-pill badge-success">فعّالة</span>' : '<span class="badge-pill badge-danger">موقوفة</span>'}</td></tr>
        </table>
      </div>
    </div>
  `;
});

function saveMemberProfile() {
  const m = currentMember;
  const fullName = document.getElementById('prof-fullName').value.trim();
  const phone = document.getElementById('prof-phone').value.trim();
  const email = document.getElementById('prof-email').value.trim();
  const businessName = document.getElementById('prof-businessName').value.trim();
  const password = document.getElementById('prof-password').value;
  if (!fullName) { toast('الاسم الكامل مطلوب', 'error'); return; }
  m.fullName = fullName; m.phone = phone; m.email = email; m.businessName = businessName;
  if (password) {
    if (password.length < 6) { toast('كلمة المرور 6 خانات على الأقل', 'error'); return; }
    m.password = password;
  }
  // Also update in db.members
  const idx = (db.members || []).findIndex(x => x.memberId === m.memberId);
  if (idx > -1) db.members[idx] = m;
  saveData();
  logMemberActivity('تحديث الملف الشخصي', m.fullName);
  toast('تم حفظ التغييرات بنجاح', 'success');
  // Refresh avatar/name
  document.getElementById('member-name').textContent = m.fullName;
  document.getElementById('member-avatar').textContent = m.fullName.trim().charAt(0);
}

// Expose member portal APIs
window.switchLoginTab = switchLoginTab;
window.attemptMemberLogin = attemptMemberLogin;
window.quickMemberLogin = quickMemberLogin;
window.openMemberRegistration = openMemberRegistration;
window.registerMember = registerMember;
window.memberLogout = memberLogout;
window.memberNavigate = memberNavigate;
window.openServiceApplicationForm = openServiceApplicationForm;
window.submitServiceApplication = submitServiceApplication;
window.showServiceApplicationDetail = showServiceApplicationDetail;
window.openInvestmentApplicationForm = openInvestmentApplicationForm;
window.submitInvestmentApplication = submitInvestmentApplication;
window.saveMemberProfile = saveMemberProfile;

