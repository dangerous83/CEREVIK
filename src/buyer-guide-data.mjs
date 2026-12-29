// Original buyer guidance. No estimated market prices, fabricated results or local office claims.
export const BUYER_COPY = {'Guide':'دليل','In this guide':'في هذا الدليل'};
const t = (en, ar) => { BUYER_COPY[en] = ar; return en; };
export const BUYER_DATE = '2026-12-30';
export const BUYER_DATE_LABEL = t('30 December 2026', '30 ديسمبر 2026');
export const BUYER_BY = t('By CEREVIK', 'بقلم CEREVIK');
export const BUYER_READ = t('Related work and next steps', 'أعمال ذات صلة والخطوات التالية');
export const BUYER_GUIDES = [
  {
    slug: 'platform-development-cost-uae', parent: ['Digital Platform','platforms.html'], interest: 'platform',
    title: t('Platform development costs in the UAE','تكلفة تطوير المنصات الرقمية في الإمارات'),
    headline: t('What does custom platform development cost for a UAE business?','ما تكلفة تطوير منصة رقمية مخصصة لشركة في الإمارات؟'),
    seo: {title:'Custom Platform Development Cost for Dubai & UAE Businesses', description:'Plan a custom business platform, dashboard or customer portal in Dubai or the UAE. Learn what affects cost, what an MVP needs and how to compare quotes.'},
    seoAr: {title:'تكلفة تطوير المنصات الرقمية المخصصة للشركات في دبي والإمارات',description:'خطط لتطوير منصة أعمال أو لوحة تحكم أو بوابة عملاء في الإمارات. تعرّف على عوامل التكلفة ونطاق النسخة الأولى وكيفية مقارنة عروض الأسعار.'},
    lead: t('A platform is more than its screens. Start with the people who use it, the tasks they must finish and the data they need. These choices decide the size of the build.','المنصة أكثر من مجرد واجهات. ابدأ بتحديد المستخدمين والمهام التي يحتاجون إلى إنجازها والبيانات اللازمة. هذه القرارات تحدد حجم المشروع.'),
    card: 'assets/img/editorial/platform-network.webp',
    topics: [t('Custom platform development','تطوير المنصات المخصصة'),t('Customer portals','بوابات العملاء'),t('Business dashboards','لوحات تحكم الأعمال')],
    sections: [
      {id:'scope',title:t('Three different starting points','ثلاث نقاط بداية مختلفة'),items:[
        [t('Public project website','موقع عام للمشاريع'),t('Displays information, media and a clear enquiry or registration flow. Malath Connect is a public portfolio example. Start here if visitors mainly need to discover and respond.','يعرض المعلومات والوسائط ويتيح الاستفسار أو التسجيل بوضوح. منصة Malath Connect مثال من أعمالنا العامة. ابدأ بهذا الخيار إذا كان هدف الزائر الاستكشاف والتواصل.')],
        [t('Customer or member portal','بوابة للعملاء أو الأعضاء'),t('Adds accounts, private information, roles, logins and workflows such as requests or approvals. Plan access rules and recovery before designing the screens.','تضيف الحسابات والمعلومات الخاصة والصلاحيات وتسجيل الدخول ومسارات الطلبات أو الموافقات. خطط لقواعد الوصول واستعادة الحساب قبل تصميم الشاشات.')],
        [t('Operations dashboard or AI application','لوحة عمليات أو تطبيق بالذكاء الاصطناعي'),t('May need data connections, permissions, reporting, automated actions and human review. The difficult part is often the data and rules, not the visual layout.','قد يتطلب ربط البيانات والصلاحيات والتقارير والإجراءات الآلية والمراجعة البشرية. غالباً ما تكمن صعوبة المشروع في البيانات والقواعد لا في الشكل البصري.')]
      ]},
      {id:'cost',title:t('What changes the quote?','ما الذي يغيّر عرض السعر؟'),items:[
        [t('Users and roles','المستخدمون والصلاحيات'),t('List each role and its allowed actions. An administrator, employee and customer should not see the same private information.','حدد كل دور والإجراءات المسموح بها. لا ينبغي أن يرى المدير والموظف والعميل المعلومات الخاصة نفسها.')],
        [t('Data and integrations','البيانات والتكاملات'),t('Clarify whether data is entered manually, imported from a spreadsheet or supplied by another system. Include API access, permissions and any recurring provider costs.','حدد إن كانت البيانات تُدخل يدوياً أو تُستورد من جدول أو تأتي من نظام آخر. أدرج صلاحيات واجهات البرمجة وأي تكاليف دورية لمزودي الخدمة.')],
        [t('Languages and ongoing care','اللغات والصيانة المستمرة'),t('Arabic and English affect navigation, layouts, fields and testing. Budget for hosting, backups, maintenance and future changes separately from the initial build.','تؤثر العربية والإنجليزية في التنقل والتصميم والحقول والاختبارات. خصص ميزانية للاستضافة والنسخ الاحتياطي والصيانة والتعديلات المستقبلية بشكل منفصل عن تكلفة التطوير الأولية.')],
      ]},
      {id:'mvp',title:t('Make the first release smaller','اجعل الإصدار الأول أصغر'),paragraph:t('Choose one complete workflow: for example, a customer creates a request, a staff member reviews it, and the customer receives a status update. Launch and test that flow before adding dashboards, AI features or more integrations. A custom quote is more useful once these boundaries are clear.','اختر مسار عمل متكاملاً واحداً: يرسل العميل طلباً، يراجعه الموظف، ثم يتلقى العميل تحديثاً للحالة. اختبر هذا المسار وأطلقه قبل إضافة لوحات التحكم أو خصائص الذكاء الاصطناعي أو تكاملات إضافية. يصبح عرض السعر المخصص أكثر فائدة بعد توضيح هذه الحدود.')},
      {id:'brief',title:t('What to ask for in a proposal','ما الذي تطلبه في عرض المشروع؟'),items:[
        [t('Scope and acceptance','النطاق ومعايير القبول'),t('Which user journeys, integrations and languages are included? How will the working release be tested and approved?','ما مسارات المستخدم والتكاملات واللغات المشمولة؟ وكيف سيُختبر الإصدار العامل ويُعتمد؟')],
        [t('Ownership and handover','الملكية والتسليم'),t('Who controls the domain, hosting account, source code and data? Ask how you receive access, backups and documentation.','من يتحكم في النطاق وحساب الاستضافة والكود المصدري والبيانات؟ اسأل عن آلية تسليم الوصول والنسخ الاحتياطية والوثائق.')]
      ]}
    ],
    links:[['case-studies.html#malath-connect',t('See Malath Connect in Abu Dhabi','شاهد منصة Malath Connect في أبوظبي')],['platforms.html',t('Explore our digital platforms','استكشف منصاتنا الرقمية')]],
    cta:{title:t('Plan your first platform release.','خطط للإصدار الأول من منصتك.'),lead:t('Tell us who will use it, what they need to do and what systems it must connect to. We will use that to scope a tailored quote.','أخبرنا بمن سيستخدمها وما الذي يحتاج إلى إنجازه والأنظمة التي يجب ربطها بها. سنحدد نطاق المشروع بناءً على ذلك لإعداد عرض سعر مخصص.'),text:t('Discuss your platform','ناقش مشروع منصتك')}
  },
  {
    slug:'corporate-website-design-dubai',parent:['Web UI/UX Design','services/web-ui-ux-design.html'],interest:'web-ui-ux-design',
    title:t('Corporate website design in Dubai','تصميم مواقع الشركات في دبي'),
    headline:t('How to plan a corporate website for a Dubai business','كيف تخطط لموقع إلكتروني لشركتك في دبي؟'),
    seo:{title:'Corporate Website Design Dubai: Buyer Planning Guide',description:'A practical guide for Dubai and UAE companies planning a corporate website, English and Arabic pages, project content, enquiries and technical handover.'},
    seoAr:{title:'دليل تصميم مواقع الشركات في دبي والإمارات',description:'دليل عملي لشركات دبي والإمارات لتخطيط موقع احترافي بالعربية والإنجليزية، وعرض المشاريع، واستقبال الاستفسارات، والتسليم الفني.'},
    lead:t('A corporate website should make three things clear: what your company offers, why a buyer should trust it and how to start a conversation. Design every page around those decisions.','يجب أن يوضح موقع الشركة ثلاثة أمور: ما تقدمه الشركة، ولماذا يثق بها العميل، وكيف يبدأ التواصل. صمم كل صفحة حول هذه القرارات.'),
    card:'assets/img/scenes/web-ui-ux-design.webp',topics:[t('Corporate website design','تصميم مواقع الشركات'),t('Bilingual websites','المواقع ثنائية اللغة'),t('Client enquiries','استفسارات العملاء')],
    sections:[
      {id:'content',title:t('The pages a client needs','الصفحات التي يحتاجها العميل'),items:[
        [t('Home and service pages','الصفحة الرئيسية وصفحات الخدمات'),t('Give each important service a clear page with the problem it solves, an example of the work and a way to request a quote. Make the homepage a guide, not a catalogue of slogans.','خصص لكل خدمة مهمة صفحة واضحة تشرح المشكلة التي تحلها وتعرض مثالاً من العمل وطريقة لطلب عرض سعر. اجعل الصفحة الرئيسية دليلاً لا مجموعة شعارات.')],
        [t('Evidence and contact','الأدلة والتواصل'),t('Use real case studies, portfolio images and public client websites. Keep company information, phone numbers and enquiry forms easy to find. SecureVisa and ITSEC are examples in our UAE portfolio.','استخدم دراسات حالة حقيقية وصور الأعمال وروابط مواقع العملاء العامة. اجعل معلومات الشركة وأرقام الهاتف ونماذج الاستفسار سهلة الوصول. SecureVisa وITSEC مثالان من أعمالنا في الإمارات.')]
      ]},
      {id:'bilingual',title:t('Plan Arabic and English together','خطط للعربية والإنجليزية معاً'),paragraph:t('A right-to-left interface needs more than translated paragraphs. Navigation, mobile menus, mixed Arabic and English names, form labels and text lengths must be tested. Give each language its own address and search metadata so visitors can arrive directly in their preferred language.','تحتاج الواجهة من اليمين إلى اليسار إلى أكثر من ترجمة الفقرات. يجب اختبار التنقل وقوائم الجوال والأسماء المختلطة والحقول وأطوال النصوص. خصص عنواناً وبيانات بحث لكل لغة حتى يصل الزائر مباشرة إلى لغته المفضلة.')},
      {id:'measure',title:t('Measure enquiries, not only page views','قس الاستفسارات لا مشاهدات الصفحات فقط'),items:[
        [t('Choose a primary action','اختر إجراءً أساسياً'),t('Decide whether a visitor should request a proposal, call, use WhatsApp or schedule a conversation. Keep that action consistent across service pages.','حدد هل ينبغي للزائر طلب عرض أو الاتصال أو استخدام واتساب أو ترتيب محادثة. حافظ على اتساق هذا الإجراء عبر صفحات الخدمات.')],
        [t('Test on real mobile layouts','اختبر واجهات الجوال الفعلية'),t('Check navigation, readable text, form completion and loading speed on slower connections before launch. A good lab performance score is useful, but it does not guarantee enquiries.','اختبر التنقل وقابلية القراءة وإكمال النماذج وسرعة التحميل على الاتصالات الأبطأ قبل الإطلاق. نتيجة الأداء المختبرية الجيدة مفيدة لكنها لا تضمن الاستفسارات.')]
      ]},
      {id:'handover',title:t('Compare proposals before signing','قارن عروض المشاريع قبل التوقيع'),paragraph:t('Ask each studio for the exact pages, languages, copywriting, content migration, design revisions, form delivery, SEO setup, ownership and post-launch support included. Compare the same scope, then decide which work can wait for a second phase.','اطلب من كل استوديو تحديد الصفحات واللغات وكتابة المحتوى وترحيله وتعديلات التصميم وتسليم النماذج وإعدادات البحث والملكية والدعم بعد الإطلاق. قارن النطاق نفسه ثم حدد ما يمكن تأجيله إلى مرحلة ثانية.')}
    ],
    links:[['client-websites.html',t('View client websites','شاهد مواقع العملاء')],['case-studies.html',t('Explore UAE case studies','استكشف دراسات الحالة في الإمارات')],['services/web-ui-ux-design.html','Web UI/UX Design']],
    cta:{title:t('Plan your corporate website.','خطط لموقع شركتك.'),lead:t('Share your business, current website if you have one and the action you want visitors to take. We can help define the next release.','شارك معنا طبيعة نشاطك وموقعك الحالي إن وجد والإجراء الذي تريد من الزوار اتخاذه. يمكننا مساعدتك في تحديد نطاق الإصدار القادم.'),text:t('Discuss your website','ناقش مشروع موقعك')}
  },
  {
    slug:'ai-advertising-for-uae-businesses',parent:['AI Video Dubai & UAE','services/ai-video-dubai.html'],interest:'ai-video',
    title:t('AI advertising for UAE businesses','الإعلانات بالذكاء الاصطناعي لشركات الإمارات'),
    headline:t('How to plan an AI video advertising campaign in the UAE','كيف تخطط لحملة إعلانات فيديو بالذكاء الاصطناعي في الإمارات؟'),
    seo:{title:'AI Video Advertising for Dubai & UAE Businesses: Campaign Guide',description:'Plan AI commercials for UAE companies: audience, Arabic and English scripts, product references, social formats, approvals and measurement.'},
    seoAr:{title:'دليل حملات إعلانات الفيديو بالذكاء الاصطناعي لشركات دبي والإمارات',description:'خطط لإعلانات فيديو بالذكاء الاصطناعي في الإمارات: الجمهور والنصوص العربية والإنجليزية ومراجع المنتجات وصيغ التواصل الاجتماعي والموافقات والقياس.'},
    lead:t('An effective ad starts with a clear message rather than an AI tool. Decide who should watch, what they should remember and what action comes next.','يبدأ الإعلان الفعّال برسالة واضحة لا بأداة ذكاء اصطناعي. حدد الجمهور وما الذي ينبغي أن يتذكره والإجراء التالي المطلوب منه.'),
    card:'assets/img/scenes/ai-video.webp',topics:[t('AI video advertising','إعلانات الفيديو بالذكاء الاصطناعي'),t('Arabic and English advertising','الإعلانات بالعربية والإنجليزية'),t('Social media commercials','إعلانات التواصل الاجتماعي')],
    sections:[
      {id:'message',title:t('Choose one message for each ad','اختر رسالة واحدة لكل إعلان'),items:[
        [t('Business and professional services','الأعمال والخدمات المهنية'),t('Explain one service or problem with a clear presenter or visual sequence. Our SecureVisa licensing ads show how a complex business topic can fit a concise format.','اشرح خدمة واحدة أو مشكلة محددة بواسطة مقدم واضح أو تسلسل مرئي. تُظهر إعلانات تراخيص SecureVisa من أعمالنا كيف يمكن تقديم موضوع تجاري معقد في صيغة موجزة.')],
        [t('Product and technology launches','إطلاق المنتجات والتقنيات'),t('Show the product, the use case and the next action. Use accurate reference material; the ITSEC case illustrates distinct visual versions of a technology campaign.','اعرض المنتج وحالة الاستخدام والإجراء التالي. استخدم مراجع دقيقة؛ توضح دراسة ITSEC نسخاً بصرية متنوعة لحملة تقنية.')]
      ]},
      {id:'format',title:t('Build for the channels from day one','خطط لصيغ القنوات منذ اليوم الأول'),paragraph:t('A vertical social ad and a widescreen brand film should not be treated as the same frame. Agree which versions need voice-over, captions, a strong opening and a final call to action. Plan Arabic and English scripts before production, not after the edit.','لا تتعامل مع إعلان طولي للتواصل الاجتماعي وفيلم علامة تجارية عريض باعتبارهما الإطار نفسه. حدد النسخ التي تحتاج إلى تعليق صوتي وترجمة وبداية قوية ودعوة ختامية للإجراء. خطط للنصوص العربية والإنجليزية قبل الإنتاج لا بعد المونتاج.')},
      {id:'review',title:t('Review facts, faces and rights','راجع الحقائق والوجوه والحقوق'),items:[
        [t('Product and brand accuracy','دقة المنتج والعلامة التجارية'),t('Provide approved logos, product references, prices and claims. Review the storyboard and final text before publishing. AI-generated detail needs human checking.','قدم الشعارات ومراجع المنتجات والأسعار والادعاءات المعتمدة. راجع اللوحة القصصية والنص النهائي قبل النشر. تتطلب التفاصيل المولّدة بالذكاء الاصطناعي تدقيقاً بشرياً.')],
        [t('Permissions and delivery','الأذونات والتسليم'),t('Agree how real faces, voices, music and third-party material may be used. Check the intended channel’s current advertising rules before launch.','اتفق على كيفية استخدام الوجوه الحقيقية والأصوات والموسيقى ومواد الجهات الخارجية. تحقق من قواعد الإعلان الحالية للقناة المستهدفة قبل الإطلاق.')]
      ]},
      {id:'measure',title:t('Measure each creative version','قس أداء كل نسخة إبداعية'),paragraph:t('Use different campaign links for your placements and keep the landing page promise consistent with the ad. Compare measurable visits and actual enquiries before commissioning more versions. A tap or view by itself is not a confirmed sale.','استخدم روابط حملات مختلفة لمواضع النشر وحافظ على اتساق وعد صفحة الهبوط مع الإعلان. قارن الزيارات القابلة للقياس والاستفسارات الفعلية قبل طلب مزيد من النسخ. النقرة أو المشاهدة وحدها ليست بيعاً مؤكداً.')}
    ],
    links:[['case-studies.html#securevisa',t('See the SecureVisa case study','شاهد دراسة حالة SecureVisa')],['case-studies.html#itsec',t('See the ITSEC case study','شاهد دراسة حالة ITSEC')],['services/ai-video-dubai.html',t('AI video for Dubai and the UAE','فيديو بالذكاء الاصطناعي لدبي والإمارات')],['pricing.html',t('Explore production packages','استكشف باقات الإنتاج')]],
    cta:{title:t('Brief us on your next campaign.','عرّفنا بحملتك القادمة.'),lead:t('Tell us the audience, your message, required formats and languages. We can scope the production and its deliverables.','أخبرنا بالجمهور والرسالة والصيغ واللغات المطلوبة. يمكننا تحديد نطاق الإنتاج ومخرجاته.'),text:t('Discuss your campaign','ناقش حملتك')}
  }
];
