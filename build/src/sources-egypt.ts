/* Egyptian libraries and repositories that are free to read from, with the honest way in for each.
   Summaries only: every row links out to the library's own site. */

export type EgyptSource = {
    name: string;
    url: string;
    /** Store pages when the library is an app: both stores named, so the phone lands in the right one. */
    stores?: { label: string; url: string }[];
    /** What it offers, in one line. */
    what: string;
    /** How you actually get in: the line that decides whether it is useful to him. */
    access: string;
};

export const egyptSources: EgyptSource[] = [
    {
        name: 'بنك المعرفة المصري',
        url: 'https://www.ekb.eg/ar/home',
        what: 'المكتبة الرقمية القومية: بوابات للأطفال وطلبة المدارس والجامعات والباحثين والجمهور، وفيها محتوى دور نشر عالمية كبيرة (Elsevier وSpringer وWiley). فهارس كليات الصيدلة والأسنان في الجامعات المصرية بتوصّي عليه، وفيها قسم Dentistry بدوريات زي Journal of Dental Sciences وJADA.',
        access: 'تسجيل مجاني بالرقم القومي والإيميل',
    },
    {
        name: 'كتاب — كتب مصر الرقمية',
        url: 'https://play.google.com/store/apps/details?id=gov.mcit.digitalegypt.culturebooks',
        stores: [
            { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=gov.mcit.digitalegypt.culturebooks' },
            { label: 'App Store', url: 'https://apps.apple.com/eg/app/id6740453001' },
        ],
        what: 'أول مكتبة رقمية رسمية على الموبايل، فيها أكتر من 2000 كتاب من إصدارات وزارة الثقافة: الهيئة المصرية العامة للكتاب، وهيئة قصور الثقافة، والمركز القومي للترجمة.',
        access: 'تطبيق مجاني على أندرويد وiOS، من غير تسجيل',
    },
    {
        name: 'مكتبة الإسكندرية — مستودع الأصول الرقمية (DAR)',
        url: 'https://dar.bibalex.org/ar/landingPage/landingPage.aspx',
        what: 'مكتبة الإسكندرية الرقمية: حوالي 168 ألف مادة (مجموع أعداد التصنيفات على صفحة التصفح) كتب وصور وفيديو وصوتيات، وفيها أقسام علوم وتاريخ وأدب ولغة.',
        access: 'قراءة أونلاين من غير تسجيل',
    },
    {
        name: 'مؤسسة هنداوي — صفحات',
        url: 'https://www.safahat.org/books/',
        what: '3351 كتاب عربي مجاني، ترجمات ومؤلفات في العلوم والطب والتاريخ والفلسفة، وفيها سلاسل زي «مقدمات قصيرة جدًّا» و«الطب والحياة».',
        access: 'تحميل PDF من غير تسجيل',
    },
    {
        name: 'الهيئة العامة لقصور الثقافة',
        url: 'https://www.gocp.gov.eg/',
        what: 'موقع الهيئة فيه صفحات إصداراتها (تراث شعبي، أدب، سلاسل) بأسعار مطبوعة بالجنيه، ومفيش زرار تحميل.',
        access: 'شراء مطبوع أو قراءة في تطبيق كتاب',
    },
    {
        name: 'الهيئة المصرية العامة للكتاب',
        url: 'http://gebo.gov.eg/',
        what: 'الموقع بقى واجهة لمعرض القاهرة الدولي للكتاب ومعلومات عن الهيئة، مفيش مكتبة تحميل.',
        access: 'مفيش تحميل — في تطبيق كتاب أو المعرض',
    },
    {
        name: 'مستودع الأكاديمية العربية للعلوم والتكنولوجيا (Open Access)',
        url: 'http://openaccess.aast.edu/',
        what: 'مستودع فيه آلاف الكتب والرسائل، بس الوصول ليه لأعضاء الأكاديمية.',
        access: 'لأعضاء الأكاديمية فقط',
    },
];
