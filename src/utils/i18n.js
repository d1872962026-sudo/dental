/**
 * ============================================================
 * TRANSLATION SYSTEM — src/utils/i18n.js
 * نظام الترجمة - عربي / إنجليزي مع دعم RTL
 * ============================================================
 * Usage:
 *   import { t, getLang, setLang } from '../utils/i18n.js';
 *   t('nav.dashboard')  → 'لوحة التحكم'  or  'Dashboard'
 * ============================================================
 */

const STORAGE_KEY = 'dc_language';

// ── Get / Set language ───────────────────────────────────────
export function getLang() {
  return localStorage.getItem(STORAGE_KEY) || 'ar';
}

export function setLang(lang) {
  localStorage.setItem(STORAGE_KEY, lang);
  applyDirection(lang);
}

/** Apply RTL/LTR to the whole document */
export function applyDirection(lang) {
  const isAr = lang === 'ar';
  document.documentElement.lang = lang;
  document.documentElement.dir  = isAr ? 'rtl' : 'ltr';
  document.body.classList.toggle('rtl', isAr);
  document.body.classList.toggle('ltr', !isAr);
}

/** Alias for applyDirection — used by app.js, Login.js, Sidebar.js */
export const applyLang = applyDirection;

/** Translate a key */
export function t(key) {
  const lang = getLang();
  return TRANSLATIONS[lang]?.[key]
      ?? TRANSLATIONS['en']?.[key]
      ?? key;
}

