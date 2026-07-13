/* =========================================================
   نظام غرفة تجارة كربلاء المقدسة — Client-side app
   ========================================================= */

// ---------- Data Layer (localStorage) ----------
const STORAGE_KEY = 'kcc_data_v2';

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch(e) {}
  }
  return seedData();
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function uid() { return 'id-' + Math.random().toString(36).slice(2, 10); }
function todayISO() { return new Date().toISOString().slice(0, 10); }
function addYears(d, n) { const x = new Date(d); x.setFullYear(x.getFullYear() + n); return x.toISOString().slice(0,10); }

// ---------- Seed Data ----------
function seedData() {
  const categories = [
    { categoryId: 'cat-01', nameAr: 'تجارة عامة', nameEn: 'General Trade', linkedSyndicate: '', isActive: true },
    { categoryId: 'cat-02', nameAr: 'صيدليات', nameEn: 'Pharmacies', linkedSyndicate: 'نقابة الصيادلة', isActive: true },
    { categoryId: 'cat-03', nameAr: 'فنادق وضيافة', nameEn: 'Hotels', linkedSyndicate: 'نقابة الفنادق', isActive: true },
    { categoryId: 'cat-04', nameAr: 'مطاعم وكافيهات', nameEn: 'Restaurants & Cafés', linkedSyndicate: '', isActive: true },
    { categoryId: 'cat-05', nameAr: 'مواد إنشائية', nameEn: 'Construction Materials', linkedSyndicate: '', isActive: true },
    { categoryId: 'cat-06', nameAr: 'أقمشة وملابس', nameEn: 'Textiles & Clothing', linkedSyndicate: '', isActive: true },
    { categoryId: 'cat-07', nameAr: 'مواد غذائية', nameEn: 'Foodstuff', linkedSyndicate: '', isActive: true },
    { categoryId: 'cat-08', nameAr: 'إلكترونيات', nameEn: 'Electronics', linkedSyndicate: '', isActive: true },
    { categoryId: 'cat-09', nameAr: 'سيارات وقطع غيار', nameEn: 'Auto & Parts', linkedSyndicate: '', isActive: true },
    { categoryId: 'cat-10', nameAr: 'مكاتب عقارية', nameEn: 'Real Estate', linkedSyndicate: 'نقابة الدلالين', isActive: true },
    { categoryId: 'cat-11', nameAr: 'مكاتب سياحة وعمرة', nameEn: 'Tourism & Umrah', linkedSyndicate: '', isActive: true },
    { categoryId: 'cat-12', nameAr: 'مكاتب محاماة', nameEn: 'Law Offices', linkedSyndicate: 'نقابة المحامين', isActive: true },
    { categoryId: 'cat-13', nameAr: 'مستلزمات طبية', nameEn: 'Medical Supplies', linkedSyndicate: '', isActive: true },
    { categoryId: 'cat-14', nameAr: 'صرافة وحوالات', nameEn: 'Exchange', linkedSyndicate: '', isActive: true },
    { categoryId: 'cat-15', nameAr: 'مقاولات', nameEn: 'Contracting', linkedSyndicate: 'نقابة المقاولين', isActive: true },
  ];

  const merchants = [
    { merchantId: uid(), cardNumber: 'KBL-T-10245', unifiedNumber: '1985200312', fullName: 'محمد علي حسين الزيدي', nationalId: '199500123456', address: 'كربلاء — الحر — شارع الإمام علي', shopLocationContract: 'عقد إيجار رقم 4521', bankName: 'مصرف الرافدين', bankAccountNumber: '00451-2200', categories: ['cat-01','cat-07'], status: 'موافق', applicationDate: '2024-03-12', issueDate: '2024-04-08', expiryDate: addYears('2024-04-08',1), registrationYear: 2024 },
    { merchantId: uid(), cardNumber: 'KBL-T-10246', unifiedNumber: '1979080411', fullName: 'حسين عبد الزهرة الكربلائي', nationalId: '198801098765', address: 'كربلاء — العباسية — حي الحسين', shopLocationContract: 'عقد إيجار رقم 3210', bankName: 'مصرف بغداد', bankAccountNumber: '00112-9981', categories: ['cat-05'], status: 'موافق', applicationDate: '2023-11-04', issueDate: '2023-12-22', expiryDate: addYears('2023-12-22',1), registrationYear: 2023 },
    { merchantId: uid(), cardNumber: 'KBL-T-10247', unifiedNumber: '1990120655', fullName: 'علي جواد كاظم الموسوي', nationalId: '199012065543', address: 'كربلاء — مركز المدينة', shopLocationContract: 'عقد دلال أحمد رقم 882', bankName: 'مصرف الرشيد', bankAccountNumber: '00992-3344', categories: ['cat-04','cat-07'], status: 'قيد التدقيق', applicationDate: '2025-01-18', registrationYear: 2025 },
    { merchantId: uid(), cardNumber: 'KBL-T-10248', unifiedNumber: '1982050322', fullName: 'فاطمة عبد الحسين الأسدي', nationalId: '198205032210', address: 'كربلاء — حي الأنصار', shopLocationContract: 'عقد إيجار 1102', bankName: 'مصرف الرافدين', bankAccountNumber: '00451-8821', categories: ['cat-06'], status: 'موافق', applicationDate: '2022-06-15', issueDate: '2022-07-20', expiryDate: '2025-07-20', registrationYear: 2022 },
    { merchantId: uid(), cardNumber: 'KBL-T-10249', unifiedNumber: '1995040888', fullName: 'حيدر مهدي صالح الخفاجي', nationalId: '199504088812', address: 'كربلاء — منطقة باب بغداد', shopLocationContract: 'عقد إيجار 9921', bankName: 'مصرف بغداد', bankAccountNumber: '00112-4567', categories: ['cat-08','cat-09'], status: 'موافق', applicationDate: '2024-08-30', issueDate: '2024-09-25', expiryDate: addYears('2024-09-25',1), registrationYear: 2024 },
    { merchantId: uid(), cardNumber: 'KBL-T-10250', unifiedNumber: '1988030225', fullName: 'زينب رياض جابر العبادي', nationalId: '198803022511', address: 'كربلاء — حي الرسالة', shopLocationContract: 'عقد إيجار 2230', bankName: 'مصرف الرافدين', bankAccountNumber: '00451-1199', categories: ['cat-02','cat-13'], status: 'موافق', applicationDate: '2023-02-11', issueDate: '2023-03-15', expiryDate: '2025-03-15', registrationYear: 2023 },
    { merchantId: uid(), cardNumber: 'KBL-T-10251', unifiedNumber: '1986111122', fullName: 'كاظم حمزة ناصر التميمي', nationalId: '198611112233', address: 'كربلاء — الحسينية', shopLocationContract: 'عقد دلال محمود 4421', bankName: 'مصرف الرشيد', bankAccountNumber: '00992-7788', categories: ['cat-11'], status: 'موافق', applicationDate: '2025-02-05', issueDate: '2025-03-01', expiryDate: addYears('2025-03-01',1), registrationYear: 2025 },
    { merchantId: uid(), cardNumber: 'KBL-T-10252', unifiedNumber: '1993070444', fullName: 'باسم حازم عيدان الجبوري', nationalId: '199307044456', address: 'كربلاء — حي السلام', shopLocationContract: 'عقد إيجار 5511', bankName: 'مصرف بغداد', bankAccountNumber: '00112-2244', categories: ['cat-14'], status: 'مرفوض', applicationDate: '2024-05-20', registrationYear: 2024 },
    { merchantId: uid(), cardNumber: 'KBL-T-10253', unifiedNumber: '1991020399', fullName: 'صادق هادي رحيم الفتلاوي', nationalId: '199102039912', address: 'كربلاء — مركز قضاء الهندية', shopLocationContract: 'عقد إيجار 7733', bankName: 'مصرف الرافدين', bankAccountNumber: '00451-4477', categories: ['cat-15'], status: 'موافق', applicationDate: '2024-10-12', issueDate: '2024-11-05', expiryDate: addYears('2024-11-05',1), registrationYear: 2024 },
    { merchantId: uid(), cardNumber: 'KBL-T-10254', unifiedNumber: '1984060778', fullName: 'مرتضى نوري قاسم الكناني', nationalId: '198406077812', address: 'كربلاء — حي الإسكان', shopLocationContract: 'عقد ملك', bankName: 'مصرف الرشيد', bankAccountNumber: '00992-5566', categories: ['cat-01','cat-05'], status: 'موافق', applicationDate: '2021-04-10', issueDate: '2021-05-12', expiryDate: '2024-05-12', registrationYear: 2021 },
  ];

  const brokers = [
    { brokerId: uid(), licenseNumber: 'DLL-1024', fullName: 'أحمد ياسين الموسوي', unifiedNumber: '1975040122', nationalId: '197504012211', address: 'كربلاء — شارع الإمام علي', specialization: 'دلالية محلات', status: 'نشط', issueDate: '2022-01-15', expiryDate: '2025-01-15', registrationYear: 2022 },
    { brokerId: uid(), licenseNumber: 'DLL-1025', fullName: 'محمود سعد الكربلائي', unifiedNumber: '1980090455', nationalId: '198009045533', address: 'كربلاء — حي الحسين', specialization: 'دلالية عقارية', status: 'نشط', issueDate: '2023-03-22', expiryDate: '2026-03-22', registrationYear: 2023 },
    { brokerId: uid(), licenseNumber: 'DLL-1026', fullName: 'حسن جابر الزيدي', unifiedNumber: '1978110312', nationalId: '197811031244', address: 'كربلاء — العباسية', specialization: 'دلالية مكاتب', status: 'نشط', issueDate: '2024-06-10', expiryDate: '2027-06-10', registrationYear: 2024 },
    { brokerId: uid(), licenseNumber: 'DLL-1027', fullName: 'كريم عباس الفتلاوي', unifiedNumber: '1982050666', nationalId: '198205066677', address: 'كربلاء — مركز المدينة', specialization: 'دلالية عقارية', status: 'معلّق', issueDate: '2020-08-30', expiryDate: '2023-08-30', registrationYear: 2020 },
  ];

  const companies = [
    { companyId: uid(), certificateNumber: 'KBL-C-2210', tradeName: 'الزائر الكريم للسياحة الدينية', unifiedNumber: '5012004488', categories: ['cat-11'], capital: 75000000, foundingDate: '2023-05-12', issueDate: '2023-06-10', expiryDate: '2026-06-10', registrationYear: 2023, status: 'نشطة' },
    { companyId: uid(), certificateNumber: 'KBL-C-2211', tradeName: 'بيت الحسين للأقمشة', unifiedNumber: '5012005511', categories: ['cat-06'], capital: 50000000, foundingDate: '2022-09-08', issueDate: '2022-10-04', expiryDate: '2025-10-04', registrationYear: 2022, status: 'نشطة' },
    { companyId: uid(), certificateNumber: 'KBL-C-2212', tradeName: 'الفرات للمقاولات العامة', unifiedNumber: '5012006622', categories: ['cat-15'], capital: 150000000, foundingDate: '2024-02-19', issueDate: '2024-04-01', expiryDate: '2027-04-01', registrationYear: 2024, status: 'نشطة' },
    { companyId: uid(), certificateNumber: 'KBL-C-2213', tradeName: 'صيدليات الشفاء', unifiedNumber: '5012007733', categories: ['cat-02','cat-13'], capital: 90000000, foundingDate: '2024-11-22', issueDate: '2025-01-08', expiryDate: '2028-01-08', registrationYear: 2025, status: 'نشطة' },
    { companyId: uid(), certificateNumber: 'KBL-C-2214', tradeName: 'فندق الزائر الذهبي', unifiedNumber: '5012008844', categories: ['cat-03'], capital: 250000000, foundingDate: '2021-08-15', issueDate: '2021-10-20', expiryDate: '2024-10-20', registrationYear: 2021, status: 'منتهية' },
  ];

  const tradeNames = [
    { nameId: uid(), nameAr: 'الزائر الكريم', nameEn: 'Al-Zaer Al-Kareem', ownerType: 'company', categoryId: 'cat-11', governorate: 'كربلاء', registrationDate: '2023-06-10', isActive: true, protectionScope: 'national', issuedToSyndicate: [] },
    { nameId: uid(), nameAr: 'بيت الحسين', nameEn: 'Bayt Al-Hussein', ownerType: 'company', categoryId: 'cat-06', governorate: 'كربلاء', registrationDate: '2022-10-04', isActive: true, protectionScope: 'governorate', issuedToSyndicate: [] },
    { nameId: uid(), nameAr: 'صيدليات الشفاء', nameEn: 'Al-Shifa Pharmacies', ownerType: 'company', categoryId: 'cat-02', governorate: 'كربلاء', registrationDate: '2025-01-08', isActive: true, protectionScope: 'governorate', issuedToSyndicate: ['نقابة الصيادلة'] },
    { nameId: uid(), nameAr: 'فندق الزائر الذهبي', nameEn: 'Golden Visitor Hotel', ownerType: 'company', categoryId: 'cat-03', governorate: 'كربلاء', registrationDate: '2021-10-20', isActive: false, protectionScope: 'governorate', issuedToSyndicate: ['نقابة الفنادق'] },
    { nameId: uid(), nameAr: 'الفرات للمقاولات', nameEn: 'Al-Furat Contracting', ownerType: 'company', categoryId: 'cat-15', governorate: 'كربلاء', registrationDate: '2024-04-01', isActive: true, protectionScope: 'national', issuedToSyndicate: ['نقابة المقاولين'] },
  ];

  // pending name applications
  const nameApplications = [
    { reservationId: uid(), proposedNameAr: 'كافيه الحرم', proposedNameEn: 'Al-Haram Café', applicantName: 'علي جواد كاظم', categoryId: 'cat-04', reservationDate: '2025-03-01', expectedDecisionDate: '2025-08-01', status: 'قيد التدقيق', rejectionReason: '' },
    { reservationId: uid(), proposedNameAr: 'النور للسياحة', proposedNameEn: 'Al-Noor Tourism', applicantName: 'كاظم حمزة ناصر', categoryId: 'cat-11', reservationDate: '2025-02-14', expectedDecisionDate: '2025-07-14', status: 'موافق', rejectionReason: '' },
    { reservationId: uid(), proposedNameAr: 'Quick Mart', proposedNameEn: 'Quick Mart', applicantName: 'باسم حازم عيدان', categoryId: 'cat-07', reservationDate: '2024-12-20', expectedDecisionDate: '2025-05-20', status: 'مرفوض', rejectionReason: 'اسم إنكليزي صرف بدون مقابل عربي' },
  ];

  // historic stats — showing stagnation/decline trend
  const yearlyStats = [
    { year: 2018, newRegistrations: 4200, renewals: 3100, total: 7300 },
    { year: 2019, newRegistrations: 4500, renewals: 3300, total: 7800 },
    { year: 2020, newRegistrations: 3200, renewals: 2800, total: 6000 },
    { year: 2021, newRegistrations: 3800, renewals: 3000, total: 6800 },
    { year: 2022, newRegistrations: 3400, renewals: 2900, total: 6300 },
    { year: 2023, newRegistrations: 2900, renewals: 2700, total: 5600 },
    { year: 2024, newRegistrations: 2600, renewals: 2500, total: 5100 },
    { year: 2025, newRegistrations: 2500, renewals: 2400, total: 4900 },
  ];

  // ===== Member Portal seed data =====
  const members = [
    { memberId: 'm-001', username: 'ali_trader', password: 'demo123', fullName: 'علي حسن الجبوري', phone: '07701234567', email: 'ali@example.com', businessName: 'مؤسسة النجم للتجارة العامة', joinedAt: '2024-05-10', isActive: true, avatarColor: '#1a4376' },
    { memberId: 'm-002', username: 'zainab_investor', password: 'demo123', fullName: 'زينب رياض العبادي', phone: '07811234567', email: 'zainab@example.com', businessName: 'شركة الرياض للاستثمار', joinedAt: '2024-06-15', isActive: true, avatarColor: '#a0353a' },
    { memberId: 'm-003', username: 'hussein_mfg', password: 'demo123', fullName: 'حسين مهدي الفتلاوي', phone: '07901234567', email: 'hussein@example.com', businessName: 'مصانع الفرات للأثاث', joinedAt: '2024-08-22', isActive: true, avatarColor: '#2d6e4e' },
    { memberId: 'm-004', username: 'karim_food', password: 'demo123', fullName: 'كريم عباس التميمي', phone: '07711234567', email: 'karim@example.com', businessName: 'شركة كربلاء للمواد الغذائية', joinedAt: '2024-10-05', isActive: true, avatarColor: '#b58837' },
    { memberId: 'm-005', username: 'fatima_pharma', password: 'demo123', fullName: 'فاطمة صادق الزيدي', phone: '07811234568', email: 'fatima@example.com', businessName: 'صيدليات النور', joinedAt: '2024-11-20', isActive: true, avatarColor: '#213c27' },
    { memberId: 'm-006', username: 'mohammed_tech', password: 'demo123', fullName: 'محمد جاسم الخفاجي', phone: '07701234568', email: 'mohammed@example.com', businessName: 'شركة الأفق للتقنيات', joinedAt: '2025-01-12', isActive: true, avatarColor: '#192a4a' }
  ];

  const serviceConfig = {
    financial: { label: 'استشارة مالية', icon: '💰', color: '#213c27', description: 'تحليل مالي، خطط استثمار، تدقيق حسابات، دراسات جدوى', fee: 100000, feeLabel: '100,000 د.ع' },
    legal:     { label: 'استشارة قانونية', icon: '⚖️', color: '#192a4a', description: 'مراجعة عقود، توثيق شراكات، استشارات ضريبية، تسوية نزاعات', fee: 100000, feeLabel: '100,000 د.ع' },
    website:   { label: 'بناء موقع إلكتروني', icon: '🌐', color: '#b58837', description: 'تصميم وبرمجة مواقع تعريفية أو تجارية بالهوية العصرية', fee: 0, feeLabel: 'حسب المتطلبات (يبدأ من 500,000 د.ع)' },
    app:       { label: 'بناء تطبيق موبايل', icon: '📱', color: '#a0353a', description: 'تطبيقات iOS و Android للأعمال والخدمات', fee: 0, feeLabel: 'حسب المتطلبات (يبدأ من 2,000,000 د.ع)' }
  };

  const serviceApplications = [
    { appId: 'sa-001', memberId: 'm-001', memberName: 'علي حسن الجبوري', type: 'legal', title: 'مراجعة عقد شراكة تجارية', description: 'أحتاج مراجعة قانونية لعقد شراكة مع مستثمر من بغداد، رأس مال 200 مليون د.ع', budget: null, status: 'assigned', assignedTo: 'u-con1', createdAt: '2025-06-15T10:30:00', updatedAt: '2025-06-18T14:20:00', notes: [] },
    { appId: 'sa-002', memberId: 'm-002', memberName: 'زينب رياض العبادي', type: 'financial', title: 'دراسة جدوى لمشروع مطعم', description: 'أرغب بإطلاق سلسلة مطاعم في كربلاء وأحتاج دراسة جدوى مفصلة', budget: null, status: 'in_progress', assignedTo: 'u-con1', createdAt: '2025-06-10T09:15:00', updatedAt: '2025-06-20T11:00:00', notes: [] },
    { appId: 'sa-003', memberId: 'm-003', memberName: 'حسين مهدي الفتلاوي', type: 'website', title: 'موقع لمصنع الأثاث', description: 'موقع لعرض منتجات المصنع مع كتالوج تفاعلي وطلبات اونلاين', budget: '3000000', status: 'in_review', assignedTo: null, createdAt: '2025-07-01T13:45:00', updatedAt: '2025-07-01T13:45:00', notes: [] },
    { appId: 'sa-004', memberId: 'm-004', memberName: 'كريم عباس التميمي', type: 'app', title: 'تطبيق طلبات جملة', description: 'تطبيق للتجار بالجملة يطلبون منّه المنتجات مع خطة توزيع', budget: '5000000', status: 'pending', assignedTo: null, createdAt: '2025-07-05T16:20:00', updatedAt: '2025-07-05T16:20:00', notes: [] },
    { appId: 'sa-005', memberId: 'm-005', memberName: 'فاطمة صادق الزيدي', type: 'legal', title: 'توثيق فرع صيدلية جديد', description: 'استخراج تراخيص وتوثيق فرع جديد في منطقة الحسينية', budget: null, status: 'completed', assignedTo: 'u-con1', createdAt: '2025-05-20T08:00:00', updatedAt: '2025-06-25T15:30:00', notes: [] },
    { appId: 'sa-006', memberId: 'm-006', memberName: 'محمد جاسم الخفاجي', type: 'financial', title: 'تحليل أداء الشركة السنوي', description: 'تحليل مالي للسنة المنتهية 2024 مع خطة نمو 2025', budget: null, status: 'pending', assignedTo: null, createdAt: '2025-07-08T11:10:00', updatedAt: '2025-07-08T11:10:00', notes: [] },
    { appId: 'sa-007', memberId: 'm-001', memberName: 'علي حسن الجبوري', type: 'website', title: 'موقع تعريفي للمؤسسة', description: 'موقع تعريفي بسيط بصفحتين، عربي وإنكليزي', budget: '1500000', status: 'in_progress', assignedTo: 'u-con2', createdAt: '2025-06-01T09:00:00', updatedAt: '2025-06-15T12:00:00', notes: [] }
  ];

  const projects = [
    { projectId: 'p-001', title: 'مصنع إنتاج مواد بناء متطورة', description: 'مشروع مصنع لإنتاج البلوك والطابوق العازل حرارياً على مساحة 5000م² في منطقة الحر. المشروع يخدم سوق كربلاء والمحافظات المجاورة مع طلب متنامٍ. الجدوى تشير إلى استرداد رأس المال خلال 4 سنوات.', sector: 'الصناعة', requiredInvestment: 500000000, expectedReturns: '18% سنوياً', timeline: 'سنتان لبدء الإنتاج + 4 سنوات لاسترداد رأس المال', deadline: '2025-12-31', status: 'published', createdBy: 'u-admin', createdAt: '2025-06-01', coverColor: '#213c27' },
    { projectId: 'p-002', title: 'مجمّع فندقي للزوّار على طريق كربلاء - النجف', description: 'مشروع فندق 4 نجوم بطاقة 120 غرفة وقاعات مؤتمرات لخدمة الزوار والمعتمرين. الموقع استراتيجي على الطريق الرئيسي.', sector: 'السياحة والضيافة', requiredInvestment: 2500000000, expectedReturns: '22% سنوياً', timeline: '3 سنوات إنشاء + استرداد خلال 6 سنوات', deadline: '2026-03-31', status: 'published', createdBy: 'u-admin', createdAt: '2025-06-15', coverColor: '#b58837' },
    { projectId: 'p-003', title: 'مركز طبي تخصصي متكامل', description: 'مركز طبي بأقسام تخصصية (باطنية، جراحة، أطفال، عيون) مع مختبرات وأشعة، يخدم كربلاء والقضاء.', sector: 'الصحة', requiredInvestment: 1200000000, expectedReturns: '20% سنوياً', timeline: '18 شهر إنشاء + استرداد 5 سنوات', deadline: '2025-11-30', status: 'published', createdBy: 'u-admin', createdAt: '2025-06-20', coverColor: '#a0353a' },
    { projectId: 'p-004', title: 'مصنع تعليب مواد غذائية', description: 'خط إنتاج لتعليب التمور والمنتجات الغذائية المحلية للتصدير والسوق المحلي. عقود مبدئية مع سلاسل توزيع.', sector: 'الصناعة الغذائية', requiredInvestment: 350000000, expectedReturns: '25% سنوياً', timeline: 'سنة إنشاء + استرداد 3 سنوات', deadline: '2025-10-15', status: 'published', createdBy: 'u-admin', createdAt: '2025-07-01', coverColor: '#2d6e4e' },
    { projectId: 'p-005', title: 'منصة تجارة إلكترونية لتجار كربلاء', description: 'منصة إلكترونية موحّدة لتجار كربلاء لعرض منتجاتهم للسوق العراقي والخليجي، مع دفع إلكتروني وشحن.', sector: 'التقنية والتجارة الإلكترونية', requiredInvestment: 800000000, expectedReturns: '30% سنوياً بعد سنتين', timeline: '18 شهر تطوير + استرداد 4 سنوات', deadline: '2026-06-30', status: 'draft', createdBy: 'u-admin', createdAt: '2025-07-05', coverColor: '#192a4a' }
  ];

  const investmentApplications = [
    { invAppId: 'ia-001', projectId: 'p-001', memberId: 'm-002', memberName: 'زينب رياض العبادي', proposedAmount: 150000000, pitch: 'لديّ خبرة 8 سنوات في قطاع الصناعة وأمتلك شبكة موزّعين واسعة. مستعدة للمساهمة برأس مال وخبرة تشغيلية.', status: 'shortlisted', createdAt: '2025-06-10T14:20:00', decidedBy: null, decidedAt: null, decisionNote: null },
    { invAppId: 'ia-002', projectId: 'p-001', memberId: 'm-004', memberName: 'كريم عباس التميمي', proposedAmount: 100000000, pitch: 'أرغب بالاستثمار كشريك صامت مع متابعة ربع سنوية', status: 'pending', createdAt: '2025-06-25T09:15:00', decidedBy: null, decidedAt: null, decisionNote: null },
    { invAppId: 'ia-003', projectId: 'p-002', memberId: 'm-003', memberName: 'حسين مهدي الفتلاوي', proposedAmount: 500000000, pitch: 'أدير مصنعاً محلياً وأرى في الفندق فرصة استثمار طويلة الأمد', status: 'accepted', createdAt: '2025-06-20T11:30:00', decidedBy: 'u-admin', decidedAt: '2025-07-01T10:00:00', decisionNote: 'شريك مؤسس مقبول' },
    { invAppId: 'ia-004', projectId: 'p-003', memberId: 'm-005', memberName: 'فاطمة صادق الزيدي', proposedAmount: 300000000, pitch: 'خلفيتي الصيدلانية تخدم المركز الطبي، مع رؤية لقسم صيدلية داخلية', status: 'shortlisted', createdAt: '2025-06-28T13:00:00', decidedBy: null, decidedAt: null, decisionNote: null },
    { invAppId: 'ia-005', projectId: 'p-004', memberId: 'm-006', memberName: 'محمد جاسم الخفاجي', proposedAmount: 200000000, pitch: 'خبرة تقنية لأتمتة خطوط الإنتاج وتقليل التكاليف', status: 'pending', createdAt: '2025-07-05T16:45:00', decidedBy: null, decidedAt: null, decisionNote: null },
    { invAppId: 'ia-006', projectId: 'p-002', memberId: 'm-001', memberName: 'علي حسن الجبوري', proposedAmount: 400000000, pitch: 'مهتم بقطاع الضيافة وأمتلك أرضاً مجاورة للموقع أستطيع دمجها', status: 'pending', createdAt: '2025-07-08T10:20:00', decidedBy: null, decidedAt: null, decisionNote: null }
  ];

  // Single operator/monitor account (replaces the old 6 staff roles)
  const users = [
    {
      userId: 'u-op', username: 'operator', password: 'operator',
      fullName: 'مراقب الغرفة', jobTitle: 'مشغّل لوحة المراقبة',
      role: 'operator', isActive: true, createdAt: '2024-01-01', lastLogin: null,
      avatarColor: '#1a4376'
    },
  ];

  // Fee configuration — pricing in Iraqi Dinar (IQD)
  const feeConfig = {
    issue_merchant:    { label: 'إصدار هوية تاجر',        amount:  50000 },
    issue_company:     { label: 'إصدار شهادة شركة',       amount: 150000 },
    issue_broker:      { label: 'إصدار هوية دلال',         amount:  75000 },
    name_reservation:  { label: 'حجز اسم تجاري',           amount:  25000 },
    renewal_merchant:  { label: 'تجديد هوية تاجر',         amount:  30000 },
    renewal_company:   { label: 'تجديد شهادة شركة',        amount: 100000 },
    service:           { label: 'رسوم خدمة',                amount:  10000 }
  };

  // Pre-seeded fee records (some paid, some unpaid for the demo)
  const fees = [
    { feeId: 'f-001', type: 'issue_merchant', description: 'إصدار هوية تاجر — KBL-T-10245', amount: 50000, entityType: 'merchant', entityName: 'محمد علي حسين الزيدي', status: 'paid',   createdBy: 'u-iss', createdAt: '2024-04-08T11:30:00', paidBy: 'u-acc', paidAt: '2024-04-08T11:45:00', receiptNumber: 'R-2024-0001', paymentMethod: 'نقداً' },
    { feeId: 'f-002', type: 'issue_merchant', description: 'إصدار هوية تاجر — KBL-T-10246', amount: 50000, entityType: 'merchant', entityName: 'حسين عبد الزهرة الكربلائي', status: 'paid',   createdBy: 'u-iss', createdAt: '2023-12-22T10:10:00', paidBy: 'u-acc', paidAt: '2023-12-22T10:25:00', receiptNumber: 'R-2023-0188', paymentMethod: 'نقداً' },
    { feeId: 'f-003', type: 'issue_merchant', description: 'إصدار هوية تاجر — KBL-T-10249', amount: 50000, entityType: 'merchant', entityName: 'حيدر مهدي صالح الخفاجي', status: 'paid',   createdBy: 'u-iss', createdAt: '2024-09-25T13:00:00', paidBy: 'u-acc', paidAt: '2024-09-25T13:18:00', receiptNumber: 'R-2024-0044', paymentMethod: 'حوالة مصرفية' },
    { feeId: 'f-004', type: 'issue_company',  description: 'إصدار شهادة شركة — KBL-C-2212', amount: 150000, entityType: 'company',  entityName: 'الفرات للمقاولات العامة',     status: 'paid',   createdBy: 'u-iss', createdAt: '2024-04-01T09:00:00', paidBy: 'u-acc', paidAt: '2024-04-01T09:30:00', receiptNumber: 'R-2024-0010', paymentMethod: 'حوالة مصرفية' },
    { feeId: 'f-005', type: 'issue_company',  description: 'إصدار شهادة شركة — KBL-C-2213', amount: 150000, entityType: 'company',  entityName: 'صيدليات الشفاء',              status: 'paid',   createdBy: 'u-iss', createdAt: '2025-01-08T14:00:00', paidBy: 'u-acc', paidAt: '2025-01-08T14:20:00', receiptNumber: 'R-2025-0003', paymentMethod: 'نقداً' },
    { feeId: 'f-006', type: 'issue_merchant', description: 'إصدار هوية تاجر — KBL-T-10251', amount: 50000, entityType: 'merchant', entityName: 'كاظم حمزة ناصر التميمي',      status: 'unpaid', createdBy: 'u-iss', createdAt: '2025-03-01T11:00:00', paidBy: null,    paidAt: null,                     receiptNumber: null, paymentMethod: null },
    { feeId: 'f-007', type: 'name_reservation', description: 'حجز اسم تجاري — كافيه الحرم', amount: 25000, entityType: 'trade_name', entityName: 'كافيه الحرم',               status: 'unpaid', createdBy: 'u-arc', createdAt: '2025-03-01T10:00:00', paidBy: null,    paidAt: null,                     receiptNumber: null, paymentMethod: null },
    { feeId: 'f-008', type: 'service',         description: 'رسوم خدمة — استخراج وثيقة',   amount: 10000, entityType: 'service',    entityName: '—',                          status: 'unpaid', createdBy: 'u-arc', createdAt: '2025-02-20T09:30:00', paidBy: null,    paidAt: null,                     receiptNumber: null, paymentMethod: null },
  ];

  const activityLog = [
    { id: uid(), userId: 'u-arc', userName: 'حسين كاظم الزيدي', action: 'تسجيل تاجر جديد', target: 'محمد علي حسين الزيدي', timestamp: '2024-03-12T09:14:00', type: 'create' },
    { id: uid(), userId: 'u-iss', userName: 'محمد جواد الموسوي', action: 'إصدار هوية تاجر', target: 'KBL-T-10245', timestamp: '2024-04-08T11:32:00', type: 'issue' },
    { id: uid(), userId: 'u-srch', userName: 'زهراء حيدر الكربلائي', action: 'بحث بالاسم', target: 'علي جواد كاظم', timestamp: '2025-01-20T10:05:00', type: 'search' },
    { id: uid(), userId: 'u-iss', userName: 'محمد جواد الموسوي', action: 'الموافقة على اسم تجاري', target: 'النور للسياحة', timestamp: '2025-02-20T13:42:00', type: 'approve' },
  ];

  // ===== News feed (public home) =====
  const newsPosts = [
    { postId: 'nw-001', title: 'إطلاق البوابة الرقمية الجديدة لغرفة تجارة كربلاء', excerpt: 'أطلقت الغرفة منصتها الرقمية الجديدة لتقديم الخدمات إلكترونياً وربط الأعضاء بالفرص الاستثمارية والفعاليات.', body: 'يسر غرفة تجارة كربلاء المقدسة أن تعلن عن إطلاق بوابتها الرقمية المتكاملة، التي تتيح للأعضاء تقديم الطلبات، تصفّح دليل الشركات، والتسجيل في المعارض والدورات التدريبية بكل سهولة. تأتي هذه الخطوة ضمن رؤية الغرفة لتحوّل رقمي شامل يخدم القطاع التجاري في المحافظة.', category: 'إعلان', coverColor: '#213c27', author: 'الإدارة العامة', publishedAt: '2026-07-01', status: 'published', pinned: true },
    { postId: 'nw-002', title: 'معرض كربلاء الدولي للتجارة والاستثمار 2026', excerpt: 'تنظّم الغرفة أكبر معرض تجاري في المحافظة بمشاركة أكثر من 120 شركة محلية ودولية.', body: 'تدعو غرفة تجارة كربلاء المقدسة أعضاءها للمشاركة في معرض كربلاء الدولي للتجارة والاستثمار 2026، الذي يقام على مدى أربعة أيام ويضم أجنحة للصناعة والتجارة والخدمات، إضافة إلى جلسات لربط المستثمرين بأصحاب المشاريع. باب التسجيل للمشاركة والرعاية مفتوح الآن.', category: 'فعالية', coverColor: '#b58837', author: 'لجنة المعارض', publishedAt: '2026-06-20', status: 'published', pinned: false },
    { postId: 'nw-003', title: 'تعميم: مواعيد تجديد الاشتراكات السنوية', excerpt: 'ندعو جميع الأعضاء إلى تجديد اشتراكاتهم قبل نهاية الشهر لتفادي الغرامات التأخيرية.', body: 'تعلن الغرفة عن فتح باب تجديد الاشتراكات السنوية لعام 2026. يرجى من السادة الأعضاء مراجعة الغرفة أو استخدام البوابة الرقمية لإتمام التجديد قبل الموعد النهائي.', category: 'تعميم', coverColor: '#192a4a', author: 'قسم العضوية', publishedAt: '2026-06-10', status: 'published', pinned: false },
    { postId: 'nw-004', title: 'توقيع مذكرة تفاهم مع غرفة تجارة النجف الأشرف', excerpt: 'تعاون مشترك لتسهيل التبادل التجاري وتنظيم فعاليات مشتركة بين المحافظتين.', body: 'وقّعت غرفتا تجارة كربلاء والنجف مذكرة تفاهم تهدف إلى تعزيز التعاون الاقتصادي، وتبادل الخبرات، وتنظيم معارض وملتقيات أعمال مشتركة تخدم مجتمع الأعمال في المنطقة الوسطى.', category: 'أخبار', coverColor: '#2d6e4e', author: 'العلاقات العامة', publishedAt: '2026-05-28', status: 'published', pinned: false },
    { postId: 'nw-005', title: 'ورش تدريبية مجانية في التسويق الرقمي', excerpt: 'برنامج تدريبي مجاني لأعضاء الغرفة لتطوير مهاراتهم في التسويق الإلكتروني.', body: 'ضمن برنامج بناء القدرات، تطلق الغرفة سلسلة ورش تدريبية مجانية في التسويق الرقمي وإدارة المتاجر الإلكترونية. الأماكن محدودة والتسجيل متاح عبر قسم الدورات في البوابة.', category: 'إعلان', coverColor: '#a0353a', author: 'مركز التدريب', publishedAt: '2026-05-15', status: 'published', pinned: false },
    { postId: 'nw-006', title: 'ارتفاع عدد الشركات المسجّلة في الغرفة بنسبة 18%', excerpt: 'مؤشرات إيجابية على نمو النشاط التجاري في المحافظة خلال النصف الأول من العام.', body: 'أظهرت إحصائيات الغرفة نمواً بنسبة 18% في عدد الشركات المسجّلة مقارنةً بالفترة نفسها من العام الماضي، ما يعكس تحسّن بيئة الأعمال وثقة المستثمرين بالسوق الكربلائي.', category: 'أخبار', coverColor: '#213c27', author: 'قسم الإحصاء', publishedAt: '2026-04-30', status: 'published', pinned: false },
  ];

  // ===== Company catalog (public profiles) — separate from the regulatory `companies` registry =====
  const companyProfiles = [
    { profileId: 'cp-001', name: 'مؤسسة النجم للتجارة العامة', sector: 'تجارة عامة', logoColor: '#1a4376', description: 'استيراد وتوزيع المواد الاستهلاكية والمنزلية بالجملة، بخبرة تتجاوز 15 عاماً في السوق العراقي.', location: 'كربلاء — الحر', phone: '07701234567', email: 'najm@example.com', website: 'najm-trading.iq', whatsapp: '9647701234567', memberTier: 'ذهبي', isFeatured: true, status: 'active', joinedYear: 2010 },
    { profileId: 'cp-002', name: 'مصانع الفرات للأثاث', sector: 'صناعة', logoColor: '#2d6e4e', description: 'تصنيع الأثاث المنزلي والمكتبي بجودة عالية وتصاميم عصرية، مع خدمة التوصيل والتركيب.', location: 'كربلاء — المنطقة الصناعية', phone: '07901234567', email: 'furat@example.com', website: 'furat-furniture.iq', whatsapp: '9647901234567', memberTier: 'ذهبي', isFeatured: true, status: 'active', joinedYear: 2015 },
    { profileId: 'cp-003', name: 'شركة كربلاء للمواد الغذائية', sector: 'مواد غذائية', logoColor: '#b58837', description: 'توريد وتعبئة المواد الغذائية والتمور المحلية للأسواق والمولات وسلاسل التوزيع.', location: 'كربلاء — الحسينية', phone: '07711234567', email: 'karbalafood@example.com', website: 'karbala-food.iq', whatsapp: '9647711234567', memberTier: 'فضي', isFeatured: true, status: 'active', joinedYear: 2018 },
    { profileId: 'cp-004', name: 'صيدليات النور', sector: 'صيدليات', logoColor: '#213c27', description: 'سلسلة صيدليات توفّر الأدوية والمستلزمات الطبية والمكمّلات الغذائية على مدار الساعة.', location: 'كربلاء — مركز المدينة', phone: '07811234568', email: 'noor-pharma@example.com', website: 'noor-pharmacy.iq', whatsapp: '9647811234568', memberTier: 'فضي', isFeatured: false, status: 'active', joinedYear: 2016 },
    { profileId: 'cp-005', name: 'شركة الأفق للتقنيات', sector: 'تقنية المعلومات', logoColor: '#192a4a', description: 'حلول برمجية، تطوير مواقع وتطبيقات، وأنظمة إدارة للشركات والمؤسسات الحكومية.', location: 'كربلاء — حي الإسكان', phone: '07701234568', email: 'ufuq-tech@example.com', website: 'ufuq-tech.iq', whatsapp: '9647701234568', memberTier: 'ذهبي', isFeatured: true, status: 'active', joinedYear: 2019 },
    { profileId: 'cp-006', name: 'فندق الزائرين', sector: 'فنادق وضيافة', logoColor: '#a0353a', description: 'فندق 4 نجوم قرب الحرم الحسيني، يوفّر إقامة مريحة للزوّار والمعتمرين وقاعات للمناسبات.', location: 'كربلاء — قرب الحرم', phone: '07901234568', email: 'zaireen-hotel@example.com', website: 'zaireen-hotel.iq', whatsapp: '9647901234568', memberTier: 'برونزي', isFeatured: false, status: 'active', joinedYear: 2012 },
    { profileId: 'cp-007', name: 'الفرات للمقاولات العامة', sector: 'مقاولات', logoColor: '#8a6e2c', description: 'تنفيذ مشاريع البناء والطرق والبنى التحتية للقطاعين العام والخاص بكوادر هندسية متخصصة.', location: 'كربلاء — العباسية', phone: '07811234569', email: 'furat-contracting@example.com', website: 'furat-build.iq', whatsapp: '9647811234569', memberTier: 'فضي', isFeatured: false, status: 'active', joinedYear: 2014 },
    { profileId: 'cp-008', name: 'شركة الرياض للاستثمار العقاري', sector: 'عقارات واستثمار', logoColor: '#1a4376', description: 'تطوير واستثمار المجمّعات السكنية والتجارية، وإدارة الأملاك، والوساطة العقارية.', location: 'كربلاء — حي الرسالة', phone: '07811234567', email: 'riyadh-invest@example.com', website: 'riyadh-realestate.iq', whatsapp: '9647811234567', memberTier: 'ذهبي', isFeatured: true, status: 'active', joinedYear: 2017 },
  ];

  const companyInquiries = [
    { inquiryId: 'ci-001', profileId: 'cp-002', companyName: 'مصانع الفرات للأثاث', memberId: 'm-001', memberName: 'علي حسن الجبوري', senderName: 'علي حسن الجبوري', senderPhone: '07701234567', senderEmail: 'ali@example.com', message: 'أرغب بطلب عرض سعر لتأثيث مكاتب إدارية (12 مكتب). هل يمكن تحديد موعد لزيارة المعرض؟', createdAt: '2026-07-05T10:20:00', status: 'new' },
    { inquiryId: 'ci-002', profileId: 'cp-005', companyName: 'شركة الأفق للتقنيات', memberId: 'm-003', memberName: 'حسين مهدي الفتلاوي', senderName: 'حسين مهدي الفتلاوي', senderPhone: '07901234567', senderEmail: 'hussein@example.com', message: 'نحتاج تطوير متجر إلكتروني لمصنع الأثاث. ما هي الباقات المتاحة؟', createdAt: '2026-07-03T14:05:00', status: 'read' },
  ];

  // ===== Events / exhibitions =====
  const events = [
    { eventId: 'ev-001', title: 'معرض كربلاء الدولي للتجارة والاستثمار 2026', description: 'أكبر تجمّع اقتصادي في المحافظة بمشاركة أكثر من 120 شركة محلية ودولية، وأجنحة متخصصة للصناعة والتجارة والخدمات، وجلسات ربط بين المستثمرين وأصحاب المشاريع.', sector: 'متعدد القطاعات', startDate: '2026-10-12', endDate: '2026-10-15', location: 'كربلاء', venue: 'قاعة معارض كربلاء الدولية', coverColor: '#b58837', sponsorTiers: [ { tier: 'راعٍ بلاتيني', amount: 25000000 }, { tier: 'راعٍ ذهبي', amount: 15000000 }, { tier: 'راعٍ فضي', amount: 7000000 } ], boothTypes: ['جناح قياسي (9م²)', 'جناح مميز (18م²)', 'جناح ركني (24م²)'], capacity: 120, status: 'published' },
    { eventId: 'ev-002', title: 'ملتقى رجال الأعمال والمستثمرين', description: 'ملتقى يجمع رجال الأعمال والمستثمرين لعرض الفرص الاستثمارية وبناء الشراكات، مع جلسات حوارية حول بيئة الاستثمار في كربلاء.', sector: 'الاستثمار', startDate: '2026-08-20', endDate: '2026-08-20', location: 'كربلاء', venue: 'فندق الزائرين — قاعة المؤتمرات', coverColor: '#213c27', sponsorTiers: [ { tier: 'راعٍ رئيسي', amount: 10000000 }, { tier: 'راعٍ مساند', amount: 4000000 } ], boothTypes: ['طاولة تعريفية'], capacity: 200, status: 'published' },
    { eventId: 'ev-003', title: 'معرض الصناعات الغذائية المحلية', description: 'معرض متخصص لعرض منتجات الصناعات الغذائية المحلية والتمور الكربلائية، بهدف فتح أسواق تصديرية جديدة.', sector: 'الصناعة الغذائية', startDate: '2026-09-05', endDate: '2026-09-07', location: 'كربلاء', venue: 'ساحة المعارض المركزية', coverColor: '#2d6e4e', sponsorTiers: [ { tier: 'راعٍ ذهبي', amount: 8000000 }, { tier: 'راعٍ فضي', amount: 3000000 } ], boothTypes: ['جناح قياسي (9م²)', 'جناح مميز (18م²)'], capacity: 60, status: 'published' },
    { eventId: 'ev-004', title: 'أسبوع كربلاء للسياحة والضيافة', description: 'فعالية تسلّط الضوء على قطاع السياحة الدينية والضيافة، وتجمع الفنادق ومكاتب السياحة وشركات النقل.', sector: 'السياحة والضيافة', startDate: '2026-11-18', endDate: '2026-11-22', location: 'كربلاء', venue: 'قاعة معارض كربلاء الدولية', coverColor: '#192a4a', sponsorTiers: [ { tier: 'راعٍ رئيسي', amount: 12000000 } ], boothTypes: ['جناح قياسي (9م²)', 'جناح مميز (18م²)'], capacity: 80, status: 'draft' },
  ];

  const eventParticipations = [
    { partId: 'ep-001', eventId: 'ev-001', eventTitle: 'معرض كربلاء الدولي للتجارة والاستثمار 2026', memberId: 'm-003', memberName: 'حسين مهدي الفتلاوي', businessName: 'مصانع الفرات للأثاث', boothType: 'جناح مميز (18م²)', note: 'نرغب بموقع قرب المدخل الرئيسي لعرض غرف نموذجية.', createdAt: '2026-06-25T09:30:00', status: 'approved' },
    { partId: 'ep-002', eventId: 'ev-001', eventTitle: 'معرض كربلاء الدولي للتجارة والاستثمار 2026', memberId: 'm-004', memberName: 'كريم عباس التميمي', businessName: 'شركة كربلاء للمواد الغذائية', boothType: 'جناح قياسي (9م²)', note: 'عرض منتجات التمور والمعلّبات المحلية.', createdAt: '2026-06-28T11:15:00', status: 'pending' },
  ];

  const eventSponsorships = [
    { sponsorId: 'sp-001', eventId: 'ev-001', eventTitle: 'معرض كربلاء الدولي للتجارة والاستثمار 2026', memberId: 'm-001', memberName: 'علي حسن الجبوري', businessName: 'مؤسسة النجم للتجارة العامة', tier: 'راعٍ ذهبي', proposedAmount: 15000000, note: 'نرغب بشعار الشركة على المطبوعات والمنصة الرئيسية.', createdAt: '2026-06-30T13:00:00', status: 'accepted' },
    { sponsorId: 'sp-002', eventId: 'ev-002', eventTitle: 'ملتقى رجال الأعمال والمستثمرين', memberId: 'm-002', memberName: 'زينب رياض العبادي', businessName: 'شركة الرياض للاستثمار العقاري', tier: 'راعٍ رئيسي', proposedAmount: 10000000, note: '', createdAt: '2026-07-02T10:45:00', status: 'pending' },
  ];

  // ===== Business opportunities / tenders =====
  const opportunities = [
    { oppId: 'op-001', title: 'مناقصة توريد أثاث مكتبي لمقر الغرفة الجديد', description: 'تعلن الغرفة عن مناقصة لتوريد وتركيب أثاث مكتبي كامل لمقرها الجديد (مكاتب، كراسي، خزائن، قاعة اجتماعات). يشترط تقديم عيّنات وشهادات جودة.', type: 'مناقصة', sector: 'أثاث وتجهيزات', budget: 45000000, deadline: '2026-08-15', location: 'كربلاء', coverColor: '#b58837', status: 'published' },
    { oppId: 'op-002', title: 'فرصة شراكة: سلسلة مطاعم في المنطقة الاستثمارية', description: 'مستثمر يبحث عن شريك تشغيلي لإطلاق سلسلة مطاعم في المنطقة الاستثمارية الجديدة. المطلوب خبرة في إدارة المطاعم ورأس مال تشغيلي.', type: 'شراكة', sector: 'مطاعم وضيافة', budget: null, deadline: '2026-09-30', location: 'كربلاء', coverColor: '#a0353a', status: 'published' },
    { oppId: 'op-003', title: 'توريد مواد إنشائية لمشروع إسكان', description: 'شركة مقاولات تطلب موردين لمواد إنشائية (حديد، إسمنت، بلوك) لمشروع إسكان من 200 وحدة. عقود توريد طويلة الأمد.', type: 'توريد', sector: 'مواد إنشائية', budget: 800000000, deadline: '2026-08-25', location: 'كربلاء', coverColor: '#2d6e4e', status: 'published' },
    { oppId: 'op-004', title: 'فرصة عمل: مدير تسويق لمنصة تجارة إلكترونية', description: 'منصة تجارة إلكترونية ناشئة تبحث عن مدير تسويق رقمي ذي خبرة في إدارة الحملات وبناء العلامة التجارية.', type: 'فرصة عمل', sector: 'تقنية وتسويق', budget: null, deadline: '2026-07-31', location: 'كربلاء', coverColor: '#192a4a', status: 'published' },
  ];

  const opportunityApplications = [
    { appId: 'oa-001', oppId: 'op-001', oppTitle: 'مناقصة توريد أثاث مكتبي لمقر الغرفة الجديد', memberId: 'm-003', memberName: 'حسين مهدي الفتلاوي', businessName: 'مصانع الفرات للأثاث', offer: 42000000, note: 'نقدّم عرضاً شاملاً مع ضمان 3 سنوات وتركيب مجاني.', createdAt: '2026-07-06T09:00:00', status: 'pending' },
    { appId: 'oa-002', oppId: 'op-003', oppTitle: 'توريد مواد إنشائية لمشروع إسكان', memberId: 'm-001', memberName: 'علي حسن الجبوري', businessName: 'مؤسسة النجم للتجارة العامة', offer: null, note: 'لدينا القدرة على التوريد المنتظم بأسعار تنافسية.', createdAt: '2026-07-07T12:30:00', status: 'accepted' },
  ];

  // ===== Training courses / workshops =====
  const courses = [
    { courseId: 'cr-001', title: 'دورة التسويق الرقمي للأعمال', description: 'دورة تطبيقية تغطّي إدارة وسائل التواصل، الإعلانات المموّلة، والتسويق بالمحتوى لتنمية المبيعات.', instructor: 'أ. مصطفى العابدي', category: 'تسويق', startDate: '2026-08-10', durationHours: 18, sessions: 6, location: 'مركز تدريب الغرفة', capacity: 30, fee: 0, coverColor: '#a0353a', status: 'published' },
    { courseId: 'cr-002', title: 'ورشة إعداد دراسات الجدوى', description: 'ورشة مكثّفة لتعلّم إعداد دراسات الجدوى الاقتصادية وتقييم المشاريع قبل الاستثمار.', instructor: 'د. أحمد كاظم الحلي', category: 'إدارة أعمال', startDate: '2026-08-24', durationHours: 12, sessions: 4, location: 'قاعة التدريب — الطابق الثاني', capacity: 25, fee: 75000, coverColor: '#213c27', status: 'published' },
    { courseId: 'cr-003', title: 'دورة المحاسبة والضرائب للشركات الصغيرة', description: 'أساسيات المحاسبة، إعداد القوائم المالية، والالتزامات الضريبية لأصحاب الأعمال الصغيرة.', instructor: 'أ. باقر صلاح الحسيني', category: 'مالية ومحاسبة', startDate: '2026-09-07', durationHours: 20, sessions: 8, location: 'مركز تدريب الغرفة', capacity: 20, fee: 100000, coverColor: '#b58837', status: 'published' },
    { courseId: 'cr-004', title: 'ورشة مهارات التفاوض التجاري', description: 'تطوير مهارات التفاوض وإدارة الصفقات وبناء العلاقات التجارية طويلة الأمد.', instructor: 'م. سارة عادل البصري', category: 'مهارات', startDate: '2026-09-21', durationHours: 8, sessions: 2, location: 'قاعة التدريب — الطابق الثاني', capacity: 35, fee: 50000, coverColor: '#192a4a', status: 'published' },
  ];

  const courseRegistrations = [
    { regId: 'cg-001', courseId: 'cr-001', courseTitle: 'دورة التسويق الرقمي للأعمال', memberId: 'm-006', memberName: 'محمد جاسم الخفاجي', attendeeName: 'محمد جاسم الخفاجي', phone: '07701234568', note: 'أرغب بالتركيز على الإعلانات المموّلة.', createdAt: '2026-07-04T10:00:00', status: 'confirmed' },
    { regId: 'cg-002', courseId: 'cr-002', courseTitle: 'ورشة إعداد دراسات الجدوى', memberId: 'm-002', memberName: 'زينب رياض العبادي', attendeeName: 'زينب رياض العبادي', phone: '07811234567', note: '', createdAt: '2026-07-06T15:20:00', status: 'registered' },
  ];

  // ===== Certificate of origin / export & import services =====
  const originRequests = [
    { reqId: 'or-001', memberId: 'm-004', memberName: 'كريم عباس التميمي', businessName: 'شركة كربلاء للمواد الغذائية', type: 'شهادة منشأ', destination: 'الكويت', goods: 'تمور معبّأة ومنتجات غذائية محلية', quantity: '5 أطنان', value: 12000000, note: 'الشحنة الأولى ضمن عقد تصدير سنوي.', createdAt: '2026-07-02T09:40:00', status: 'processing' },
    { reqId: 'or-002', memberId: 'm-003', memberName: 'حسين مهدي الفتلاوي', businessName: 'مصانع الفرات للأثاث', type: 'خدمة تصدير', destination: 'المملكة العربية السعودية', goods: 'أثاث مكتبي', quantity: '40 وحدة', value: 30000000, note: 'نحتاج المساعدة في إجراءات التصدير والتخليص الجمركي.', createdAt: '2026-06-29T13:10:00', status: 'pending' },
  ];

  // ===== Complaints & suggestions =====
  const complaints = [
    { ticketId: 'tk-001', memberId: 'm-005', memberName: 'فاطمة صادق الزيدي', kind: 'مقترح', subject: 'إضافة خدمة الدفع الإلكتروني للاشتراكات', body: 'أقترح توفير إمكانية دفع رسوم الاشتراك السنوي إلكترونياً عبر البوابة لتوفير الوقت.', createdAt: '2026-07-01T11:00:00', status: 'open', response: '', respondedAt: null },
    { ticketId: 'tk-002', memberId: 'm-001', memberName: 'علي حسن الجبوري', kind: 'شكوى', subject: 'تأخّر الرد على طلب خدمة', body: 'قدّمت طلب استشارة قبل أسبوعين ولم يصلني رد حتى الآن، أرجو المتابعة.', createdAt: '2026-06-26T16:30:00', status: 'in_progress', response: 'تمّت إحالة طلبك للمختص وسيتم التواصل معك خلال 48 ساعة.', respondedAt: '2026-06-27T09:00:00' },
  ];

  return {
    categories, merchants, brokers, companies,
    tradeNames, nameApplications, yearlyStats,
    users, activityLog,
    fees, feeConfig,
    members, serviceConfig, serviceApplications, projects, investmentApplications,
    newsPosts, companyProfiles, companyInquiries,
    events, eventParticipations, eventSponsorships,
    opportunities, opportunityApplications,
    courses, courseRegistrations,
    originRequests, complaints,
    cumulativeReferrals: 35000,
    activeFull: 5000,
    annualNew: 2500,
    growthTarget: 5000,
  };
}

