
/* =========================
   🌐 i18n (AR/EN) — Ward POS
   - Default: Arabic (RTL)
   - Optional: English (LTR)
   - Translates:
     * Text nodes that match dictionary keys
     * placeholder/title/aria-label attributes
   ========================= */
(function(){
  if(window.I18N) return;

  const ARABIC_RE = /[\u0600-\u06FF]/;
  const norm = (s)=>String(s??'').replace(/\s+/g,' ').trim();

  const state = {
    lang: 'ar',
    en: {"% ربح":"% Profit","+ إضافة للفاتورة":"+ Add to invoice","+ زبون جديد":"+ New customer","+ منتج جديد":"+ New product","+ مورد جديد":"+ New supplier",". لا يتم رفع أي بيانات لأي سيرفر خارجي.":". No data is uploaded to any external server.","Cordova (يعمل فقط داخل APK)":"Cordova (works only inside the APK)","Digital Wallets":"Digital Wallets","Designed with ❤️ by":"Designed with ❤️ by","Excel (قيود)":"Excel (Journal)","Excel (ميزان)":"Excel (Trial Balance)","Net Flow":"Net Flow","Q":"Q","SYP)":"SYP)","Ward POS":"Ward POS","أسبوع":"Week","أسبوعي":"Weekly","أنا جاهز للمساعدة!":"I'm ready to help!","أهلاً بك في مركز ورد":"Welcome to Ward Center","إتمام البيع 💰":"Complete sale 💰","إجمالي الدائن":"Total credit","إجمالي الفاتورة:":"Invoice total:","إجمالي المدين":"Total debit","إجمالي دائن":"Total credit","إجمالي مدين":"Total debit","إغلاق":"Close","إغلاق ✕":"Close ✕","إغلاق القائمة":"Close menu","إغلاق النافذة":"Close window","إكراميات / هدايا":"Tips / Gifts","إلغاء":"Cancel","إلى":"To","إيجار وفواتير":"Rent & Bills","استرجاع":"Return","اسم المحل":"Shop name","اضغط هنا لمشاهدة شروحات الفيديو":"Tap here to watch video tutorials","الإجمالي:":"Total:","الاسم":"Name","الباركود":"Barcode","البيان":"Description","البيان / السبب":"Description / reason","التاريخ":"Date","التصنيف":"Category","التكلفة":"Cost","التكلفة $":"Cost $","الحساب":"Account","الدين الحالي (علينا):":"Current debt (we owe):","الدين الحالي:":"Current debt:","الرئيسية":"Home","الرصيد":"Balance","الرصيد:":"Balance:","الزبون:":"Customer:","السيولة":"Cashflow","الصرف":"Rate","العدد":"Qty","العملة":"Currency","الفارق":"Difference","الفترة":"Period","الفواتير":"Invoices","القيمة الحالية (كاش + بضاعة + ديون لنا - ديون علينا)":"Current value (cash + inventory + receivables - payables)","الكل":"All","الكمية":"Quantity","المادة":"Item","المبلغ":"Amount","المبلغ الصافي (الرصيد)":"Net amount (balance)","المبلغ المدفوع":"Paid amount","المبلغ المدفوع ($)":"Paid amount ($)","المبلغ المراد تصريفه":"Amount to exchange","المبلغ المستلم":"Received amount","المبيع":"Selling","المتبقي (دين):":"Remaining (debt):","المتبقي:":"Remaining:","المدفوع:":"Paid:","المرجع":"Reference","المطلوب (الإجمالي)":"Due (total)","المطور أسعد حسين (أبو آدم)":"Developer Asaad Hussein (Abu Adam)","المنتج":"Product","المورد":"Supplier","المورد:":"Supplier:","النتيجة (سيتم إضافتها للصندوق المقابل):":"Result (will be added to the corresponding cash box):","النوع":"Type","الوحدة":"Unit","الوقت":"Time","اليوم":"Today","باسورد المدير":"Admin password","باسورد الموظف":"Employee password","بالدولار الأمريكي ($)":"In US dollars ($)","بالليرة السورية (كاش محلي)":"In Syrian Pounds (local cash)","بحث":"Search","بحث داخل الحساب":"Search within account","بيع دولار 💵 ⬅️ شراء سوري":"Sell USD 💵 ⬅️ Buy SYP","بيع سوري ⬅️ شراء دولار 💵":"Sell SYP ⬅️ Buy USD 💵","تاريخ الفاتورة":"Invoice date","تحقق القيد":"Entry check","تحويل":"Transfer","تسجيل الدفعة وتخفيض الدين 💰":"Record payment & reduce debt 💰","تسجيل حركة":"Record transaction","تسعير ثابت بالليرة السورية":"Fixed pricing in Syrian Pounds","تواصل واتساب مع المطور":"WhatsApp the developer","جاري الاتصال...":"Connecting...","جاري التحليل...":"Analyzing...","جاري تحميل مركز ورد...":"Loading Ward Center...","جملة $":"Wholesale $","حد النقص":"Low stock limit","حفظ البيانات 💾":"Save data 💾","حفظ التعديلات ✅":"Save changes ✅","حفظ الفاتورة ✅":"Save invoice ✅","خيارات":"Options","دائن":"Credit","دخل":"Income","دخل إضافي":"Extra income","دخول 🚀":"Login 🚀","دزينة":"Dozen","دفتر الأستاذ":"Ledger","دفتر الأستاذ المحاسبي":"Accounting ledger","دليل الأسئلة الشائعة (FAQ)":"FAQ guide","دمشق - شارع الثورة":"Damascus - Al-Thawra Street","دولار (أساسي)":"USD (base)","ديون علينا":"Payables","ديون لنا":"Receivables","رواتب موظفين":"Employee salaries","سجل دخولك يا غالي":"Please sign in","سجل حركة الصندوق":"Cash log","سنة":"Year","سنوي":"Yearly","شحن رصيد للمحفظة؟":"Top up a wallet?","شروحات الفيديو":"Video tutorials","صندوق الدولار الأمريكي 💵":"US Dollar cash box 💵","صندوق الليرة السورية":"Syrian Pound cash box","صندوق المحل (الدرج)":"Shop cash (drawer)","صندوق والمالية":"Cash & finance","صافي الربح":"Net profit","صافي السيولة للفترة (Net Flow)":"Net flow for the period","ضبط رصيد الصناديق يدوياً":"Adjust cash balances manually","ضياع":"Loss","عرض التقرير 📄":"View report 📄","عمل جرد؟":"Do inventory count?","عمل جرد":"Inventory count","عملات":"Currencies","قيمة الدفعة":"Payment amount","قيمة المربح":"Profit amount","قبل الخروج، هل تريد أخذ نسخة احتياطية الآن؟":"Before exiting, do you want to make a backup now?","كاش":"Cash","كاش دولار":"Cash (USD)","كرتونة":"Carton","كشف حساب؟":"Statement?","كيف أبيع بسعر الجملة؟":"How do I sell at wholesale price?","كيف أعمل خصم؟":"How do I apply a discount?","كيف أعلق فاتورة؟":"How do I hold an invoice?","كيف أعمل جرد؟":"How do I do inventory count?","كيف أعمل مصروف؟":"How do I record an expense?","كيف أعمل تصريف عملة؟":"How do I exchange currency?","كيف أعمل قبض دين؟":"How do I collect a debt?","لإعادة التفعيل والكتابة: تواصل مع المطوّر أو أدخل كود التفعيل":"To re-enable editing: contact the developer or enter the activation code","لا تُظهر مرة ثانية":"Don't show again","لا يمكن الإضافة/التعديل إلا بعد التفعيل.":"You can't add/edit until activated.","لتر":"Liter","لنا":"Owed to us","للموردين (علينا)":"Suppliers (we owe)","ليرة سورية":"Syrian Pounds","ليرة سورية (SYP)":"Syrian Pound (SYP)","مدير النظام 👑":"System admin 👑","مدين":"Debit","متابعة بوضع القراءة فقط 👁️":"Continue in read-only mode 👁️","مثال: دمشق - شارع الثورة":"Example: Damascus - Al-Thawra Street","مثال: مركز ورد":"Example: Ward Center","مثال: 3":"Example: 3","مثال: فاتورة كهرباء، أجرة محل...":"Example: Electricity bill, rent...","مبيعات":"Sales","مبيعات اليوم":"Today's sales","ميزان المراجعة":"Trial balance","مخصص":"Custom","مسح":"Clear","مسح الكميات؟":"Clear quantities?","مسحوبات شخصية":"Owner withdrawals","مساعد":"Assistant","مصروف":"Expense","مصروف عام / نثريات":"General expense / petty cash","مفعل":"Enabled","مفرق $":"Retail $","موظف مبيعات 👤":"Sales employee 👤","نسبة الربح %":"Profit rate %","نوع العملية":"Transaction type","نشر التطبيق":"Share the app","نقطة البيع":"Point of sale","نواقص":"Low stock","نعم!":"Yes!","نثريات":"Petty cash","واحد":"One","وارد (+)":"In (+)","وارد":"In","واتساب المطور":"Developer WhatsApp","واتساب":"WhatsApp","وزن":"Weight","يومي":"Daily","************************":"************************","* يرجى تحويل ما يعادل القيمة بالليرة السورية":"* Please transfer the equivalent amount in Syrian Pounds","(أو ترسله للواتساب)":"(or send it to WhatsApp)","(اضغط للعرض):":"(tap to view):","(اقتباس):":"(quote):","-":"-","0":"0","0 $":"$0","1. اختر نوع الاشتراك:":"1. Choose a subscription plan:","2. ادفع عبر تطبيق شام كاش:":"2. Pay via Sham Cash:","3. أرسل المعرف للإدارة واستلم الكود:":"3. Send the ID to support and receive the code:","AI_Agent.init();":"AI_Agent.init();","Abu Adam":"Abu Adam","END:VEVENT":"END:VEVENT","OFFLINE-FIRST":"OFFLINE-FIRST","BEGIN:VEVENT":"BEGIN:VEVENT","SYP":"SYP","Version 46.5 Pro":"Version 46.5 Pro","🔐 سجل دخولك يا غالي":"🔐 Please sign in","🏠":"🏠","🛒":"🛒","كاشير":"Cashier","📦":"📦","مخزون":"Stock","📈":"📈","🚚":"🚚","موردين":"Suppliers","👥":"👥","زبائن":"Customers","📝":"📝","✅ فهمت، لا تظهر هذه النافذة مرة أخرى":"✅ Got it, don't show this again","✅ مفعل":"✅ Activated","✅ تأكيد الدفع":"✅ Confirm payment","✅ تأكيد القبض":"✅ Confirm collection","✅ تنفيذ التحويل":"✅ Execute exchange","✅ تنفيذ العملية":"✅ Execute","🌍 الدولة / العملة المحلية":"🌍 Country / Local currency","🌍 دولة التشغيل":"🌍 Operating country","👁️ معاينة":"👁️ Preview","👁️ معاينة الفاتورة":"👁️ Preview invoice","👤 الزبون":"👤 Customer","👤 المصدر / الوجهة":"👤 Source / Destination","👥 الديون والعملاء":"👥 Debts & customers","👑 الملكي (أسود وذهبي)":"👑 Royal (black & gold)","👑 دفتر الأستاذ":"👑 Ledger","👑 دفتر الأستاذ المحاسبي":"👑 Accounting ledger","⚖️ ميزان المراجعة":"⚖️ Trial balance","⚙️ إعدادات النظام":"⚙️ System settings","⚙️":"⚙️","🛠️":"🛠️","🛠️ أدوات النظام":"🛠️ System tools","🛒 السلة":"🛒 Cart","🛒 الكاشير ونقطة البيع":"🛒 Cashier & POS","🛒 إنهاء عملية البيع":"🛒 Checkout","🧾 القيود اليومية":"🧾 Journal","🧾 معاينة الفاتورة":"🧾 Invoice preview","📚 دفتر الأستاذ":"📚 Ledger","📜 حقوق الملكية الفكرية":"📜 Intellectual property","📡 رادار الديون (Risk Radar)":"📡 Debt radar (Risk Radar)","📢 نشر التطبيق":"📢 Share the app","📥 استرداد بيانات":"📥 Restore data","📥 حفظ نسخة بالجهاز (اسم تلقائي)":"📥 Save device backup (auto name)","📥 تعليق":"📥 Hold","📤 تصدير":"📤 Export","📱 أرصدة المحافظ الرقمية":"📱 Digital wallet balances","📱 المحافظ الإلكترونية":"📱 Digital wallets","📦 المخزون والجرد":"📦 Stock & inventory","📦 المواد الناقصة":"📦 Low stock items","📦 حركة المواد (جرد الفترة)":"📦 Item movement (period inventory)","📷 السكانر الذكي (Native + ZXing Hybrid)":"📷 Smart scanner (Native + ZXing Hybrid)","📷":"📷","📷 وجه الكاميرا نحو الباركود":"📷 Point the camera at the barcode","📺":"📺","📺 اضغط هنا لمشاهدة شروحات الفيديو":"📺 Tap to watch tutorials","📅 تقرير (Z-Report)":"📅 Z-Report","📄 حفظ PDF":"📄 Save PDF","📄 تقرير (Z-Report)":"📄 Z-Report","🔥 الأكثر مبيعاً اليوم":"🔥 Top sellers today","💓 نبض المبيعات":"💓 Sales pulse","💰 صندوق المحل (الدرج)":"💰 Shop cash (drawer)","💰 استلام إلى صندوق":"💰 Receive into cash box","💰 الدفع من صندوق":"💰 Pay from cash box","💵 قبض دفعة مالية":"💵 Collect payment","💵":"💵","💵 عملة المبلغ":"💵 Amount currency","💵 عملة الدفع (الواصل)":"💵 Payment currency (received)","💸":"💸","💸 تسديد دفعة للمورد":"💸 Pay supplier","💸 مصروف":"💸 Expense","💸 مصروف عام / نثريات":"💸 General expense / petty cash","💎 سكور المحل (Business Score)":"💎 Business Score","🖨️ طباعة باركود؟":"🖨️ Print a barcode?","🖨️":"🖨️","⏰ ساعات الذروة (Activity)":"⏰ Peak hours (Activity)","⏳":"⏳","⏳ انتهت فترة التجربة":"⏳ Trial ended","⏳ طلبات معلقة":"⏳ Held orders","⛔ وصلنا هنا = الفترة انتهت = تفعيل وضع القراءة فقط ⛔":"⛔ Trial expired = enabling read-only mode ⛔","⛔":"⛔","⛔ يعمل بدون إنترنت. لا يتم رفع أي بيانات لأي سيرفر خارجي.":"⛔ Works offline. No data is uploaded to any external server.","⏳ انتهت فترة التجربة (اضغط هنا للتفعيل)":"⏳ Trial ended (tap here to activate)","الأكثر توفيراً":"Best value","الأكثر مبيعاً اليوم":"Top sellers today","الأمان والنسخ":"Security & backups","الأرقام تختلف عن الواقع؟":"Numbers don't match reality?","أدوات النظام":"System tools","أدخل كود التفعيل هنا":"Enter activation code here","أدخل كود التفعيل:":"Enter activation code:","أدخل كود التفعيل":"Enter activation code","أدخل المعرف للإدارة واستلم الكود:":"Send the ID to support and get the code:","All Rights Reserved © 2025.":"All Rights Reserved © 2025.","FAQ":"FAQ","📂 استرداد بيانات":"📂 Restore data","📈 نسبة الربح %":"📈 Profit rate %","📝 جرد":"📝 Inventory count","📝 سجل حركة الصندوق":"📝 Cash log","📥 استيراد":"📥 Import","📦 بطاقة مادة":"📦 Item card","🔄 تصريف عملة":"🔄 Currency exchange","🔄 تصريف عملة (داخلي)":"🔄 Currency exchange (internal)","🔐 الأمان":"🔐 Security","🔐 مركز ورد للاتصالات":"🔐 Ward activation center","🔒 تسجيل خروج":"🔒 Log out","🔕 صامت":"🔕 Silent","🚀 تخطي وبدء العمل الآن":"🚀 Skip and start now","🛠️ ضبط رصيد الصناديق يدوياً":"🛠️ Adjust cash balances manually","🛡️ الأمان والنسخ":"🛡️ Security & backups","🛡️ المناعة المالية (Capital Growth)":"🛡️ Capital Growth","🛡️ سياسة الخصوصية والأمان":"🛡️ Privacy & security policy","🤖 المساعد الذكي":"🤖 AI Assistant","💬 واتساب":"💬 WhatsApp","💰 الصندوق والمالية":"💰 Cash & finance","💡 مركز المساعدة":"💡 Help center","🍰 توزيع الأصناف":"🍰 Category breakdown","🎁 حسم (خصم مباشر)":"🎁 Discount (direct)","🎨 مظهر التطبيق":"🎨 App theme","🏢 بيانات المتجر":"🏢 Store info","🏢 جملة":"🏢 Wholesale","👤 مفرق":"👤 Retail","🌍 عملة العملية":"🌍 Transaction currency","🌲 الزمردي (أخضر وفضي)":"🌲 Emerald (green & silver)","✅ تفعيل لمدة سنة":"✅ 1-year activation","✅ تفعيل مدى الحياة":"✅ Lifetime activation","❌ غير مفعل":"❌ Not activated","💰 اشتراك لمدة سنة":"💰 1-year subscription","💰 اشتراك مدى الحياة":"💰 Lifetime subscription","⭐ الأفضل":"⭐ Best","📌 معرّف الجهاز:":"📌 Device ID:","📌 معرف جهازك":"📌 Your device ID","📌 معرف الجهاز":"📌 Device ID","📌 يرجى اختيار الدولة":"📌 Please choose a country","النسخة للقراءة فقط":"Read-only version","التطبيق الآن بوضع القراءة فقط":"The app is now in read-only mode","انتهت فترة التجربة المجانية (48 ساعة).":"The free trial (48 hours) has ended.","⚠️ تم تفعيل وضع القراءة فقط بسبب انتهاء الفترة.":"⚠️ Read-only mode has been enabled because the trial ended.","رمز التسجيل":"Registration code","كود التفعيل":"Activation code","تفعيل النظام":"Activate the system","يرجى التواصل مع المطور لتفعيل النظام.":"Please contact the developer to activate the system.","📱 رقم المطور:":"📱 Developer phone:","📱 رقم المطور":"📱 Developer phone","إرسال واتساب":"Send WhatsApp","تم التواصل":"Contacted","✅ تأكيد":"✅ Confirm","استمرار":"Continue","س: كيف أعدل سعر مادة؟":"Q: How do I edit an item's price?","ج: اذهب للمخزون واضغط زر القلم \"✏️\".":"A: Go to Stock and tap the pencil \"✏️\".","س: كيف أعلق فاتورة وأكملها لاحقاً؟":"Q: How do I hold an invoice and complete it later?","ج: في صفحة الكاشير اضغط زر \"تعليق\".":"A: In the cashier screen, tap \"Hold\".","س: كيف أعمل خصم؟":"Q: How do I apply a discount?","ج: داخل الفاتورة اضغط \"حسم\" وأدخل القيمة.":"A: Inside the invoice, tap \"Discount\" and enter the amount.","س: كيف أبيع بسعر الجملة؟":"Q: How do I sell at wholesale price?","ج: من زر \"سعر\" اختر \"جملة\" بدل \"مفرق\".":"A: From the \"Price\" button, choose \"Wholesale\" instead of \"Retail\".","س: كيف أسجل مصروف؟":"Q: How do I record an expense?","ج: من الرئيسية اختر \"مصروف\" وأدخل التفاصيل.":"A: From Home, choose \"Expense\" and enter the details.","س: كيف أسجل دخل إضافي؟":"Q: How do I record extra income?","ج: من الرئيسية اختر \"دخل\" ثم \"دخل إضافي\".":"A: From Home, choose \"Income\" then \"Extra income\".","س: كيف أعمل تصريف عملة؟":"Q: How do I exchange currency?","ج: من \"تصريف عملة\" أدخل المبلغ واختر الاتجاه ثم نفّذ.":"A: From \"Currency exchange\", enter the amount, choose direction, then execute.","س: كيف أقبض دين من زبون؟":"Q: How do I collect a customer's debt?","ج: افتح حساب الزبون واضغط \"قبض دفعة\".":"A: Open the customer account and tap \"Collect payment\".","س: كيف أسدد دين لمورد؟":"Q: How do I pay a supplier debt?","ج: افتح حساب المورد واضغط \"تسديد دفعة\".":"A: Open the supplier account and tap \"Pay\".","س: كيف أعمل كشف حساب؟":"Q: How do I view a statement?","ج: افتح الزبون/المورد ثم اضغط \"كشف حساب\".":"A: Open the customer/supplier and tap \"Statement\".","س: كيف أعمل جرد أو أعدّل الكميات؟":"Q: How do I do inventory count or edit quantities?","ج: من المخزون اختر \"جرد\" لتحديث الكميات.":"A: From Stock, choose \"Inventory count\" to update quantities.","س: الأرقام تختلف عن الواقع؟":"Q: The numbers don't match reality?","ج: راجع (سجل حركة الصندوق) وتأكد من التصريف والدفعات.":"A: Check the cash log and verify exchanges and payments.","س: شحن رصيد للمحفظة؟":"Q: Top up a wallet?","ج: من السيولة اختر المحفظة ثم \"وارد (+)\".":"A: From Cashflow, choose the wallet then \"In (+)\".","س: ضياع/عجز بالصندوق؟":"Q: Loss/shortage in the cash box?","ج: سجل \"مصروف\" بسبب ضياع، أو \"دخل\" إن كان زيادة.":"A: Record an \"Expense\" for a shortage, or \"Income\" if there's extra.","* حماية بيانات العملاء":"* Protect customer data","* حماية التطبيق من النسخ والسرقة":"* Protect the app from copying and piracy","* تفعيل و قفل النظام":"* Activate and lock the system","جميع الحقوق محفوظة © 2025.":"All rights reserved © 2025.","معرّف الجهاز":"Device ID","معرّف الجهاز:":"Device ID:","السعر:":"Price:","سعر":"Price","سعر البيع":"Sale price","سعر الشراء":"Purchase price","الربح":"Profit","المجموع":"Total","تفاصيل":"Details","ملاحظات":"Notes","ملاحظة":"Note","الوصف":"Description","متجر":"Store","العنوان":"Address","الهاتف":"Phone","حفظ":"Save","تعديل":"Edit","إضافة":"Add","حذف":"Delete","موافق":"OK","لا":"No","نعم":"Yes","اللغة (Language)":"Language","العربية (AR)":"Arabic (AR)","English (EN)":"English (EN)","🇦🇪 الإمارات (د.إ)":"🇦🇪 UAE (AED)","🇸🇦 السعودية (ر.س)":"🇸🇦 Saudi Arabia (SAR)","🇯🇴 الأردن (د.أ)":"🇯🇴 Jordan (JOD)","🇱🇧 لبنان (ل.ل)":"🇱🇧 Lebanon (LBP)","🇹🇷 تركيا (ل.ت)":"🇹🇷 Turkey (TRY)","🇮🇶 العراق (د.ع)":"🇮🇶 Iraq (IQD)","🇪🇬 مصر (ج.م)":"🇪🇬 Egypt (EGP)","🇶🇦 قطر (ر.ق)":"🇶🇦 Qatar (QAR)","🇰🇼 الكويت (د.ك)":"🇰🇼 Kuwait (KWD)","🇧🇭 البحرين (د.ب)":"🇧🇭 Bahrain (BHD)","🇴🇲 عمان (ر.ع)":"🇴🇲 Oman (OMR)","🇾🇪 اليمن (ر.ي)":"🇾🇪 Yemen (YER)","🇩🇿 الجزائر (د.ج)":"🇩🇿 Algeria (DZD)","🇹🇳 تونس (د.ت)":"🇹🇳 Tunisia (TND)","🇲🇦 المغرب (د.م)":"🇲🇦 Morocco (MAD)","🇱🇾 ليبيا (د.ل)":"🇱🇾 Libya (LYD)","🇸🇩 السودان (ج.س)":"🇸🇩 Sudan (SDG)","🇺🇸 دولار فقط":"🇺🇸 USD only","تم تطوير وبرمجة هذا النظام بواسطة":"This system was developed and programmed by","ج:":"A:","ج: استخدم \"ضبط رصيد الصناديق يدوياً\" من الرئيسية.":"A: Use \"Adjust cash balances manually\" from Home.","ج: اضغط \"📜 كشف\" بجانب اسم الزبون.":"A: Tap \"📜 Statement\" next to the customer's name.","ج: اضغط \"📝 جرد\"، عدل الكميات، ثم \"حفظ الفروقات\".":"A: Tap \"📝 Inventory\", edit quantities, then \"Save differences\".","ج: اضغط أيقونة الطابعة \"🖨️\" بجانب المادة.":"A: Tap the printer icon \"🖨️\" next to the item.","ج: اضغط زر \"💸 مصروف\" واختر النوع (عام، رواتب...).":"A: Tap \"💸 Expense\" and choose the type (general, salaries, ...).","ج: اضغط زر \"📥 شحن\" داخل كرت المحفظة.":"A: Tap \"📥 Top up\" inside the wallet card.","ج: اضغط زر \"🔄 تصريف عملة\" بجانب رصيد الصندوق.":"A: Tap \"🔄 Currency exchange\" next to the cash box balance.","ج: المدير (1234)، الموظف (0000).":"A: Admin (1234), employee (0000).","ج: ضع النسبة في حقل \"% الربح\" عند التحويل.":"A: Enter the rate in the \"% Profit\" field when exchanging.","ج: عند \"إتمام البيع\"، اكتب القيمة في حقل \"حسم/خصم\".":"A: At checkout, enter the value in the \"Discount\" field.","ج: من شاشة الكاشير، اضغط زر \"🏢 جملة\" بالأعلى.":"A: In the cashier screen, tap \"🏢 Wholesale\" at the top.","ج: من قسم الزبائن، اضغط \"💵 قبض\".":"A: In Customers, tap \"💵 Collect\".","دفع بالدولار ($)":"Pay in USD ($)","دفع بالليرة (SYP)":"Pay in SYP","دفع:":"Paid:","دفعة للمورد":"Supplier payment","دفعات":"Payments","دفعات معلقة":"Held payments","دفتر الأستاذ (Ledger)":"Ledger","دولار أمريكي (USD)":"US Dollar (USD)","ديون":"Debts","س: كيف أعمل حسم/خصم؟":"Q: How do I apply a discount?","س: كيف أعمل جرد للمخزون؟":"Q: How do I do inventory inventory count?","س: كيف أعمل كشف حساب للزبون؟":"Q: How do I view a customer statement?","س: كيف أطبع باركود؟":"Q: How do I print a barcode?","س: كيف أشحن محفظة؟":"Q: How do I top up a wallet?","س: كيف أصرف عملة؟":"Q: How do I exchange currency?","س: كيف أفعل كلمة مرور؟":"Q: How do I enable passwords?","س: كيف أحدد نسبة ربح تلقائية؟":"Q: How do I set an automatic profit rate?","س: كيف أعمل حسم / خصم؟":"Q: How do I apply a discount?","س: كيف أقبض دين؟":"Q: How do I collect a debt?","س: دفع/قبض دين؟":"Q: Pay/collect a debt?","س: تصريف عملة؟":"Q: Currency exchange?","س: تعليق فاتورة؟":"Q: Hold an invoice?","س: شحن محفظة؟":"Q: Top up a wallet?","س: طباعة باركود؟":"Q: Print a barcode?","س: كشف حساب؟":"Q: Statement?","س: مصروف؟":"Q: Expense?","س: نسبة ربح تلقائية؟":"Q: Automatic profit rate?","س: كلمة مرور؟":"Q: Password?","س: جرد مخزون؟":"Q: Inventory count?","س: حسم / خصم؟":"Q: Discount?","س: بيع جملة؟":"Q: Wholesale selling?","س: قبض دين؟":"Q: Collect debt?","س: أرقام مختلفة؟":"Q: Different numbers?","س:":"Q:","سائر":"Other","صندوق دولار":"USD cash box","صندوق ليرة":"SYP cash box","صندوق":"Cash box","فترة":"Period","فاتورة":"Invoice","فاتورة مبيعات":"Sales invoice","فاتورة شراء":"Purchase invoice","قفل التعديل":"Lock editing","قفل وفتح التعديل":"Lock/unlock editing","كلمات مرور":"Passwords","كيلو":"Kg","ماذا تقدم؟":"What does it offer?","ماذا يقدم التطبيق؟":"What does the app offer?","ملاحظات (اختياري)":"Notes (optional)","مورد":"Supplier","موقعنا":"Our location","ميزة OFFLINE-FIRST":"OFFLINE-FIRST feature","ميزان":"Balance","نواقص المخزون":"Stock shortages","هاتف":"Phone","يحتاج تفعيل":"Activation required","يعاني من انتهاء الفترة":"Trial expired","يوم":"Day","يومية":"Daily","دفع بالليرة السورية (ل.س)":"Pay in Syrian Pounds (SYP)","دفعة مالية":"Payment","دولار أمريكي ($)":"US Dollar ($)","رأس المال الأساسي":"Base capital","ربح تقديري:":"Estimated profit:","رصيد دولار":"USD balance","رصيد ليرة":"SYP balance","رقم الفاتورة الورقية (المرجع)":"Paper invoice number (reference)","زبون نقدي (كاش)":"Cash customer","س: تسجيل مصروف؟":"Q: Record an expense?","س: تعديل مادة؟":"Q: Edit an item?","س: حساب أرباح التحويل؟":"Q: Calculate exchange profit?","س: عمل جرد؟":"Q: Do inventory count?","س: كيف أعلق فاتورة؟":"Q: How do I hold an invoice?","س: نسيت الباسورد؟":"Q: I forgot the password?","س: هل تضيع البيانات بحذف التطبيق؟":"Q: Will data be lost if I delete the app?","سداد موردين":"Pay suppliers","سعر الصرف المعتمد":"Applied exchange rate","سوريا (ل.س)":"Syria (SYP)","شراء":"Purchase","شراء:":"Purchase:","شعار المحل (اللوجو)":"Shop logo","شهر":"Month","شهري":"Monthly","صادر (-)":"Out (-)","صورة":"Image","ع":"@","علبة":"Box","على الزبائن (لنا)":"From customers (owed to us)","عليه (مدين)":"Owes (debit)","عملية محفظة":"Wallet transaction","عنوان المحل":"Shop address","فلتر نوع الحركة":"Transaction type filter","فيسبوك (فيديو)":"Facebook (video)","قبض ديون":"Collect debts","قطعة":"Piece","كغ":"kg","كود":"Code","لنبدأ بداية صحيحة، ننصحك بالاطلاع على:":"To start correctly, we recommend reviewing:","له (دائن)":"Has (credit)","ليرة (عرض)":"SYP (display)","مبيعات:":"Sales:","مجموع":"Sum","محلياً فقط على جهازك":"Locally on your device only","مرتجع":"Return","مركز ورد":"Ward Center","مركز ورد للمحاسبة":"Ward Accounting","مركز ورد للمحاسبة | V26.4":"Ward Accounting | V26.4","قيمة البضاعة (للمخزون):":"Stock value (inventory):","تم اكتشاف سعر شراء جديد":"New purchase price detected","اختر طريقة اعتماد التكلفة للمخزون (بدون التأثير على دين المورد)":"Choose inventory costing (won't affect supplier debt)","طبّق نفس الاختيار على كل المواد":"Apply same choice to all items","تطبيق ✅":"Apply ✅","قديم":"Old","جديد":"New","متوسط":"Average","القديم":"Old","الجديد":"New","المتوسط":"Average","سعر جديد":"New price","الاختيار يؤثر على تقييم المخزون فقط، وليس على دين المورد.":"This choice affects inventory valuation only, not supplier debt.","مشتريات":"Purchases","ملاحظات أسفل الفاتورة":"Notes under the invoice","من":"From","نحترم خصوصيتك بقدسية تامة. هذا التطبيق يعمل بتقنية":"We respect your privacy completely. This app uses","نظامك المحاسبي الاحترافي، يعمل بدون إنترنت.":"Your professional accounting system — works offline.","هاتف المحل":"Shop phone","وجه الكاميرا نحو الباركود":"Point the camera at the barcode","يعرض الكميات المباعة والواردة حسب الفلتر أعلاه":"Shows sold and incoming quantities based on the filter above","ℹ️ حول التطبيق":"ℹ️ About the app","⏬ تصغير النافذة":"⏬ Minimize window","⚓ البحري (كحلي وذهبي)":"⚓ Navy (navy & gold)","✅ العرض بالليرة":"✅ Show in SYP","✅ حفظ وتوثيق":"✅ Save & archive","✅ مكتبات محلية (ضع الملفات داخل مجلد /libs بنفس الأسماء)":"✅ Local libraries (place files in /libs with the same names)","✅ نسخة أوفلاين (JS واحد)":"✅ Offline version (single JS)","❌ حذف الشعار":"❌ Remove logo","❓ الدليل الشامل (اضغط للعرض):":"❓ Full guide (tap to view):","❓ المساعدة والشروحات":"❓ Help & tutorials","❓ دليل الأسئلة الشائعة (FAQ)":"❓ FAQ guide","➕ محفظة جديدة":"➕ New wallet","⬇️ Excel (قيود)":"⬇️ Excel (Journal)","⬇️ Excel (ميزان)":"⬇️ Excel (Trial Balance)","🇱?? لبنان (ل.ل)":"🇱🇧 Lebanon (LBP)","أدخل رأس المال":"Enter capital","ابحث أو اكتب اسم جديد...":"Search or type a new name...","اختر أو اكتب..":"Choose or type..","اسم المنتج (اكتب 3 حروف للبحث...)":"Product name (type 3 letters to search...)","اسم المنتج...":"Product name...","المبلغ المدفوع للمورد":"Amount paid to supplier","بحث بالمرجع / البيان / الزبون / المورد...":"Search by reference / description / customer / supplier...","رقم الفاتورة الأحمر...":"Red invoice number...","رقم، اسم...":"Number, name...","كلمة المرور":"Password","للفواتير":"For invoices","مثال: البضاعة المباعة لا ترد ولا تستبدل...":"Example: Sold goods are non-returnable...","مرجع / بيان...":"Reference / description..."},
    // Remember original values so we can restore Arabic perfectly
    origText: new WeakMap(),
    origAttr: new WeakMap(),
  };

  function tr(s){
    const key = norm(s);
    if(!key) return s;
    if(state.lang !== 'en') return s;
    return state.en[key] ?? s;
  }

  function setDir(){
    const html = document.documentElement;
    if(state.lang === 'en'){
      html.setAttribute('lang','en');
      html.setAttribute('dir','ltr');
      document.body && document.body.classList.add('lang-en');
    }else{
      html.setAttribute('lang','ar');
      html.setAttribute('dir','rtl');
      document.body && document.body.classList.remove('lang-en');
    }
  }

  function apply(root=document){
    try{
      setDir();

      // 1) Text nodes (fast & safe)
      const walker = document.createTreeWalker(root.body || root, NodeFilter.SHOW_TEXT, {
        acceptNode(node){
          const p = node.parentNode;
          if(!p || p.nodeType !== 1) return NodeFilter.FILTER_REJECT;
          const tag = p.tagName ? p.tagName.toLowerCase() : '';
          if(tag === 'script' || tag === 'style' || tag === 'noscript') return NodeFilter.FILTER_REJECT;
          const txt = norm(node.nodeValue);
          if(!txt) return NodeFilter.FILTER_REJECT;
          // Only touch Arabic/known keys (avoid numbers)
          if(state.lang === 'en') {
            if(state.en[txt] || ARABIC_RE.test(txt)) return NodeFilter.FILTER_ACCEPT;
            return NodeFilter.FILTER_REJECT;
          }
          // In Arabic mode, restore anything we changed before
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const nodes = [];
      while(walker.nextNode()) nodes.push(walker.currentNode);

      nodes.forEach(node=>{
        const txt = norm(node.nodeValue);
        if(!txt) return;
        if(state.lang === 'en') {
          const translated = state.en[txt] ?? (ARABIC_RE.test(txt) ? (state.en[txt] ?? txt) : txt);
          if(translated !== txt){
            if(!state.origText.has(node)) state.origText.set(node, node.nodeValue);
            node.nodeValue = node.nodeValue.replace(txt, translated);
          }
        } else {
          const orig = state.origText.get(node);
          if(typeof orig === 'string') node.nodeValue = orig;
        }
      });

      // 2) Attributes (placeholder/title/aria-label)
      const attrTargets = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[aria-label]') : [];
      attrTargets.forEach(el=>{
        ['placeholder','title','aria-label'].forEach(attr=>{
          const val = el.getAttribute(attr);
          if(!val) return;
          const key = norm(val);
          if(!key) return;

          if(state.lang === 'en') {
            const translated = state.en[key];
            if(translated && translated !== key){
              let orig = state.origAttr.get(el);
              if(!orig) { orig = {}; state.origAttr.set(el, orig); }
              if(!(attr in orig)) orig[attr] = val;
              el.setAttribute(attr, translated);
            }
          } else {
            const orig = state.origAttr.get(el);
            if(orig && (attr in orig)) el.setAttribute(attr, orig[attr]);
          }
        });
      });

      // 3) Document title
      if(state.lang === 'en') {
        document.title = tr(document.title);
      } else {
        // leave as-is (title is Arabic by default)
      }
    }catch(e){}
  }

  
  let mo=null, moTimer=null;
  function startObserver(){
    try{
      if(mo) return;
      mo = new MutationObserver(()=>{
        if(state.lang !== 'en') return;
        if(moTimer) return;
        moTimer = setTimeout(()=>{ moTimer=null; apply(document); }, 60);
      });
      mo.observe(document.documentElement, {childList:true, subtree:true, characterData:true});
    }catch(e){}
  }
function init(){
    try{
      state.lang = (localStorage.getItem('ward_lang') || 'ar').toLowerCase() === 'en' ? 'en' : 'ar';
    }catch(e){ state.lang = 'ar'; }
    // Apply ASAP (after DOM exists)
    if(document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', ()=>apply(document));
    } else {
      apply(document);
    }
  }
    startObserver();

  window.I18N = {
    init,
    apply,
    tr,
    t: tr,
    setLang(lang, persist=true){
      state.lang = (String(lang||'ar').toLowerCase() === 'en') ? 'en' : 'ar';
      try{ if(persist) localStorage.setItem('ward_lang', state.lang); }catch(e){}
      apply(document);
    },
    getLang(){ return state.lang; },
  };
})();

/* Ward POS — split build (part 1/3) */
// AUDITED BUILD - 2025-12-28
// Version: V26.4


;
/* ===== crs/core/utils.js ===== */
// core/utils.js - shared helpers (generated rescue)
const Sound = {
    beep() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = "sine"; osc.frequency.value = 1200; gain.gain.value = 0.1;
            osc.start(); osc.stop(ctx.currentTime + 0.1);
        } catch(e) {}
    }
};

function showToast(msg) {
    try{ if(window.I18N && typeof I18N.tr==='function'){ msg = I18N.tr(msg); } }catch(e){}
    // ✅ Read-only guard: suppress misleading “success” toasts after blocked writes
    try {
        if (window.WARD_READONLY && window.__WARD_LAST_SAVE_BLOCKED) {
            const s = String(msg || "");
            const looksLikeSuccess = /^\s*✅/.test(s) || /تم\s+(الحفظ|تسجيل|تحديث|الإضافة|الحذف|الاسترجاع|الترحيل)/.test(s);
            if (looksLikeSuccess) return;
        }
    } catch(e) {}
    const d = document.createElement('div');
    d.style.cssText = "position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.9);color:#fff;padding:10px 25px;border-radius:25px;z-index:99999;font-size:0.95rem;box-shadow:0 4px 15px rgba(0,0,0,0.4);border:1px solid var(--primary);font-weight:bold;text-align:center";
    d.innerHTML = msg;
    document.body.appendChild(d);
    setTimeout(() => { d.style.opacity='0'; setTimeout(()=>d.remove(),300) }, 2500);
};

// ==========================================
// 🖼️ Image Viewer (fullscreen modal)
// - Used in Stock (tap image) and Cashier (long-press)
// ==========================================
const Viewer = window.Viewer || (window.Viewer = {
  open(src, title){
    try{ if(window.I18N && typeof I18N.tr==='function'){ title = I18N.tr(title||''); } }catch(e){}
    if(!src){ try{ showToast('⚠️ لا توجد صورة'); }catch(e){}; return; }
    const dlg = document.getElementById('imgViewer');
    const img = document.getElementById('imgViewerImg');
    const cap = document.getElementById('imgViewerCap');
    if(!dlg || !img){
      try{ window.open(src, '_blank'); }catch(e){}
      return;
    }
    const spin = document.getElementById('imgViewerSpin');
    // reset
    try{ img.onload = null; img.onerror = null; }catch(e){}
    try{ img.style.display = 'none'; }catch(e){}
    if (spin) spin.style.display = 'flex';
    if(cap) cap.textContent = title || '';

    // set a few safe defaults (no heavy processing)
    try{ img.decoding = 'async'; }catch(e){}
    try{ img.loading = 'eager'; }catch(e){}
    // clear previous src to help memory on large base64 images
    try{ img.removeAttribute('src'); }catch(e){}

    img.onload = () => {
      if (spin) spin.style.display = 'none';
      try{ img.style.display = 'block'; }catch(e){}
    };
    img.onerror = () => {
      if (spin) spin.style.display = 'none';
      try{ img.style.display = 'none'; }catch(e){}
      try{ showToast('⚠️ فشل تحميل الصورة'); }catch(e){}
    };

    // assign src after handlers
    img.src = src;
    try{ dlg.showModal(); }catch(e){ dlg.setAttribute('open',''); }
  },
  close(){
    const dlg = document.getElementById('imgViewer');
    if(dlg){ try{ dlg.close(); }catch(e){ dlg.removeAttribute('open'); } }
    // free memory (especially for base64 images)
    try{
      const img = document.getElementById('imgViewerImg');
      const spin = document.getElementById('imgViewerSpin');
      if (img) { img.onload = null; img.onerror = null; img.removeAttribute('src'); img.style.display = 'none'; }
      if (spin) spin.style.display = 'none';
    }catch(e){}
  }
});


// ✅ AI stub (prevents onclick errors if AI module not loaded yet)


// ✅ Helper: parse numbers safely (handles commas + Arabic digits)
function parseSafeNumber(val) {
    if (val === null || val === undefined) return NaN;
    let s = String(val).trim();
    if (!s) return NaN;

    // remove spaces and common separators
    s = s.replace(/[\s,\u066C\u060C_]/g, '');


    const map = {
        '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9',
        '۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'
    };
    s = s.replace(/[٠-٩۰-۹]/g, d => map[d] ?? d);

    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
}

const AI_Agent = window.AI_Agent || (window.AI_Agent = {
  isDragging: false,
  start(){ /* later */ }
});

;
/* ===== crs/core/crypto.js ===== */

const WardCrypto = {
    key: "ABU_ADAM_SECRET_2025",
    encrypt(text) {
        try {
            let result = "";
            for (let i = 0; i < text.length; i++) {
                result += String.fromCharCode(text.charCodeAt(i) ^ this.key.charCodeAt(i % this.key.length));
            }
            return btoa(unescape(encodeURIComponent(result)));
        } catch(e) { console.error("Encrypt Error", e); return ""; }
    },
    decrypt(encodedText) {
        try {
            const text = decodeURIComponent(escape(atob(encodedText)));
            let result = "";
            for (let i = 0; i < text.length; i++) {
                result += String.fromCharCode(text.charCodeAt(i) ^ this.key.charCodeAt(i % this.key.length));
            }
            return result;
        } catch (e) { 
            console.error("Decryption Error", e);
            return null; 
        }
    }
};
;
/* ===== crs/core/db.js ===== */
// ==========================================

// ==========================================
const WardDB = {
    dbName: 'Ward_Accountant_DB_V1',
    version: 1,
    db: null,

    async open() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                const stores = ['config', 'products', 'customers', 'suppliers', 'invoices', 'money', 'heldCarts'];
                stores.forEach(store => {
                    if (!db.objectStoreNames.contains(store)) {
                        const keyPath = store === 'invoices' ? 'no' : 'id';
                        db.createObjectStore(store, { keyPath: keyPath });
                    }
                });
            };

            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve(true);
            };

            request.onerror = (e) => reject(e.target.error);
        });
    },

    async saveAll(state) {
        if (!this.db) return;
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(
                    ['config', 'products', 'customers', 'suppliers', 'invoices', 'money', 'heldCarts'], 
                    'readwrite'
                );

                transaction.oncomplete = () => resolve(true);
                transaction.onabort = () => reject(transaction.error || new Error('Transaction aborted'));
                transaction.onerror = () => reject(transaction.error || new Error('Transaction error'));
const safeArray = (arr) => Array.isArray(arr) ? arr : [];

                const storeConfig = transaction.objectStore('config');
                const configToSave = state.config || { rate: 15000, cur: 'USD', nextInvNo: 1 };
                storeConfig.put({ id: 'main_config', ...configToSave });

                // 🧷 Snapshot (Atomic backup) داخل نفس المعاملة لضمان الاسترجاع عند أي فشل نادر
                // يحفظ آخر نسخة كاملة من الحالة، لا تؤثر على الأداء بشكل ملحوظ حتى مع 2000 منتج.
                try {
                    storeConfig.put({ id: '__snapshot__', ts: Date.now(), state: state });
                } catch(e) {
                    console.warn('Snapshot save skipped:', e);
                }

                const storeMoney = transaction.objectStore('money');
                const moneyToSave = state.money || { cashUSD: 0, cashLocal: 0, wallets: [] };
                storeMoney.put({ id: 'main_money', ...moneyToSave });

                const storeProd = transaction.objectStore('products');
                storeProd.clear(); 
                safeArray(state.products).forEach(p => storeProd.put(p));

                const storeCust = transaction.objectStore('customers');
                storeCust.clear();
                safeArray(state.customers).forEach(c => storeCust.put(c));

                const storeSup = transaction.objectStore('suppliers');
                storeSup.clear();
                safeArray(state.suppliers).forEach(s => storeSup.put(s));

                const storeInv = transaction.objectStore('invoices');
                storeInv.clear(); 
                safeArray(state.invoices).forEach(i => storeInv.put(i));

                const storeHeld = transaction.objectStore('heldCarts');
                storeHeld.clear();
                safeArray(state.heldCarts).forEach(h => storeHeld.put(h));

            } catch (err) {
                console.error("WardDB Transaction Error:", err);
                reject(err);
            }
        });
    },

    async loadAll() {
        if (!this.db) await this.open();
        
        const state = { 
            config: {}, products: [], customers: [], suppliers: [], invoices: [], money: {}, heldCarts: [] 
        };

        return new Promise(async (resolve, reject) => {
            try {
                const tx = this.db.transaction(
                    ['config', 'products', 'customers', 'suppliers', 'invoices', 'money', 'heldCarts'], 
                    'readonly'
                );

                const getAll = (storeName) => {
    return new Promise((res) => {
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => res(req.result);
        req.onerror = () => res([]); 
    });
};

const getOne = (storeName, key) => {
    return new Promise((res) => {
        const req = tx.objectStore(storeName).get(key);
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
    });
};


const [mainCfg, snapshotCfg, prods, custs, sups, invs, mainMoney, held] = await Promise.all([
    getOne('config', 'main_config'),
    getOne('config', '__snapshot__'),
    getAll('products'),
    getAll('customers'),
    getAll('suppliers'),
    getAll('invoices'),
    getOne('money', 'main_money'),
    getAll('heldCarts')
]);

state.config = (mainCfg ? { ...mainCfg } : { rate: 15000, cur: 'USD', nextInvNo: 1, shopName: 'مركز ورد', aiEnabled: true, logo: '', capital: 0 });
if(state.config.id) delete state.config.id;

state.money = (mainMoney ? { ...mainMoney } : { cashUSD: 0, cashLocal: 0, wallets: [] });
if(state.money.id) delete state.money.id;
if(!state.money.wallets) state.money.wallets = [];


// 🛟 Auto-Recovery: إذا بدت القاعدة فارغة بشكل غير متوقع (بعد تعطل/انقطاع أثناء حفظ سابق)
// نستخدم الـ snapshot المخزّن داخل config لاستعادة آخر حالة كاملة.
try {
    const snap = snapshotCfg && snapshotCfg.state ? snapshotCfg.state : null;
    const looksWiped = (!mainCfg || (prods||[]).length===0) && (custs||[]).length===0 && (sups||[]).length===0 && (invs||[]).length===0;
    if (snap && looksWiped && Array.isArray(snap.products) && snap.products.length > 0) {
        console.warn('WardDB: Detected empty DB, restoring from snapshot...');
        return resolve(snap);
    }
} catch(e) {
    console.warn('Snapshot recovery skipped:', e);
}

                state.products = prods || [];
                state.customers = custs || [];
                state.suppliers = sups || [];
                state.invoices = invs || []; 
                state.invoices.sort((a,b) => new Date(b.date) - new Date(a.date));
                state.heldCarts = held || [];

                resolve(state);

            } catch (e) {
                console.error("Load Error", e);
                resolve(state);
            }
        });
    }
};
;
/* ===== crs/core/data.js ===== */



