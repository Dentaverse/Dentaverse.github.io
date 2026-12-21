import simpleSquamous from './photos/ep-simple-squamous.webp';
import simpleCuboidal from './photos/ep-simple-cuboidal.webp';
import simpleColumnar from './photos/ep-simple-columnar.webp';
import pseudostratified from './photos/ep-pseudostratified.webp';
import stratified from './photos/ep-stratified.webp';
import transitional from './photos/ep-transitional.webp';
import microvilli from './photos/ep-microvilli.webp';
import loose from './photos/ct-loose.webp';
import dense from './photos/ct-dense.webp';
import blRbc from './photos/bl-rbc.webp';
import blWbc from './photos/bl-wbc.webp';
import muSkeletal from './photos/mu-skeletal.webp';
import neNerve from './photos/ne-nerve.webp';
import miMicrotome from './photos/mi-microtome.webp';
import ceCheek from './photos/ce-cheek.webp';
import caHyaline from './photos/ca-hyaline.webp';
import boCompact from './photos/bo-compact.webp';
import ciAorta from './photos/ci-aorta.webp';
import skEpidermis from './photos/sk-epidermis.webp';
import lyNode from './photos/ly-node.webp';

export type Section = {
    id: string;
    ar: string;
    en: string;
    bodyAr: string[];
    bodyEn: string[];
    pointsAr?: string[];
    pointsEn?: string[];
    image?: { src: string; alt: string; credit: string; key?: { n: number; ar: string; en: string }[]; marks?: { n: number; x: number; y: number }[] };
};

