export type Question = {
    q: string;
    options: string[];
    answer: number;
    why: string;
    /* The same question in English, shown first with the Arabic kept under it. */
    qEn?: string;
    optionsEn?: string[];
    whyEn?: string;
};

/** The chapter's own ten questions, in its order, with its own answer key. */
export const quiz: Question[] = [
    {
        q: 'أي العبارات التالية غير صحيحة عن النسيج الطلائي؟',
        options: ['يحتوي على أوعية دموية كثيرة تغذيه', 'خلاياه متلاصقة والمادة بين الخلوية قليلة', 'يستند على غشاء قاعدي', 'قدرته على التجديد عالية'],
        answer: 0,
        why: 'النسيج الطلائي عديم الأوعية؛ غذاؤه بالانتشار من النسيج الضام المجاور.',
        qEn: "Which of these statements about epithelial tissue is not correct?",
        optionsEn: ["it has many blood vessels feeding it", "its cells are close together with little material between them", "it rests on a basement membrane", "its power of regeneration is high"],
        whyEn: "Epithelial tissue has no vessels; it is fed by diffusion from the adjacent connective tissue.",
    },
    {
        q: 'النسيج الطلائي المبطن للحويصلات الهوائية هو:',
        options: ['بسيط مكعبي', 'مطبق حرشفي', 'بسيط حرشفي', 'كاذب المطبق'],
        answer: 2,
        why: 'جدار الحويصلة رقيق جدًا لتبادل الغازات، فهو بسيط حرشفي.',
        qEn: "The epithelium lining the lung alveoli is:",
        optionsEn: ["simple cuboidal", "stratified squamous", "simple squamous", "pseudostratified"],
        whyEn: "The alveolar wall is very thin for gas exchange, so it is simple squamous.",
    },
    {
        q: 'النسيج الطلائي الذي يبطن القلب والأوعية الدموية يُسمى:',
        options: ['Mesothelium', 'Endothelium', 'Urothelium', 'Neuroepithelium'],
        answer: 1,
        why: 'Endothelium يبطن الأوعية والقلب، أما mesothelium فيغطي الأغشية المصلية.',
        qEn: "The epithelium that lines the heart and the blood vessels is called:",
        optionsEn: ["mesothelium", "endothelium", "urothelium", "neuroepithelium"],
        whyEn: "Endothelium lines the vessels and the heart, while mesothelium covers the serous membranes.",
    },
    {
        q: 'الأنابيب الملتوية في الكلى (القريب والبعيد) مبطنة بـ:',
        options: ['بسيط حرشفي', 'بسيط عمودي', 'مطبق مكعبي', 'بسيط مكعبي'],
        answer: 3,
        why: 'خلايا مكعبية بنواة مستديرة مركزية، ووظيفتها إفراز وامتصاص.',
        qEn: "The convoluted tubules of the kidney, proximal and distal, are lined by:",
        optionsEn: ["simple squamous", "simple columnar", "stratified cuboidal", "simple cuboidal"],
        whyEn: "Cubical cells with a round central nucleus, and their work is secretion and absorption.",
    },
    {
        q: 'الحافة الفرشية (brush border) في الأمعاء الدقيقة تتكوّن من:',
        options: ['Cilia', 'Microvilli', 'Stereocilia', 'طيّات قاعدية'],
        answer: 1,
        why: 'الزوائد الدقيقة (microvilli) هي التي تكوّن الحافة الفرشية وتزيد مساحة الامتصاص.',
        qEn: "The brush border of the small intestine is made of:",
        optionsEn: ["cilia", "microvilli", "stereocilia", "basal infoldings"],
        whyEn: "The microvilli make the brush border and increase the absorbing surface.",
    },
    {
        q: 'النسيج الكاذب المطبق (pseudostratified) يتميّز بأن:',
        options: ['كل خلاياه تلمس الغشاء القاعدي', 'لا تلمس أي خلية الغشاء القاعدي', 'يتكوّن من طبقتين من الخلايا الحرشفية', 'لا يحتوي على خلايا كأسية'],
        answer: 0,
        why: 'كل الخلايا تلمس الغشاء القاعدي، لكن النوى على مستويات مختلفة.',
        qEn: "Pseudostratified epithelium is distinguished by:",
        optionsEn: ["every cell touching the basement membrane", "no cell touching the basement membrane", "being made of two layers of squamous cells", "having no goblet cells"],
        whyEn: "Every cell touches the basement membrane, but the nuclei sit at different levels.",
    },
    {
        q: 'خلايا goblet cells توجد بكثرة في ظهارة:',
        options: ['المثانة البولية', 'المريء', 'قناة فالوب', 'القصبة الهوائية'],
        answer: 3,
        why: 'الظهارة التنفسية الكاذبة المطبقية المهدبة تحتوي خلايا كأسية تفرز المخاط.',
        qEn: "Goblet cells are found in large numbers in the epithelium of:",
        optionsEn: ["the urinary bladder", "the oesophagus", "the fallopian tube", "the trachea"],
        whyEn: "The ciliated pseudostratified respiratory epithelium holds goblet cells that secrete mucus.",
    },
    {
        q: 'النسيج الطلائي الانتقالي يوجد في:',
        options: ['المريء', 'المهبل', 'القرنية', 'الحالب'],
        answer: 3,
        why: 'الحالب والمثانة والكؤوس الكلوية مبطنة بالنسيج الانتقالي.',
        qEn: "Transitional epithelium is found in:",
        optionsEn: ["the oesophagus", "the vagina", "the cornea", "the ureter"],
        whyEn: "The ureter, the bladder and the renal calyces are lined by transitional epithelium.",
    },
    {
        q: 'خلايا المظلة (umbrella cells) خاصية مميزة لـ:',
        options: ['النسيج الانتقالي', 'النسيج الكاذب المطبق', 'المطبق المكعبي', 'العمودي البسيط'],
        answer: 0,
        why: 'خلايا المظلة محدبة وثنائية النواة وسطحها مغطى بـ uroplakin.',
        qEn: "Umbrella cells are a feature of:",
        optionsEn: ["transitional epithelium", "pseudostratified epithelium", "stratified cuboidal epithelium", "simple columnar epithelium"],
        whyEn: "The umbrella cells are dome shaped and binucleated, with uroplakin on their surface.",
    },
    {
        q: 'قنوات الغدد العرقية مبطنة بـ:',
        options: ['كاذب المطبق', 'مطبق مكعبي', 'مطبق عمودي', 'بسيط عمودي'],
        answer: 1,
        why: 'قنوات الغدد العرقية طبقتان من خلايا مكعبية، أي مطبق مكعبي.',
        qEn: "The ducts of the sweat glands are lined by:",
        optionsEn: ["pseudostratified", "stratified cuboidal", "stratified columnar", "simple columnar"],
        whyEn: "The ducts of the sweat glands are two layers of cubical cells, which is stratified cuboidal.",
    },
];