const DB_NAME = 'Ward_Accountant_V46_Final';
window.DB_NAME = DB_NAME;

const Data = {
    state: { 
        config: { rate: 15000, cur: 'USD', nextInvNo: 1, shopName: 'مركز ورد', aiEnabled: true, logo: '', capital: 0 }, 
        products: [], 
        customers: [], 
        suppliers: [], 
        invoices: [], 
        heldCarts: [],
        money: { cashUSD: 0, cashLocal: 0, wallets: [] }
    },

    // ✅ Normalize numbers to prevent NaN in cash / exchange / invoices / wallets
    sanitizeState() {
        // --- config ---
        const cfg = this.state.config || (this.state.config = {});
        const r = parseSafeNumber(cfg.rate);
        cfg.rate = (Number.isFinite(r) && r > 0) ? r : 15000;

        // --- money (cash + wallets) ---
        const money = this.state.money || (this.state.money = { cashUSD: 0, cashLocal: 0, wallets: [] });
        const cu = parseSafeNumber(money.cashUSD);
        const cl = parseSafeNumber(money.cashLocal);
        money.cashUSD = Number.isFinite(cu) ? cu : 0;
        money.cashLocal = Number.isFinite(cl) ? cl : 0;
        if (!Array.isArray(money.wallets)) money.wallets = [];
        money.wallets.forEach(w => {
            const bu = parseSafeNumber(w.balUSD);
            const bl = parseSafeNumber(w.balLocal);
            w.balUSD = Number.isFinite(bu) ? bu : 0;
            w.balLocal = Number.isFinite(bl) ? bl : 0;
            if (!w.name) w.name = 'محفظة';
        });

	        // --- invoices counter ---
        const invs = Array.isArray(this.state.invoices) ? this.state.invoices : (this.state.invoices = []);
        let nextNo = parseSafeNumber(cfg.nextInvNo);
        if (!Number.isFinite(nextNo) || nextNo <= 0) {
            let maxNo = 0;
            invs.forEach(inv => {
                const n = parseSafeNumber(inv.no);
                if (Number.isFinite(n) && n > maxNo) maxNo = n;
            });
            nextNo = maxNo + 1;
        }
        cfg.nextInvNo = Math.floor(nextNo);

	        // --- per-type sequential numbers (expenses / movements / cash logs / wallets ...) ---
	        if (!cfg.seq || typeof cfg.seq !== 'object') cfg.seq = {};

			    const prefixes = ['EXP','INC','OVER','SHORT','DEP','ADJ','EXCH','TRF','W-SELL','W-BUY','CASH','CP','SP','RET'];
	        prefixes.forEach(p => {
	            if (!Number.isFinite(parseSafeNumber(cfg.seq[p]))) cfg.seq[p] = 0;
	        });


        const bd = this.state.buyDraft || (this.state.buyDraft = { items: [], note: '', updatedAt: 0 });
        if (!bd || typeof bd !== 'object') this.state.buyDraft = { items: [], note: '', updatedAt: 0 };
        if (!Array.isArray(this.state.buyDraft.items)) this.state.buyDraft.items = [];
        if (typeof this.state.buyDraft.note !== 'string') this.state.buyDraft.note = '';
        const up = parseSafeNumber(this.state.buyDraft.updatedAt);
        this.state.buyDraft.updatedAt = Number.isFinite(up) ? up : 0;
    },
    



    migrateSyrianCost() {
        try {
            const rateNow = (typeof App !== 'undefined' && typeof App.rate === 'function') ? App.rate() : (this.state?.config?.rate || 15000);
            let changed = false;


            if (Array.isArray(this.state?.products)) {
                for (const p of this.state.products) {
                    if (!p || !p.isSyrian) continue;

                    const c = parseSafeNumber(p.cost);
                    const cS = (p.costSYP != null) ? parseSafeNumber(p.costSYP) : NaN;

                    if (Number.isFinite(cS) && cS > 0) {
                        if (Number.isFinite(rateNow) && rateNow > 0) {
                            const newUSD = cS / rateNow;
                            if (!Number.isFinite(c) || c >= 1000) {
                                p.cost = App.round(newUSD);
                                changed = true;
                            }
                        }
                        continue;
                    }


                    if (Number.isFinite(c) && c >= 1000 && Number.isFinite(rateNow) && rateNow > 0) {
                        p.costSYP = Math.round(c);
                        p.cost = App.round(c / rateNow);
                        changed = true;
                    }
                }
            }


            if (Array.isArray(this.state?.invoices)) {
                for (const inv of this.state.invoices) {
                    if (!inv || !Array.isArray(inv.items)) continue;
                    const rInv = parseSafeNumber(inv.rateAtSale);
                    const rateInv = (Number.isFinite(rInv) && rInv > 0) ? rInv : rateNow;

                    for (const it of inv.items) {
                        if (!it || !it.isSyrian) continue;
                        const c = parseSafeNumber(it.cost);
                        const cS = (it.costSYP != null) ? parseSafeNumber(it.costSYP) : NaN;

                        if (Number.isFinite(cS) && cS > 0) {
                            if (Number.isFinite(rateInv) && rateInv > 0) {
                                it.cost = App.round(cS / rateInv);
                                changed = true;
                            }
                            continue;
                        }

                        if (Number.isFinite(c) && c >= 1000 && Number.isFinite(rateInv) && rateInv > 0) {
                            it.costSYP = Math.round(c);
                            it.cost = App.round(c / rateInv);
                            changed = true;
                        }
                    }
                }
            }

            if (changed) {

                try { this.save(); } catch(e) {}
            }
        } catch(e) {
            console.warn('migrateSyrianCost failed', e);
        }
    },


	    nextSeq(prefix) {
	        try {
	            const cfg = this.state.config || (this.state.config = {});
	            if (!cfg.seq || typeof cfg.seq !== 'object') cfg.seq = {};
	            const cur = parseSafeNumber(cfg.seq[prefix]);
	            const next = (Number.isFinite(cur) && cur >= 0) ? (Math.floor(cur) + 1) : 1;
	            cfg.seq[prefix] = next;
	            return `${prefix}-${String(next).padStart(6, '0')}`;
	        } catch(e) {

	            return `${prefix}-${Date.now().toString().slice(-6)}`;
	        }
	    },

async init() {
    try {
        console.log("🚀 Starting Ward System Initialization...");
        await WardDB.open();

        // 1) load state safely
        let loadedState = await WardDB.loadAll();
        if (!loadedState || typeof loadedState !== 'object') loadedState = {};

        // 2) normalize missing arrays/objects to prevent TypeError
        if (!Array.isArray(loadedState.products)) loadedState.products = [];
        if (!Array.isArray(loadedState.invoices)) loadedState.invoices = [];
        if (!Array.isArray(loadedState.customers)) loadedState.customers = [];
        if (!Array.isArray(loadedState.suppliers)) loadedState.suppliers = [];
        if (!loadedState.config || typeof loadedState.config !== 'object') loadedState.config = {};
        if (!loadedState.money || typeof loadedState.money !== 'object') loadedState.money = { cashUSD: 0, cashLocal: 0, wallets: [] };
        if (!Array.isArray(loadedState.money.wallets)) loadedState.money.wallets = [];
        if (!loadedState.buyDraft || typeof loadedState.buyDraft !== 'object') loadedState.buyDraft = { items: [], note: '', updatedAt: 0 };
        if (!Array.isArray(loadedState.buyDraft.items)) loadedState.buyDraft.items = [];

        // 3) migrate from old localStorage only if DB empty
        if (loadedState.products.length === 0 && loadedState.invoices.length === 0) {
            const oldData = localStorage.getItem(DB_NAME);
            if (oldData) {
                try {
                    const parsedOld = JSON.parse(oldData) || {};
                    this.state = { ...this.state, ...parsedOld };

                    // ensure defaults after merge
                    if (!Array.isArray(this.state.products)) this.state.products = [];
                    if (!Array.isArray(this.state.invoices)) this.state.invoices = [];
                    if (!this.state.config || typeof this.state.config !== 'object') this.state.config = {};
                    if (!this.state.money || typeof this.state.money !== 'object') this.state.money = { cashUSD: 0, cashLocal: 0, wallets: [] };
                    if (!Array.isArray(this.state.money.wallets)) this.state.money.wallets = [];

                    await this.save();
                } catch (e) {
                    console.warn("⚠️ Old localStorage data corrupted, ignoring.", e);
                    this.state = loadedState;
                }
            } else {
                this.state = loadedState;
            }
        } else {
            this.state = loadedState;
        }

        // 4) final defaults (super important)
        if (!Array.isArray(this.state.products)) this.state.products = [];
        if (!Array.isArray(this.state.invoices)) this.state.invoices = [];
        if (!this.state.config || typeof this.state.config !== 'object') this.state.config = {};
        if (!this.state.money || typeof this.state.money !== 'object') this.state.money = { cashUSD: 0, cashLocal: 0, wallets: [] };
        if (!Array.isArray(this.state.money.wallets)) this.state.money.wallets = [];
        if (!this.state.buyDraft || typeof this.state.buyDraft !== 'object') this.state.buyDraft = { items: [], note: '', updatedAt: 0 };
        if (!Array.isArray(this.state.buyDraft.items)) this.state.buyDraft.items = [];

        if (this.state.config.aiEnabled === undefined) this.state.config.aiEnabled = true;

        // ✅ Normalize numbers to prevent NaN in cash / exchange / invoices
        this.sanitizeState();


        if (typeof this.migrateSyrianCost === 'function') this.migrateSyrianCost();

        App.renderHeaderName();
        console.log("✅ Data Loaded. Ready!");

        setInterval(() => this.save(), 120000);
        App.refreshAll();

    } catch (e) {
        console.error("Data Init Fatal Error", e);
        alert("❌ خطأ في تحميل قاعدة البيانات. يرجى تحديث الصفحة.");
    }
},

    async save() { 
        try {
            const saveBtn = document.getElementById('btnSaveProd'); 
            if(saveBtn) saveBtn.textContent = 'جاري الحفظ...';

            // 🔒 Read-only mode: block any persistence to protect the business model
            if (window.Auth && Auth.isReadOnly) {
                window.__WARD_LAST_SAVE_BLOCKED = true;
                setTimeout(() => { window.__WARD_LAST_SAVE_BLOCKED = false; }, 1200);
                if(saveBtn) saveBtn.textContent = 'حفظ البيانات 💾';
                showToast('🔒 وضع القراءة فقط: يلزم التفعيل للحفظ');

                try {
                    if (window.Auth && typeof Auth.showActivationModal === 'function') {
                        const now2 = Date.now();
                        if (!Auth._lastActOpen || (now2 - Auth._lastActOpen) > 20000) {
                            Auth._lastActOpen = now2;
                            Auth.showActivationModal();
                        }
                    }
                } catch(e) {}


                // Best effort: reload state to undo in-memory mutations (throttled)
                const now = Date.now();
                if (!this._roReloadAt || (now - this._roReloadAt) > 5000) {
                    this._roReloadAt = now;
                    try {
                        const fresh = await WardDB.loadAll();
                        if (fresh && typeof fresh === 'object') {
                            this.state = fresh;
                            if (typeof this.sanitizeState === 'function') this.sanitizeState();
                            if (window.App && typeof App.refreshAll === 'function') App.refreshAll();
                        }
                    } catch(e) {}
                }

                return false;
            }
            
            await WardDB.saveAll(this.state);
            
            localStorage.setItem(DB_NAME + '_META', JSON.stringify({
                lastSave: App.getSysDate(),
                invCount: (this.state.invoices || []).length
            }));
            
            if(saveBtn) saveBtn.textContent = 'حفظ البيانات 💾';
            console.log("✅ Save Successful");

        } catch (e) {
            console.error("Save Error Details:", e);
            showToast(`⚠️ خطأ في الحفظ: ${e.name || 'غير معروف'}`);
        }
    },

    exportJardTemplate() {
        if (typeof XLSX === 'undefined') return alert('⚠️ مكتبة الإكسل غير محملة');

        const jardData = this.state.products.map(p => ({
            "رقم المادة": p.id,
            "الباركود": p.bar || '',
            "اسم المنتج": p.name,
            "التصنيف": p.cat || 'عام',
            "الكمية في النظام": p.qty,
            "العد الفعلي (يكتب يدوياً)": "" 
        }));

        const wb = XLSX.utils.book_new();


        const stockData = jardData;


        const invData = (this.state.invoices || []).map(inv => ({
            "رقم الفاتورة": inv.no,
            "التاريخ": inv.date,
            "الزبون": inv.customer || '',
            "الإجمالي": inv.total,
            "العملة": inv.cur || this.state.config.cur || 'USD'
        }));


        const money = this.state.money || { cashUSD: 0, cashLocal: 0, wallets: [] };
        const moneyData = [
            { "البند": "صندوق دولار", "القيمة": money.cashUSD },
            { "البند": "صندوق ليرة", "القيمة": money.cashLocal },
            ...(Array.isArray(money.wallets) ? money.wallets.map(w => ({
                "البند": `محفظة: ${w.name || 'محفظة'}`,
                "القيمة دولار": w.balUSD || 0,
                "القيمة ليرة": w.balLocal || 0
            })) : [])
        ];

        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(stockData), "جرد المخزون");
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(invData), "أرشيف الفواتير");
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(moneyData), "السيولة والمحافظ");

        const dateStr = App.getSysDate().slice(0,10);
        const suggested = `Ward_Report_${dateStr}.xlsx`;

        let fileName = prompt("📝 اسم ملف الإكسل:", suggested);
        if (fileName === null) return;

        fileName = fileName.trim();
        if (!fileName) {
            alert("⚠️ يجب كتابة اسم للملف!");
            return;
        }


        if (!fileName.toLowerCase().endsWith('.xlsx')) {
            fileName += '.xlsx';
        }

        XLSX.writeFile(wb, fileName);
        showToast('✅ تم تنزيل ملف الإكسل الشامل');
    },

    async cloudExport() {
        try {
            showToast('🔐 جاري تحضير وتشفير النسخة...');
            const dataStr = JSON.stringify(this.state);
            const encrypted = WardCrypto.encrypt(dataStr);
            const fileName = `Ward_Pro_Backup_${App.getSysDate().slice(0,10)}.ward`;
            const file = new File([encrypted], fileName, { type: 'text/plain' });

            try {
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    await navigator.share({ 
    files: [file], 
    title: fileName,
    text: `نسخة احتياطية لبرنامج ورد الذهبية:\n${fileName}`
});
                } else {
                    throw new Error("Sharing not supported");
                }
            } catch (shareError) {
                console.warn("Sharing failed, downloading instead...", shareError);
                window.__WARD_BACKUP_STARTED = true;

                this.downloadFile(encrypted, fileName);
}
        } catch (err) { 
            alert("حدث خطأ غير متوقع أثناء التصدير: " + err.message);
        }
    },

    downloadFile(content, fileName) {
    const blob = new Blob([content], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();

    // ✅ Track last backup time (helps exit-backup prompts)
    try {
        const isWardBackup = (String(fileName || '').toLowerCase().endsWith('.ward'));
        if (isWardBackup) {
            localStorage.setItem('ward_last_backup_ms', String(Date.now()));
        }
    } catch (e) {}

    showToast('✅ تم تنزيل ملف النسخة');

    // ✅ If user chose "backup then exit"
    try {
        if (window.__WARD_EXIT_AFTER_BACKUP) {
            window.__WARD_EXIT_AFTER_BACKUP = false;
            showToast('✅ تم حفظ النسخة. للتصغير استخدم زر الرئيسية.');
        }
    } catch (e) {}
},

    importFromExcel(input) {
        if (!input.files || !input.files[0]) return;
        if (typeof XLSX === 'undefined') { alert('⚠️ مكتبة الإكسل غير محملة!'); return; }

        if (!confirm('⚠️ هل أنت متأكد من استيراد المواد؟\nسيتم دمج المواد الجديدة مع المخزون الحالي.')) {
            input.value = ''; return;
        }

        const file = input.files[0];
        const reader = new FileReader();

        showToast('⏳ جاري قراءة الملف وتحليل البيانات...');

        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet);

                if (jsonData.length === 0) { alert('❌ الملف فارغ!'); return; }

                let successCount = 0;
                let updatedCount = 0;

                jsonData.forEach(row => {
                    const name = row['اسم المنتج'] || row['الاسم'] || row['Product Name'] || row['name'];
                    
                    if (name) { 
                        const bar = row['الباركود'] || row['Barcode'] || row['bar'] || '';
                        const cost = parseFloat(row['التكلفة'] || row['التكلفة ($)'] || row['Cost'] || 0);
                        const sell = parseFloat(row['مبيع مفرق'] || row['مبيع مفرق ($)'] || row['Sell'] || 0);
                        const sellWhole = parseFloat(row['مبيع جملة'] || row['مبيع جملة ($)'] || row['Wholesale'] || 0);
                        const qty = parseFloat(row['الكمية'] || row['الكمية الحالية'] || row['Qty'] || 0);
                        const cat = row['التصنيف'] || row['Category'] || '';
                        
                        const existingIdx = this.state.products.findIndex(p => p.name === name || (bar && p.bar === bar));

                        if (existingIdx > -1) {
                            this.state.products[existingIdx].qty += qty;
                            if(cost > 0) this.state.products[existingIdx].cost = cost;
                            if(sell > 0) this.state.products[existingIdx].sell = sell;
                            updatedCount++;
                        } else {
                            this.state.products.push({
                                id: 'IMP-' + Date.now() + Math.floor(Math.random() * 1000), 
                                name: name,
                                bar: bar.toString(), 
                                cat: cat,
                                cost: cost,
                                sell: sell,
                                sellWhole: sellWhole,
                                qty: qty,
                                minQty: 0,
                                unit: 'قطعة',
                                img: '' 
                            });
                            successCount++;
                        }
                    }
                });

                this.save();
                App.refreshAll();
                input.value = '';
                alert(`✅ تمت العملية بنجاح!\n\n🆕 مواد جديدة: ${successCount}\n🔄 مواد تم تحديثها: ${updatedCount}`);

            } catch (err) {
                console.error(err);
                alert('❌ حدث خطأ أثناء معالجة الملف. تأكد من الصيغة.');
            }
        };
        reader.readAsArrayBuffer(file);
    },


    restore(input) {
        if (!input || !input.files || !input.files[0]) return;
        const file = input.files[0];

        const KEY_FALLBACK = "ABU_ADAM_SECRET_2025";

        const tryParseJSON = (t) => { try { return JSON.parse(t); } catch { return null; } };

        const tryExtractJSON = (t) => {
            const m1 = t.match(/\{[\s\S]*\}$/);
            if (m1) { const j = tryParseJSON(m1[0]); if (j) return j; }
            const m2 = t.match(/\[[\s\S]*\]$/);
            if (m2) { const j = tryParseJSON(m2[0]); if (j) return j; }
            return null;
        };

        const tryBase64 = (t) => {
            try {
                const cleaned = String(t || '').trim().replace(/\s+/g, '');
                if (!/^[A-Za-z0-9+/=]+$/.test(cleaned)) return null;
                const decoded = atob(cleaned);
                return tryParseJSON(decoded) || tryExtractJSON(decoded);
            } catch { return null; }
        };

        const legacyXorDecryptBase64 = (b64, key) => {
            try {
                const text = decodeURIComponent(escape(atob(String(b64 || '').trim())));
                let out = "";
                for (let i = 0; i < text.length; i++) {
                    out += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
                }
                return out;
            } catch { return null; }
        };

        const tryWardDecrypt = (t) => {
            try {

                if (window.WardCrypto?.decrypt) {
                    const plain = WardCrypto.decrypt(t);
                    return tryParseJSON(plain) || tryExtractJSON(plain);
                }
            } catch {}
            // 2) fallback key
            const plain2 = legacyXorDecryptBase64(t, (window.WardCrypto?.key || KEY_FALLBACK));
            if (plain2) return tryParseJSON(plain2) || tryExtractJSON(plain2);

            const plain3 = legacyXorDecryptBase64(t, KEY_FALLBACK);
            if (plain3) return tryParseJSON(plain3) || tryExtractJSON(plain3);
            return null;
        };

        const normalizeState = (s) => {
            s = (s && typeof s === 'object') ? s : {};
            s = s.state || s.data || s;

            const arr = (v) => Array.isArray(v) ? v : [];
            const obj = (v) => (v && typeof v === 'object') ? v : {};

            s.products  = arr(s.products);
            s.invoices  = arr(s.invoices);
            s.customers = arr(s.customers);
            s.suppliers = arr(s.suppliers);
            s.heldCarts = arr(s.heldCarts);
            s.money     = obj(s.money);
            s.config    = obj(s.config);


            s.money.wallets = arr(s.money.wallets);


            s.invoices = s.invoices.map(inv => {
                inv = obj(inv);
                inv.items = arr(inv.items);
                inv.date  = inv.date || inv.createdAt || (window.App?.getSysDate ? App.getSysDate() : new Date().toISOString().slice(0,10));
                inv.type  = inv.type || inv.kind || 'sale';
                inv.no    = inv.no || inv.id || ('INV-' + Date.now());
                inv.total = Number(inv.total || inv.sum || 0);
                return inv;
            });


            s.products = s.products.map(p => {
                p = obj(p);
                p.id = p.id || p.pid || ('P-' + Date.now() + '-' + Math.random().toString(16).slice(2));
                p.name = p.name || p.title || '';
                p.bar = (p.bar || p.barcode || '').toString();
                p.cat = p.cat || p.category || '';
                p.cost = Number(p.cost || p.buy || 0);
                p.sell = Number(p.sell || p.price || 0);
                p.qty = Number(p.qty || p.stock || 0);
                p.minQty = Number(p.minQty || p.min || 0);
                return p;
            });

            return s;
        };

        const decodeWith = (ab, enc) => {
            try { return new TextDecoder(enc, { fatal: false }).decode(new Uint8Array(ab)); }
            catch { return ''; }
        };

        (async () => {
            try {
                const ab = await file.arrayBuffer();


                const candidates = [
                    decodeWith(ab, 'utf-8'),
                    decodeWith(ab, 'utf-16le'),
                    decodeWith(ab, 'windows-1256'),
                ].filter(Boolean);

                let data = null;
                for (const txt of candidates) {
                    data = tryParseJSON(txt) || tryExtractJSON(txt) || tryBase64(txt) || tryWardDecrypt(txt);
                    if (data) break;
                }

                if (!data) throw new Error('النسخة غير مدعومة أو تالفة.');

                const st = normalizeState(data);

                if (!confirm(`⚠️ استعادة نسخة احتياطية ستستبدل كل البيانات الحالية.\n\nالمنتجات: ${st.products.length}\nالفواتير: ${st.invoices.length}\n\nمتأكد؟`)) {
                    input.value = '';
                    return;
                }

                Data.state = st;
                await Data.save();
                App.refreshAll?.();
                showToast('✅ تم الاسترداد بنجاح');
            } catch (e) {
                alert('❌ فشل الاسترداد: ' + (e?.message || e));
            } finally {
                input.value = '';
            }
        })();
    },

    directBackup() {
        try {


            const datePart = App.getSysDate().replace(/:/g, '-').replace('T', '_').slice(0, 16);
            const defaultName = `Ward_Backup_${datePart}`;


            let chosenName = prompt("📝 اختر اسماً للنسخة الاحتياطية:", defaultName);


            if (chosenName === null) return; 
            if (!chosenName.trim()) return alert("⚠️ يجب كتابة اسم للملف!");



            if (!chosenName.toLowerCase().endsWith('.ward')) {
                chosenName += '.ward';
            }


            showToast('🔐 جاري التشفير والحفظ...');
            const dataStr = JSON.stringify(this.state);
            const encrypted = WardCrypto.encrypt(dataStr);
            
            this.downloadFile(encrypted, chosenName);
            

            /* ملاحظة: دالة downloadFile ستظهر التوست الخاص بها، 
               لكن لا يمنع من تأكيد إضافي إذا أحببت */
               
        } catch (e) {
            alert('حدث خطأ في النسخ: ' + e.message);
        }
    },

    exportToExcel() {
        if (typeof XLSX === 'undefined') {
            alert('⚠️ مكتبة الإكسل غير محملة! تأكد من اتصال النت أو إضافة ملف xlsx.full.min.js');
            return;
        }

        showToast('⏳ جاري تحضير ملف الإكسل الشامل...');

        const stockData = this.state.products.map(p => ({
            "رقم المادة": p.id,
            "اسم المنتج": p.name,
            "التصنيف": p.cat || 'عام',
            "الباركود": p.bar || '-',
            "الكمية الحالية": p.qty,
            "الوحدة": p.unit || 'قطعة',
            "التكلفة ($)": p.cost,
            "مبيع مفرق ($)": p.sell,
            "مبيع جملة ($)": p.sellWhole || 0,
            "إجمالي قيمة المخزون ($)": App.round(p.cost * p.qty)
        }));

        const invData = this.state.invoices.map(i => ({
            "رقم الفاتورة": i.no,
            "التاريخ والوقت": i.date.slice(0, 16).replace('T', ' '),
            "نوع العملية": i.type === 'sale' ? 'مبيع' : (i.type === 'buy' ? 'شراء' : (i.type === 'return' ? 'مرتجع' : i.type)),
            "العميل / المورد": i.cust,
            "قيمة الفاتورة ($)": i.total,
            "المدفوع": i.paid || 0,
            "العملة": i.currencyNote || (i.payCurrency === 'local' ? 'ليرة' : 'دولار'),
            "ملاحظات": i.note || ''
        }));

        const moneyData = [
            { 
                "النوع": "صندوق الكاش (الدرج)", 
                "الاسم": "الصندوق الرئيسي", 
                "الرصيد ($)": this.state.money.cashUSD, 
                "الرصيد (ل.س)": this.state.money.cashLocal 
            }
        ];
        (this.state.money.wallets || []).forEach(w => {
            moneyData.push({
                "النوع": "محفظة إلكترونية",
                "الاسم": w.name,
                "الرصيد ($)": w.balUSD || 0,
                "الرصيد (ل.س)": w.balLocal || 0
            });
        });

        const debtData = [];
        (this.state.customers || []).forEach(c => {
            if (Math.abs(c.bal) > 0) {
                debtData.push({
                    "التصنيف": "زبون",
                    "الاسم": c.name,
                    "رقم الهاتف": c.phone,
                    "الرصيد (لنا/علينا)": c.bal,
                    "الحالة": c.bal > 0 ? 'عليه دين (لنا)' : 'له رصيد (علينا)'
                });
            }
        });
        (this.state.suppliers || []).forEach(s => {
            if (Math.abs(s.debt) > 0) {
                debtData.push({
                    "التصنيف": "مورد",
                    "الاسم": s.name,
                    "رقم الهاتف": s.phone,
                    "الرصيد (لنا/علينا)": s.debt,
                    "الحالة": s.debt > 0 ? 'يريد منا (دين)' : 'لنا عنده (دفعة زائدة)'
                });
            }
        });

        const wb = XLSX.utils.book_new();
        if(stockData.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(stockData), "جرد المخزون");
        if(invData.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(invData), "أرشيف الفواتير");
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(moneyData), "السيولة والمحافظ");
        if(debtData.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(debtData), "دفتر الديون");

        const dateStr = App.getSysDate().slice(0,10);
        XLSX.writeFile(wb, `Ward_Report_${dateStr}.xlsx`);
        
        showToast('✅ تم تنزيل ملف الإكسل الشامل');
    },
};
;
// ================================
// 🔐 Ward POS Offline Activation (Digital Signature, No Server)
// Token Format: W1.<deviceId>.<issuedAtMs>.<expiresAtMs>.<signatureBase64Url>
// ================================