/** The Epithelium chapter, in the order it is taught, Arabic then English. */
export const epithelium: Section[] = [
    {
        id: 'definition',
        ar: 'التعريف',
        en: 'Definition',
        bodyAr: [
            'النسيج الطلائي أول الأنسجة الأساسية الأربعة. خلاياه متلاصقة جدًا، والمسافة بينها ضئيلة، وتستند على غشاء قاعدي، وليس فيها أوعية دموية. يغطي سطح الجسم ويبطن التجاويف والقنوات ويكوّن الغدد.',
        ],
        bodyEn: [
            'Epithelium is one of the four basic tissues. Its cells are closely packed with very little intercellular material, it rests on a basement membrane, and it has no blood vessels of its own. It covers body surfaces, lines cavities and ducts, and forms glands.',
        ],
    },
    {
        id: 'characters',
        ar: 'الخصائص العامة',
        en: 'General characters',
        bodyAr: ['سبع خصائص بتتسأل عنها مباشرة في صيغة «أي العبارات التالية غير صحيحة؟»:'],
        bodyEn: ['Seven characters, and exam questions ask for the one that is wrong:'],
        pointsAr: [
            'كثافة خلوية عالية، ومادة بين خلوية قليلة جدًا.',
            'يستند على غشاء قاعدي بروتيني غير خلوي يفصله عن النسيج الضام.',
            'عديم الأوعية الدموية؛ غذاؤه بالانتشار من النسيج الضام المجاور.',
            'له قطبية: سطح قمي وجانبي وقاعدي، ولكل سطح تركيبه.',
            'مُعصّب بنهايات عصبية حرة، فهو حساس للألم.',
            'قدرة عالية على التجديد من خلايا الطبقة القاعدية.',
            'منشأ جنيني متنوع: ectoderm وendoderm وmesoderm.',
        ],
        pointsEn: [
            'High cellularity, with very little intercellular material.',
            'Rests on a basement membrane, a non-cellular protein layer between it and connective tissue.',
            'Avascular: nourished by diffusion from the connective tissue beneath.',
            'Polarised: apical, lateral and basal surfaces, each with its own structure.',
            'Innervated by free nerve endings, so it is sensitive to pain.',
            'High regenerative capacity from basal layer cells.',
            'Mixed embryological origin: ectoderm, endoderm and mesoderm.',
        ],
    },
    {
        id: 'functions',
        ar: 'الوظائف',
        en: 'Functions',
        bodyAr: [
            'الوظيفة تُشتق من المكان والشكل: حماية (الجلد المتقرن)، امتصاص (الأمعاء بأنابيبها الدقيقة)، إفراز (الغدد وخلايا goblet)، إخراج (أنابيب الكلى)، تبادل غازات (الحويصلات الهوائية)، نقل سطحي بالأهداب (الجهاز التنفسي وقناة فالوب)، واستقبال حسي (براعم التذوق والظهارة الشمية).',
        ],
        bodyEn: [
            'Function follows place and shape: protection (keratinised skin), absorption (intestine with microvilli), secretion (glands and goblet cells), excretion (kidney tubules), gas exchange (alveoli), surface transport by cilia (respiratory tract, fallopian tube), and sensory reception (taste buds, olfactory epithelium).',
        ],
    },
    {
        id: 'classification',
        ar: 'التصنيف',
        en: 'Classification',
        bodyAr: [
            'التصنيف المطلوب في الامتحان بنيوي، وبيمشي على ثلاثة أسئلة: كام طبقة؟ إيه شكل الخلية اللي على السطح؟ وفي تخصص على السطح (زوائد أو أهداب)؟ الإجابة على الثلاثة هي الاسم الكامل.',
        ],
        bodyEn: [
            'The structural classification comes from three questions: how many layers, what shape is the surface cell, and is there a surface specialisation? The three answers together give the full name.',
        ],
    },
    {
        id: 'simple-squamous',
        ar: 'بسيط حرشفي',
        en: 'Simple squamous',
        bodyAr: [
            'طبقة واحدة من خلايا مسطحة. في الحويصلات الهوائية وظيفته تبادل الغازات، ورقة الجدار هي اللي بتسمح بالانتشار. وبيغطي الأغشية المصلية (mesothelium) ويبطن الأوعية والقلب (endothelium).',
        ],
        bodyEn: [
            'One layer of flat cells. In the alveoli its job is gas exchange: the wall is thin so gases diffuse across it. It covers serous membranes (mesothelium) and lines vessels and the heart (endothelium).',
        ],
    },
    {
        id: 'simple-cuboidal',
        ar: 'بسيط مكعب',
        en: 'Simple cuboidal',
        bodyAr: [
            'طبقة واحدة من خلايا مكعبة بنواة مستديرة في المركز. بيبطن أنابيب الكلى وقنوات الغدد، ووظيفته الإفراز والامتصاص.',
        ],
        bodyEn: [
            'One layer of cube-shaped cells with a round central nucleus. It lines kidney tubules and gland ducts, and its job is secretion and absorption.',
        ],
        image: { src: simpleCuboidal, alt: 'أنابيب كلى مقطوعة عرضيًا: خلية مكعبة واحدة بين كل غشاءين قاعديين والنواة في المنتصف', credit: 'Simple cuboidal epithelium · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'نواة الخلية المكعبة', en: 'nucleus of the cuboidal cell' }, { n: 2, ar: 'السيتوبلازم المكعب', en: 'cuboidal cytoplasm' }, { n: 3, ar: 'لمعة النبيب', en: 'the lumen of the tubule' }], marks: [{ n: 1, x: 32, y: 40 }, { n: 2, x: 22, y: 30 }, { n: 3, x: 60, y: 50 }] },
    },
    {
        id: 'simple-columnar',
        ar: 'بسيط عمودي',
        en: 'Simple columnar',
        bodyAr: [
            'طبقة واحدة من خلايا أطول من عرضها، بنواة بيضاوية قاعدية. في الأمعاء الدقيقة بينها خلايا كأسية، وعلى السطح القمي حافة فرشية تزيد مساحة الامتصاص.',
        ],
        bodyEn: [
            'One layer of tall cells with oval basal nuclei. In the small intestine goblet cells sit between them, and the apical surface carries a brush border that increases absorption.',
        ],
        image: { src: simpleColumnar, alt: 'زغابة معوية: خلايا عمودية بنوى قاعدية، وخلايا كأسية بينها، وحافة فرشية على السطح', credit: 'Simple columnar epithelium · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'الحافة الفرشية', en: 'the brush border' }, { n: 2, ar: 'خلايا كأسية', en: 'goblet cells' }, { n: 3, ar: 'نوى قاعدية', en: 'basal nuclei' }], marks: [{ n: 1, x: 50, y: 5 }, { n: 2, x: 75, y: 45 }, { n: 3, x: 35, y: 35 }] },
    },
    {
        id: 'pseudostratified',
        ar: 'كاذب المطبق',
        en: 'Pseudostratified',
        bodyAr: [
            'طبقة واحدة فعليًا: كل الخلايا تلمس الغشاء القاعدي، لكن النوى على مستويات مختلفة فالشكل يوحي بطبقات. في الجهاز التنفسي بيبقى مهدب وفيه خلايا كأسية.',
        ],
        bodyEn: [
            'Really one layer: every cell touches the basement membrane, but the nuclei sit at different levels so it looks stratified. In the respiratory tract it is ciliated and carries goblet cells.',
        ],
        image: { src: pseudostratified, alt: 'ظهارة تنفسية: خلايا كاذبة المطبق بأهداب على السطح وخلايا كأسية', credit: 'Pseudostratified columnar epithelium · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'أهداب على السطح', en: 'cilia on the surface' }, { n: 2, ar: 'خلايا كأسية', en: 'goblet cells' }, { n: 3, ar: 'الغشاء القاعدي', en: 'the basement membrane' }], marks: [{ n: 1, x: 55, y: 10 }, { n: 2, x: 30, y: 40 }, { n: 3, x: 45, y: 62 }] },
    },
    {
        id: 'stratified',
        ar: 'مطبق حرشفي',
        en: 'Stratified squamous',
        bodyAr: [
            'أكثر من طبقة، والخلية اللي على السطح حرشفية، والاسم بيتنسب للخلية السطحية مش القاعدية. متقرن في الجلد، وغير متقرن في الخد والمريء والمهبل.',
        ],
        bodyEn: [
            'More than one layer, with flat cells at the surface; the name comes from the surface cell, not the basal one. Keratinised in skin, non-keratinised in the cheek, oesophagus and vagina.',
        ],
        image: { src: stratified, alt: 'بشرة: طبقات متعددة، والطبقة السطحية متقرنة', credit: 'Epidermis, papillary and reticular dermis · Kilbad, derivative by Mikael Häggström · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'الطبقة السطحية المتقرنة', en: 'the keratinised surface layer' }, { n: 2, ar: 'طبقات متعددة', en: 'multiple cell layers' }, { n: 3, ar: 'الغشاء القاعدي', en: 'the basement membrane' }], marks: [{ n: 1, x: 70, y: 12 }, { n: 2, x: 55, y: 30 }, { n: 3, x: 45, y: 62 }] },
    },
    {
        id: 'transitional',
        ar: 'انتقالي',
        en: 'Transitional (urothelium)',
        bodyAr: [
            'بيبطن المثانة والحالب والكؤوس الكلوية. عدد طبقاته بيتغير حسب امتلاء المثانة، والخلايا السطحية (umbrella cells) محدبة وثنائية النواة وسطحها مغطى بـ uroplakin.',
        ],
        bodyEn: [
            'Lines the bladder, ureter and kidney calyces. Its thickness changes with how full the bladder is, and the surface umbrella cells are dome-shaped, often binucleate, and covered by uroplakin.',
        ],
        image: { src: transitional, alt: 'ظهارة انتقالية: خلايا سطحية محدبة فوق طبقات متعددة', credit: 'Transitional epithelium · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'خلايا سطحية محدبة', en: 'dome-shaped surface cells' }, { n: 2, ar: 'طبقات تحتها', en: 'the layers beneath' }, { n: 3, ar: 'الغشاء القاعدي', en: 'the basement membrane' }], marks: [{ n: 1, x: 50, y: 34 }, { n: 2, x: 75, y: 40 }, { n: 3, x: 60, y: 62 }] },
    },
    {
        id: 'junctions',
        ar: 'الروابط الخلوية',
        en: 'Cell junctions',
        bodyAr: [
            'الرابط المحكم (tight junction) بروتينه claudins ويمنع المرور بين الخلايا. الرابط اللاصق (desmosome) يربط خلية بخلية بخيوط الكيراتين. نصف الرابط (hemidesmosome) يثبت الخلية القاعدية بالغشاء القاعدي بالإنترجرين. الرابط الفجوي (gap junction) مبني من connexins وبيسمح بمرور الإشارات.',
        ],
        bodyEn: [
            'Tight junctions (claudins) seal the space between cells. Desmosomes bind cell to cell through keratin filaments. Hemidesmosomes anchor the basal cell to the basement membrane through integrins. Gap junctions, built from connexins, pass signals between cells.',
        ],
    },
    {
        id: 'surface',
        ar: 'التخصصات السطحية',
        en: 'Surface specialisations',
        bodyAr: [
            'الزوائد الدقيقة (microvilli) قلبها أكتين وتكوّن الحافة الفرشية. الأهداب (cilia) ترتيبها 9+2 ومتحركة. الـ stereocilia زوائد طويلة قلبها أكتين وغير متحركة، وليست أهدابًا.',
        ],
        bodyEn: [
            'Microvilli have an actin core and form the brush border. Cilia have a 9+2 arrangement and move. Stereocilia are long actin-based projections that do not move; they are not cilia.',
        ],
        image: { src: microvilli, alt: 'صورة مجهر إلكتروني نافذ للزوائد الدقيقة على سطح خلايا الأمعاء', credit: 'Human jejunum microvilli (TEM) · Louisa Howard, Katherine Connolly · Public domain · Wikimedia Commons', key: [{ n: 1, ar: 'الزوائد الدقيقة', en: 'microvilli' }, { n: 2, ar: 'سطح الخلية', en: 'the cell surface' }, { n: 3, ar: 'السيتوبلازم', en: 'cytoplasm' }], marks: [{ n: 1, x: 50, y: 70 }, { n: 2, x: 30, y: 42 }, { n: 3, x: 60, y: 20 }] },
    },
    {
        id: 'oral',
        ar: 'النسيج الطلائي في الفم',
        en: 'Oral cavity epithelium',
        bodyAr: [
            'ظهارة الفم مطبقة حرشفية: متقرنة في اللثة والظهر، وغير متقرنة في الخد. والظهارة الرابطة (junctional epithelium) ترتبط بسطح السن بالـ hemidesmosomes. ملحوظة مهمة: سؤال «نوع ظهارة اللثة» إجابته تختلف بحسب الجزء — فموية متقرنة، وجيبية ورابطة غير متقرنة.',
        ],
        bodyEn: [
            'Oral epithelium is stratified squamous: keratinised on the gingiva and hard palate, non-keratinised on the cheek. The junctional epithelium attaches to the tooth surface by hemidesmosomes. Watch the wording: the type of gingival epithelium depends on which part is asked about.',
        ],
    },
];

export const connective: Section[] = [
    {
        id: 'ct-definition',
        ar: 'تعريف النسيج الضام',
        en: 'What connective tissue is',
        bodyAr: [
            'النسيج الضام هو النسيج اللي بيربط ويدعم ويغذّي باقي الأنسجة. مش بيغطي أسطح، وبيتكوّن من ثلاث حاجات: خلايا، وألياف، ومادة أساسية بينهم. وده اللي بيفرقه عن الطلائي اللي خلاياه متلاصقة.',
        ],
        bodyEn: [
            'Connective tissue binds, supports and feeds the other tissues. It does not cover surfaces. It is made of three parts: cells, fibres, and the ground substance between them, which is what separates it from epithelium.',
        ],
    },
    {
        id: 'ct-cells',
        ar: 'الخلايا',
        en: 'Cells',
        bodyAr: ['أشهر الخلايا اللي بتتسأل عنها:'],
        bodyEn: ['The cells you are asked about most:'],
        pointsAr: [
            'الخلايا الليفية (fibroblasts): تفرز الألياف والمادة الأساسية، وأكتر خلية في النسيج الضام.',
            'البلاعم (macrophages): بلع الجزيئات والميكروبات.',
            'الخلايا البدينة (mast cells): تفرز الهيستامين والهيبارين.',
            'الخلايا البلازمية (plasma cells): تفرز الأجسام المضادة.',
            'الخلايا الدهنية (adipocytes): تخزين الدهون.',
            'الخلايا الجذعية الوسيطة (mesenchymal cells): أصل الخلايا التانية.',
        ],
        pointsEn: [
            'Fibroblasts: make the fibres and ground substance; the commonest cell.',
            'Macrophages: engulf particles and microbes.',
            'Mast cells: release histamine and heparin.',
            'Plasma cells: produce antibodies.',
            'Adipocytes: store fat.',
            'Mesenchymal cells: the stem cells the others come from.',
        ],
    },
    {
        id: 'ct-fibres',
        ar: 'الألياف',
        en: 'Fibres',
        bodyAr: ['ثلاثة أنواع، وكل واحد وظيفته مختلفة:'],
        bodyEn: ['Three types, each with its own job:'],
        pointsAr: [
            'الكولاجين (collagen): أقوى، مقاوم للشد، وأكتر نوع في الجسم.',
            'الإيلاستين (elastic): مرن، بيرجع لطوله بعد الشد.',
            'الشبكية (reticular): شبكة رفيعة بتدعم الخلايا في الأعضاء.',
        ],
        pointsEn: [
            'Collagen: the strongest, resists pulling, the commonest type in the body.',
            'Elastic fibres: stretch and recoil.',
            'Reticular fibres: a fine net that supports cells inside organs.',
        ],
    },
    {
        id: 'ct-ground',
        ar: 'المادة الأساسية',
        en: 'Ground substance',
        bodyAr: [
            'مادة شفافة بتحبس الماء، مكوّنة من glycosaminoglycans وproteoglycans، وبتملأ المسافة بين الخلايا والألياف. هي اللي بتحدد إمتى النسيج يبقى طري (areolar) وإمتى يبقى صلب (غضروف وعضم).',
        ],
        bodyEn: [
            'A clear, water-binding gel of glycosaminoglycans and proteoglycans that fills the space between cells and fibres. It is what makes the tissue soft in areolar tissue and firm in cartilage and bone.',
        ],
    },
    {
        id: 'ct-classification',
        ar: 'التصنيف',
        en: 'Classification',
        bodyAr: ['التصنيف بيمشي على نوع الخلايا والألياف وترتيبها:'],
        bodyEn: ['The classification follows the cells, the fibres and how they are arranged:'],
        pointsAr: [
            'ضام خاص رخو (loose areolar): ألياف متفرقة، تحت الظهارة مباشرة وحول الأوعية.',
            'ضام خاص دهني (adipose): خلايا دهنية مليانة، تخزين وعزل حراري.',
            'ضام كثيف منتظم (dense regular): ألياف متوازية، في الأوتار والأربطة.',
            'ضام كثيف غير منتظم (dense irregular): ألياف في كل اتجاه، في الأدمة وكبسولة الأعضاء.',
            'ضام داعم: الغضروف والعضم.',
            'ضام سائل: الدم.',
        ],
        pointsEn: [
            'Loose areolar: scattered fibres, found just under epithelium and around vessels.',
            'Adipose: packed fat cells for storage and insulation.',
            'Dense regular: parallel fibres, in tendons and ligaments.',
            'Dense irregular: fibres running in all directions, in the dermis and organ capsules.',
            'Supporting: cartilage and bone.',
            'Fluid: blood.',
        ],
        image: { src: loose, alt: 'نسيج ضام رخو: ألياف كولاجين وردية متفرقة وخلايا متناثرة بينها', credit: 'Loose areolar connective tissue · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'ألياف كولاجين سميكة', en: 'thick collagen fibres' }, { n: 2, ar: 'ألياف مرنة رفيعة', en: 'thin elastic fibres' }, { n: 3, ar: 'نوى الخلايا الليفية', en: 'fibroblast nuclei' }], marks: [{ n: 1, x: 30, y: 30 }, { n: 2, x: 55, y: 62 }, { n: 3, x: 18, y: 55 }] },
    },
    {
        id: 'ct-where',
        ar: 'أين تجده',
        en: 'Where you find it',
        bodyAr: [
            'تحت الظهارة مباشرة (lamina propria)، حول الأوعية الدموية والأعصاب، في الأوتار والأربطة، في الأدمة، وفي الأنسجة الداعمة. وكل نسيج طلائي في الجسم لازم تحته نسيج ضام يغذّيه بالانتشار.',
        ],
        bodyEn: [
            'Directly under epithelium as the lamina propria, around blood vessels and nerves, in tendons and ligaments, in the dermis, and in the supporting tissues. Every epithelium in the body has connective tissue beneath it feeding it by diffusion.',
        ],
        image: { src: dense, alt: 'نسيج ضام كثيف: حزم كولاجين سميكة متشابكة مع خلايا قليلة', credit: 'Collagen of skin, high magnification · Mikael Häggström · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'حزم كولاجين سميكة', en: 'thick collagen bundles' }, { n: 2, ar: 'نوى خلايا ليفية قليلة', en: 'the few fibroblast nuclei' }, { n: 3, ar: 'اتجاه الحزم', en: 'the direction of the bundles' }], marks: [{ n: 1, x: 30, y: 35 }, { n: 2, x: 55, y: 80 }, { n: 3, x: 80, y: 20 }] },
    },
];

export const microscopy: Section[] = [
    {
        id: 'mi-types',
        ar: 'أنواع المجاهر',
        en: 'Types of microscopes',
        bodyAr: ['المجهر الضوئي والمجهر الإلكتروني بيختلفوا في الحاجة اللي بيشوفها كل واحد:'],
        bodyEn: ['The light and electron microscopes differ in what each can actually show:'],
        pointsAr: [
            'المجهر الضوئي: تكبير لحد ×1000 تقريبًا، وقوة تحليل حوالي 0.2 ميكرومتر، وبيشوف الخلية وأنسجتها.',
            'المجهر الإلكتروني النافذ (TEM): بيشوف التركيب الداخلي للخلية (العضيات)، وقوة تحليله أعلى بكتير.',
            'المجهر الإلكتروني الماسح (SEM): بيشوف سطح العينة بشكل مجسّم، مش المقاطع الداخلية.',
            'العينة في الضوئي بتتصبغ بألوان، وفي الإلكتروني بتتصبغ بأملاح معادن ثقيلة وبتطلع أبيض وأسود.',
        ],
        pointsEn: [
            'Light microscope: up to about ×1000 magnification and about 0.2 µm resolution; shows cells and tissues.',
            'Transmission electron microscope (TEM): shows the internal ultrastructure, the organelles; far higher resolution.',
            'Scanning electron microscope (SEM): shows the surface in three dimensions, not internal sections.',
            'Light microscopy uses coloured dyes; electron microscopy uses heavy-metal salts and gives black-and-white images.',
        ],
    },
    {
        id: 'mi-prep',
        ar: 'خطوات تحضير الشريحة',
        en: 'Preparing a slide',
        image: { src: miMicrotome, alt: 'ميكروتوم يقطع شريط مقاطع رقيقة من بلوك البارافين قبل ما تتلصق على الشريحة', credit: 'Microtome cutting a ribbon of 5 µm sections · Ed Uthman · CC BY-SA 2.0 · Wikimedia Commons', key: [{ n: 1, ar: 'صينية العينة وبلوك البارافين', en: 'block holder with the paraffin block' }, { n: 2, ar: 'السكين يقطع شريط المقاطع', en: 'the knife cutting the ribbon of sections' }, { n: 3, ar: 'شريط المقاطع جاهز للصق على الشريحة', en: 'the ribbon ready to mount on a slide' }], marks: [{ n: 1, x: 47, y: 50 }, { n: 2, x: 62, y: 62 }, { n: 3, x: 72, y: 72 }] },
        bodyAr: ['الترتيب اللي بيتسأل عنه في الامتحان:'],
        bodyEn: ['The order exam questions ask for:'],
        pointsAr: [
            'التثبيت (fixation): بالفورمالين، بيحفظ التركيب ويمنع التحلل.',
            'التجفيف بالمصاعد المتدرجة (dehydration): نشيل الماء بالكحول.',
            'الشفافية (clearing): الزيلين بيحل الكحول ويخلي العينة شفافة.',
            'التضمين (embedding): في البارافين عشان تتقطع.',
            'التقطيع (sectioning): بالميكروتوم، سمك 3–5 ميكرومتر.',
            'الصبغ (staining) وبعدها التغطية بالشريحة الزجاجية.',
        ],
        pointsEn: [
            'Fixation with formalin: preserves structure and stops autolysis.',
            'Dehydration through graded alcohols: removes water.',
            'Clearing with xylene: replaces the alcohol and makes the tissue transparent.',
            'Embedding in paraffin wax so it can be cut.',
            'Sectioning on a microtome at 3–5 µm.',
            'Staining, then mounting under a coverslip.',
        ],
    },
    {
        id: 'mi-stains',
        ar: 'الصبغات',
        en: 'Stains',
        bodyAr: ['أهم صبغة هي H&E، وفهمها بيحل أسئلة كتير:'],
        bodyEn: ['H&E is the routine stain, and understanding it answers a lot of questions:'],
        pointsAr: [
            'الهيماتوكسيلين صبغة قاعدية، بتصبغ الحاجات الحامضية أزرق أو بنفسجي: النواة والريبوسومات — وبنسميها basophilic.',
            'الإيوسين صبغة حامضية، بتصبغ البروتينات القاعدية وردي: السيتوبلازم والكولاجين — وبنسميها acidophilic.',
            'PAS بيصبغ الكربوهيدرات والميوسين المخاطي.',
            'صبغات الدهون (Sudan) بتحتاج مقطع متجمد، لأن البارافين بيحل الدهون.',
            'أملاح الفضة بتصبغ الألياف الشبكية.',
        ],
        pointsEn: [
            'Haematoxylin is a basic dye: it stains acidic structures blue-purple, such as the nucleus and ribosomes — basophilic.',
            'Eosin is an acidic dye: it stains basic proteins pink, such as cytoplasm and collagen — acidophilic.',
            'PAS stains carbohydrates and mucin.',
            'Fat stains such as Sudan need a frozen section, because paraffin dissolves fat.',
            'Silver salts stain reticular fibres.',
        ],
    },
    {
        id: 'mi-artefacts',
        ar: 'عيوب التحضير',
        en: 'Artefacts',
        bodyAr: [
            'أي حاجة في الشريحة مش موجودة في الأنسجة الحية بنسميها artefact. أشهرها: انفصال الأنسجة عن بعضها، و shrinkage من التجفيف، وتجاعيد في المقطع، وذوبان الدهون.',
        ],
        bodyEn: [
            'Anything on the slide that was not present in the living tissue is an artefact. The common ones are tissue separation, shrinkage from dehydration, folds in the section, and dissolved fat.',
        ],
    },
];

export const cell: Section[] = [
    {
        id: 'ce-membrane',
        ar: 'الغشاء الخلوي',
        en: 'Cell membrane',
        image: { src: ceCheek, alt: 'خلايا طلائية من بطانة الفم مصبوغة بالأزرق الميثيليني: حدود الخلية والسيتوبلازم والنواة الزرقاء', credit: 'Human cheek cells, methylene blue · Fritzmann2002 · CC BY-SA 4.0 · Wikimedia Commons', key: [{ n: 1, ar: 'الغشاء الخلوي', en: 'cell membrane' }, { n: 2, ar: 'السيتوبلازم', en: 'cytoplasm' }, { n: 3, ar: 'النواة الزرقاء', en: 'the stained nucleus' }], marks: [{ n: 1, x: 8, y: 14 }, { n: 2, x: 44, y: 56 }, { n: 3, x: 30, y: 46 }] },
        bodyAr: [
            'طبقة مزدوجة من الفوسفوليبيد مع بروتينات جواها، وبتتحكم في اللي بيدخل ويخرج من الخلية. الوجه الخارجي عليه كربوهيدرات (glycocalyx) بتربط الخلايا ببعض وبتساعد في التعرف.',
        ],
        bodyEn: [
            'A phospholipid bilayer with proteins embedded in it that controls what enters and leaves the cell. The outer surface carries carbohydrates, the glycocalyx, which helps cells bind and recognise each other.',
        ],
    },
    {
        id: 'ce-nucleus',
        ar: 'النواة',
        en: 'Nucleus',
        bodyAr: ['النواة فيها المادة الوراثية، وفيها ثلاث حاجات بتتسأل:'],
        bodyEn: ['The nucleus holds the genetic material, and three parts get asked about:'],
        pointsAr: [
            'غلاف نووي مزدوج فيه ثقوب (nuclear pores) بتنقل بين النواة والسيتوبلازم.',
            'الكروماتين: euchromatin فاتح ونشط، وheterochromatin غامق وغير نشط.',
            'النوية (nucleolus): مكان تصنيع rRNA وبناء الريبوسومات، وبتبان نقطة غامقة.',
        ],
        pointsEn: [
            'A double nuclear envelope with pores that carry material between nucleus and cytoplasm.',
            'Chromatin: pale euchromatin is active, dark heterochromatin is inactive.',
            'The nucleolus makes rRNA and assembles ribosomes, and appears as a dark spot.',
        ],
    },
    {
        id: 'ce-organelles',
        ar: 'العضيات',
        en: 'Organelles',
        bodyAr: ['العضيات الغشائية وغير الغشائية:'],
        bodyEn: ['Membranous and non-membranous organelles:'],
        pointsAr: [
            'الميتوكوندريا: إنتاج ATP، ليها غشاء داخلي مطوي (cristae) وDNA خاص بيها.',
            'الشبكة الإندوبلازمية الخشنة: عليها ريبوسومات، بتصنع البروتين.',
            'الشبكة الملساء: بتصنع الدهون وبتفكك السموم.',
            'جهاز جولجي: بيعدّل ويغلّف البروتين، ومنه بتتكوّن الليزوزومات.',
            'الليزوزوم: هضم داخل الخلية (intracellular digestion).',
            'الريبوسومات: تصنيع البروتين، وحرة أو على الشبكة الخشنة.',
        ],
        pointsEn: [
            'Mitochondria: produce ATP, have folded inner membranes (cristae) and their own DNA.',
            'Rough endoplasmic reticulum: studded with ribosomes, makes protein.',
            'Smooth endoplasmic reticulum: makes lipids and detoxifies.',
            'Golgi apparatus: modifies and packages protein, and gives rise to lysosomes.',
            'Lysosomes: intracellular digestion.',
            'Ribosomes: protein synthesis, either free or on the rough ER.',
        ],
    },
    {
        id: 'ce-cytoskeleton',
        ar: 'الهيكل الخلوي',
        en: 'Cytoskeleton',
        bodyAr: ['ثلاثة أنواع من الخيوط، ولكل واحد دور:'],
        bodyEn: ['Three filament types, each with its own role:'],
        pointsAr: [
            'الأنابيب الدقيقة (microtubules): أسمك، بتكوّن المغزل وأهداب وأسواط الخلية.',
            'الخيوط الدقيقة (microfilaments): أرفع، من الأكتين، وبتساعد في الحركة والانقباض.',
            'الخيوط المتوسطة (intermediate filaments): تثبيت ميكانيكي، زي الكيراتين في الجلد.',
        ],
        pointsEn: [
            'Microtubules: the thickest; form the spindle and the core of cilia and flagella.',
            'Microfilaments: the thinnest, made of actin; drive movement and contraction.',
            'Intermediate filaments: mechanical support, such as keratin in skin.',
        ],
    },
    {
        id: 'ce-cycle',
        ar: 'دورة الخلية',
        en: 'Cell cycle',
        bodyAr: [
            'الخلية بتعدي interphase (G1 وS وG2) وبعدها mitosis. في S بيتضاعف الـDNA. الخلايا اللي مش بتقسم بتبقى في G0، زي الخلايا العصبية.',
        ],
        bodyEn: [
            'A cell passes through interphase (G1, S, G2) then mitosis. DNA is replicated in S phase. Cells that no longer divide rest in G0, such as neurons.',
        ],
    },
];

export const cartilage: Section[] = [
    {
        id: 'ca-general',
        ar: 'الغضروف عمومًا',
        en: 'Cartilage in general',
        bodyAr: [
            'الغضروف نسيج ضام داعم، خلاياه اسمها chondrocytes وبتقعد في فراغات اسمها lacunae، والمادة البينية غنية بالـglycosaminoglycans والـproteoglycans فبتحبس الماء وتبقى مطاطة. مهم: الغضروف مافيهوش أوعية دموية ولا أعصاب، فغذاؤه بالانتشار من الغشاء الضام اللي حواليه (perichondrium)، ولذلك شفاؤه بطيء.',
        ],
        bodyEn: [
            'Cartilage is a supporting connective tissue. Its cells, chondrocytes, sit in spaces called lacunae, and its matrix is rich in glycosaminoglycans and proteoglycans, which hold water and make it resilient. Crucially, cartilage has no blood vessels and no nerves, so it is fed by diffusion from the perichondrium around it, which is why it heals slowly.',
        ],
    },
    {
        id: 'ca-hyaline',
        ar: 'الغضروف الزجاجي',
        en: 'Hyaline cartilage',
        image: { src: caHyaline, alt: 'غضروف زجاجي: خلايا غضروفية في جيوب داخل مادة بينية شفافة، وعلى السطح السحاق الغضروفي', credit: 'Hyaline cartilage · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'خلايا غضروفية داخل جيوب', en: 'chondrocytes in lacunae' }, { n: 2, ar: 'المادة البينية الشفافة', en: 'pale hyaline matrix' }, { n: 3, ar: 'السحاق الغضروفي على السطح', en: 'perichondrium at the surface' }], marks: [{ n: 1, x: 50, y: 40 }, { n: 2, x: 72, y: 25 }, { n: 3, x: 22, y: 85 }] },
        bodyAr: [
            'أكتر نوع منتشر في الجسم، والمادة البينية متجانسة وشفافة. موجود في الأسطح المفصلية، والأنف، والقصبة الهوائية، والأضلاع. الـperichondrium موجود حواليه ما عدا الأسطح المفصلية.',
        ],
        bodyEn: [
            'The commonest type in the body, with a smooth, glassy matrix. It covers articular surfaces and is found in the nose, trachea and ribs. A perichondrium surrounds it except at the articular surfaces.',
        ],
    },
    {
        id: 'ca-elastic',
        ar: 'الغضروف المرن',
        en: 'Elastic cartilage',
        bodyAr: [
            'زي الزجاجي لكن المادة البينية فيها ألياف مرنة كتيرة، فبيتشكل ويرجع لشكله. موجود في صيوان الأذن ولسان المزمار (epiglottis) وأنبوب استاكيوس.',
        ],
        bodyEn: [
            'Like hyaline but with many elastic fibres in the matrix, so it bends and springs back. It is found in the pinna of the ear, the epiglottis and the Eustachian tube.',
        ],
    },
    {
        id: 'ca-fibro',
        ar: 'الغضروف الليفي',
        en: 'Fibrocartilage',
        bodyAr: [
            'فيه حزم كولاجين سميكة ظاهرة، فبيتحمل الشد والضغط. موجود في الأقراص بين الفقرات والارتفاق العاني وأربطة المفاصل. مافيهوش perichondrium.',
        ],
        bodyEn: [
            'It contains thick visible bundles of collagen, so it resists both pulling and compression. It is found in the intervertebral discs, the pubic symphysis and some joint ligaments. It has no perichondrium.',
        ],
    },
    {
        id: 'ca-growth',
        ar: 'نمو الغضروف',
        en: 'Growth of cartilage',
        bodyAr: ['النمو بيحصل بطريقتين، والفرق بينهم بيتسأل:'],
        bodyEn: ['Growth happens in two ways, and the difference is a common question:'],
        pointsAr: [
            'نمو داخلي (interstitial): انقسام الـchondrocytes جوه الـlacunae، بيزوّد الحجم من الداخل، وبيحصل في الغضروف الصغير.',
            'نمو بالترسيب (appositional): خلايا من الـperichondrium بتضيف طبقات غضروف جديدة من برّه.',
        ],
        pointsEn: [
            'Interstitial growth: chondrocytes divide inside their lacunae, expanding the cartilage from within; it happens in young cartilage.',
            'Appositional growth: cells of the perichondrium lay down new cartilage on the outside.',
        ],
    },
];

export const bone: Section[] = [
    {
        id: 'bo-composition',
        ar: 'مكوّنات العضم',
        en: 'Composition of bone',
        bodyAr: [
            'العضم نسيج ضام داعم، ماده البينية متكلسة: جزء عضوي (كولاجين نوع I) بيدّي المرونة، وجزء معدني (hydroxyapatite) بيدّي الصلابة. الخلايا:',
        ],
        bodyEn: [
            'Bone is a supporting connective tissue with a calcified matrix: an organic part (type I collagen) gives flexibility, and a mineral part (hydroxyapatite) gives hardness. Its cells:',
        ],
        pointsAr: [
            'الخلايا العظمية البانية (osteoblasts): تبني المادة البينية.',
            'الخلايا العظمية (osteocytes): osteoblasts اتحبست في الـlacunae، بتحافظ على العضم.',
            'الخلايا العظمية الهادمة (osteoclasts): كبيرة ومتعددة الأنوية، بتذيب العضم.',
            'الخلايا الأصلية (osteoprogenitor): بتتحول لـosteoblasts.',
        ],
        pointsEn: [
            'Osteoblasts: build the matrix.',
            'Osteocytes: osteoblasts trapped in lacunae; they maintain bone.',
            'Osteoclasts: large, multinucleated cells that resorb bone.',
            'Osteoprogenitor cells: give rise to osteoblasts.',
        ],
    },
    {
        id: 'bo-compact',
        ar: 'العضم الكثيف',
        en: 'Compact bone',
        image: { src: boCompact, alt: 'عظم كثيف مقطوع ومصقول: أنظمة هافرسية متراكزة حول قناة مركزية مع قنيات بين الخلايا', credit: 'Compact (ground) bone · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'قناة هافرس المركزية', en: 'central haversian canal' }, { n: 2, ar: 'صفائح عظمية متراكزة', en: 'concentric lamellae' }, { n: 3, ar: 'قنيات بين الصفائح', en: 'canaliculi between the lamellae' }], marks: [{ n: 1, x: 60, y: 41 }, { n: 2, x: 66, y: 18 }, { n: 3, x: 30, y: 50 }] },
        bodyAr: ['الوحدة البنائية هي الـosteon، ومكوناتها بالترتيب:'],
        bodyEn: ['The structural unit is the osteon, and its parts in order:'],
        pointsAr: [
            'قناة مركزية (haversian canal) فيها وعاء دموي وعصب.',
            'صفائح عظمية (lamellae) متحدة المركز حوالين القناة.',
            'osteocytes في lacunae بين الصفائح.',
            'قنوات صغيرة (canaliculi) بتربط الـosteocytes ببعض وبالقناة المركزية.',
            'قنوات فولكمان (Volkmann\'s canals) بتربط قنوات هافرس ببعض وبالسطح.',
        ],
        pointsEn: [
            'A central haversian canal carrying a blood vessel and a nerve.',
            'Concentric lamellae around the canal.',
            'Osteocytes in lacunae between the lamellae.',
            'Canaliculi connecting osteocytes to each other and to the central canal.',
            'Volkmann canals linking haversian canals to each other and to the surface.',
        ],
    },
    {
        id: 'bo-spongy',
        ar: 'العضم الإسفنجي',
        en: 'Spongy bone',
        bodyAr: [
            'عبارة عن صفائح متشابكة (trabeculae) بينها فراغات فيها نخاع العضم، ومافيهوش osteons منظمة. موجود في أطراف العظام الطويلة وجوه العظام المسطحة.',
        ],
        bodyEn: [
            'A network of interconnecting trabeculae with marrow spaces between them, with no organised osteons. It is found at the ends of long bones and inside flat bones.',
        ],
    },
    {
        id: 'bo-coverings',
        ar: 'أغشية العضم',
        en: 'Bone coverings',
        bodyAr: [
            'الـperiosteum غشاء ضام ليفي على السطح الخارجي وفيه خلايا مكوّنة للعضم، والـendosteum بيبطّن السطح الداخلي وفراغات النخاع.',
        ],
        bodyEn: [
            'The periosteum is a fibrous connective covering on the outer surface with bone-forming cells; the endosteum lines the inner surface and the marrow spaces.',
        ],
    },
    {
        id: 'bo-growth',
        ar: 'نمو العضم',
        en: 'Bone development',
        bodyAr: ['طريقتين، وكل واحدة في نوع عضم مختلف:'],
        bodyEn: ['Two routes, each for a different kind of bone:'],
        pointsAr: [
            'تكوّن مباشر (intramembranous): العضم بيتكوّن من غشاء ضام مباشرة، زي عظام الجمجمة والوجه.',
            'تكوّن بالاستبدال الغضروفي (endochondral): نموذج غضروف زجاجي بيتبدّل بعضم، زي العظام الطويلة.',
            'في العظام الطويلة النمو بيحصل في صفيحة النمو (epiphyseal plate)، ولما تقفل بيقف الطول.',
        ],
        pointsEn: [
            'Intramembranous ossification: bone forms directly in a connective membrane, as in the skull and facial bones.',
            'Endochondral ossification: a hyaline cartilage model is replaced by bone, as in long bones.',
            'Long bones lengthen at the epiphyseal plate; when it closes, growth in length stops.',
        ],
    },
];

export const blood: Section[] = [
    {
        id: 'bl-general',
        ar: 'الدم كنسيج',
        en: 'Blood as a tissue',
        bodyAr: [
            'الدم نسيج ضام سائل: المادة البينية بلازما، والخلايا عايمة فيها. البلازما حوالي 55% والخلايا 45% من الحجم. وظايفه: نقل الأكسجين والغذاء والهرمونات، وشيل ثاني أكسيد الكربون والفضلات، والمناعة، وتخثر الدم.',
        ],
        bodyEn: [
            'Blood is a fluid connective tissue: the matrix is plasma and the cells float in it. Plasma is about 55% of the volume and cells about 45%. It carries oxygen, nutrients and hormones, removes carbon dioxide and waste, defends the body, and clots.',
        ],
    },
    {
        id: 'bl-rbc',
        ar: 'كريات الدم الحمراء',
        en: 'Red blood cells',
        bodyAr: ['أهم نقطة امتحان في الدم:'],
        bodyEn: ['The main exam points about red cells:'],
        pointsAr: [
            'شكلها قرص مقعّر الوجهين (biconcave) وده بيزوّد مساحة السطح للتبادل.',
            'مافيهاش نواة ولا عضيات عند الناضج، فمكانها فاضي للهيموجلوبين.',
            'الهيموجلوبين هو اللي بيحمل الأكسجين.',
            'عمرها حوالي 120 يوم، وبتتكسر في الطحال.',
            'عددها في الرجل حوالي 5 مليون/مم³، وفي الست أقل شوية.',
        ],
        image: { src: blRbc, alt: 'مسحة دم: كريات حمراء متراصة بشكل قرص مقعّر الوجهين', credit: 'Human blood smear · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons' },
        pointsEn: [
            'Biconcave discs, which increases the surface area for exchange.',
            'No nucleus and no organelles when mature, leaving room for haemoglobin.',
            'Haemoglobin carries oxygen.',
            'Life span is about 120 days, and they are broken down in the spleen.',
            'About 5 million per mm³ in men, slightly less in women.',
        ],
    },
    {
        id: 'bl-wbc',
        ar: 'كريات الدم البيضاء',
        en: 'White blood cells',
        bodyAr: ['الخمسة أنواع، والفرق بينهم بيتسأل عليه كتير:'],
        bodyEn: ['The five types, and the differences exam questions test:'],
        pointsAr: [
            'المتعادلة (neutrophil): أكتر نوع (60–70%)، نواة مفصصة، بتبلع البكتيريا.',
            'الحمضية (eosinophil): للحساسية والطفيليات، حبيبات برتقالية.',
            'القاعدية (basophil): أقل نوع، بتفرز الهيستامين والهيبارين.',
            'اللمفاوية (lymphocyte): المناعة، نواة كبيرة بتملأ الخلية.',
            'الوحيدة (monocyte): أكبر نوع، بتتحول لماكروفاج في الأنسجة.',
        ],
        image: { src: blWbc, alt: 'مسحة دم: كريات حمراء وبينها كريات بيضاء متعادلة بأنوية مفصصة', credit: 'Human blood leukocyte survey · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'كرية بيضاء متعادلة', en: 'a neutrophil' }, { n: 2, ar: 'نواة مفصصة', en: 'its lobed nucleus' }, { n: 3, ar: 'كريات حمراء حولها', en: 'red blood cells around it' }], marks: [{ n: 1, x: 28, y: 27 }, { n: 2, x: 60, y: 42 }, { n: 3, x: 45, y: 70 }] },
        pointsEn: [
            'Neutrophil: the commonest (60–70%), lobed nucleus, engulfs bacteria.',
            'Eosinophil: allergy and parasites, orange granules.',
            'Basophil: the rarest, releases histamine and heparin.',
            'Lymphocyte: immunity, with a large nucleus filling the cell.',
            'Monocyte: the largest, becomes a macrophage in the tissues.',
        ],
    },
    {
        id: 'bl-platelets',
        ar: 'الصفائح الدموية',
        en: 'Platelets',
        bodyAr: [
            'مش خلايا كاملة: شظايا من سيتوبلازم خلية كبيرة في نخاع العضم اسمها megakaryocyte. وظيفتها تخثر الدم، وعددها 150–400 ألف/مم³.',
        ],
        bodyEn: [
            'Not whole cells: they are fragments of the cytoplasm of a large marrow cell called a megakaryocyte. They clot blood, and number 150,000–400,000 per mm³.',
        ],
    },
    {
        id: 'bl-haemo',
        ar: 'تكوين الدم',
        en: 'Haemopoiesis',
        bodyAr: [
            'كل خلايا الدم بتيجي من خلية جذعية واحدة (pluripotent stem cell) في نخاع العضم. في الجنين بيتكوّن الدم في الكيس المحي والكبد والطحال، وبعد الولادة في نخاع العضم بس.',
        ],
        bodyEn: [
            'All blood cells come from one pluripotent stem cell in the bone marrow. Before birth, blood forms in the yolk sac, liver and spleen; after birth, only in the bone marrow.',
        ],
    },
];

export const muscular: Section[] = [
    {
        id: 'mu-types',
        ar: 'الأنواع الثلاثة',
        en: 'The three types',
        bodyAr: ['الجدول اللي بيتسأل عنه دايمًا:'],
        bodyEn: ['The comparison that is always asked:'],
        pointsAr: [
            'هيكلي (skeletal): ألياف أسطوانية طويلة، أنوية كتير طرفية، مخطط، إرادي.',
            'قلبي (cardiac): ألياف متفرعة، نواة واحدة مركزية، مخطط، لا إرادي، وبينها intercalated discs.',
            'أملس (smooth): خلايا مغزلية، نواة واحدة مركزية، غير مخطط، لا إرادي.',
        ],
        image: { src: muSkeletal, alt: 'عضلي هيكلي طوليًا: ألياف مخططه وأنوية طرفية تحت الغشاء', credit: 'Skeletal muscle fibres · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'ليف عضلي هيكلي', en: 'skeletal muscle fibre' }, { n: 2, ar: 'خطوط عرضية', en: 'cross striations' }, { n: 3, ar: 'نوى طرفية تحت الغلاف', en: 'peripheral nuclei under the sarcolemma' }], marks: [{ n: 1, x: 30, y: 45 }, { n: 2, x: 10, y: 55 }, { n: 3, x: 47, y: 22 }] },
        pointsEn: [
            'Skeletal: long cylindrical fibres, many peripheral nuclei, striated, voluntary.',
            'Cardiac: branching fibres, one central nucleus, striated, involuntary, with intercalated discs.',
            'Smooth: spindle-shaped cells, one central nucleus, not striated, involuntary.',
        ],
    },
    {
        id: 'mu-skeletal',
        ar: 'العضلي الهيكلي',
        en: 'Skeletal muscle',
        bodyAr: [
            'بيتكوّن من ألياف (myofibres) ملفوفة بغشاء الـsarcolemma، وجواها myofibrils. الوحدة الوظيفية هي الساركومير بين خطين Z، ومكوّنة من خيوط الأكتين الفاتحة والميوسين الغامقة، ومنها بتيجي الخطوط العرضية (striations).',
        ],
        bodyEn: [
            'Made of fibres (myofibres) wrapped by the sarcolemma, containing myofibrils. The functional unit is the sarcomere, between two Z lines, built from pale actin and dark myosin filaments, which is where the cross-striations come from.',
        ],
    },
    {
        id: 'mu-cardiac',
        ar: 'العضلي القلبي',
        en: 'Cardiac muscle',
        bodyAr: [
            'ألياف متفرعة بتتصل ببعضها بـintercalated discs، فيها desmosomes وgap junctions، وده اللي بيخلي القلب ينقبض كوحدة واحدة. النواة واحدة ومركزية، وفي السيتوبلازم حبيبات كتير وميتوكوندريا أكتر من الهيكلي.',
        ],
        bodyEn: [
            'Branching fibres joined by intercalated discs containing desmosomes and gap junctions, which let the heart contract as one unit. One central nucleus, abundant cytoplasm and more mitochondria than skeletal muscle.',
        ],
    },
    {
        id: 'mu-smooth',
        ar: 'العضلي الأملس',
        en: 'Smooth muscle',
        bodyAr: [
            'خلايا مغزلية متراصة، النواة مركزية وبتاخد شكل سيجار. موجود في جدار الأمعاء والأوعية الدموية والمثانة والرحم، وبيشتغل لا إرادي وببطء.',
        ],
        bodyEn: [
            'Spindle-shaped cells packed together with a central cigar-shaped nucleus. It is found in the gut wall, blood vessels, bladder and uterus, and works slowly and involuntarily.',
        ],
    },
];

export const nervous: Section[] = [
    {
        id: 'ne-neuron',
        ar: 'الخلية العصبية',
        en: 'The neuron',
        bodyAr: ['الوحدة الوظيفية للنسيج العصبي، وأجزاؤها:'],
        bodyEn: ['The functional unit of nervous tissue, and its parts:'],
        pointsAr: [
            'جسم الخلية (perikaryon): فيه نواة كبيرة فاتحة ونوية واضحة، وده اللي بيميّزه في الشرائح.',
            'التغصنات (dendrites): بتستقبل الإشارات.',
            'المحور (axon): بينقل الإشارة بعيد عن الجسم، وممكن يكون مغمد بالـmyelin.',
            'في الجهاز العصبي المحيطي الغمد بيعمله خلايا Schwann، وفي المركزي الـoligodendrocytes.',
        ],
        image: { src: neNerve, alt: 'حزمة أعصاب طوليًا: محاور عصبية مغمدة بالـmyelin على شكل موجات وردية، وبينها أنوية خلايا شوان', credit: 'Nerve bundle · Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'حزمة ألياف عصبية', en: 'a bundle of nerve fibres' }, { n: 2, ar: 'أغشية الميلين', en: 'myelin sheaths' }, { n: 3, ar: 'نوى خلايا شوان', en: 'Schwann cell nuclei' }], marks: [{ n: 1, x: 40, y: 55 }, { n: 2, x: 55, y: 20 }, { n: 3, x: 75, y: 60 }] },
        pointsEn: [
            'The cell body (perikaryon): a large pale nucleus with a clear nucleolus, which identifies it on a slide.',
            'Dendrites: receive signals.',
            'The axon: carries the signal away from the body, and may be myelinated.',
            'In the peripheral nervous system myelin is made by Schwann cells; in the central nervous system by oligodendrocytes.',
        ],
    },
    {
        id: 'ne-types',
        ar: 'أنواع الخلايا العصبية',
        en: 'Types of neuron',
        bodyAr: ['التقسيم على عدد النواتج:'],
        bodyEn: ['Classified by the number of processes:'],
        pointsAr: [
            'متعددة الأقطاب (multipolar): الأكثر شيوعًا، زي الخلايا الحركية في الحبل الشوكي.',
            'ثنائية القطب (bipolar): في شبكية العين.',
            'أحادية القطب كاذبة (pseudounipolar): في العقد الحسية، جسمها في العقدة وليها فرعين.',
        ],
        pointsEn: [
            'Multipolar: the commonest, such as motor neurons in the spinal cord.',
            'Bipolar: in the retina.',
            'Pseudounipolar: in sensory ganglia, with the cell body in the ganglion and a single split process.',
        ],
    },
    {
        id: 'ne-glial',
        ar: 'الخلايا الدبقية',
        en: 'Glial cells',
        bodyAr: ['الخلايا المساندة، ووظايفها بتتسأل:'],
        bodyEn: ['The supporting cells, and their jobs:'],
        pointsAr: [
            'النجمية (astrocytes): تدعيم وبتكوّن الحاجز الدموي المخي.',
            'قليلة التغصن (oligodendrocytes): غمد الميالين في الجهاز العصبي المركزي.',
            'خلايا شوان (Schwann cells): غمد الميالين في المحيطي.',
            'الميكروجليا (microglia): بلعمة، من أصل مناعي.',
            'البطانية (ependymal cells): بتغطي تجاويف المخ من الداخل.',
        ],
        pointsEn: [
            'Astrocytes: support and part of the blood-brain barrier.',
            'Oligodendrocytes: myelin in the central nervous system.',
            'Schwann cells: myelin in the peripheral nervous system.',
            'Microglia: phagocytosis, immune in origin.',
            'Ependymal cells: line the cavities of the brain.',
        ],
    },
    {
        id: 'ne-grey',
        ar: 'المادة الرمادية والبيضاء',
        en: 'Grey and white matter',
        bodyAr: [
            'الرمادية فيها أجسام الخلايا والتغصنات، والبيضاء فيها المحاور المغمدة بالـmyelin. في المخ الرمادية برّه والبيضاء جوه، وفي الحبل الشوكي العكس.',
        ],
        bodyEn: [
            'Grey matter holds cell bodies and dendrites; white matter holds myelinated axons. In the brain grey matter is outside and white inside; in the spinal cord it is the reverse.',
        ],
    },
];

export const circulatory: Section[] = [
    {
        id: 'ci-heart',
        ar: 'جدار القلب',
        en: 'The heart wall',
        bodyAr: ['تلات طبقات، من الداخل للخارج:'],
        bodyEn: ['Three layers, from inside out:'],
        pointsAr: [
            'الشغاف (endocardium): بطانة داخلية من طلائي حرشفي بسيط ونسيج ضام.',
            'العضلة القلبية (myocardium): أسمك طبقة، هي اللي بتعمل الانقباض.',
            'التامور الحشوي (epicardium): طلائي حرشفي بسيط وفوقه نسيج ضام ودهن.',
        ],
        pointsEn: [
            'Endocardium: an inner lining of simple squamous epithelium and connective tissue.',
            'Myocardium: the thickest layer, and the one that contracts.',
            'Epicardium: simple squamous epithelium over connective tissue and fat.',
        ],
    },
    {
        id: 'ci-arteries',
        ar: 'الشرايين',
        en: 'Arteries',
        image: { src: ciAorta, alt: 'جدار الأورطى: الطبقة الوسطى السميكة من العضلات الملساء والألياف المرنة', credit: 'Aorta wall · Netha Hussain · CC BY-SA 3.0 · Wikimedia Commons', key: [{ n: 1, ar: 'الطبقة الوسطى السميكة', en: 'the thick tunica media' }, { n: 2, ar: 'ألياف مرنة بين الخلايا العضلية', en: 'elastic fibres between smooth muscle cells' }, { n: 3, ar: 'سطح اللمعة من الداخل', en: 'the luminal surface' }], marks: [{ n: 1, x: 45, y: 35 }, { n: 2, x: 62, y: 52 }, { n: 3, x: 12, y: 62 }] },
        bodyAr: ['جدارها تلات طبقات، والفرق بين أنواعها في نسبة كل طبقة:'],
        bodyEn: ['Three tunics, and the type depends on which one dominates:'],
        pointsAr: [
            'المرنة (elastic): زي الأورطي، فيها صفائح مرنة كتيرة في الطبقة الوسطى.',
            'العضلية (muscular): الطبقة الوسطى عضلية سميكة، وبتنظم ضغط الدم.',
            'الشريينات (arterioles): أصغر، عضلة ملساء بسيطة، وهي اللي بتتحكم في تدفق الدم للشعيرات.',
            'الطبقة الداخلية (intima) فيها بطانة طلائية حرشفي بسيط.',
        ],
        pointsEn: [
            'Elastic arteries such as the aorta: many elastic lamellae in the middle layer.',
            'Muscular arteries: a thick muscular middle layer that regulates pressure.',
            'Arterioles: the smallest, a little smooth muscle, and they control flow into capillaries.',
            'The inner tunic (intima) carries a simple squamous endothelial lining.',
        ],
    },
    {
        id: 'ci-capillaries',
        ar: 'الشعيرات الدموية',
        en: 'Capillaries',
        bodyAr: ['أرفع الأوعية: طبقة واحدة من الخلايا الطلائية. وتلات أنواع:'],
        bodyEn: ['The thinnest vessels: a single layer of endothelial cells. Three types:'],
        pointsAr: [
            'مستمرة (continuous): أكثر نوع، في الجلد والعضلات والمخ.',
            'مثقبة (fenestrated): فيها ثقوب، في الكلية والأمعاء والغدد الصماء.',
            'جيبية (sinusoidal): واسعة ومسامية، في الكبد والطحال ونخاع العضم.',
        ],
        pointsEn: [
            'Continuous: the commonest, in skin, muscle and brain.',
            'Fenestrated: with pores, in kidney, intestine and endocrine glands.',
            'Sinusoidal: wide and leaky, in liver, spleen and bone marrow.',
        ],
    },
    {
        id: 'ci-veins',
        ar: 'الأوردة',
        en: 'Veins',
        bodyAr: [
            'جدرها أرفع من الشرايين ونورتها أوسع، والطبقة الوسطى فيها عضلة أقل. الأوردة الكبيرة فيها صمامات بتمنع رجوع الدم، والدم فيها ضغطه واطي.',
        ],
        bodyEn: [
            'Thinner walls and wider lumens than arteries, with less muscle in the middle layer. Large veins have valves that stop backflow, and the pressure inside is low.',
        ],
    },
];

export const skin: Section[] = [
    {
        id: 'sk-epidermis',
        ar: 'البشرة',
        en: 'Epidermis',
        image: { src: skEpidermis, alt: 'الجلد: البشرة فوق الأديم المتوسط الحلمي ثم الشبكي', credit: 'Epidermis · Papillary dermis · Reticular dermis — البشرة · الأديم الحلمي · الأديم الشبكي · Kilbad, derivative by Mikael Häggström · CC0 · Wikimedia Commons', key: [{ n: 1, ar: 'البشرة', en: 'epidermis' }, { n: 2, ar: 'الأديم الحلمي', en: 'papillary dermis' }, { n: 3, ar: 'الأديم الشبكي', en: 'reticular dermis' }], marks: [{ n: 1, x: 80, y: 30 }, { n: 2, x: 80, y: 63 }, { n: 3, x: 80, y: 85 }] },
        bodyAr: [
            'طلائي حرشفي مطبق متقرن. طبقاته من الأسفل للأعلى: القاعدية (basale) اللي فيها الخلايا الجذعية، الشوكية (spinosum)، الحبيبية (granulosum)، ثم الطبقة القرنية (corneum). في الجلد السميك بس فيه طبقة صافية (lucidum) قبل القرنية.',
        ],
        bodyEn: [
            'Keratinised stratified squamous epithelium. Its layers from deep to surface: basale with the stem cells, spinosum, granulosum, then the corneum. Only thick skin has a lucidum layer before the corneum.',
        ],
    },
    {
        id: 'sk-cells',
        ar: 'خلايا البشرة',
        en: 'Epidermal cells',
        bodyAr: ['مش كل خلايا البشرة واحدة:'],
        bodyEn: ['The epidermis has more than one cell type:'],
        pointsAr: [
            'الخلايا الكيراتينية (keratinocytes): الأكثر، وبتصنع الكيراتين.',
            'الخلايا الصبغية (melanocytes): في الطبقة القاعدية، بتصنع الميلانين.',
            'خلايا لانجرهانز (Langerhans): مناعية، بتعرض المستضدات.',
            'خلايا ميركل (Merkel): حسية للمس.',
        ],
        pointsEn: [
            'Keratinocytes: the commonest, and they make keratin.',
            'Melanocytes: in the basal layer, and they make melanin.',
            'Langerhans cells: immune, they present antigens.',
            'Merkel cells: touch sensation.',
        ],
    },
    {
        id: 'sk-dermis',
        ar: 'الأدمة',
        en: 'Dermis',
        bodyAr: [
            'طبقتين: الحليمية (papillary) نسيج ضام رخو تحت البشرة مباشرة، والشبكية (reticular) نسيج ضام كثيف غير منتظم. فيها الأوعية والأعصاب والغدد وبصيلات الشعر.',
        ],
        bodyEn: [
            'Two layers: the papillary dermis is loose connective tissue just under the epidermis, and the reticular dermis is dense irregular connective tissue. It carries vessels, nerves, glands and hair follicles.',
        ],
    },
    {
        id: 'sk-appendages',
        ar: 'ملحقات الجلد',
        en: 'Skin appendages',
        bodyAr: ['أربع حاجات بتتسأل:'],
        bodyEn: ['Four structures get asked about:'],
        pointsAr: [
            'بصيلة الشعر (hair follicle) وغدة زيتية (sebaceous) جنبها.',
            'الغدد العرقية المفرزة (eccrine): في كل الجسم، عرق مائي.',
            'الغدد العرقية المفترزة (apocrine): في الإبط والأربية، مرتبطة ببصيلة الشعر.',
            'الأظافر: صفيحة كيراتينية من الطبقة القرنية.',
        ],
        pointsEn: [
            'The hair follicle, with a sebaceous gland beside it.',
            'Eccrine sweat glands: all over the body, watery secretion.',
            'Apocrine sweat glands: in axilla and groin, opening into a hair follicle.',
            'Nails: a keratin plate continuous with the stratum corneum.',
        ],
    },
    {
        id: 'sk-thick-thin',
        ar: 'الجلد السميك والرقيق',
        en: 'Thick and thin skin',
        bodyAr: [
            'السميك في الراحة والأخمص: بشرة سميكة وطبقة قرنية سميكة، وبدون شعر، وفيه طبقة صافية. الرقيق في باقي الجسم: بشرة أرفع، وفيه بصيلات شعر وغدد زيتية.',
        ],
        bodyEn: [
            'Thick skin is on the palms and soles: a thick epidermis with a thick corneum, no hair, and a lucidum layer. Thin skin covers the rest of the body: a thinner epidermis with hair follicles and sebaceous glands.',
        ],
    },
];

export const lymphatic: Section[] = [
    {
        id: 'ly-path',
        ar: 'مسار اللمف',
        en: 'The lymph pathway',
        bodyAr: [
            'الشعيرات اللمفاوية (blind-ended) بتجمع السائل الزائد من الأنسجة، وبعدها أوعية لمفاوية فيها صمامات، فالعقد اللمفاوية، وبعدها الجذوع، وأخيرًا القناة الصدرية والقناة اللمفاوية اليمنى اللي بيصبّوا في الأوردة الكبيرة.',
        ],
        bodyEn: [
            'Blind-ended lymphatic capillaries collect excess tissue fluid, then valved lymphatic vessels carry it to lymph nodes, then trunks, and finally the thoracic duct and right lymphatic duct drain into the large veins.',
        ],
    },
    {
        id: 'ly-node',
        ar: 'العقدة اللمفاوية',
        en: 'Lymph node',
        image: { src: lyNode, alt: 'عقدة لمفاوية: حويصلات لمفاوية على المحيط وقشرة ونخاع ومحفظة ونسيج دهني حولها', credit: 'Normal lymph node · Ed Uthman, MD · CC BY-SA 2.0 · Wikimedia Commons', key: [{ n: 1, ar: 'المحفظة', en: 'the capsule' }, { n: 2, ar: 'حويصلات لمفاوية في القشرة', en: 'lymphoid follicles in the cortex' }, { n: 3, ar: 'النخاع ونسيج دهني حول العقدة', en: 'medulla and the fat around the node' }], marks: [{ n: 1, x: 93, y: 45 }, { n: 2, x: 13, y: 28 }, { n: 3, x: 55, y: 72 }] },
        bodyAr: ['المناطق من برّه لجوه:'],
        bodyEn: ['The regions from outside in:'],
        pointsAr: [
            'القشرة (cortex): فيها follicles بها germinal centres، فيها خلايا B.',
            'المنطقة حول القشرة (paracortex): خلايا T.',
            'اللب (medulla): حبال جيبية فيها بلازما وخلايا بلعمية.',
            'الداخل والخارج من خلال أوعية لمفاوية واردة وصادرة، والدم بيدخل من الشريان عند الـhilum.',
        ],
        pointsEn: [
            'Cortex: follicles with germinal centres, holding B cells.',
            'Paracortex: T cells.',
            'Medulla: medullary cords and sinuses with plasma cells and macrophages.',
            'Lymph enters through afferent vessels and leaves through efferent ones; blood enters at the hilum.',
        ],
    },
    {
        id: 'ly-spleen',
        ar: 'الطحال',
        en: 'Spleen',
        bodyAr: [
            'أكبر عضو لمفاوي، ومش عنده أوعية لمفاوية واردة: بياخد الدم مباشرة. اللب الأبيض (white pulp) نسيج لمفاوي حوالين الشرايين، واللب الأحمر (red pulp) فيه جيوب دموية وبترشّح كريات الدم القديمة.',
        ],
        bodyEn: [
            'The largest lymphoid organ, and it has no afferent lymphatics: it filters blood directly. White pulp is lymphoid tissue around arteries; red pulp holds blood sinuses and removes old red cells.',
        ],
    },
    {
        id: 'ly-thymus',
        ar: 'الغدة الزعترية',
        en: 'Thymus',
        bodyAr: [
            'مكان نضوج خلايا T. فيها قشرة غامقة ولُب فاتح، وفي اللب أجسام مميزة اسمها Hassall\'s corpuscles. بتبقى كبيرة في الطفولة وبتضمر بعد البلوغ.',
        ],
        bodyEn: [
            'Where T cells mature. It has a dark cortex and a pale medulla containing the characteristic Hassall corpuscles. It is large in childhood and shrinks after puberty.',
        ],
    },
    {
        id: 'ly-tonsils',
        ar: 'اللوزات',
        en: 'Tonsils',
        bodyAr: [
            'نسيج لمفاوي تحت الظهارة في الفم والبلعوم. اللوزة الحنكية فيها خبايا (crypts) وبتتغطى بظهارة مطبقة حرشفية، وده اللي بيفرقها عن اللوزة الأنفية اللي ظهارتها تنفسية.',
        ],
        bodyEn: [
            'Lymphoid tissue under the epithelium of the mouth and pharynx. The palatine tonsil has crypts and is covered by stratified squamous epithelium, which distinguishes it from the pharyngeal tonsil with its respiratory epithelium.',
        ],
    },
];

export const chaptersContent: Record<string, Section[]> = {
    epithelium,
    connective,
    microscopy,
    cell,
    cartilage,
    bone,
    blood,
    muscular,
    nervous,
    circulatory,
    skin,
    lymphatic,
};