let db = loadData();

// Backward compatibility: ensure users + activityLog + fees exist
if (!db.users) {
  const seed = seedData();
  db.users = seed.users;
  db.activityLog = seed.activityLog;
  saveData();
}
// Migrate old multi-role staff accounts to the single operator account
if (!db.users.find(u => u.role === 'operator')) {
  db.users = seedData().users;
  try { localStorage.removeItem('kcc_session_v1'); } catch(e) {}
  saveData();
}
// Ensure fees & feeConfig exist
if (!db.fees || !db.feeConfig) {
  const seed = seedData();
  if (!db.fees) db.fees = seed.fees;
  if (!db.feeConfig) db.feeConfig = seed.feeConfig;
  saveData();
}
// Ensure member portal data exists
if (!db.members) { const seed = seedData(); db.members = seed.members; db.serviceConfig = seed.serviceConfig; db.serviceApplications = seed.serviceApplications; db.projects = seed.projects; db.investmentApplications = seed.investmentApplications; saveData(); }

// Ensure new collections exist (news, catalog, events, opportunities, courses, export, support)
(function ensureNewCollections() {
  const seed = seedData();
  const keys = ['newsPosts','companyProfiles','companyInquiries','events','eventParticipations','eventSponsorships','opportunities','opportunityApplications','courses','courseRegistrations','originRequests','complaints'];
  let changed = false;
  keys.forEach(k => { if (!db[k]) { db[k] = seed[k]; changed = true; } });
  if (changed) saveData();
})();