const Auth = {
  user: null,
  adminPhone: "963992346502",
  selectedPlan: "30",

  // ===== Trial + Readonly (48h) =====
  TRIAL_MS: 48 * 60 * 60 * 1000,
  TRIAL_START_KEY: "ward_trial_start_ms",
  LAST_SEEN_KEY: "ward_last_seen_ms",
  LICENSE_STATE_ID: "license_state_v1",
  isReadOnly: false,


  PUBLIC_JWK: {
    "kty": "EC",
    "crv": "P-256",
    "x": "iOYjiFmDO7-b9z2qp1ul-FbRw6hnmzNQlkM4G4Edc_0",
    "y": "wKb4BczxHbGR1IEgPuQhHtDI32k41ulWGHoLlvmt-bI",
    "ext": true
  },

  async requestPersistence() {
    try {
      if (navigator.storage && typeof navigator.storage.persist === 'function') {
        // attempt to mark storage as "persistent" (reduces eviction)
        await navigator.storage.persist();
      }
    } catch (e) {}
  },

  async _dbGetLicenseState() {
    try {
      if (!window.WardDB) return null;
      if (!WardDB.db) await WardDB.open();
      return await new Promise((resolve) => {
        const tx = WardDB.db.transaction(['config'], 'readonly');
        const req = tx.objectStore('config').get(this.LICENSE_STATE_ID);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (e) {
      return null;
    }
  },

  async _dbPutLicenseState(state) {
    try {
      if (!window.WardDB) return false;
      if (!WardDB.db) await WardDB.open();
      const obj = { id: this.LICENSE_STATE_ID, ...(state || {}) };
      await new Promise((resolve) => {
        const tx = WardDB.db.transaction(['config'], 'readwrite');
        const req = tx.objectStore('config').put(obj);
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      });
      return true;
    } catch (e) {
      return false;
    }
  },

  _readLSNum(key) {
    const n = Number(localStorage.getItem(key) || 0);
    return Number.isFinite(n) && n > 0 ? n : 0;
  },

  _writeLSNum(key, val) {
    try { localStorage.setItem(key, String(Number(val) || 0)); } catch(e) {}
  },

  async _loadAndHealTrialState(nowMs) {
    const now = Number(nowMs) || Date.now();

    // 1) localStorage
    let lsStart = this._readLSNum(this.TRIAL_START_KEY);
    let lsLast = this._readLSNum(this.LAST_SEEN_KEY);

    // 2) IndexedDB (config store)
    const dbState = await this._dbGetLicenseState();
    const dbStart = Number(dbState?.trialStart || 0) || 0;
    const dbLast = Number(dbState?.lastSeen || 0) || 0;

    // choose earliest start (hardest to reset), and latest lastSeen
    let trialStart = 0;
    const candidates = [lsStart, dbStart].filter(n => Number.isFinite(n) && n > 0);
    if (candidates.length) trialStart = Math.min(...candidates);
    if (!trialStart) trialStart = now;

    let lastSeen = Math.max(lsLast || 0, dbLast || 0);
    if (!lastSeen) lastSeen = now;
    if (lastSeen < trialStart) lastSeen = trialStart;

    // heal back to both storages
    this._writeLSNum(this.TRIAL_START_KEY, trialStart);
    this._writeLSNum(this.LAST_SEEN_KEY, lastSeen);
    await this._dbPutLicenseState({ trialStart, lastSeen });

    return { trialStart, lastSeen };
  },

  async _updateLastSeen(nowMs) {
    const now = Number(nowMs) || Date.now();
    this._writeLSNum(this.LAST_SEEN_KEY, now);
    await this._dbPutLicenseState({ trialStart: this._readLSNum(this.TRIAL_START_KEY) || now, lastSeen: now });
  },

  _setReadOnly(on) {
    this.isReadOnly = !!on;
    window.WARD_READONLY = this.isReadOnly;
    document.body.classList.toggle('ward-readonly', this.isReadOnly);

    // UX: small non-intrusive bar (always indicates Read-only)
    try {
      const id = 'readonly-bar';
      let bar = document.getElementById(id);
      if (this.isReadOnly) {
        if (!bar) {
          bar = document.createElement('div');
          bar.id = id;
          bar.innerHTML = `
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <span style="font-weight:900">🔒 وضع القراءة فقط</span>
              <span style="opacity:0.9">لا يمكن الحفظ/التعديل قبل التفعيل</span>
              <div style="display:flex;gap:8px;align-items:center;">
                <button type="button" onclick="Auth.showActivationModal()" style="padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.25);background:rgba(0,0,0,0.25);color:#fff;font-weight:900;">تفعيل الآن</button>
                <button type="button" onclick="Auth.sendWhatsApp()" style="padding:6px 10px;border-radius:10px;border:1px solid rgba(34,197,94,0.45);background:rgba(34,197,94,0.15);color:#fff;font-weight:900;">واتساب</button>
              </div>
            </div>
          `;
          bar.style.cssText = "position:fixed;left:12px;right:12px;bottom:14px;z-index:99998;background:rgba(15,23,42,0.92);border:1px solid rgba(148,163,184,0.35);backdrop-filter:blur(6px);padding:10px 12px;border-radius:16px;color:#fff;font-size:0.9rem;display:flex;justify-content:center;";
          document.body.appendChild(bar);
        }
        bar.style.display = 'flex';
      } else {
        if (bar) bar.style.display = 'none';
      }
    } catch(e) {}
  },

  showActivationModal() {
        this.ensureGateUI();
    try {
      const devId = this.getDeviceId();
      const idBox = document.getElementById('actDeviceId');
      if (idBox) idBox.textContent = devId;

      const dlg = document.getElementById('activationModal');
      if (dlg && typeof dlg.showModal === 'function') {
        // clear errors
        const err = document.getElementById('act-error-modal');
        if (err) { err.textContent = ''; err.style.display = 'none'; }
        dlg.showModal();
        return;
      }

      // fallback to full overlay if dialog not supported
      this.openActivation();
    } catch (e) {
      this.openActivation();
    }
  },

  openActivation() {
        this.ensureGateUI();
    const lockEl = document.getElementById('activation-lock');
    if (lockEl) lockEl.style.display = 'flex';
    const btn = document.getElementById('btnContinueReadonly');
    if (btn) btn.style.display = 'block';

    // also keep device id visible inside modal if present
    const devId = this.getDeviceId();
    const idBox = document.getElementById('actDeviceId');
    if (idBox) idBox.textContent = devId;
  },

  continueReadOnly() {
    const lockEl = document.getElementById('activation-lock');
    if (lockEl) lockEl.style.display = 'none';
    this._setReadOnly(true);
    showToast('🔒 تم تفعيل وضع القراءة فقط');
  },

  // ===== Base64URL helpers =====
  b64urlDecode(s) {
    s = String(s || "").replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return new Uint8Array(atob(s).split("").map(c => c.charCodeAt(0)));
  },

  getDeviceId() {
    let id = localStorage.getItem("ward_device_id");
    if (!id) {
      const part1 = Math.random().toString(36).substr(2, 4).toUpperCase();
      const part2 = Date.now().toString(36).toUpperCase().slice(-4);
      id = `ID-${part1}${part2}`;
      localStorage.setItem("ward_device_id", id);
    }
    return id;
  },

    // Inject activation overlay + activation modal at runtime to reduce HTML surface && make tampering harder.
    ensureGateUI() {
        try {
            const hasLock = !!document.getElementById('activation-lock');
            const hasModal = !!document.getElementById('activationModal');
            if (hasLock && hasModal) return;

            const wrapper = document.createElement('div');
            wrapper.id = 'ward-gate-ui';
            wrapper.style.display = 'contents';
            wrapper.innerHTML = `<div id="activation-lock" style="display:none;">
        <div class="lock-container">
            <div style="text-align:center; margin-bottom:20px;">
                <div style="font-size:3rem; margin-bottom:10px;">⏳</div>
                <h2 id="lock-title" style="color:var(--gold); margin:0; font-size:1.8rem; font-weight:900;">⏳ انتهت فترة التجربة</h2>
                <p id="lock-subtitle" style="color:#64748b; font-size:0.95rem; margin-top:5px;">التطبيق الآن بوضع القراءة فقط</p>
                <p id="lock-hint" style="color:#94a3b8; font-size:0.85rem; margin-top:8px; line-height:1.5;">لإعادة التفعيل والكتابة: تواصل مع المطوّر أو أدخل كود التفعيل</p>

                <button id="btnContinueReadonly" onclick="Auth.continueReadOnly()" class="btn-activate" style="margin-top:12px; background:#334155; border:1px solid #475569;">متابعة بوضع القراءة فقط 👁️</button>
            </div>
            <div class="section-label">1. اختر نوع الاشتراك:</div>
            <div class="sub-card" onclick="Auth.selectPlan(this, '10')">
                <div class="plan-price">$10</div>
                <div class="plan-details">
                    <b>اشتراك سنوي 📅</b>
                    <small>تجديد كل سنة</small>
                </div>
            </div>
            <div class="sub-card popular active" onclick="Auth.selectPlan(this, '30')">
                <div class="badge-save">✨ الأكثر توفيراً</div>
                <div class="plan-price">$30</div>
                <div class="plan-details">
                    <b>مدى الحياة ♾️</b>
                    <small>دفعة واحدة وامتلكه للأبد</small>
                </div>
            </div>
            <div class="pay-section">
                <div class="section-label" style="color:#ccc;">2. ادفع عبر تطبيق شام كاش:</div>
                <div style="text-align:center; margin-bottom:5px; color:#aaa; font-size:0.8rem;">امسح الكود أو انسخ المعرف:</div>
                <div class="sham-row">
                    <div class="copy-box">
                        <button onclick="Auth.copyShamId()">نسخ</button>
                        <span id="sham-id-text">a652ad863c754289537dafd3560236cc</span>
                    </div>
                    <div class="qr-box">
                        <img src="sham-qr.jpg" alt="QR">
                    </div>
                </div>
                <div style="text-align:center; color:var(--gold); font-size:0.75rem; margin-top:10px;">
                    * يرجى تحويل ما يعادل القيمة بالليرة السورية
                </div>
            </div>
            <div style="margin-top:20px; border-top:1px dashed #334155; padding-top:15px;">
                <div class="section-label">3. أرسل المعرف للإدارة واستلم الكود:</div>
                <div id="device-id-display" class="device-id-box">ID-LOADING...</div>
                <button class="btn-whatsapp" onclick="Auth.sendWhatsApp()">
                    <i class="fa-brands fa-whatsapp"></i> أرسل إشعار الدفع واتساب 💬
                </button>
                <div style="margin-top:15px;">
                    <input type="text" id="activationInput" placeholder="أدخل كود التفعيل هنا" class="act-input">
                </div>
                <button onclick="Auth.activateSystem()" class="btn-activate">تفعيل الاشتراك 🚀</button>
                 <div id="act-error" style="color:var(--danger); display:none; margin-top:10px; font-weight:bold; text-align:center;"></div>
            </div>
        </div>
    </div>

    <!-- ✅ نافذة تفعيل سريعة (مودال) -->
    <dialog id="activationModal" class="ward-modal">
        <div class="ward-modal-head">
            <div style="font-weight:900; color:var(--gold); font-size:1.1rem">🔑 تفعيل النسخة الكاملة</div>
            <button class="ward-modal-close" onclick="document.getElementById('activationModal').close()">✕</button>
        </div>
        <div style="padding:16px">
            <p style="margin:0 0 12px 0; color:var(--text-sub); line-height:1.6">
                أنت الآن بوضع <b style="color:#fff">القراءة فقط</b>. يمكنك استعراض بياناتك، لكن لا يمكن الإضافة/التعديل إلا بعد التفعيل.
            </p>

            <div class="section-label" style="margin-top:10px">📱 معرف جهازك:</div>
            <div id="actDeviceId" class="device-id-box">ID-LOADING...</div>

            <button class="btn-whatsapp" onclick="Auth.sendWhatsApp()" style="margin-top:10px">
                <i class="fa-brands fa-whatsapp"></i> تواصل واتساب (زر واحد)
            </button>

            <div class="section-label" style="margin-top:14px">أدخل كود التفعيل:</div>
            <input type="text" id="activationInputModal" placeholder="W1.ID-XXXX.issued.expires.sig" class="act-input" style="margin-top:6px">
            <button onclick="Auth.activateSystem('activationInputModal','act-error-modal')" class="btn-activate" style="margin-top:10px">تفعيل الآن 🚀</button>
            <div id="act-error-modal" style="color:var(--danger); display:none; margin-top:10px; font-weight:bold; text-align:center;"></div>

            <div style="display:flex; gap:10px; margin-top:14px">
                <button class="btn-text" style="flex:1" onclick="document.getElementById('activationModal').close()">إغلاق</button>
                <button class="btn-text" style="flex:1; color:var(--gold)" onclick="document.getElementById('activationModal').close(); Auth.openActivation();">تفاصيل الاشتراك</button>
            </div>
        </div>
    </dialog>`;

            // Append only missing nodes
            const lockEl = wrapper.querySelector('#activation-lock');
            const modalEl = wrapper.querySelector('#activationModal');
            if (!hasLock && lockEl) document.body.appendChild(lockEl);
            if (!hasModal && modalEl) document.body.appendChild(modalEl);

            // If inline handlers were stripped by minifiers, wire up minimal handlers as a fallback.
            const closeBtn = document.querySelector('#activationModal .ward-modal-close');
            if (closeBtn) closeBtn.addEventListener('click', () => document.getElementById('activationModal')?.close());
        } catch (e) {
            console.warn('Gate UI inject failed', e);
        }
    },


  selectPlan(el, price) {
    document.querySelectorAll(".sub-card").forEach(c => c.classList.remove("active"));
    el.classList.add("active");
    this.selectedPlan = String(price);
  },

  copyShamId() {
    const id = "a652ad863c754289537dafd3560236cc";
    navigator.clipboard.writeText(id).then(() => showToast("✅ تم نسخ معرف الشام كاش"));
  },


  sendWhatsApp() {
    const devId = this.getDeviceId();
    const planName = this.selectedPlan === "30" ? "مدى الحياة ($30)" : "اشتراك سنوي ($10)";
    const msg =
`مرحباً أبو آدم 🌹
أريد تفعيل اشتراك تطبيق المحاسبة.

📱 معرف جهازي:
*${devId}*

💎 الخطة المطلوبة: ${planName}

✅ تم تحويل المبلغ عبر شام كاش.`;
    const url = `https://wa.me/${this.adminPhone}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  },

  // ===== Verify Token =====
  async verifyToken(token) {
    try {
      const parts = String(token || "").trim().split(".");
      // W1.<deviceId>.<issuedAt>.<expiresAt>.<sig>
      if (parts.length !== 5) return { ok: false, reason: "format" };

      const [magic, devId, issuedAtStr, expiresAtStr, sigB64u] = parts;
      if (magic !== "W1") return { ok: false, reason: "version" };

      const myDevId = this.getDeviceId();
      if (devId !== myDevId) return { ok: false, reason: "device" };

      const issuedAt = Number(issuedAtStr);
      const expiresAt = Number(expiresAtStr);
      if (!Number.isFinite(issuedAt) || !Number.isFinite(expiresAt)) return { ok: false, reason: "number" };
      if (expiresAt <= issuedAt) return { ok: false, reason: "time" };
      if (Date.now() > expiresAt) return { ok: false, reason: "expired" };

      const payload = `v=1&d=${devId}&i=${issuedAt}&e=${expiresAt}`;
      const msg = new TextEncoder().encode(payload);
      const sig = this.b64urlDecode(sigB64u);

      const pub = await crypto.subtle.importKey(
        "jwk",
        this.PUBLIC_JWK,
        { name: "ECDSA", namedCurve: "P-256" },
        false,
        ["verify"]
      );

      const ok = await crypto.subtle.verify(
        { name: "ECDSA", hash: "SHA-256" },
        pub,
        sig,
        msg
      );

      return ok ? { ok: true, issuedAt, expiresAt } : { ok: false, reason: "bad_sig" };
    } catch (e) {
      console.error("verifyToken error", e);
      return { ok: false, reason: "error" };
    }
  },

  // ===== Lock Check =====
  async checkLock() {
        this.ensureGateUI();
    const devId = this.getDeviceId();
    const idEl = document.getElementById("device-id-display");
    if (idEl) idEl.textContent = devId;

    const token = localStorage.getItem("ward_license_token");
    const lockEl = document.getElementById("activation-lock");
    const loginEl = document.getElementById("login-overlay");

    // ✅ 0) Try to persist storage to reduce auto-eviction (best effort)
    await this.requestPersistence();

    // ✅ 1) Load + heal trial state across LocalStorage + IndexedDB
    const now = Date.now();
    const st = await this._loadAndHealTrialState(now);

    // ✅ 2) Time rollback detection (simple but effective)
    const TOL = 5 * 60 * 1000;
    const timeRollback = (now + TOL) < (st.lastSeen || 0);
    if (!timeRollback) {
      await this._updateLastSeen(now);
    }

    const setLockText = (title, subtitle, hint) => {
      const t = document.getElementById('lock-title');
      const s = document.getElementById('lock-subtitle');
      const h = document.getElementById('lock-hint');
      if (t) t.textContent = title || '';
      if (s) s.textContent = subtitle || '';
      if (h) h.textContent = hint || '';
    };

    const showLock = (allowContinueReadonly) => {
      if (lockEl) lockEl.style.display = 'flex';
      if (loginEl) loginEl.style.display = 'flex';
      const btn = document.getElementById('btnContinueReadonly');
      if (btn) btn.style.display = allowContinueReadonly ? 'block' : 'none';
    };

    const hideLock = () => {
      if (lockEl) lockEl.style.display = 'none';
      if (loginEl) loginEl.style.display = 'flex';
      const btn = document.getElementById('btnContinueReadonly');
      if (btn) btn.style.display = 'none';
    };

    // ✅ 3) Valid license => FULL
    if (token) {
      const res = await this.verifyToken(token);
      if (res.ok) {
        this._setReadOnly(false);
        hideLock();
        return true;
      }
    }

    // ✅ 4) No valid license: decide Trial vs Read-only
    if (timeRollback) {

      this._setReadOnly(true);
      setLockText('⚠️ خطأ في الوقت', 'تم اكتشاف تلاعب بوقت الجهاز', 'صحّح التاريخ/الوقت أو فعّل النظام لإلغاء القراءة فقط');
      showLock(true);
      return true;
    }

    const trialEnd = (st.trialStart || now) + this.TRIAL_MS;
    const leftMs = trialEnd - now;

    if (leftMs > 0) {

      this._setReadOnly(false);
      hideLock();
      return true;
    }

    // Trial expired => READ-ONLY
    this._setReadOnly(true);
    setLockText('⏳ انتهت فترة التجربة', 'التطبيق الآن بوضع القراءة فقط', 'لإعادة التفعيل والكتابة: تواصل مع المطوّر أو أدخل كود التفعيل');
    showLock(true);
    return true;
  },

  // ===== Activation (paste short token) =====
  async activateSystem(inputId="activationInput", errId="act-error") {
    const input = document.getElementById(inputId);
    const errBox = document.getElementById(errId);
    const token = String(input?.value || "").trim();
    if (!token) return;

    const res = await this.verifyToken(token);
    if (res.ok) {
      localStorage.setItem("ward_license_token", token);
      localStorage.setItem("ward_activated", "true");
      localStorage.setItem("ward_activation_date", String(Date.now()));
      localStorage.setItem("ward_expiry_date", String(res.expiresAt));

      const expTxt = new Date(res.expiresAt).toLocaleDateString("ar");
      alert(`🎉 تم التفعيل بنجاح!\nالصلاحية حتى: ${expTxt}`);
      location.reload();
    } else {
      if (errBox) {
        errBox.innerText = "⛔ كود غير صحيح أو لا يطابق هذا الجهاز!";
        errBox.style.display = "block";
      }
      if (window.Sound && Sound.beep) Sound.beep();
    }
  },

  // ===== Logout =====
  logout() {
    try {
      localStorage.removeItem("ward_active_session");
      this.user = null;
      document.body.classList.remove("role-emp");
      // close any open dialogs
      document.querySelectorAll('dialog[open]').forEach(d => { try { d.close(); } catch(e){} });
      const loginEl = document.getElementById("login-overlay");
      if (loginEl) loginEl.style.display = "flex";
      showToast("🔒 تم تسجيل الخروج");
    } catch (e) {
      console.error("logout error", e);
    }
  },


  login() {
    const role = document.getElementById("loginRole")?.value;
    const pass = document.getElementById("loginPass")?.value;
    const savedAdmin = localStorage.getItem("ward_pass_admin") || "1234";
    const savedEmp = localStorage.getItem("ward_pass_emp") || "0000";

    if (role === "admin" && pass === savedAdmin) {
      this.user = "admin";
      localStorage.setItem("ward_active_session", "admin");
      this.unlockAppUI();
    } else if (role === "emp" && pass === savedEmp) {
      this.user = "emp";
      localStorage.setItem("ward_active_session", "emp");
      this.unlockAppUI();
    } else {
      alert("❌ كلمة المرور خاطئة!");
    }
  },

  unlockAppUI() {
    const loginEl = document.getElementById("login-overlay");
    if (loginEl) loginEl.style.display = "none";

    if (this.user === "emp") {
      document.body.classList.add("role-emp");
      showToast("👤 أهلاً بك يا بطل");
      if (window.App && App.go) App.go("pos");
    } else {
      document.body.classList.remove("role-emp");
      showToast("👑 أهلاً بالمدير");
      if (window.App && App.go) App.go("home");
    }
  },

  
  copyDeviceId() {
    try {
      const devId = this.getDeviceId();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(devId).then(() => showToast('📋 تم نسخ Device ID'));
      } else {
        // fallback
        const ta = document.createElement('textarea');
        ta.value = devId;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('📋 تم نسخ Device ID');
      }
    } catch (e) {
      showToast('⚠️ تعذر نسخ Device ID');
    }
  },

  async refreshStatusUI() {

    try {
      this.ensureGateUI();
      const devId = this.getDeviceId();
      const devEl = document.getElementById('settingsDeviceId');
      if (devEl) devEl.textContent = devId;

      const stEl = document.getElementById('actStatusLine');
      if (!stEl) return;

      const now = Date.now();
      const token = localStorage.getItem('ward_license_token') || '';
      if (token) {
        const res = await this.verifyToken(token);
        if (res.ok) {
          const exp = new Date(res.expiresAt).toLocaleDateString('ar');
          stEl.textContent = `✅ مفعل حتى: ${exp}`;
          return;
        }
      }

      const st = await this._loadAndHealTrialState(now);
      const trialEnd = (st.trialStart || now) + this.TRIAL_MS;
      const left = trialEnd - now;


      if (left > 0) {
        stEl.textContent = `🟢 تجربة فعالة`;
      } else {
        stEl.textContent = `🔒 وضع القراءة فقط — أدخل كود التفعيل`;
      }
    } catch (e) {

      try {
        const stEl = document.getElementById('actStatusLine');
        if (stEl) stEl.textContent = '⚠️ تعذر قراءة حالة التفعيل';
      } catch (_) {}
    }
  },

async init() {
    const isUnlocked = await this.checkLock();
    if (!isUnlocked) return false;

    const savedSession = localStorage.getItem("ward_active_session");
    if (savedSession) {
      this.user = savedSession;
      this.unlockAppUI();
    }
    return true;
  }
};
;
/* ===== crs/core/app.js ===== */

const App = {
    viewInSyp: false, 
    num(val) { const n = parseSafeNumber(val); return Number.isFinite(n) ? n : 0; },

    round(num) { return Math.round((Number(num) + Number.EPSILON) * 100) / 100; },


    // تنسيق عرض الأموال فقط (بدون تقريب داخلي أثناء الحساب)
    // الهدف: لا نغير القيم المخزنة/المحسوبة، فقط نعرض بحد أقصى رقمين بعد الفاصلة.
    fmtMoney(n, isSyp=false) {
        const x = this.num(n);
        if (isSyp) return Math.round(x).toLocaleString('en-US');
        // Intl يقوم بالتقريب للعرض فقط عند الحاجة
        return x.toLocaleString('en-US', { maximumFractionDigits: 2 });
    },

    rate() { const r = parseSafeNumber(Data.state.config.rate); return (Number.isFinite(r) && r>0) ? r : 15000; }, 
    getCurSymbol() { return Data.state.config.currencySym || 'عملة محلية'; },


    fxRate(inv) {
        const r = parseSafeNumber(inv && inv.rateAtSale);
        return (Number.isFinite(r) && r > 0) ? r : this.rate();
    },
    toUSD(amount, isSyrian, rate) {
        const a = this.num(amount);
        if (!isSyrian) return a;
        const r = (Number.isFinite(rate) && rate > 0) ? rate : this.rate();
        return r > 0 ? (a / r) : 0;
    },
    itemUSD(it, inv) {
        const rate = this.fxRate(inv);
        const isSyrian = !!(it && it.isSyrian);


        const sellUSD = this.toUSD(it && it.sell, isSyrian, rate);




        let costUSD = this.num(it && it.cost);
        const costSYP = (it && (it.costSYP != null)) ? this.num(it.costSYP) : NaN;

        if (isSyrian && rate > 0) {
            if (Number.isFinite(costSYP) && costSYP > 0) {
                costUSD = costSYP / rate;
            } else if (costUSD >= 1000) {

                costUSD = costUSD / rate;
            }
        }

        return { sell: sellUSD, cost: costUSD, rate: rate };
    },
    itemPriceForDisplay(it, inv, isSyp) {
        const rate = this.fxRate(inv);
        const isBuy = !!(inv && inv.type === 'buy');

        const base = isBuy ? this.num(it && (it.cost ?? it.price ?? it.sell)) : this.num(it && it.sell);

        if (isSyp) {

            if (!isBuy && it && it.isSyrian) return base;
            return base * rate;
        }

        if (!isBuy && it && it.isSyrian) return (rate > 0 ? (base / rate) : 0);
        return base;
    },



    syncRateUI() {
        try {
            const r = this.rate();
            const rateInput = document.getElementById('rateInput');
            if (rateInput) {
                const cur = parseSafeNumber(rateInput.value);
                if (!Number.isFinite(cur) || cur !== r) rateInput.value = r;
            }
            
            const badge = document.getElementById('rateSavedBadge');
            if (badge) badge.textContent = (r > 0) ? '✅ محفوظ' : '⚠️';

            const exRate = document.getElementById('exRate');
            if (exRate && (parseSafeNumber(exRate.value) || 0) !== r) exRate.value = r;
        } catch (e) {}
    },



getSysDate() {

    const d = new Date();
    

    const pad = (n) => n.toString().padStart(2, '0');
    


    const year = d.getFullYear();
    const month = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    const seconds = pad(d.getSeconds());

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
},

    renderHeaderName() {

        let name = (Data.state.config.shopName || 'مركز ورد');
        try {
            name = String(name).trim();

            name = name.replace(/\s*\|\s*V\d+\s*$/i, '').replace(/\s*V\d+\s*$/i, '').trim();
        } catch (e) {}

        const el = document.getElementById('headerBrandTitle');
        if (el) el.textContent = name;


        const sub = document.getElementById('headerBrandSub');
        if (sub) {
            sub.textContent = '';
            sub.dataset.locked = '1';
        }
    },

    fmt(val) { 
        const num = this.num(val);
        if (this.viewInSyp) { 
            return this.fmtMoney(num * this.rate(), true) + ' ' + this.getCurSymbol();
        }
        return this.fmtMoney(num, false) + ' $';
    },

    toggleCurrency() { 
        this.viewInSyp = !this.viewInSyp;
        this.updateCurrIcon(); 
        this.refreshAll(); 
    },

    updateCurrIcon() { 
        const b = document.getElementById('currBtn'); 
        if(b) {
            b.textContent = this.viewInSyp ? this.getCurSymbol() : '$'; 
            b.style.color = this.viewInSyp ? '#10b981' : '#fff'; 
            b.style.fontSize = '0.8rem'; 
        }
        const rateBox = document.querySelector('.rate-pill') || document.querySelector('.rate-box');
        if(rateBox) rateBox.style.visibility = this.viewInSyp ? 'hidden' : 'visible';
    },

    updateRate(v) { 
        const newRate = this.num(v);
        if (newRate > 0) {
            Data.state.config.rate = newRate; 
            Data.save(); 
            this.syncRateUI();
            if(this.viewInSyp) this.refreshAll(); 
        }
    },
    
    go(v, btn) {
        const adminViews = ['reports', 'stock', 'sup', 'settings', 'money', 'logs', 'gl'];
        if(Auth.user === 'emp' && adminViews.includes(v)) {
            return showToast('⛔ صلاحية المدير فقط!');
        }
        document.querySelectorAll('.view').forEach(x => x.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(x => x.classList.remove('active'));
        const target = document.getElementById('view-' + v);
        if(target) target.classList.add('active'); 
        if(btn) btn.classList.add('active');
        else {
             const navBtn = document.querySelector(`.nav-item[onclick*="'${v}'"]`);
             if(navBtn) navBtn.classList.add('active');
        }
        this.refreshView(v);
    },

    refreshView(viewName) {
        if(viewName === 'home') Home.stats();
        if(viewName === 'pos') POS.init();
        if(viewName === 'stock') Stock.render();
        if(viewName === 'money') Money.init();
        if(viewName === 'sup') Suppliers.render();
        if(viewName === 'cust') Customers.render();
        if(viewName === 'logs') Logs.render();
        if(viewName === 'reports') Reports.render();
        if(viewName === 'gl') GL.render();
    },

    refreshAll() { 
        this.renderHeaderName();
        this.syncRateUI();
        const activeView = document.querySelector('.view.active');
        if(activeView) this.refreshView(activeView.id.replace('view-', ''));
    },

    shareApp() {

        const telegramLink = "https://t.me/easymoneyAsaadl"; 
        
        const text = `مرحباً! 👋
أنصحك بتجربة نظام "مركز ورد للمحاسبة" 💎
تطبيق احترافي لإدارة الديون، المبيعات، والمخزون، ويعمل بدون إنترنت!

📥 لتحميل أحدث نسخة عبر قناتنا على تيلغرام:
${telegramLink}

برمجة: أبو آدم 💻`;


        const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
    },

    

    checkWelcome() {

        const isSkipped = localStorage.getItem('ward_skip_welcome');
        

        if (!isSkipped && Auth.user) {
            setTimeout(() => {
                const modal = document.getElementById('welcomeModal');
                if(modal) modal.showModal();
            }, 1500);
        }
    },


    closeWelcome() {
        const checkbox = document.getElementById('dontShowWelcome');
        const modal = document.getElementById('welcomeModal');
        

        if (checkbox && checkbox.checked) {
            localStorage.setItem('ward_skip_welcome', 'true');
            showToast('✅ تم الحفظ: لن تظهر النافذة مجدداً');
        }
        
        if(modal) modal.close();
    },
    
    initTheme() {
        const theme = localStorage.getItem('ward_theme') || 'default';
        document.body.setAttribute('data-theme', theme);
        const select = document.getElementById('setTheme');
        if(select) select.value = theme;
    }
    
}

// ==========================================
// 💰 MoneyMath (Integer-safe money operations)
// - USD handled as cents (integer)
// - Local handled as integer
// - Use for critical checkout computations to avoid float drift
// ==========================================
const MoneyMath = {
    toCents(usd) { return Math.round((Number(usd) || 0) * 100); },
    fromCents(cents) { return (Number(cents) || 0) / 100; },

    centsToLocal(cents, rate) {
        const r = Number(rate) || 0;
        if (!isFinite(r) || r <= 0) return 0;
        return Math.round((Number(cents) * r) / 100);
    },

    localToCents(local, rate) {
        const r = Number(rate) || 0;
        if (!isFinite(r) || r <= 0) return 0;
        return Math.round((Number(local) * 100) / r);
    }
};
window.MoneyMath = MoneyMath;
;
;
/* ===== crs/features/scanner.js ===== */
const Scanner = {
    instance: null,
    isScanning: false,
    target: '',
    _lastResult: '',
    _lastTime: 0,
    cooldownMs: 2000,


    log(msg) {
        const box = document.getElementById('scan-log');
        if (!box) return;

        const div = document.createElement('div');
        div.className = 'scan-log-item';

        const now = new Date();
        const time = now.toLocaleTimeString('ar-SY', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });

        div.textContent = `${time} - ${msg}`;
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
    },


    start(t) {
        if (this.isScanning) return;

        this.target = t;
        this.isScanning = true;
        this._lastResult = '';
        this._lastTime = 0;

        const ui = document.getElementById('scanner-ui');
        if (!ui) {
            alert('⚠️ لم يتم العثور على عنصر scanner-ui');
            this.isScanning = false;
            return;
        }


        const openDialog = document.querySelector('dialog[open]');
        if (openDialog) openDialog.appendChild(ui);
        else document.body.appendChild(ui);


        ui.innerHTML = `
            <div id="reader" style="width:100%; height:100%; position:relative;"></div>

            <div class="scan-overlay">

                <div class="scan-box">
                    <div class="scan-line"></div>
                </div>

                <div id="scan-log" class="scan-log"></div>

                <div style="
                    position:absolute;
                    bottom:15%;
                    left:50%;
                    transform:translateX(-50%);
                    color:#fff;
                    background:rgba(0,0,0,0.5);
                    padding:5px 15px;
                    border-radius:20px;
                    font-size:14px;
                ">جارٍ المسح...</div>
            </div>

            <button class="scan-close-btn" onclick="Scanner.stop()">إغلاق ✕</button>
        `;
        ui.style.display = 'block';


        if (!window.Html5Qrcode) {
            alert('⚠️ مكتبة Html5Qrcode غير محملة');
            this.stop();
            return;
        }

        this.instance = new Html5Qrcode("reader");


        const screenW = window.innerWidth || 360;
        const boxWidth = Math.min(screenW * 0.85, 380);


        let formats = undefined;
        if (window.Html5QrcodeSupportedFormats) {
            formats = [
                Html5QrcodeSupportedFormats.CODE_128,
                Html5QrcodeSupportedFormats.EAN_13,
                Html5QrcodeSupportedFormats.EAN_8,
                Html5QrcodeSupportedFormats.UPC_A,
                Html5QrcodeSupportedFormats.UPC_E
            ];
        }

        const config = {
            fps: 15,
            qrbox: { width: boxWidth, height: 160 },
            aspectRatio: (window.innerWidth / window.innerHeight) || 1,
            experimentalFeatures: {
                useBarCodeDetectorIfSupported: true
            },
            rememberLastUsedCamera: true
        };
        if (formats) config.formatsToSupport = formats;

        this.instance.start(
            { facingMode: "environment" },
            config,
            (decodedText) => {
                const code = decodedText.trim();
                if (!code) return;

                const now = Date.now();


                if (code === this._lastResult && (now - this._lastTime) < 300) return;


                if (this.target === 'pos' &&
                    code === this._lastResult &&
                    (now - this._lastTime) < this.cooldownMs) {
                    return;
                }

                this._lastResult = code;
                this._lastTime = now;

                this.onSuccess(code);
            },
            (err) => {

                // console.log('scan error', err);
            }
        ).catch(err => {
            console.error('Failed to start scanner', err);
            alert('⚠️ تعذر تشغيل الكاميرا. تأكد من صلاحيات المتصفح.');
            this.stop();
        });
    },


    onSuccess(code) {

        if (window.Sound && typeof Sound.beep === 'function') {
            Sound.beep();
        }


        const box = document.querySelector('.scan-box');
        if (box) {
            const oldBorder = box.style.borderColor;
            const oldShadow = box.style.boxShadow;
            box.style.borderColor = '#10b981';
            box.style.boxShadow = '0 0 0 100vmax rgba(16,185,129,0.5)';
            setTimeout(() => {
                box.style.borderColor = oldBorder || 'rgba(255,255,255,0.7)';
                box.style.boxShadow = oldShadow || '0 0 0 100vmax rgba(0,0,0,0.6)';
            }, 180);
        }


        if (this.target !== 'pos') {
            this.stop();
        }


        if (this.target === 'pos') {
            const list = (Data.state && Data.state.products) ? Data.state.products : [];
            let p = list.find(x => x.bar == code);

            if (!p) {
                p = list.find(x =>
                    x.bar == ('0' + code) || ('0' + x.bar) == code
                );
            }

            if (p) {
                POS.add(p.id);
                this.log(`تمت إضافة: ${p.name}`);
                showToast(`✅ ${p.name}`);
            } else {
                this.log(`باركود غير معروف: ${code}`);
                if (navigator.vibrate) navigator.vibrate(200);
                if (confirm(`⚠️ الباركود [${code}] غير معرف.\nهل تريد إضافته للمخزون؟`)) {
                    this.stop();
                    Modal.openProd('', code);
                }
            }
        }


        else if (this.target === 'prod') {
            const input = document.getElementById('pBar');
            if (input) input.value = code;
            showToast('تم قراءة الباركود');
        }


        else if (this.target === 'stock') {
            const input = document.getElementById('stockSearch');
            if (input) input.value = code;
            Stock.render();
        }


        else if (this.target === 'sup') {
            const input = document.getElementById('buyProdName');
            if (input) input.value = code;
            Suppliers.handleSearch(code);
        }
    },


    stop() {
        if (this.instance) {
            this.instance.stop().then(() => {
                this.instance.clear();
                this.instance = null;
            }).catch(err => {
                console.warn('Failed to stop scanner', err);
            });
        }

        const ui = document.getElementById('scanner-ui');
        if (ui) {
            ui.style.display = 'none';
            ui.innerHTML = '';
            document.body.appendChild(ui);
        }

        this.isScanning = false;
    }
};
;


// ===============================
// 🔎📘 Searchable Full Guide (AR/EN)
// ===============================
window.HelpText = {
  data: {
    ar: [{"title": "🚀 البداية وتشغيل التطبيق", "body": "عند تشغيل التطبيق لأول مرة:\n- تظهر شاشة اختيار اللغة (عربي / English) ويتم حفظها تلقائياً.\n- بعدها تظهر شاشة تسجيل الدخول:\n  👑 مدير النظام: صلاحيات كاملة (إعدادات/إضافة/تعديل/حذف/تقارير/نسخ احتياطي).\n  👤 موظف مبيعات: البيع وإدارة السلة والقبض والاطلاع (حسب صلاحيات النظام).\nملاحظة: في حال انتهاء التجربة/التفعيل قد يعمل النظام بوضع قراءة فقط."}, {"title": "⚙️ الإعدادات الأساسية", "body": "🏢 بيانات المتجر:\n- اسم المتجر، الهاتف، العنوان (وتظهر على الفواتير والتقارير).\n\n🔑 كلمات المرور:\n- كلمة مرور المدير وكلمة مرور الموظف (يفضّل تغييرها بعد التثبيت).\n\n💱 سعر الصرف:\n- هو السعر المعتمد للتحويل بين الدولار/الليرة داخل النظام.\n- يُستخدم في: الديون، التصريف، بعض التقارير، وأي عملية تحتاج تحويل.\nتنبيه: تغيير سعر الصرف لا يعدّل الفواتير القديمة، بل يؤثر على العمليات الجديدة."}, {"title": "📦 المخزون والمواد", "body": "➕ إضافة مادة:\n- الاسم، الباركود (إن وجد)، التصنيف، الوحدة.\n- تكلفة الشراء ($) وسعر البيع ($) وسعر الجملة (اختياري).\n- الكمية الحالية وحدّ النقص (لتظهر بالنواقص عند الوصول للحد).\n\n✏️ تعديل مادة:\n- تعديل السعر/التكلفة/الكمية/حد النقص.\n- يفضّل عدم تعديل التكلفة التاريخية لمواد قديمة إلا عند الحاجة.\n\n📝 الجرد:\n- يُستخدم عندما تختلف الكميات الواقعية عن النظام.\n- أدخل الكمية الصحيحة ثم احفظ؛ سيظهر الفرق بالمخزون وتقارير الحركة."}, {"title": "🛒 الكاشير ونقطة البيع", "body": "🛒 السلة:\n- أضف المواد، عدّل الكمية، واحذف عنصر عند الحاجة.\n\n🎁 الحسم/الخصم:\n- خصم مبلغ أو نسبة (بحسب الشاشة).\n- الخصم يقلل صافي الربح (ويظهر في التقارير ضمن الخصومات إن كان مفعل).\n\n⏸️ تعليق فاتورة:\n- استخدمه لتأجيل البيع (زبون رجع لاحقاً…).\n- لاستعادتها: افتح “طلبات معلقة” أو الشريط الخاص بالتعليق (حسب الواجهة).\n\n✅ إنهاء البيع:\n- اختر عملة الدفع (دولار/ليرة/محفظة).\n- يمكن طباعة/حفظ PDF وإرسال واتساب (إن كانت الأزرار موجودة)."}, {"title": "👥 الزبائن والديون (كشف/قبض)", "body": "👤 الزبائن:\n- زبون نقدي: لا دين عليه.\n- زبون آجل: تظهر عليه ذمم (دين).\n\n💵 قبض دفعة:\n- من حساب الزبون اضغط “قبض” وسجل المبلغ.\n- الدفعة تخفّض الدين وتُسجَّل في الصندوق/المالية.\n\n📜 كشف حساب:\n- يعرض كل عمليات الزبون (مبيعات/دفعات/تعديلات).\nمصطلحات سريعة:\n- مدين = عليه مبلغ.\n- دائن = له رصيد عندك (نادراً، حسب سياسة النظام)."}, {"title": "🚚 الموردين (شراء/تسديد/كشف)", "body": "🧾 مشتريات من المورد:\n- تسجل فواتير الشراء وتزيد المخزون وتؤثر على التكلفة.\n\n💸 تسديد مورد:\n- من حساب المورد اضغط “تسديد” وأدخل المبلغ.\n- التسديد يُخفّض دين المورد ويخصم من الصندوق.\n\n📜 كشف مورد:\n- يعرض كل حركات المورد (مشتريات/تسديدات)."}, {"title": "💰 الصندوق والمحافظ", "body": "💰 صندوق المحل:\n- وارد (+): إدخال أموال للصندوق.\n- صادر (-): سحب/مصروف/دفع.\n- يمكن ضبط الرصيد يدوياً عند اختلاف الدرج عن النظام (يفضل مع سبب).\n\n📱 المحافظ:\n- إنشاء محافظ (كاش، بنك، محفظة رقمية…).\n- تحويل بين المحافظ عند الحاجة.\n\n🔄 تصريف عملة:\n- تحويل دولار ⇄ ليرة حسب سعر الصرف المعتمد."}, {"title": "📊 التقارير والمحاسبة", "body": "📅 تقرير Z / تقرير اليوم:\n- يوضح مبيعات اليوم والسيولة والدفعات.\n\n📚 دفتر الأستاذ / القيود اليومية:\n- يعرض القيود المحاسبية (مدين/دائن) حسب العمليات.\n\n⚖️ ميزان المراجعة:\n- للتأكد أن القيود متوازنة (المدين = الدائن)."}, {"title": "🤖 الذكاء الاصطناعي والسكور", "body": "💎 سكور المحل (Business Score):\n- مؤشر صحة المحل (مبيعات، ديون، سيولة، انتظام العمل… حسب التصميم).\n- كلما تحسنت السيولة وقلّت الديون وزادت المبيعات يتحسن السكور.\n\n🤖 المساعد الذكي:\n- يعطي ملخصات ومؤشرات وقد يقدم اقتراحات تحسين."}, {"title": "🛡️ النسخ الاحتياطي والأمان", "body": "📥 حفظ نسخة بالجهاز:\n- يفضل يومياً أو قبل أي تعديل كبير.\n- احتفظ بالملف أو أرسله لنفسك (واتساب/تيليجرام) للأمان.\n\n📤 استرداد نسخة:\n- يعيد البيانات كما كانت وقت أخذ النسخة.\n\n🔐 الأمان:\n- التطبيق يعمل أوفلاين ولا يرفع بيانات لسيرفر خارجي (حسب الإعدادات)."}, {"title": "🚪 الخروج من التطبيق", "body": "- عند الضغط على زر الرجوع من الصفحة الرئيسية يفضّل أن يسألك النظام: هل تريد الخروج؟\n- ويمكن اقتراح أخذ نسخة احتياطية قبل الخروج لتجنب فقدان البيانات."}],
    en: [{"title": "🚀 Getting started", "body": "On first launch:\n- Choose language (Arabic / English). The selection is saved automatically.\n- Then login screen:\n  👑 System Admin: full access (settings/add/edit/delete/reports/backup).\n  👤 Sales Staff: POS and collections (depending on permissions).\nNote: if trial/activation ends, the app may switch to read-only mode."}, {"title": "⚙️ Core settings", "body": "🏢 Store info:\n- Store name, phone, address (shown on invoices and reports).\n\n🔑 Passwords:\n- Admin password and Staff password (change after installation).\n\n💱 Exchange rate:\n- Used for USD↔SYP conversions (debts, exchange, reports).\nImportant: changing the rate does not alter past invoices—only new operations."}, {"title": "📦 Stock & items", "body": "➕ Add item:\n- Name, barcode (optional), category, unit.\n- Cost ($), retail price ($), wholesale (optional).\n- Quantity and low-stock threshold.\n\n✏️ Edit item:\n- Update price/cost/qty/threshold as needed.\n\n📝 Inventory count:\n- Use when actual stock differs from the system.\n- Enter correct qty and save to record differences."}, {"title": "🛒 Cashier & POS", "body": "🛒 Cart:\n- Add items, change quantity, remove item.\n\n🎁 Discount:\n- Amount or percent (depending on screen).\n- Discounts reduce net profit.\n\n⏸️ Hold invoice:\n- Save a sale to complete later.\n- Restore it from “Held orders” (depending on UI).\n\n✅ Checkout:\n- Choose payment currency (USD/SYP/wallet).\n- Optionally save PDF and share via WhatsApp (if enabled)."}, {"title": "👥 Customers & debts (statements/collections)", "body": "Customers can be cash or credit.\n💵 Collect payment:\n- From customer account, record a payment to reduce debt.\n📜 Statement:\n- Shows sales/payments and current balance.\nQuick terms:\n- Debit = customer owes money.\n- Credit = customer has a balance (rare; depends on policy)."}, {"title": "🚚 Suppliers", "body": "Record purchases to update stock and supplier debt.\n💸 Pay supplier:\n- Record a payment to reduce supplier debt and reduce cash.\n📜 Supplier statement shows all purchases and payments."}, {"title": "💰 Cash & wallets", "body": "Cash drawer:\n- In (+): add cash.\n- Out (-): expense/withdraw/payment.\nWallets:\n- Create multiple wallets and transfer between them.\n🔄 Currency exchange uses the saved exchange rate."}, {"title": "📊 Reports & accounting", "body": "Z-Report / Daily report shows sales and cash flow.\nJournal/Ledger shows debit/credit entries.\nTrial balance verifies totals (debit = credit)."}, {"title": "🤖 AI & Business Score", "body": "Business Score indicates store health (sales, debts, liquidity…).\nAI assistant provides insights and improvement suggestions."}, {"title": "🛡️ Backup & security", "body": "Save device backup regularly (daily or before big changes).\nRestore backup to revert data to a previous state.\nThe system is designed to work offline and keep data local."}, {"title": "🚪 Exit", "body": "On back button from home screen, it is best practice to ask before exiting and optionally suggest taking a backup."}]
  },
  _sections: null,

  _getLang(){
    try{
      if (window.I18N && typeof I18N.getLang === 'function') return I18N.getLang();
    }catch(e){}
    return (localStorage.getItem('ward_lang') || 'ar');
  },

  open(){
    const dlg = document.getElementById('helpTextDialog');
    const body = document.getElementById('helpTextBody');
    const input = document.getElementById('helpTextSearch');
    const info  = document.getElementById('helpTextInfo');
    const title = document.getElementById('helpTextTitle');
    if(!dlg || !body || !input || !info) return alert('Help dialog missing');

    const lang = (this._getLang() === 'en') ? 'en' : 'ar';
    const sections = this.data[lang] || this.data.ar;
    this._sections = sections;

    if(title) title.textContent = (lang==='en') ? '📘 Full Guide' : '📘 الدليل الشامل';
    input.placeholder = (lang==='en')
      ? 'Search… e.g. statement / debt / stock / expense'
      : 'ابحث… مثال: كشف / قبض / مخزون / مصروف';

    body.innerHTML = sections.map((s, i)=>`
      <div class="card help-sec" data-i="${i}" style="margin-bottom:12px">
        <h3 class="help-h" style="margin:0 0 8px 0">${HelpText._esc(s.title)}</h3>
        <div class="help-t" style="white-space:pre-line; line-height:1.85; font-weight:700; color:#e5e7eb">
          ${HelpText._esc(s.body)}
        </div>
      </div>
    `).join('');

    input.value = '';
    info.textContent = (lang==='en') ? 'Type to search inside the guide…' : 'اكتب كلمة للبحث داخل الدليل…';
    input.oninput = ()=> this.search(input.value);

    try { dlg.showModal(); } catch(e) { dlg.setAttribute('open',''); }
  },

  search(q){
    const body = document.getElementById('helpTextBody');
    const info = document.getElementById('helpTextInfo');
    if(!body || !info) return;
    const sections = this._sections || this.data.ar;

    const query = String(q||'').trim();
    const cards = Array.from(body.querySelectorAll('.help-sec'));
    cards.forEach(c=>{
      c.style.display='';
      const i = Number(c.getAttribute('data-i'));
      const sec = sections[i];
      c.querySelector('.help-h').innerHTML = HelpText._esc(sec.title);
      c.querySelector('.help-t').innerHTML = HelpText._esc(sec.body);
    });

    const lang = (this._getLang()==='en') ? 'en' : 'ar';

    if(!query){
      info.textContent = (lang==='en') ? 'Type to search inside the guide…' : 'اكتب كلمة للبحث داخل الدليل…';
      return;
    }

    const qn = this._norm(query);
    let hits=0;
    let first=null;

    cards.forEach(c=>{
      const i = Number(c.getAttribute('data-i'));
      const sec = sections[i];
      const hay = this._norm(sec.title + '\n' + sec.body);
      if(!hay.includes(qn)){
        c.style.display='none';
        return;
      }
      hits++;
      if(!first) first=c;
      c.querySelector('.help-h').innerHTML = this._highlight(sec.title, query);
      c.querySelector('.help-t').innerHTML = this._highlight(sec.body, query);
    });

    info.textContent = hits
      ? ((lang==='en') ? `✅ Found ${hits} result(s) for: "${query}"` : `✅ تم العثور على ${hits} نتيجة لكلمة: "${query}"`)
      : ((lang==='en') ? `❌ No results for: "${query}"` : `❌ لا توجد نتائج لكلمة: "${query}"`);

    if(first) try { first.scrollIntoView({behavior:'smooth', block:'start'}); } catch(e){}
  },

  _esc(s){
    return String(s??'')
      .replaceAll('&','&amp;')
      .replaceAll('<','&lt;')
      .replaceAll('>','&gt;');
  },
  _norm(s){
    return String(s??'')
      .toLowerCase()
      .replace(/\s+/g,' ')
      .replace(/[إأآ]/g,'ا')
      .replace(/ة/g,'ه')
      .trim();
  },
  _highlight(text,q){
    const escText = this._esc(text);
    const safeQ = String(q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const re = new RegExp(safeQ,'gi');
    return escText.replace(re, (m)=>`<mark style="padding:0 4px;border-radius:6px">${this._esc(m)}</mark>`);
  }
};
 


/* ==========================================
💰 Ward Currency Transformation Engine
حل مشكلة حذف الأصفار - الفترة الانتقالية
========================================== */
window.CurrencyOps = {
  // 1 ليرة جديدة = 100 ليرة قديمة
  factor: 100,
  // عرض مزدوج (الجديد + القديم)
  dualDisplay: true,

  // تهيئة من الإعدادات إن وجدت
  syncFromConfig() {
    try {
      const cfg = (window.Data && Data.state && Data.state.config) ? Data.state.config : null;
      if (cfg && typeof cfg.dualCurrencyDisplay !== 'undefined') {
        this.dualDisplay = !!cfg.dualCurrencyDisplay;
      }
    } catch (e) {}
  },

  // يعرض قيمة بالليرة "الجديدة" ويضيف القديمة بين قوسين عند تفعيل dualDisplay
  formatNewValue(valNew) {
    const vNew = Number(valNew) || 0;
    // عرض لا يتجاوز رقمين بعد الفاصلة (بدون تقريب مبكر في الحساب)
    const strNew = vNew.toLocaleString('en-US', { maximumFractionDigits: 2 });
    if (this.dualDisplay) {
      // القديمة للعرض فقط (بدون كسور)
      const vOld = Math.round(vNew * this.factor);
      const strOld = vOld.toLocaleString('en-US', { maximumFractionDigits: 0 });
      return `<span class="price-display"><span class="curr-new">${strNew}</span><small class="curr-old">(${strOld})</small></span>`;
    }
    return `<span class="curr-new">${strNew}</span>`;
  },

  // يعرض قيمة بالدولار على شكل ليرة باستخدام سعر الصرف "الجديد"
  formatFromUSD(usdAmount, rate) {
    const r = Number(rate) || (window.App && App.rate ? App.rate() : 1);
    const valNew = (Number(usdAmount) || 0) * r;
    // لا نقوم بأي تقريب هنا؛ التقريب يتم للعرض فقط
    return this.formatNewValue(valNew);
  },

  // تنظيف الإدخال: إذا أدخل المستخدم بالقديم نحوله للجديد
  normalizeInput(rawValue, isOldMode) {
    const v = Number(rawValue);
    if (isNaN(v)) return 0;
    return isOldMode ? (v / this.factor) : v;
  },

  // زر إدخال بالقديم لحقل
  injectOldCurrencyToggle(inputId, opts = {}) {
    const input = document.getElementById(inputId);
    if (!input || !input.parentNode) return;

    // منع التكرار
    if (input.parentNode.querySelector('.currency-toggler')) return;

    const label = opts.label || '🧮 إدخال بالقديم (÷100)';
    const activeLabel = opts.activeLabel || '✅ وضع القديم مفعل';

    const btn = document.createElement('button');
    btn.className = 'currency-toggler';
    btn.type = 'button';
    btn.innerHTML = label;

    let isOldMode = false;

    btn.onclick = (e) => {
      e.preventDefault();
      isOldMode = !isOldMode;
      btn.classList.toggle('active', isOldMode);
      btn.innerHTML = isOldMode ? activeLabel : label;
      input.style.borderColor = isOldMode ? 'var(--gold)' : '';
      input.dataset.isOld = isOldMode ? 'true' : 'false';
    };

    // قبل الحقل
    input.parentNode.insertBefore(btn, input);

    // عند تغيير القيمة: نقسم فوراً لتصير "الجديدة" محفوظة بالحقل
    input.addEventListener('change', function() {
      if (this.dataset.isOld === 'true') {
        const val = parseFloat(this.value);
        if (!isNaN(val)) {
          this.value = (val / window.CurrencyOps.factor);
          this.style.backgroundColor = '#fbbf2440';
          setTimeout(() => this.style.backgroundColor='transparent', 300);
        }
      }
    });
  }
};

// sync once after load
setTimeout(() => {
  if (window.CurrencyOps) window.CurrencyOps.syncFromConfig();
}, 300);