/** One-page review: only what the chapter itself states. */
export const sheetTraps: string[] = [
    '«النسيج الطلائي عديم الأوعية» لا تعني «لا يحتوي أعصاب»؛ هو عديم الأوعية الدموية لكنه مُعصّب بنهايات عصبية حرة.',
    'Pseudostratified ليس مطبقًا؛ كل خلاياه تلمس الغشاء القاعدي، والشكل فقط يوحي بغير ذلك.',
    'الاسم يُنسب للخلية السطحية في المطبق، وليس للقاعدية.',
    'المثانة والحالب والكؤوس الكلوية = انتقالي، وليست مطبقًا حرشفيًا. أما الإحليل فيحتوي انتقالي في بدايته ومطبقًا حرشفيًا في نهايته.',
    'Stereocilia ليست أهدابًا؛ هي زوائد دقيقة طويلة قلبها أكتين وغير متحركة.',
    'Desmosome يربط خلية بخلية بخيوط كيراتين، أما hemidesmosome فيربط الخلية بالغشاء القاعدي بالإنترجرين.',
    'الغشاء القاعدي ليس خلايا؛ هو طبقة بروتينية غير خلوية، تُرى بـ PAS.',
    'الحويصلات الهوائية حرشفي بسيط، والوظيفة اللي بتتسأل عليها هي تبادل الغازات مش الحماية؛ رقة الجدار هي اللي بتسمح بالانتشار.',
    'عدد طبقات الانتقالي بيتغير حسب امتلاء المثانة، مش رقم ثابت؛ لو السؤال طلب رقم، اقرأ صياغته الأول — غالبًا بيوصف حالة المثانة (فاضية أو مملوءة).',
];

export const sheetCharacters: string[] = [
    'كثافة خلوية عالية: الخلايا متجاورة والمادة بين الخلوية قليلة جدًا.',
    'يستند على غشاء قاعدي: طبقة بروتينية غير خلوية تفصله عن النسيج الضام.',
    'عديم الأوعية الدموية: الغذاء والأكسجين بالانتشار من النسيج الضام المجاور.',
    'له قطبية: سطح قمي وجانبي وقاعدي، ولكل سطح تركيبه ووظيفته.',
    'مُعصّب بنهايات عصبية حرة، فهو حساس جدًا للألم.',
    'قدرة عالية على التجديد: خلايا الطبقة القاعدية تنقسم وتُعوّض المفقود.',
    'منشأ جنيني متنوع: ectoderm وendoderm وmesoderm.',
];

export const sheetFunctions: { label: string; value: string }[] = [
    { label: 'حماية', value: 'الجلد المتقرن، الغشاء المخاطي للفم' },
    { label: 'امتصاص', value: 'الأمعاء الدقيقة بـ microvilli، أنابيب الكلى' },
    { label: 'إفراز', value: 'الغدد اللعابية، goblet cells، الغدة الدرقية' },
    { label: 'إخراج', value: 'أنابيب الكلى، القنوات الصفراوية' },
    { label: 'تبادل غازات', value: 'الحويصلات الهوائية، الشعيرات الدموية' },
];