// ══════════════════════════════════════════════════════════════
// TRANSLATIONS
// ══════════════════════════════════════════════════════════════
const TRANSLATIONS = {

  // ──────────────────────────────────────────────────────────
  // ARABIC — العربية
  // ──────────────────────────────────────────────────────────
  ar: {
    // Brand
    'brand.name':    'White Teeth',
    'brand.tagline': 'نظام إدارة عيادة',

    // Nav Groups
    'nav.group.overview':  'نظرة عامة',
    'nav.group.clinical':  'الجانب السريري',
    'nav.group.finance':   'المالية',
    'nav.group.system':    'النظام',

    // Nav Items
    'nav.dashboard':        'لوحة التحكم',
    'nav.patients':         'المرضى',
    'nav.appointments':     'المواعيد',
    'nav.dental_chart':     'مخطط الأسنان',
    'nav.treatment_plans':  'خطط العلاج',
    'nav.xrays':            'الأشعة السينية',
    'nav.invoices':         'الفواتير',
    'nav.reports':          'التقارير',
    'nav.notifications':    'الإشعارات',
    'nav.settings':         'الإعدادات',

    // Page Titles
    'page.dashboard':       'لوحة التحكم',
    'page.patients':        'إدارة المرضى',
    'page.patient_profile': 'ملف المريض',
    'page.appointments':    'المواعيد',
    'page.dental_chart':    'مخطط الأسنان',
    'page.treatment_plans': 'خطط العلاج',
    'page.xrays':           'الأشعة السينية',
    'page.invoices':        'الفواتير والمدفوعات',
    'page.reports':         'التقارير والتحليلات',
    'page.notifications':   'الإشعارات',
    'page.settings':        'الإعدادات',

    // Login
    'login.welcome':        'مرحباً بعودتك',
    'login.subtitle':       'سجّل دخولك للمتابعة',
    'login.email':          'البريد الإلكتروني',
    'login.password':       'كلمة المرور',
    'login.btn':            'تسجيل الدخول',
    'login.loading':        'جارٍ تسجيل الدخول…',
    'login.forgot':         'نسيت كلمة المرور؟',
    
    'login.show':           'إظهار',
    'login.hide':           'إخفاء',
    'login.reset_sent':     'تم إرسال رابط إعادة التعيين. تحقق من بريدك.',
    'login.err.no_user':    'لا يوجد حساب بهذا البريد.',
    'login.err.wrong_pass': 'كلمة المرور غير صحيحة.',
    'login.err.invalid':    'بريد إلكتروني غير صالح.',
    'login.err.disabled':   'هذا الحساب معطّل.',
    'login.err.many_tries': 'محاولات كثيرة. حاول لاحقاً.',
    'login.err.network':    'خطأ في الشبكة. تحقق من الاتصال.',
    'login.err.general':    'فشل تسجيل الدخول. حاول مجدداً.',

    // Dashboard
    'dash.greeting.morning':   'صباح الخير',
    'dash.greeting.afternoon': 'مساء الخير',
    'dash.greeting.evening':   'مساء النور',
    'dash.total_patients':     'إجمالي المرضى',
    'dash.appts_today':        'مواعيد اليوم',
    'dash.daily_revenue':      'إيراد اليوم',
    'dash.monthly_revenue':    'الإيراد الشهري',
    'dash.todays_appts':       'مواعيد اليوم',
    'dash.recent_patients':    'آخر المرضى',
    'dash.view_all':           'عرض الكل',
    'dash.revenue_chart':      'الإيرادات الشهرية',
    'dash.no_appts':           'لا توجد مواعيد اليوم',
    'dash.new_appt':           '+ موعد جديد',

    // Patients
    'patients.title':        'المرضى',
    'patients.subtitle':     'إدارة قاعدة بيانات المرضى',
    'patients.add':          '+ إضافة مريض',
    'patients.search':       'بحث بالاسم أو الهاتف…',
    'patients.all_genders':  'كل الجنسين',
    'patients.male':         'ذكر',
    'patients.female':       'أنثى',
    'patients.other':        'آخر',
    'patients.name':         'الاسم',
    'patients.phone':        'الهاتف',
    'patients.age':          'العمر',
    'patients.gender':       'الجنس',
    'patients.registered':   'تاريخ التسجيل',
    'patients.actions':      'الإجراءات',
    'patients.profile':      'الملف',
    'patients.edit':         'تعديل',
    'patients.delete':       'حذف',
    'patients.no_patients':  'لا يوجد مرضى',
    'patients.add_first':    'أضف أول مريض للبدء',
    'patients.count':        'مريض',
    'patients.count_pl':     'مرضى',

    // Patient Form
    'form.full_name':         'الاسم الكامل',
    'form.phone':             'رقم الهاتف',
    'form.dob':               'تاريخ الميلاد',
    'form.gender':            'الجنس',
    'form.address':           'العنوان',
    'form.email':             'البريد الإلكتروني',
    'form.emergency':         'جهة الاتصال في حالة الطوارئ',
    'form.blood_type':        'فصيلة الدم',
    'form.allergies':         'الحساسية',
    'form.notes':             'ملاحظات طبية',
    'form.save':              'حفظ',
    'form.cancel':            'إلغاء',
    'form.add_patient':       'إضافة مريض',
    'form.edit_patient':      'تعديل المريض',
    'form.required':          'مطلوب',
    'form.select':            'اختر…',
    'form.placeholder.name':  'أحمد محمد علي',
    'form.placeholder.phone': '02011XXXXXXXX',
    'form.placeholder.addr':  'اول فيصل ,شارع احمد عبدالرحمن',
    'form.placeholder.notes': 'الحساسية، الأمراض المزمنة، الأدوية…',

    // Delete confirm
    'delete.title':   'حذف المريض؟',
    'delete.confirm': 'سيتم حذف',
    'delete.warning': 'وجميع سجلاته نهائياً. لا يمكن التراجع.',
    'delete.btn':     'حذف',

    // Dental Chart
    'chart.title':         'مخطط الأسنان',
    'chart.subtitle':      'اضغط على أي سن لعرض أو تحديث حالته',
    'chart.upper':         'الفك العلوي',
    'chart.lower':         'الفك السفلي',
    'chart.select_tooth':  'اختر سناً',
    'chart.select_hint':   'اضغط على أي سن لعرض أو تعديل سجله',
    'chart.tooth':         'سن رقم',
    'chart.condition':     'الحالة',
    'chart.treatment':     'العلاج',
    'chart.doctor':        'الطبيب',
    'chart.notes':         'ملاحظات',
    'chart.last_updated':  'آخر تحديث',
    'chart.update':        'تحديث السن',
    'chart.save':          'حفظ التغييرات',
    'chart.saved':         'تم حفظ السن بنجاح',
    'chart.full_mouth':    'مخطط الفم الكامل',
    'chart.numbering':     'نظام الترقيم العالمي',
    'chart.print':         '🖨 طباعة',

    // Tooth conditions
    'cond.healthy':    'سليم',
    'cond.cavity':     'تسوس',
    'cond.filling':    'حشوة',
    'cond.crown':      'تاج',
    'cond.root_canal': 'علاج عصب',
    'cond.extraction': 'خلع',
    'cond.implant':    'زراعة',
    'cond.missing':    'مفقود',

    // Appointments
    'appts.title':       'المواعيد',
    'appts.subtitle':    'إدارة جدول المواعيد',
    'appts.add':         '+ موعد جديد',
    'appts.patient':     'المريض',
    'appts.doctor':      'الطبيب',
    'appts.date':        'التاريخ',
    'appts.time':        'الوقت',
    'appts.type':        'نوع الزيارة',
    'appts.status':      'الحالة',
    'appts.notes':       'ملاحظات',
    'appts.duration':    'المدة (دقائق)',
    'appts.confirmed':   'مؤكد',
    'appts.pending':     'قيد الانتظار',
    'appts.completed':   'منتهي',
    'appts.cancelled':   'ملغى',
    'appts.cancel_btn':  'إلغاء الموعد',
    'appts.no_appts':    'لا توجد مواعيد',
    'appts.today':       'اليوم',
    'appts.week':        'هذا الأسبوع',
    'appts.all':         'الكل',

    // Invoices
    'inv.title':        'الفواتير والمدفوعات',
    'inv.subtitle':     'إدارة الفواتير والتحصيل',
    'inv.add':          '+ فاتورة جديدة',
    'inv.patient':      'المريض',
    'inv.date':         'التاريخ',
    'inv.total':        'الإجمالي',
    'inv.paid':         'المدفوع',
    'inv.remaining':    'المتبقي',
    'inv.status':       'الحالة',
    'inv.paid_s':       'مدفوع',
    'inv.unpaid':       'غير مدفوع',
    'inv.partial':      'جزئي',
    'inv.add_payment':  'إضافة دفعة',
    'inv.treatments':   'الإجراءات',
    'inv.treatment':    'الإجراء',
    'inv.cost':         'التكلفة',
    'inv.add_item':     '+ إضافة إجراء',
    'inv.notes':        'ملاحظات',
    'inv.no_invoices':  'لا توجد فواتير',
    'inv.payment_amount': 'مبلغ الدفعة',
    'inv.save':         'حفظ الفاتورة',

    // Treatment Plans
    'tp.title':         'خطط العلاج',
    'tp.subtitle':      'إنشاء وإدارة خطط العلاج',
    'tp.add':           '+ خطة علاج جديدة',
    'tp.plan_title':    'عنوان الخطة',
    'tp.procedures':    'الإجراءات',
    'tp.total_cost':    'إجمالي التكلفة',
    'tp.status':        'الحالة',
    'tp.pending':       'معلّق',
    'tp.in_progress':   'قيد التنفيذ',
    'tp.completed':     'منتهي',
    'tp.no_plans':      'لا توجد خطط علاج',
    'tp.tooth_num':     'رقم السن',
    'tp.procedure':     'الإجراء',
    'tp.price':         'السعر',

    // X-Rays
    'xray.title':       'الأشعة السينية',
    'xray.subtitle':    'رفع وإدارة صور الأشعة',
    'xray.upload':      'رفع أشعة',
    'xray.date':        'التاريخ',
    'xray.tooth':       'رقم السن',
    'xray.notes':       'ملاحظات',
    'xray.uploading':   'جارٍ الرفع…',
    'xray.no_xrays':    'لا توجد صور أشعة',
    'xray.select_file': 'اختر صورة',
    'xray.compress':    'يتم ضغط الصورة تلقائياً',
    'xray.delete':      'حذف الصورة',
    'xray.view':        'عرض',

    // Reports
    'rep.title':        'التقارير والتحليلات',
    'rep.subtitle':     'ملخصات مالية وأداء العيادة',
    'rep.print':        '🖨 طباعة / تصدير',
    'rep.total_rev':    'إجمالي الإيرادات',
    'rep.total_billed': 'إجمالي الفواتير',
    'rep.outstanding':  'المبالغ المستحقة',
    'rep.collection':   'نسبة التحصيل',
    'rep.patients':     'إجمالي المرضى',
    'rep.appts':        'إجمالي المواعيد',
    'rep.monthly_rev':  'الإيرادات الشهرية',
    'rep.last_6':       'آخر 6 أشهر',
    'rep.top_treats':   'أكثر العلاجات',
    'rep.appt_status':  'حالات المواعيد',
    'rep.recent_inv':   'آخر الفواتير',

    // Notifications
    'notif.title':      'الإشعارات',
    'notif.subtitle':   'تابع نشاط العيادة',
    'notif.mark_all':   '✓ تحديد الكل كمقروء',
    'notif.all':        'الكل',
    'notif.appts':      'المواعيد',
    'notif.invoices':   'الفواتير',
    'notif.patients':   'المرضى',
    'notif.system':     'النظام',
    'notif.mark_read':  'تحديد كمقروء',
    'notif.no_notifs':  'لا توجد إشعارات',
    'notif.all_clear':  'أنت محدّث! لا إشعارات حالياً.',

    // Settings
    'set.title':        'الإعدادات',
    'set.subtitle':     'إعدادات النظام وإدارة المستخدمين',
    'set.clinic':       '🏥 معلومات العيادة',
    'set.users':        '👥 المستخدمون',
    'set.procedures':   '💊 أسعار الخدمات',
    'set.security':     '🔒 الأمان',
    'set.about':        'ℹ حول',
    'set.clinic_name':  'اسم العيادة',
    'set.clinic_phone': 'الهاتف',
    'set.clinic_addr':  'العنوان',
    'set.clinic_email': 'البريد الإلكتروني',
    'set.clinic_web':   'الموقع الإلكتروني',
    'set.working_hrs':  'ساعات العمل',
    'set.inv_footer':   'نص أسفل الفاتورة',
    'set.save':         'حفظ الإعدادات',
    'set.saved':        'تم الحفظ بنجاح!',

    // Common Buttons
    'btn.save':         'حفظ',
    'btn.cancel':       'إلغاء',
    'btn.edit':         'تعديل',
    'btn.delete':       'حذف',
    'btn.add':          'إضافة',
    'btn.close':        'إغلاق',
    'btn.confirm':      'تأكيد',
    'btn.back':         'رجوع',
    'btn.view_all':     'عرض الكل',
    'btn.print':        'طباعة',
    'btn.export':       'تصدير',
    'btn.upload':       'رفع',
    'btn.search':       'بحث',
    'btn.filter':       'تصفية',
    'btn.sign_out':     'تسجيل الخروج',
    'btn.sign_out_confirm': 'هل تريد تسجيل الخروج؟',

    // Status
    'status.active':    'نشط',
    'status.inactive':  'غير نشط',
    'status.loading':   'جارٍ التحميل…',
    'status.saving':    'جارٍ الحفظ…',
    'status.saved':     'تم الحفظ',
    'status.error':     'حدث خطأ',
    'status.success':   'تمت العملية بنجاح',

    // Roles
    'role.admin':        'مدير النظام',
    'role.doctor':       'طبيب',
    'role.receptionist': 'موظف استقبال',

    // Errors
    'err.load_failed':  'فشل تحميل البيانات',
    'err.save_failed':  'فشل الحفظ',
    'err.delete_failed':'فشل الحذف',
    'err.required':     'هذا الحقل مطلوب',
    'err.invalid_email':'بريد إلكتروني غير صالح',
    'err.try_again':    'حاول مرة أخرى',
    'err.go_dashboard': 'العودة للرئيسية',

    // Empty States
    'empty.no_data':    'لا توجد بيانات',
    'empty.start':      'ابدأ بإضافة عنصر جديد',

    // Date / Time
    'date.today':       'اليوم',
    'date.yesterday':   'أمس',
    'date.years':       'سنة',
    'date.months':      'شهر',

    // Language toggle
    'lang.switch':      'English',
    'lang.current':     'العربية',
  },

  // ──────────────────────────────────────────────────────────
  // ENGLISH
  // ──────────────────────────────────────────────────────────
  en: {
    // Brand
    'brand.name':    'White Teeth',
    'brand.tagline': 'Management Suite',

    // Nav Groups
    'nav.group.overview':  'Overview',
    'nav.group.clinical':  'Clinical',
    'nav.group.finance':   'Finance',
    'nav.group.system':    'System',

    // Nav Items
    'nav.dashboard':        'Dashboard',
    'nav.patients':         'Patients',
    'nav.appointments':     'Appointments',
    'nav.dental_chart':     'Dental Chart',
    'nav.treatment_plans':  'Treatment Plans',
    'nav.xrays':            'X-Rays',
    'nav.invoices':         'Invoices',
    'nav.reports':          'Reports',
    'nav.notifications':    'Notifications',
    'nav.settings':         'Settings',

    // Page Titles
    'page.dashboard':       'Dashboard',
    'page.patients':        'Patients',
    'page.patient_profile': 'Patient Profile',
    'page.appointments':    'Appointments',
    'page.dental_chart':    'Dental Chart',
    'page.treatment_plans': 'Treatment Plans',
    'page.xrays':           'X-Ray Management',
    'page.invoices':        'Invoices & Payments',
    'page.reports':         'Reports & Analytics',
    'page.notifications':   'Notifications',
    'page.settings':        'Settings',

    // Login
    'login.welcome':        'Welcome back',
    'login.subtitle':       'Sign in to your clinic account',
    'login.email':          'Email Address',
    'login.password':       'Password',
    'login.btn':            'Sign In',
    'login.loading':        'Signing in…',
    'login.forgot':         'Forgot password?',
    'login.demo':           'Demo Accounts',
    'login.show':           'Show',
    'login.hide':           'Hide',
    'login.reset_sent':     'Reset email sent. Check your inbox.',
    'login.err.no_user':    'No account found with this email.',
    'login.err.wrong_pass': 'Incorrect password.',
    'login.err.invalid':    'Invalid email address.',
    'login.err.disabled':   'This account has been disabled.',
    'login.err.many_tries': 'Too many attempts. Try again later.',
    'login.err.network':    'Network error. Check your connection.',
    'login.err.general':    'Sign in failed. Please try again.',

    // Dashboard
    'dash.greeting.morning':   'Good morning',
    'dash.greeting.afternoon': 'Good afternoon',
    'dash.greeting.evening':   'Good evening',
    'dash.total_patients':     'Total Patients',
    'dash.appts_today':        'Appointments Today',
    'dash.daily_revenue':      "Today's Revenue",
    'dash.monthly_revenue':    'Monthly Revenue',
    'dash.todays_appts':       "Today's Appointments",
    'dash.recent_patients':    'Recent Patients',
    'dash.view_all':           'View All',
    'dash.revenue_chart':      'Monthly Revenue Overview',
    'dash.no_appts':           'No appointments today',
    'dash.new_appt':           '+ New Appointment',

    // Patients
    'patients.title':        'Patients',
    'patients.subtitle':     'Manage your patient database',
    'patients.add':          '+ Add Patient',
    'patients.search':       'Search by name or phone…',
    'patients.all_genders':  'All Genders',
    'patients.male':         'Male',
    'patients.female':       'Female',
    'patients.other':        'Other',
    'patients.name':         'Patient',
    'patients.phone':        'Phone',
    'patients.age':          'Age',
    'patients.gender':       'Gender',
    'patients.registered':   'Registered',
    'patients.actions':      'Actions',
    'patients.profile':      'Profile',
    'patients.edit':         'Edit',
    'patients.delete':       'Delete',
    'patients.no_patients':  'No patients found',
    'patients.add_first':    'Add your first patient to get started.',
    'patients.count':        'patient',
    'patients.count_pl':     'patients',

    // Patient Form
    'form.full_name':         'Full Name',
    'form.phone':             'Phone',
    'form.dob':               'Date of Birth',
    'form.gender':            'Gender',
    'form.address':           'Address',
    'form.email':             'Email',
    'form.emergency':         'Emergency Contact',
    'form.blood_type':        'Blood Type',
    'form.allergies':         'Allergies',
    'form.notes':             'Medical Notes',
    'form.save':              'Save',
    'form.cancel':            'Cancel',
    'form.add_patient':       'Add Patient',
    'form.edit_patient':      'Edit Patient',
    'form.required':          'required',
    'form.select':            'Select…',
    'form.placeholder.name':  'Jane Smith',
    'form.placeholder.phone': '+1 555 000 0000',
    'form.placeholder.addr':  '123 Main St, City',
    'form.placeholder.notes': 'Allergies, conditions, medications…',

    // Delete confirm
    'delete.title':   'Delete Patient?',
    'delete.confirm': 'This will permanently delete',
    'delete.warning': 'and all their records. This cannot be undone.',
    'delete.btn':     'Delete',

    // Dental Chart
    'chart.title':         'Dental Chart',
    'chart.subtitle':      'Click any tooth to view or update its condition',
    'chart.upper':         'Upper Jaw (Maxilla)',
    'chart.lower':         'Lower Jaw (Mandible)',
    'chart.select_tooth':  'Select a Tooth',
    'chart.select_hint':   'Click any tooth to view or edit its record',
    'chart.tooth':         'Tooth #',
    'chart.condition':     'Condition',
    'chart.treatment':     'Treatment',
    'chart.doctor':        'Doctor',
    'chart.notes':         'Notes',
    'chart.last_updated':  'Last Updated',
    'chart.update':        'Update Tooth',
    'chart.save':          'Save Changes',
    'chart.saved':         'Tooth record saved.',
    'chart.full_mouth':    'Full Mouth Chart',
    'chart.numbering':     'Universal Numbering System',
    'chart.print':         '🖨 Print',

    // Tooth conditions
    'cond.healthy':    'Healthy',
    'cond.cavity':     'Cavity',
    'cond.filling':    'Filling',
    'cond.crown':      'Crown',
    'cond.root_canal': 'Root Canal',
    'cond.extraction': 'Extraction',
    'cond.implant':    'Implant',
    'cond.missing':    'Missing',

    // Appointments
    'appts.title':       'Appointments',
    'appts.subtitle':    'Manage your appointment schedule',
    'appts.add':         '+ New Appointment',
    'appts.patient':     'Patient',
    'appts.doctor':      'Doctor',
    'appts.date':        'Date',
    'appts.time':        'Time',
    'appts.type':        'Visit Type',
    'appts.status':      'Status',
    'appts.notes':       'Notes',
    'appts.duration':    'Duration (min)',
    'appts.confirmed':   'Confirmed',
    'appts.pending':     'Pending',
    'appts.completed':   'Completed',
    'appts.cancelled':   'Cancelled',
    'appts.cancel_btn':  'Cancel Appointment',
    'appts.no_appts':    'No appointments found',
    'appts.today':       'Today',
    'appts.week':        'This Week',
    'appts.all':         'All',

    // Invoices
    'inv.title':        'Invoices & Payments',
    'inv.subtitle':     'Manage billing and collections',
    'inv.add':          '+ New Invoice',
    'inv.patient':      'Patient',
    'inv.date':         'Date',
    'inv.total':        'Total',
    'inv.paid':         'Paid',
    'inv.remaining':    'Remaining',
    'inv.status':       'Status',
    'inv.paid_s':       'Paid',
    'inv.unpaid':       'Unpaid',
    'inv.partial':      'Partial',
    'inv.add_payment':  'Add Payment',
    'inv.treatments':   'Treatments',
    'inv.treatment':    'Treatment',
    'inv.cost':         'Cost',
    'inv.add_item':     '+ Add Treatment',
    'inv.notes':        'Notes',
    'inv.no_invoices':  'No invoices found',
    'inv.payment_amount': 'Payment Amount',
    'inv.save':         'Save Invoice',

    // Treatment Plans
    'tp.title':         'Treatment Plans',
    'tp.subtitle':      'Create and manage treatment plans',
    'tp.add':           '+ New Treatment Plan',
    'tp.plan_title':    'Plan Title',
    'tp.procedures':    'Procedures',
    'tp.total_cost':    'Total Cost',
    'tp.status':        'Status',
    'tp.pending':       'Pending',
    'tp.in_progress':   'In Progress',
    'tp.completed':     'Completed',
    'tp.no_plans':      'No treatment plans found',
    'tp.tooth_num':     'Tooth #',
    'tp.procedure':     'Procedure',
    'tp.price':         'Price',

    // X-Rays
    'xray.title':       'X-Ray Management',
    'xray.subtitle':    'Upload and manage patient X-rays',
    'xray.upload':      'Upload X-Ray',
    'xray.date':        'Date',
    'xray.tooth':       'Tooth #',
    'xray.notes':       'Notes',
    'xray.uploading':   'Uploading…',
    'xray.no_xrays':    'No X-ray images found',
    'xray.select_file': 'Select Image',
    'xray.compress':    'Images are compressed automatically',
    'xray.delete':      'Delete Image',
    'xray.view':        'View',

    // Reports
    'rep.title':        'Reports & Analytics',
    'rep.subtitle':     'Financial summaries and clinic performance',
    'rep.print':        '🖨 Export / Print',
    'rep.total_rev':    'Total Revenue',
    'rep.total_billed': 'Total Billed',
    'rep.outstanding':  'Outstanding',
    'rep.collection':   'Collection Rate',
    'rep.patients':     'Total Patients',
    'rep.appts':        'Total Appointments',
    'rep.monthly_rev':  'Monthly Revenue',
    'rep.last_6':       'Last 6 months',
    'rep.top_treats':   'Top Treatments',
    'rep.appt_status':  'Appointment Status',
    'rep.recent_inv':   'Recent Invoices',

    // Notifications
    'notif.title':      'Notifications',
    'notif.subtitle':   'Stay updated with clinic activity',
    'notif.mark_all':   '✓ Mark All Read',
    'notif.all':        'All',
    'notif.appts':      'Appointments',
    'notif.invoices':   'Invoices',
    'notif.patients':   'Patients',
    'notif.system':     'System',
    'notif.mark_read':  'Mark Read',
    'notif.no_notifs':  'No notifications',
    'notif.all_clear':  "You're all caught up!",

    // Settings
    'set.title':        'Settings',
    'set.subtitle':     'System configuration and user management',
    'set.clinic':       '🏥 Clinic Info',
    'set.users':        '👥 Users & Roles',
    'set.procedures':   '💊 Procedure Prices',
    'set.security':     '🔒 Security',
    'set.about':        'ℹ About',
    'set.clinic_name':  'Clinic Name',
    'set.clinic_phone': 'Phone',
    'set.clinic_addr':  'Address',
    'set.clinic_email': 'Email',
    'set.clinic_web':   'Website',
    'set.working_hrs':  'Working Hours',
    'set.inv_footer':   'Invoice Footer',
    'set.save':         'Save Settings',
    'set.saved':        'Settings saved!',

    // Common Buttons
    'btn.save':         'Save',
    'btn.cancel':       'Cancel',
    'btn.edit':         'Edit',
    'btn.delete':       'Delete',
    'btn.add':          'Add',
    'btn.close':        'Close',
    'btn.confirm':      'Confirm',
    'btn.back':         'Back',
    'btn.view_all':     'View All',
    'btn.print':        'Print',
    'btn.export':       'Export',
    'btn.upload':       'Upload',
    'btn.search':       'Search',
    'btn.filter':       'Filter',
    'btn.sign_out':     'Sign Out',
    'btn.sign_out_confirm': 'Are you sure you want to sign out?',

    // Status
    'status.active':    'Active',
    'status.inactive':  'Inactive',
    'status.loading':   'Loading…',
    'status.saving':    'Saving…',
    'status.saved':     'Saved',
    'status.error':     'Error occurred',
    'status.success':   'Operation successful',

    // Roles
    'role.admin':        'Administrator',
    'role.doctor':       'Doctor',
    'role.receptionist': 'Receptionist',

    // Errors
    'err.load_failed':  'Failed to load data',
    'err.save_failed':  'Failed to save',
    'err.delete_failed':'Failed to delete',
    'err.required':     'This field is required',
    'err.invalid_email':'Invalid email address',
    'err.try_again':    'Try Again',
    'err.go_dashboard': 'Go to Dashboard',

    // Empty States
    'empty.no_data':    'No data found',
    'empty.start':      'Start by adding a new item',

    // Date / Time
    'date.today':       'Today',
    'date.yesterday':   'Yesterday',
    'date.years':       'years',
    'date.months':      'months',

    // Language toggle
    'lang.switch':      'عربي',
    'lang.current':     'English',
  }
};
