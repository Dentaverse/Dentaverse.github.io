/* Chapter teaching text, terms, figures, sources, videos and quiz supplied by the content pass. */

export type RichBlock =
    | { t: 'p' | 'li' | 'ul' | 'h' | 'sum' | 'more'; x: string }
    | { t: 'table'; rows: string[][] }
    /** The chapter's own mind map: the content pass writes it as a tree, one node per line. */
    | { t: 'map'; lines: string[] }
    /** A drawn map: a hub and the branches around it, each branch a colour and a few short points. */
    | { t: 'mindmap'; hub: { ar: string; en: string }; branches: { ar: string; en: string; color: string; items: { ar: string; en: string }[] }[] }
    /** An essay question with the model answer folded under it. */
    | { t: 'essay'; q: string; a: string };
/** A section can be an ordinary teaching section or one of the special cards. */
export type RichSection = { ar: string; blocks: RichBlock[]; kind?: 'case' | 'practice' | 'expect' | 'map' };
export type RichFigure = {
    url: string;
    caption: string;
    credit?: string;
    key: { n: number; ar: string; en: string }[];
    /** The section this figure explains, counted from zero. Left out, the figures spread evenly over the chapter. */
    section?: number;
};
export type RichChapter = {
    titleAr: string;
    titleEn: string;
    sections: RichSection[];
    terms: { ar: string; en: string }[];
    sources: { title: string; url: string }[];
    figures: RichFigure[];
    videos: { title: string; channel: string; url: string; grammarOnlyNote?: string }[];
    video?: { title: string; channel?: string; url: string; grammarOnlyNote?: string };
    audio?: { src: string; seconds?: number; title?: string };
    /** A question can name the section it checks, so the in-section check never asks about another topic. */
    quiz: {
        q: string; options: string[]; answer: number; why: string; section?: number;
        /* The same question in English, shown first with the Arabic kept under it. */
        qEn?: string; optionsEn?: string[]; whyEn?: string;
    }[];
    /** Essay questions the content pass wrote for the chapter. */
    essays?: { q: string; a: string }[];
    /** Chapters built at the deeper, straight-through length: sections keep their own block order. */
    deep?: boolean;
};

export const richChapters: Record<string, RichChapter> = {
 "microscopy": {
  "titleAr": "الفحص المجهري وتحضير الأنسجة",
  "titleEn": "Microscopy and Tissue Preparation",
  "sections": [
   {
    "ar": "الفكرة الأساسية",
    "blocks": [
     {
      "t": "p",
      "x": "النسيج (tissue) هو مجموعة خلايا متشابهة مع المادة اللي بينها، بتشتغل مع بعض لوظيفة واحدة. عشان تشوف النسيج تحت الميكروسكوب محتاج حاجتين: تحوّله لمقطع رقيق جدًا يعدي منه الضوء، وتصبغه، لأن الخلايا نفسها شبه شفافة. المقطع اللي بتشوفه في معمل الهستولوجي سمكه 5–10 ميكرومتر (الميكرومتر = جزء من ألف من المليمتر). لو المقطع تخين، الضوء مش هيعدي وهتشوف كتلة غامقة ملهاش تفاصيل."
     }
    ]
   },
   {
    "ar": "خطوات تحضير الشريحة بالترتيب",
    "blocks": [
     {
      "t": "li",
      "x": "أخذ العينة (Biopsy): قطعة صغيرة من النسيج، من مريض أو من التشريح."
     },
     {
      "t": "li",
      "x": "التثبيت (Fixation): أشهر مادة فورمالين مخفف 10% منظم (buffered formalin). وظيفته يوقف التحلل الذاتي (autolysis) اللي بتعمله إنزيمات الخلية بعد موتها، ويحفظ التركيب قريب من الحالة الحية، ويقسّي النسيج. لو العينة اتسابت من غير تثبيت، الخلايا تتحلل والصورة اللي بتشوفها مش حقيقية."
     },
     {
      "t": "li",
      "x": "الغسل بالماء لإزالة الفورمالين الزائد."
     },
     {
      "t": "li",
      "x": "التجفيف (Dehydration): كحول إيثيلي بتركيزات متزايدة، 50% ← 70% ← 90% ← 100%. الهدف إخراج الماء، لأن الشمع مش بيمتزج مع الماء."
     },
     {
      "t": "li",
      "x": "التوضيح (Clearing): الزايلين (xylene). بيطرد الكحول ويخلي النسيج شفاف، وبيعمل جسر بين النسيج والشمع."
     },
     {
      "t": "li",
      "x": "التضمين (Embedding): النسيج يتغمر في شمع بارافين سايح، وبعد ما يبرد يبقى بلوك صلب يقدر الميكروتوم يمسكه."
     },
     {
      "t": "li",
      "x": "التقطيع (Sectioning): بالميكروتوم (microtome) بسمك 5–10 ميكرومتر. الشرايط بتطلع متصلة ورا بعض."
     },
     {
      "t": "li",
      "x": "الفرد (Floating): الشريط يتفرد على سطح ماء دافئ عشان يبسط من غير تجاعيد، وبعدين يتلزق على شريحة زجاجية."
     },
     {
      "t": "li",
      "x": "إزالة الشمع (Dewaxing): زايلين تاني، وبعده كحولات تنازلية لحد الماء، عشان الصبغة المائية تدخل النسيج."
     },
     {
      "t": "li",
      "x": "الصبغ (Staining): H&E أو صبغة خاصة حسب اللي بتدور عليه."
     },
     {
      "t": "li",
      "x": "التغطية (Mounting): قطرة ميديا وغطاء زجاجي (cover slip) يحفظ الشريحة سنين."
     }
    ]
   },
   {
    "ar": "صبغة الهيماتوكسيلين والإيوزين (H&E)",
    "blocks": [
     {
      "t": "li",
      "x": "الهيماتوكسيلين صبغة قاعدية (basic dye) بترتبط بالتراكيب الحامضية، وأهمها DNA و RNA، فبتصبغ النواة أزرق بنفسجي. أي حاجة بتتصبغ بيه اسمها بازوفيلية (basophilic): النواة، الشبكة الإندوبلازمية الخشنة، الريبوسومات."
     },
     {
      "t": "li",
      "x": "الإيوزين صبغة حامضية (acidic dye) بترتبط بالبروتينات القاعدية، فبتصبغ السيتوبلازم والكولاجين وردي. أي حاجة وردية اسمها إيوزينوفيلية (eosinophilic)."
     },
     {
      "t": "p",
      "x": "النتيجة اللي بتشوفها: نواة بنفسجية، سيتوبلازم وردي، كولاجين وردي فاتح. ده اللي بيخليك تفرّق بين الأنسجة بسرعة من أول نظرة."
     }
    ]
   },
   {
    "ar": "صبغات خاصة لازم تعرفها",
    "blocks": [
     {
      "t": "table",
      "rows": [
       [
        "الصبغة",
        "اللي بتبان بيه",
        "بتستخدم في إيه"
       ],
       [
        "PAS",
        "الكربوهيدرات والجليكوجين والمخاط",
        "الغشاء القاعدي، الفطريات، خلايا جوبلت"
       ],
       [
        "Masson trichrome",
        "الكولاجين أزرق أو أخضر والعضلات حمراء",
        "التليف (fibrosis)، تمييز الكولاجين"
       ],
       [
        "Silver stain",
        "ألياف الريتكولين سوداء",
        "الكبد، العقد الليمفاوية، الغشاء القاعدي"
       ],
       [
        "Sudan",
        "الدهون برتقالي أحمر",
        "الأنسجة الدهنية (لازم مقطع مجمد)"
       ],
       [
        "Ziehl–Neelsen",
        "البكتيريا المقاومة للحامض أحمر",
        "الدرن (TB)"
       ],
       [
        "Giemsa",
        "خلايا الدم",
        "مسحة الدم ونخاع العظم"
       ]
      ]
     }
    ]
   },
   {
    "ar": "المقاطع المجمدة (Frozen Sections)",
    "blocks": [
     {
      "t": "p",
      "x": "بدل الشمع، العينة بتتجمد بسرعة وبتتقطع في كريوستات. الميزة إنها سريعة (دقايق) وبتخلي الدهون موجودة، لأن مفيش كحول ولا زايلين يذيبوها. بتستخدم في حاجتين: صبغات الدهون، والتشخيص السريع أثناء العمليات."
     }
    ]
   },
   {
    "ar": "الميكروسكوب",
    "blocks": [
     {
      "t": "li",
      "x": "الميكروسكوب الضوئي: أقصى قوة تحليل (resolution) حوالي 0.2 ميكرومتر، يعني تفاصيل أصغر من كده مش هتشوفها مهما كبّرت."
     },
     {
      "t": "li",
      "x": "التكبير الكلي = تكبير العينية × تكبير العدسة الشيئية (مثال: 10 × 40 = 400 مرة)."
     },
     {
      "t": "li",
      "x": "الميكروسكوب الإلكتروني: TEM بيوريك التركيب الداخلي للخلية بقوة تحليل 0.1–0.2 نانومتر، وSEM بيوريك سطح العينة بشكل ثلاثي الأبعاد."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "أي آفة في الفم بتتاخد منها عينة (biopsy) وتروح المعمل، والتقرير بيرجع بلغة الهستولوجي: «stratified squamous epithelium with hyperkeratosis» مثلاً. لو فاهم الصبغة والمصطلح، هتفهم التقرير."
     },
     {
      "t": "li",
      "x": "في جراحة أورام الفم، المقطع المجمد بيتعمل أثناء العملية عشان الجراح يتأكد إن حدود الاستئصال خالية من الورم (clear margins) قبل ما يقفل."
     },
     {
      "t": "li",
      "x": "مينا الضرس والأنسجة حوالين الضرس أصلها طلائي، فأي كلام عن اللثة أو المينا بيرجعك للنسيج الطلائي اللي هتدرسه في الشابتر الجاي."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "الهيماتوكسيلين يصبغ النواة، مش السيتوبلازم."
     },
     {
      "t": "li",
      "x": "الدهون بتدوب في المذيبات العضوية المستخدمة في مقاطع البارافين (الكحول والزايلين)، فمش بتظهر، وعشان كده بنصبغها بمقاطع مجمدة وصبغة سودان."
     },
     {
      "t": "li",
      "x": "التثبيت (فورمالين) مش تجفيف (كحول). الاتنين خطوتين مختلفين وترتيبهم ثابت."
     },
     {
      "t": "li",
      "x": "التكبير مش هو قوة التحليل. ممكن تكبّر صورة مش واضحة وتفضل مش واضحة."
     },
     {
      "t": "li",
      "x": "الزايلين خطوة توضيح، مش صبغة."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "تثبيت",
    "en": "Fixation"
   },
   {
    "ar": "تجفيف",
    "en": "Dehydration"
   },
   {
    "ar": "توضيح",
    "en": "Clearing"
   },
   {
    "ar": "تضمين / صب",
    "en": "Embedding"
   },
   {
    "ar": "تقطيع",
    "en": "Sectioning"
   },
   {
    "ar": "ميكروتوم",
    "en": "Microtome"
   },
   {
    "ar": "هيماتوكسيلين",
    "en": "Hematoxylin"
   },
   {
    "ar": "إيوزين",
    "en": "Eosin"
   },
   {
    "ar": "بازوفيلية (محبة للصبغة القاعدية)",
    "en": "Basophilic"
   },
   {
    "ar": "إيوزينوفيلية (محبة للصبغة الحامضية)",
    "en": "Eosinophilic"
   },
   {
    "ar": "شائبة / أثر صناعي",
    "en": "Artifact"
   },
   {
    "ar": "قوة التحليل",
    "en": "Resolution"
   },
   {
    "ar": "مقطع مجمد",
    "en": "Frozen section"
   }
  ],
  "sources": [
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 4.1 Types of Tissues",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/4-1-types-of-tissues"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Staining",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK557663/"
   },
   {
    "title": "LibreTexts, Human Anatomy Laboratory Manual — 3.1 Examining epithelial tissue under the microscope",
    "url": "https://med.libretexts.org/Bookshelves/Anatomy_and_Physiology/Human_Anatomy_Laboratory_Manual/03%3A_Histology/3.01%3A_Examining_epithelial_tissue_under_the_microscope"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Microtome_%28NIH_BioArt_973_-_2473667%29.png/1280px-Microtome_%28NIH_BioArt_973_-_2473667%29.png",
    "caption": "ميكروتوم دوّار (rotary microtome) — الجهاز اللي بيقطع بلوك البارافين لشرائح بسمك 5–10 ميكرومتر. رسم توضيحي من NIH BioArt (ملكية عامة).",
    "key": [
     {
      "n": 1,
      "ar": "حامل العينة (بلوك البارافين اللي فيه النسيج)",
      "en": "Specimen / block holder"
     },
     {
      "n": 2,
      "ar": "الشفرة القاطعة",
      "en": "Blade"
     },
     {
      "n": 3,
      "ar": "عجلة التدوير اليدوية",
      "en": "Hand wheel"
     },
     {
      "n": 4,
      "ar": "قاعدة الجهاز",
      "en": "Base"
     }
    ]
   },
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Endometrium_and_adipose_tissue_--_high_mag.jpg/1280px-Endometrium_and_adipose_tissue_--_high_mag.jpg",
    "caption": "مقطع مصبوغ بـ H&E بتكبير عالي. لاحظ اللونين: نواة بنفسجي (بازوفيلية) وسيتوبلازم وكولاجين وردي (إيوزينوفيلية). صورة: Nephron، رخصة CC BY-SA 3.0.",
    "key": [
     {
      "n": 1,
      "ar": "خلايا طلائية غدية (عمودية) مبطنة لغدة",
      "en": "Glandular columnar epithelium"
     },
     {
      "n": 2,
      "ar": "نواة بازوفيلية (بنفسجية)",
      "en": "Basophilic nucleus"
     },
     {
      "n": 3,
      "ar": "خلايا دهنية بفراغات بيضاء مستديرة (الدهون اتشالت في التحضير)",
      "en": "Adipocytes (lipid extracted)"
     },
     {
      "n": 4,
      "ar": "نسيج ضام بين الغدد",
      "en": "Interglandular connective tissue"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "تحضير المقاطع النسيجية للفحص المجهري",
    "channel": "Dr. Huzaifa Maznouk",
    "url": "https://www.youtube.com/watch?v=Oh08SuiLOM8"
   },
   {
    "title": "How Scientists Turn Tissue Into Microscope Slides (Virtual Lab)",
    "channel": "yourgenome",
    "url": "https://www.youtube.com/watch?v=jYhJIVy13gk"
   }
  ],
  "quiz": [
   {
    "q": "إيه الوظيفة الأساسية للفورمالين في تحضير الشرائح؟",
    "options": [
     "إنه بيذيب الدهون من النسيج",
     "إنه بيثبت البروتينات ويوقف التحلل الذاتي",
     "إنه بيخلي النسيج شفاف",
     "إنه بيصبغ النواة"
    ],
    "answer": 1,
    "why": "الفورمالين مثبت (fixative): بيوقف نشاط الإنزيمات ويحفظ التركيب. اللي بيذيب الدهون المذيبات العضوية، واللي بيخلي النسيج شفاف الزايلين، واللي بيصبغ النواة الهيماتوكسيلين.",
    "qEn": "What is the main job of formalin in preparing a slide?",
    "optionsEn": ["it dissolves the fat out of the tissue", "it fixes the proteins and stops autolysis", "it makes the tissue clear", "it stains the nucleus"],
    "whyEn": "Formalin is the fixative: it stops enzyme activity and preserves the structure. The organic solvents dissolve the fat, xylene clears the tissue, and haematoxylin stains the nucleus."
   },
   {
    "q": "الصبغة اللي بتصبغ النواة بنفسجي في H&E هي:",
    "options": [
     "الإيوزين",
     "الهيماتوكسيلين",
     "السودان",
     "الفضة"
    ],
    "answer": 1,
    "why": "الهيماتوكسيلين صبغة قاعدية ترتبط بالـ DNA والـ RNA (حامضيين) فتصبغ النواة. الإيوزين هو اللي بيصبغ السيتوبلازم والكولاجين وردي.",
    "qEn": "In H&E, the dye that stains the nucleus violet is:",
    "optionsEn": ["eosin", "haematoxylin", "Sudan", "silver"],
    "whyEn": "Haematoxylin is a basic dye that binds DNA and RNA, which are acidic, so it stains the nucleus. Eosin is the one that stains the cytoplasm and collagen pink."
   },
   {
    "q": "ليه الدهون مش بتظهر في مقاطع البارافين العادية؟",
    "options": [
     "لأنها بتدوب في المذيبات العضوية زي الكحول والزايلين",
     "لأنها بتتلون بلون شفاف",
     "لأنها بتتكسر بالتثبيت بالفورمالين",
     "لأن الميكروتوم مش بيقطعها"
    ],
    "answer": 0,
    "why": "المذيبات العضوية في التحضير بتستخرج الدهون فتظهر الخلية الدهنية كفراغ أبيض. عشان تشوف الدهون تستخدم مقطع مجمد وصبغة سودان.",
    "qEn": "Why does fat not show in ordinary paraffin sections?",
    "optionsEn": ["because it dissolves in the organic solvents such as alcohol and xylene", "because it takes a clear colour", "because formalin fixation breaks it down", "because the microtome does not cut it"],
    "whyEn": "The organic solvents of preparation extract the fat, so the fat cell shows as a white space. To see fat you use a frozen section and a Sudan stain."
   },
   {
    "q": "سمك المقطع المناسب للفحص بالميكروسكوب الضوئي:",
    "options": [
     "0.5–1 نانومتر",
     "5–10 ميكرومتر",
     "50–100 ميكرومتر",
     "1–2 مليمتر"
    ],
    "answer": 1,
    "why": "5–10 ميكرومتر هو السمك اللي بيسمح للضوء يعدي ويحافظ على تفاصيل الأنسجة. النانومتر مقياس الميكروسكوب الإلكتروني.",
    "qEn": "The right section thickness for the light microscope:",
    "optionsEn": ["0.5 to 1 nanometre", "5 to 10 micrometres", "50 to 100 micrometres", "1 to 2 millimetres"],
    "whyEn": "Five to ten micrometres is the thickness that lets the light through and keeps the detail of the tissue. The nanometre is the scale of the electron microscope."
   },
   {
    "q": "أقصى قوة تحليل (resolution) للميكروسكوب الضوئي حوالي:",
    "options": [
     "0.2 نانومتر",
     "0.2 ميكرومتر",
     "2 ميكرومتر",
     "20 ميكرومتر"
    ],
    "answer": 1,
    "why": "0.2 ميكرومتر للميكروسكوب الضوئي. الـ 0.1–0.2 نانومتر دي بتاعة الميكروسكوب الإلكتروني، وده الفخ اللي بيقع فيه معظم الطلبة.",
    "qEn": "The best resolution of the light microscope is about:",
    "optionsEn": ["0.2 nanometre", "0.2 micrometre", "2 micrometres", "20 micrometres"],
    "whyEn": "0.2 micrometre for the light microscope. The 0.1 to 0.2 nanometre belongs to the electron microscope, and that is the trap most students fall into."
   }
  ]
 },
 "cell": {
  "titleAr": "الخلية",
  "titleEn": "The Cell",
  "sections": [
   {
    "ar": "الخلية: وحدة التركيب والوظيفة",
    "blocks": [
     {
      "t": "p",
      "x": "الخلية هي أصغر وحدة بتحمل صفات الحياة: بتتغذى، بتتنفس، بتفرز، بتتقسم، وبتموت في النهاية. الأنسجة اللي هتدرسها بعد كده كلها خلايا + مادة بينها، فلو فاهم الخلية هتفهم باقي الكتاب."
     }
    ]
   },
   {
    "ar": "الغشاء البلازمي (Plasma Membrane)",
    "blocks": [
     {
      "t": "li",
      "x": "طبقة مزدوجة من الدهون الفوسفاتية (phospholipid bilayer): رؤوس محبة للماء للخارج والداخل، وذيول كارهة للماء في النص. وده اللي يخليه ينفذ المواد الذائبة في الدهون بسهولة."
     },
     {
      "t": "li",
      "x": "فيه بروتينات: بروتينات سطحية ومخترقة، شغالة كمستقبلات أو قنوات أو مضخات أو إنزيمات."
     },
     {
      "t": "li",
      "x": "فيه كوليسترول بيثبت مرونة الغشاء."
     },
     {
      "t": "li",
      "x": "خاصية أساسية: النفاذية الاختيارية (selective permeability) — بيسمح لبعض المواد يعدي ويمنع غيرها."
     },
     {
      "t": "p",
      "x": "طرق النقل: انتشار بسيط (من تركيز عالي لمنخفض)، انتشار مُسهَّل بقناة بروتينية، تناضح للماء، نقل نشط بمضخة (زي مضخة الصوديوم-بوتاسيوم، بيستهلك ATP)، ونقل بالحويصلات (endocytosis / exocytosis)."
     }
    ]
   },
   {
    "ar": "السيتوبلازم والعضيّات",
    "blocks": [
     {
      "t": "h",
      "x": "النواة (Nucleus)"
     },
     {
      "t": "p",
      "x": "فيها الكروماتين (chromatin) = DNA + بروتين، والـ نوية (nucleolus) اللي بتصنّع الريبوسومات. محاطة بغلاف نووي فيه ثقوب (nuclear pores) بتنظم مرور الـ RNA والبروتينات. النواة مركز التحكم: منها بتطلع أوامر تصنيع البروتين."
     },
     {
      "t": "h",
      "x": "الميتوكوندريا (Mitochondria)"
     },
     {
      "t": "p",
      "x": "بيت التنفس الخلوي وإنتاج ATP. ليها غشاء داخلي متعرج (cristae) بيزود مساحة التفاعلات، وليها DNA خاص بيها وبيتورث من الأم. الخلايا اللي محتاجة طاقة كتير (زي العضلة القلبية) فيها ميتوكوندريا كتيرة جدًا."
     },
     {
      "t": "h",
      "x": "الريبوسومات (Ribosomes)"
     },
     {
      "t": "p",
      "x": "مواقع تصنيع البروتين. حرة في السيتوبلازم بتصنّع بروتينات للاستخدام الداخلي، ومرتبطة بالشبكة الإندوبلازمية الخشنة بتصنّع بروتينات للإفراز أو لغشاء الخلية."
     },
     {
      "t": "h",
      "x": "الشبكة الإندوبلازمية"
     },
     {
      "t": "li",
      "x": "الخشنة (RER): عليها ريبوسومات، بتصنّع وتغلف البروتينات المخصصة للإفراز. خلايا الغدد بتتميز بوجود RER كتير (وده سبب بازوفيليتها)."
     },
     {
      "t": "li",
      "x": "الملساء (SER): مفيش عليها ريبوسومات، بتصنّع الدهون والستيرويدات، وبتفكك السموم (في الكبد)، وبتخزن الكالسيوم (في العضلة)."
     },
     {
      "t": "h",
      "x": "جهاز جولجي (Golgi Apparatus)"
     },
     {
      "t": "p",
      "x": "أكياس مسطحة فوق بعض. بيستقبل البروتينات من RER، وبيعدّلها وبيغلّفها في حويصلات، وبيوجّهها لمكانها: إفراز خارجي، غشاء، أو ليسوسوم."
     },
     {
      "t": "h",
      "x": "الليسوسومات (Lysosomes)"
     },
     {
      "t": "p",
      "x": "أكياس فيها إنزيمات هاضمة (hydrolytic enzymes) بتهضم الجزيئات الكبيرة والخلايا الميتة وأجزاء الخلية التالفة (autophagy). لو انفجرت في الخلية بتدمرها."
     },
     {
      "t": "h",
      "x": "البيروكسيسومات (Peroxisomes)"
     },
     {
      "t": "p",
      "x": "بتتعامل مع الأكسدة وتفكك الأحماض الدهنية الطويلة والكحول، وفيها إنزيم الكتاليز اللي بيكسر فوق أكسيد الهيدروجين الضار."
     },
     {
      "t": "h",
      "x": "الهيكل الخلوي (Cytoskeleton)"
     },
     {
      "t": "li",
      "x": "أكتين (microfilaments): حركة الخلية وتغير شكلها وانقباض العضلة."
     },
     {
      "t": "li",
      "x": "خيوط وسيطة (intermediate filaments): قوة ومقاومة للشد، زي الكيراتين في الجلد."
     },
     {
      "t": "li",
      "x": "أنابيب دقيقة (microtubules): مسارات للنقل الداخلي وبتكوّن المغزل وقت الانقسام."
     },
     {
      "t": "li",
      "x": "الجسم المركزي (centrosome): مصدر الأنابيب الدقيقة ومغزل الانقسام."
     },
     {
      "t": "h",
      "x": "إفرازات داخلية (Inclusions)"
     },
     {
      "t": "p",
      "x": "جليكوجين، قطرات دهون، أصباغ (زي الميلانين) — مش عضيّات، مجرد مخزون."
     }
    ]
   },
   {
    "ar": "دورة حياة الخلية",
    "blocks": [
     {
      "t": "li",
      "x": "الانقسام الميتوزي (Mitosis): خلية → خليتين متطابقتين، بأربع مراحل: prophase، metaphase، anaphase، telophase."
     },
     {
      "t": "li",
      "x": "الانقسام الميوزي (Meiosis): في الخلايا التناسلية بس، بيقلل عدد الكروموسومات للنص."
     },
     {
      "t": "li",
      "x": "موت الخلية: نيكروزيس (necrosis) موت مرضي بينتج عنه التهاب، وأبوبتوزيس (apoptosis) موت مبرمج نظيف من غير التهاب."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "الأميولوبلاست (الخلايا المكوّنة للمينا) خلايا إفرازية عالية النشاط، وفيها RER وجولجي ضخمين؛ لأنها بتفرز بروتينات المينا. نفس الكلام على الأودونتوبلاست في العاج."
     },
     {
      "t": "li",
      "x": "الالتهاب: الخلايا المصابة بتفرز وسائط، والميتوكوندريا بتتأثر بنقص الأكسجين، وده أساس فهم التهاب اللب."
     },
     {
      "t": "li",
      "x": "الأورام: الخلايا السرطانية بتتقسم بسرعة غير منظمة؛ ده سبب إن أدوية الكيماوي بتستهدف الانقسام — وسبب أعراضها الجانبية في الأغشية سريعة التجديد زي الغشاء المخاطي الفموي (التقرحات)."
     },
     {
      "t": "li",
      "x": "الشفاء: تكوين النسيج الجديد بيعتمد على انقسام الخلايا الجذعية وهجرة الخلايا الليفية وإفراز الكولاجين بواسطة RER."
     },
     {
      "t": "li",
      "x": "التخدير والغشاء: المواد المخدرة بتأثر على غشاء الخلية العصبية ونفاذيته للأيونات؛ فهم الغشاء شرط لفهم التخدير."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "الريبوسومات على RER بتصنّع بروتينات للإفراز، والحرة بتصنّع للاستخدام الداخلي."
     },
     {
      "t": "li",
      "x": "الليسوسوم بيهضم داخل الخلية، والبيروكسيسوم بيفكك السموم والأكسدة. مش نفس الحاجة."
     },
     {
      "t": "li",
      "x": "الميتوكوندريا ليها DNA خاص بيها، والنواة هي اللي فيها الكروماتين."
     },
     {
      "t": "li",
      "x": "النوية (nucleolus) بتصنّع الريبوسومات، مش بتحتوي الكروموسومات كلها."
     },
     {
      "t": "li",
      "x": "النقل النشط بيستهلك ATP، والانتشار المُسهَّل مش بيستهلك."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "غشاء بلازمي",
    "en": "Plasma membrane"
   },
   {
    "ar": "طبقة دهون فوسفاتية مزدوجة",
    "en": "Phospholipid bilayer"
   },
   {
    "ar": "نفاذية اختيارية",
    "en": "Selective permeability"
   },
   {
    "ar": "نواة",
    "en": "Nucleus"
   },
   {
    "ar": "كروماتين",
    "en": "Chromatin"
   },
   {
    "ar": "نوية",
    "en": "Nucleolus"
   },
   {
    "ar": "ميتوكوندريا",
    "en": "Mitochondrion"
   },
   {
    "ar": "ريبوسوم",
    "en": "Ribosome"
   },
   {
    "ar": "شبكة إندوبلازمية خشنة",
    "en": "Rough endoplasmic reticulum (RER)"
   },
   {
    "ar": "شبكة إندوبلازمية ملساء",
    "en": "Smooth endoplasmic reticulum (SER)"
   },
   {
    "ar": "جهاز جولجي",
    "en": "Golgi apparatus"
   },
   {
    "ar": "ليسوسوم",
    "en": "Lysosome"
   },
   {
    "ar": "بيروكسيسوم",
    "en": "Peroxisome"
   },
   {
    "ar": "هيكل خلوي",
    "en": "Cytoskeleton"
   },
   {
    "ar": "جسم مركزي",
    "en": "Centrosome"
   },
   {
    "ar": "انقسام ميتوزي",
    "en": "Mitosis"
   },
   {
    "ar": "موت مبرمج",
    "en": "Apoptosis"
   },
   {
    "ar": "نخر",
    "en": "Necrosis"
   }
  ],
  "sources": [
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Cell",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK554382/"
   },
   {
    "title": "OpenStax, Biology 2e — 4.3 Eukaryotic Cells",
    "url": "https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells"
   },
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 3.1 The Cell Membrane",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/3-1-the-cell-membrane"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Animal_cell_structure_en.svg/1280px-Animal_cell_structure_en.svg.png",
    "caption": "تركيب الخلية الحيوانية. الصورة الأصلية إنجليزية (ملكية عامة) والمفتاح تحت بيترجم كل عنصر للعربي.",
    "key": [
     {
      "n": 1,
      "ar": "النواة (Nucleus) والغلاف النووي والكروماتين والنوية",
      "en": "Nucleus, nuclear envelope, chromatin, nucleolus"
     },
     {
      "n": 2,
      "ar": "الميتوكوندريا",
      "en": "Mitochondrion"
     },
     {
      "n": 3,
      "ar": "الشبكة الإندوبلازمية الخشنة",
      "en": "Rough endoplasmic reticulum"
     },
     {
      "n": 4,
      "ar": "الشبكة الإندوبلازمية الملساء",
      "en": "Smooth endoplasmic reticulum"
     },
     {
      "n": 5,
      "ar": "جهاز جولجي وحويصلاته",
      "en": "Golgi apparatus and vesicles"
     },
     {
      "n": 6,
      "ar": "الليسوسوم",
      "en": "Lysosome"
     },
     {
      "n": 7,
      "ar": "البيروكسيسوم",
      "en": "Peroxisome"
     },
     {
      "n": 8,
      "ar": "الغشاء البلازمي",
      "en": "Plasma membrane"
     },
     {
      "n": 9,
      "ar": "الأنابيب الدقيقة والهيكل الخلوي",
      "en": "Microtubules and cytoskeleton"
     },
     {
      "n": 10,
      "ar": "الجسم المركزي (سنتريولان)",
      "en": "Centrosome"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "Introduction to Cells: The Grand Cell Tour",
    "channel": "Amoeba Sisters",
    "url": "https://www.youtube.com/watch?v=8IlzKri08kk"
   },
   {
    "title": "Cell Biology | Cell Structure & Function",
    "channel": "Ninja Nerd",
    "url": "https://www.youtube.com/watch?v=t5DvF5OVr1Y"
   }
  ],
  "quiz": [
   {
    "q": "العضيّة المسؤولة عن إنتاج معظم ATP في الخلية:",
    "options": [
     "الليسوسوم",
     "الميتوكوندريا",
     "جهاز جولجي",
     "البيروكسيسوم"
    ],
    "answer": 1,
    "why": "الميتوكوندريا هي موقع التنفس الخلوي وإنتاج ATP، وغشاؤها الداخلي المتعرج بيزود مساحة التفاعلات. الليسوسوم بيهضم، والجولجي بيغلّف، والبيروكسيسوم بيفكك السموم.",
    "qEn": "The organelle that makes most of the cell's ATP:",
    "optionsEn": ["the lysosome", "the mitochondrion", "the Golgi apparatus", "the peroxisome"],
    "whyEn": "The mitochondrion is the site of cell respiration and of ATP production, and its folded inner membrane gives more area for the reactions. The lysosome digests, the Golgi packs, and the peroxisome breaks down toxins."
   },
   {
    "q": "الريبوسومات المرتبطة بالشبكة الإندوبلازمية الخشنة بتصنّع بروتينات:",
    "options": [
     "للاستخدام داخل الخلية فقط",
     "مخصصة للإفراز أو لغشاء الخلية",
     "للـ DNA",
     "للدهون"
    ],
    "answer": 1,
    "why": "الريبوسومات على RER بتصنّع بروتينات هتتغلف وتتوجه للإفراز أو للأغشية، وده سبب كثرة RER في الخلايا الإفرازية زي الأميولوبلاست. الحرة بتصنّع للاستخدام الداخلي.",
    "qEn": "The ribosomes on the rough endoplasmic reticulum make proteins:",
    "optionsEn": ["for use inside the cell only", "destined for secretion or for the cell membrane", "for DNA", "for fat"],
    "whyEn": "The ribosomes on the RER make proteins that will be packed and sent out for secretion or to the membranes, which is why secretory cells such as the ameloblast are full of RER. The free ribosomes make protein for use inside the cell."
   },
   {
    "q": "النفاذية الاختيارية للغشاء البلازمي معناها:",
    "options": [
     "الغشاء بيمنع كل المواد",
     "بيسمح لبعض المواد بالمرور ويمنع غيرها",
     "كل المواد بتعدي بسرعة واحدة",
     "الغشاء مشفاف للبروتينات فقط"
    ],
    "answer": 1,
    "why": "الغشاء بينفذ المواد الدهنية والصغيرة بسهولة، وبيمنع أو ينظّم غيرها عن طريق البروتينات الناقلة والمضخات، وده أساس التحكم في البيئة الداخلية للخلية.",
    "qEn": "Selective permeability of the plasma membrane means:",
    "optionsEn": ["the membrane keeps every substance out", "it lets some substances through and keeps others out", "every substance crosses at the same speed", "the membrane is transparent to proteins only"],
    "whyEn": "The membrane passes fatty and small substances easily and stops or controls the rest through carrier proteins and pumps, and that is the basis of control over the cell's internal environment."
   },
   {
    "q": "العضيّة اللي فيها إنزيمات هاضمة وبتهضم أجزاء الخلية التالفة:",
    "options": [
     "الليسوسوم",
     "الميتوكوندريا",
     "الشبكة الملساء",
     "الريبوسوم"
    ],
    "answer": 0,
    "why": "الليسوسوم فيه إنزيمات هاضمة (hydrolytic) ووظيفته الهضم داخل الخلية والتخلص من المكونات التالفة (autophagy).",
    "qEn": "The organelle that holds digestive enzymes and digests the damaged parts of the cell:",
    "optionsEn": ["the lysosome", "the mitochondrion", "the smooth reticulum", "the ribosome"],
    "whyEn": "The lysosome holds hydrolytic enzymes, and its work is digestion inside the cell and the removal of damaged components (autophagy)."
   },
   {
    "q": "الموت الخلوي المبرمج اللي مش بيسبب التهاب اسمه:",
    "options": [
     "نيكروزيس",
     "أبوبتوزيس",
     "ميتوز",
     "تحلل ذاتي"
    ],
    "answer": 1,
    "why": "الأبوبتوزيس موت مبرمج منظم من غير التهاب، أما النيكروزيس موت مرضي بيسبب تمزق الخلية والتهاب حوالينها.",
    "qEn": "Programmed cell death that causes no inflammation is called:",
    "optionsEn": ["necrosis", "apoptosis", "mitosis", "autolysis"],
    "whyEn": "Apoptosis is ordered programmed death without inflammation, while necrosis is pathological death that ruptures the cell and inflames the tissue around it."
   }
  ]
 },
 "epithelium": {
  "titleAr": "النسيج الطلائي",
  "titleEn": "Epithelial Tissue",
  "sections": [
   {
    "ar": "إيه هو النسيج الطلائي؟",
    "blocks": [
     {
      "t": "p",
      "x": "النسيج الطلائي (epithelium) هو واحد من أربع أنسجة أساسية، ووظيفته الأساسية إنه يغطي ويبطّن ويحمي، وبيشتغل كمان في الامتصاص والإفراز والحس. تلاقيه على سطح الجلد، ومبطن للفم والمعدة والأمعاء والمجاري التنفسية والأوعية الدموية، وبيشكل كل الغدد في الجسم."
     }
    ]
   },
   {
    "ar": "خصائص لازم تحفظها",
    "blocks": [
     {
      "t": "li",
      "x": "خلايا متلاصقة (cellularity): المسافة بين الخلايا صغيرة جدًا، والمادة البينية قليلة. عشان كده الخلايا نفسها هي اللي بتعمل الشغل."
     },
     {
      "t": "li",
      "x": "قطبية (polarity): لكل خلية سطح علوي (apical) بيواجه التجويف أو الهواء، وسطح سفلي (basal) على الغشاء القاعدي، وسطوح جانبية. العضيّات بتتوزع حسب القطبية دي."
     },
     {
      "t": "li",
      "x": "بيقعد على غشاء قاعدي (basement membrane)."
     },
     {
      "t": "li",
      "x": "عديم الأوعية الدموية (avascular): مفيش شعيرات دموية جواه. بيتغذى بالانتشار من النسيج الضام اللي تحته. وده سبب إنه لو اتجرح سطحه، الشفاء بيعتمد على الأوعية اللي في النسيج الضام."
     },
     {
      "t": "li",
      "x": "فيه نهايات عصبية حرة: عشان كده الجلد والفم حساسين."
     },
     {
      "t": "li",
      "x": "قدرة عالية على التجديد (regeneration): الخلايا الجذعية في الطبقة القاعدية بتعوض التالف باستمرار. ده اللي يخلي جرح الفم يلتئم بسرعة."
     }
    ]
   },
   {
    "ar": "الغشاء القاعدي (Basement Membrane)",
    "blocks": [
     {
      "t": "p",
      "x": "الغشاء القاعدي طبقة رقيقة جدًا تحت الخلايا، ومكوّن من حاجتين:"
     },
     {
      "t": "li",
      "x": "الصفيحة القاعدية (basal lamina) وبتتفرز من الخلايا الطلائية نفسها، وفيها صفيحة شفافة (lamina lucida) وصفيحة كثيفة (lamina densa) فيها كولاجين نوع IV ولامينين."
     },
     {
      "t": "li",
      "x": "الصفيحة الشبكية (reticular lamina) وبتتفرز من النسيج الضام، وفيها ألياف ريتكولين (كولاجين نوع III)."
     },
     {
      "t": "p",
      "x": "وظايفه: تثبيت الخلايا بالنسيج اللي تحتها، دعم ميكانيكي، فلترة للمواد اللي بتعدي، ومسار لهجرة الخلايا أثناء الشفاء. على ميكروسكوب ضوئي عادي بيبان كخط وردي رفيع بـ PAS، ومش بيبان بوضوح في H&E."
     }
    ]
   },
   {
    "ar": "تصنيف النسيج الطلائي",
    "blocks": [
     {
      "t": "p",
      "x": "التصنيف على حاجتين: عدد الطبقات وشكل الخلية."
     },
     {
      "t": "table",
      "rows": [
       [
        "النوع",
        "المكان",
        "الوظيفة"
       ],
       [
        "بسيط حرشفي (simple squamous)",
        "الحويصلات الهوائية، بطانة الأوعية (endothelium)، بطانة تجاويف الجسم (mesothelium)",
        "تبادل وانتشار سهل"
       ],
       [
        "بسيط مكعبي (simple cuboidal)",
        "أنابيب الكلى، حويصلات الغدة الدرقية، قنوات الغدد",
        "إفراز وامتصاص"
       ],
       [
        "بسيط عمودي (simple columnar)",
        "المعدة، الأمعاء، المرارة",
        "امتصاص وإفراز مخاط"
       ],
       [
        "كاذب الطبقات عمودي (pseudostratified columnar)",
        "المجاري التنفسية، القصبة الهوائية",
        "تنظيف المخاط بالأهداب"
       ],
       [
        "حرشفي طبقي (stratified squamous)",
        "الجلد، الفم، المرئ، المهبل",
        "حماية من الاحتكاك"
       ],
       [
        "مكعبي/عمودي طبقي",
        "قنوات العرق والغدد اللعابية الكبيرة",
        "حماية وقوة"
       ],
       [
        "انتقالي (transitional / urothelium)",
        "المثانة والحالب",
        "يتمدد مع البول"
       ]
      ]
     },
     {
      "t": "h",
      "x": "1. البسيط الحرشفي"
     },
     {
      "t": "p",
      "x": "خلايا مفلطحة رقيقة، النواة مفلطحة كمان، وسماكة النسيج أقل حاجة. مثالي للتبادل: الحويصلات الهوائية بتبادلها الغازات، والشعيرات الدموية بطانتها (endothelium) من النوع ده. الـ mesothelium هو نفس النوع بس مبطن تجاويف الجسم زي البريتون والبلورا."
     },
     {
      "t": "h",
      "x": "2. البسيط المكعبي"
     },
     {
      "t": "p",
      "x": "خلايا مربعة تقريبًا، نواة مستديرة في الوسط. في أنابيب الكلى مسؤول عن إعادة الامتصاص، وفي الغدة الدرقية بيفرز الهرمون."
     },
     {
      "t": "h",
      "x": "3. البسيط العمودي"
     },
     {
      "t": "p",
      "x": "خلايا أطول من عرضها، نواة بيضاوية في النص أو قريبة من القاعدة. على سطحه زغابات دقيقة (microvilli) بتزود مساحة الامتصاص (في الأمعاء بتبان كـ brush border)، وبين الخلايا خلايا كأسية (goblet cells) بتفرز المخاط."
     },
     {
      "t": "h",
      "x": "4. الكاذب الطبقات العمودي"
     },
     {
      "t": "p",
      "x": "ده النوع اللي بيغلط فيه الكتير: هو نسيج بسيط، مش طبقي. كل الخلايا بتمس الغشاء القاعدي، لكن أنوية الخلايا على مستويات مختلفة لأن بعض الخلايا مش بتوصل للسطح، فبيبان كأنه طبقات. تلاقيه في القصبة الهوائية والأنف، وفيه أهداب (cilia) وخلايا كأسية. الأهداب بتتحرك وتطلع المخاط المحمّل بالغبار والميكروبات بره الجسم في اتجاه الحلق — ده اللي اسمه السلم المخاطي الهدبي (mucociliary escalator)."
     },
     {
      "t": "h",
      "x": "5. الحرشفي الطبقي"
     },
     {
      "t": "p",
      "x": "طبقات كتير فوق بعض، والخلايا بتتغير شكلها من القاعدة للسطح: قاعدية مكعبة ← متعددة الأضلاع ← مفلطحة على السطح. نوعين:"
     },
     {
      "t": "li",
      "x": "متقرن (keratinized): على سطحه طبقة كيراتين ميتة، زي الجلد، وظيفته منع فقدان الماء."
     },
     {
      "t": "li",
      "x": "غير متقرن (non-keratinized): الخلايا السطحية فيها أنوية ولسه حية، وده اللي في الفم والمرئ والمهبل. مبلل بالمخاط فبيتحمل الاحتكاك."
     },
     {
      "t": "h",
      "x": "6. الانتقالي (Transitional)"
     },
     {
      "t": "p",
      "x": "في المثانة والحالب. خلاياه السطحية كبيرة ومستديرة أحيانًا (umbrella cells) وقادرة تنبسط لما المثانة تتملي وتنكمش لما تفضى."
     }
    ]
   },
   {
    "ar": "تخصصات السطح العلوي",
    "blocks": [
     {
      "t": "li",
      "x": "زغابات دقيقة (Microvilli): نتوءات قصيرة غير متحركة، بتزود مساحة السطح للامتصاص."
     },
     {
      "t": "li",
      "x": "أهداب (Cilia): أطول ومتحركة، بتركيب 9+2 من الأنابيب الدقيقة، بتدفع السوائل والمخاط."
     },
     {
      "t": "li",
      "x": "ستيريوسيليا (Stereocilia): زغابات طويلة غير متحركة، في البربخ والأذن الداخلية."
     },
     {
      "t": "li",
      "x": "كيراتين: طبقة واقية من الجفاف والاحتكاك."
     }
    ]
   },
   {
    "ar": "الروابط بين الخلايا (Cell Junctions)",
    "blocks": [
     {
      "t": "li",
      "x": "الرابط المحكم (tight junction / zonula occludens): بيسد الفراغ بين الخلايا ويمنع تسرب السوائل بينها. مهم في المثانة والأمعاء."
     },
     {
      "t": "li",
      "x": "الرابط اللاصق (adherens junction / zonula adherens): بيربط الهياكل الخلوية ويوزع الشد."
     },
     {
      "t": "li",
      "x": "الديزموسوم (desmosome): \"برشام\" قوي بين الخلايا، كتير في الجلد وعضلة القلب."
     },
     {
      "t": "li",
      "x": "رابط الفجوة (gap junction): قناة تواصل تسمح بمرور الأيونات والجزيئات الصغيرة، مهمة في التوصيل الكهربي."
     },
     {
      "t": "li",
      "x": "الهيميديزموسوم (hemidesmosome): بيربط الخلية بالغشاء القاعدي."
     }
    ]
   },
   {
    "ar": "الغدد (Glands)",
    "blocks": [
     {
      "t": "p",
      "x": "الغدة تنشأ من نسيج طلائي بينغمد في النسيج الضام. خارجية (exocrine) ليها قناة وبتفرز على سطح، زي الغدد اللعابية والعرق. داخلية (endocrine) ملهاش قناة وبتفرز في الدم، زي الغدة الدرقية. أبسط صورة للغدة الخارجية هي الخلية الكأسية الواحدة في الأمعاء."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "الغشاء المخاطي الفموي كله نسيج طلائي حرشفي طبقي: غير متقرن في أغلب الفم، ومتقرن في اللثة والحنك الصلب وظهر اللسان (الأماكن اللي بتتحمل احتكاك)."
     },
     {
      "t": "li",
      "x": "الظهارة الملتصقة (junctional epithelium): نسيج طلائي غير متقرن بيربط اللثة بالضرس عن طريق هيميديزموسوم على سطح المينا. ده أول خط دفاع، ولو التفكك بيبدأ الجيب اللثوي (periodontal pocket)."
     },
     {
      "t": "li",
      "x": "مينا الضرس بتتكون من خلايا طلائية متخصصة اسمها أميولوبلاست (ameloblasts). يعني المينا نفسها أصلها طلائي."
     },
     {
      "t": "li",
      "x": "التحول النسيجي (metaplasia): التدخين والتهاب مزمن ممكن يخلوا الطلائي غير المتقرن يبقى متقرن، وده تغير تكيفي بيتحول بعدين لخطر للورم."
     },
     {
      "t": "li",
      "x": "أشهر ورم خبيث في الفم هو سرطان الخلايا الحرشفية (squamous cell carcinoma)، وينشأ من النسيج الطلائي ده."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "الكاذب الطبقات بسيط، مش طبقي."
     },
     {
      "t": "li",
      "x": "الانتقالي (transitional) نوع مستقل، مش حرشفي طبقي."
     },
     {
      "t": "li",
      "x": "الغشاء القاعدي = الصفيحة القاعدية + الصفيحة الشبكية. الصفيحة القاعدية لوحدها جزء منه بس."
     },
     {
      "t": "li",
      "x": "النسيج الطلائي عديم الأوعية، وتغذيته بالانتشار."
     },
     {
      "t": "li",
      "x": "الـ microvilli مش أهداب: الأولى غير متحركة وبتزود المساحة، والتانية متحركة 9+2."
     },
     {
      "t": "li",
      "x": "الـ endothelium والـ mesothelium أنواع من البسيط الحرشفي، مش أنواع مستقلة."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "نسيج طلائي",
    "en": "Epithelium"
   },
   {
    "ar": "سطح علوي (قمي)",
    "en": "Apical surface"
   },
   {
    "ar": "سطح سفلي (قاعدي)",
    "en": "Basal surface"
   },
   {
    "ar": "غشاء قاعدي",
    "en": "Basement membrane"
   },
   {
    "ar": "صفيحة قاعدية",
    "en": "Basal lamina"
   },
   {
    "ar": "عديم الأوعية",
    "en": "Avascular"
   },
   {
    "ar": "حرشفي",
    "en": "Squamous"
   },
   {
    "ar": "مكعبي",
    "en": "Cuboidal"
   },
   {
    "ar": "عمودي",
    "en": "Columnar"
   },
   {
    "ar": "كاذب الطبقات",
    "en": "Pseudostratified"
   },
   {
    "ar": "انتقالي",
    "en": "Transitional (urothelium)"
   },
   {
    "ar": "زغابات دقيقة",
    "en": "Microvilli"
   },
   {
    "ar": "أهداب",
    "en": "Cilia"
   },
   {
    "ar": "خلية كأسية",
    "en": "Goblet cell"
   },
   {
    "ar": "رابط محكم",
    "en": "Tight junction"
   },
   {
    "ar": "ديزموسوم",
    "en": "Desmosome"
   },
   {
    "ar": "هيميديزموسوم",
    "en": "Hemidesmosome"
   },
   {
    "ar": "تحول نسيجي",
    "en": "Metaplasia"
   },
   {
    "ar": "سرطان الخلايا الحرشفية",
    "en": "Squamous cell carcinoma"
   }
  ],
  "sources": [
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 4.2 Epithelial Tissue",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/4-2-epithelial-tissue"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Epithelial Cell",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK559063/"
   },
   {
    "title": "LibreTexts, Veterinary Histology — 2.1 Epithelium",
    "url": "https://med.libretexts.org/Bookshelves/Veterinary_Medicine/Veterinary_Histology_(Jennings_and_Premanandan)/02%3A_Epithelium/2.01%3A_Epithelium"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Illu_epithelium.jpg/1280px-Illu_epithelium.jpg",
    "caption": "الأنواع السبعة للنسيج الطلائي في رسم واحد. الأرقام في المفتاح تحت مطابقة للترتيب: الصف الأول من الشمال لليمين (1، 2، 3) والصف التاني (4، 5، 6) والعنصر المنفصل على اليمين (7). رسم حكومي أمريكي، ملكية عامة.",
    "key": [
     {
      "n": 1,
      "ar": "بسيط حرشفي (Simple squamous)",
      "en": "Simple squamous"
     },
     {
      "n": 2,
      "ar": "بسيط مكعبي (Simple cuboidal)",
      "en": "Simple cuboidal"
     },
     {
      "n": 3,
      "ar": "بسيط عمودي (Simple columnar)",
      "en": "Simple columnar"
     },
     {
      "n": 4,
      "ar": "حرشفي طبقي (Stratified squamous)",
      "en": "Stratified squamous"
     },
     {
      "n": 5,
      "ar": "مكعبي طبقي (Stratified cuboidal)",
      "en": "Stratified cuboidal"
     },
     {
      "n": 6,
      "ar": "كاذب الطبقات عمودي (Pseudostratified columnar)",
      "en": "Pseudostratified columnar"
     },
     {
      "n": 7,
      "ar": "انتقالي (Transitional)",
      "en": "Transitional"
     }
    ]
   },
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Human_pseudostratified_ciliated_columnar_epithelium_13.png/1280px-Human_pseudostratified_ciliated_columnar_epithelium_13.png",
    "caption": "نسيج طلائي عمودي كاذب الطبقات مهدب — لاحظ إن الأنوية على مستويات مختلفة فبيبان كأنه طبقات، وهو في الحقيقة طبقة واحدة. صورة: Assassin3577، رخصة CC BY-SA 3.0.",
    "key": [
     {
      "n": 1,
      "ar": "طبقة الخلايا الطلائية العمودية",
      "en": "Columnar epithelial cells"
     },
     {
      "n": 2,
      "ar": "أنوية على مستويات مختلفة (سبب اسم «كاذب الطبقات»)",
      "en": "Nuclei at different levels"
     },
     {
      "n": 3,
      "ar": "الغشاء القاعدي والنسيج الضام تحته",
      "en": "Basement membrane and underlying connective tissue"
     }
    ]
   },
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Epithelial_Tissues_Stratified_Squamous_Epithelium_(40230837610).jpg/1280px-Epithelial_Tissues_Stratified_Squamous_Epithelium_(40230837610).jpg",
    "caption": "نسيج طلائي حرشفي طبقي غير متقرن (زي اللي في الفم والمرئ): طبقات كتيرة والخلايا السطحية مفلطحة ولسه فيها أنوية. صورة: Berkshire Community College Bioscience Image Library، رخصة CC0.",
    "key": [
     {
      "n": 1,
      "ar": "الخلايا السطحية المفلطحة",
      "en": "Flattened surface cells"
     },
     {
      "n": 2,
      "ar": "خلايا متعددة الأضلاع في الطبقات الوسطى",
      "en": "Polyhedral intermediate cells"
     },
     {
      "n": 3,
      "ar": "الطبقة القاعدية (خلايا مولّدة)",
      "en": "Basal layer (germinative)"
     },
     {
      "n": 4,
      "ar": "النسيج الضام تحته",
      "en": "Underlying connective tissue"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "شرح الأنسجه الطلائيه / Epithelial Tissues",
    "channel": "Dr. Mohamed Hamdy",
    "url": "https://www.youtube.com/watch?v=qmUZwr8L80U"
   },
   {
    "title": "FULL LECTURE | Epithelial Tissue: Functions, Characteristics, Layers & Histology",
    "channel": "Human Anatomy Brad",
    "url": "https://www.youtube.com/watch?v=kgvwxAe_jmw"
   }
  ],
  "quiz": [
   {
    "q": "أي نوع طلائي بيبطن الحويصلات الهوائية؟",
    "options": [
     "بسيط مكعبي",
     "بسيط حرشفي",
     "حرشفي طبقي",
     "انتقالي"
    ],
    "answer": 1,
    "why": "البسيط الحرشفي هو الأنسب للتبادل الغازي لأنه أرق نوع، فالانتشار بيحصل بسرعة. المكعبي في الأنابيب، والحرشفي الطبقي للحماية، والانتقالي في المثانة.",
    "qEn": "Which epithelium lines the lung alveoli?",
    "optionsEn": ["simple cuboidal", "simple squamous", "stratified squamous", "transitional"],
    "whyEn": "Simple squamous is the thinnest and so the best for gas exchange, because diffusion is quick. The cuboidal lines ducts, the stratified squamous protects, and the transitional is in the bladder."
   },
   {
    "q": "النسيج الطلائي بيتغذى إزاي وهو عديم الأوعية؟",
    "options": [
     "شعيرات دموية دقيقة بين خلاياه",
     "بالانتشار من النسيج الضام اللي تحته",
     "عن طريق الأهداب",
     "عن طريق الغشاء القاعدي اللي فيه أوعية"
    ],
    "answer": 1,
    "why": "النسيج الطلائي مفيش فيه أوعية، والغذاء والأكسجين بيوصلوا بالانتشار من الشعيرات في النسيج الضام المجاور. وده سبب إن الطبقات السميكة بتعتمد على قربها من النسيج الضام.",
    "qEn": "How is the epithelium fed, having no vessels?",
    "optionsEn": ["tiny blood capillaries between its cells", "by diffusion from the connective tissue beneath it", "through the cilia", "through a basement membrane that carries vessels"],
    "whyEn": "The epithelium has no vessels; food and oxygen arrive by diffusion from the capillaries in the adjacent connective tissue. That is why thick layers depend on staying close to connective tissue."
   },
   {
    "q": "أي جملة صحيحة عن النسيج الكاذب الطبقات؟",
    "options": [
     "كل خلاياه بتلمس الغشاء القاعدي لكن أنويتها على مستويات مختلفة",
     "بيتكون من طبقات حقيقية فوق بعض",
     "ملوش غشاء قاعدي",
     "بيوجد في المثانة فقط"
    ],
    "answer": 0,
    "why": "الاسم مضلل: هو نسيج بسيط (طبقة واحدة) وكل خلية بتلمس الغشاء القاعدي، لكن بعض الخلايا مش بتوصل للسطح فالأنوية بتبان متفاوتة المستويات.",
    "qEn": "Which statement about pseudostratified epithelium is correct?",
    "optionsEn": ["every cell touches the basement membrane, but the nuclei sit at different levels", "it is made of true layers stacked on each other", "it has no basement membrane", "it is found in the bladder only"],
    "whyEn": "The name misleads: it is a simple epithelium of one layer, and every cell touches the basement membrane, but some cells do not reach the surface, so the nuclei look unevenly placed."
   },
   {
    "q": "التركيب المسؤول عن زيادة مساحة الامتصاص في الأمعاء:",
    "options": [
     "الأهداب المتحركة",
     "الزغابات الدقيقة (microvilli)",
     "الستيريوسيليا",
     "الكيراتين"
    ],
    "answer": 1,
    "why": "الزغابات الدقيقة نتوءات قصيرة غير متحركة بتزود مساحة السطح للامتصاص وتعمل الـ brush border. الأهداب متحركة ووظيفتها تحريك المخاط، والستيريوسيليا في البربخ.",
    "qEn": "The structure that increases the absorbing surface in the intestine:",
    "optionsEn": ["motile cilia", "microvilli", "stereocilia", "keratin"],
    "whyEn": "Microvilli are short non-motile projections that increase the surface for absorption and make the brush border. The cilia are motile and move mucus, and the stereocilia are in the epididymis."
   },
   {
    "q": "الرابط اللي بيمنع تسرب السوائل بين الخلايا الطلائية اسمه:",
    "options": [
     "الديزموسوم",
     "رابط الفجوة",
     "الرابط المحكم",
     "الهيميديزموسوم"
    ],
    "answer": 2,
    "why": "الرابط المحكم (tight junction) بيسد الفراغ بين الخلايا فيمنع المرور بينها، فالمسار يبقى عبر الخلية نفسها. الديزموسوم التصاق قوي، ورابط الفجوة توصيل، والهيميديزموسوم بيربط الخلية بالغشاء القاعدي.",
    "qEn": "The junction that stops fluid leaking between epithelial cells is called:",
    "optionsEn": ["the desmosome", "the gap junction", "the tight junction", "the hemidesmosome"],
    "whyEn": "The tight junction seals the space between the cells and stops movement between them, so the route is through the cell itself. The desmosome is a strong adhesion, the gap junction passes signals, and the hemidesmosome ties the cell to the basement membrane."
   }
  ]
 },
 "connective": {
  "titleAr": "النسيج الضام",
  "titleEn": "Connective Tissue",
  "sections": [
   {
    "ar": "إيه هو النسيج الضام؟",
    "blocks": [
     {
      "t": "p",
      "x": "النسيج الضام هو أكثر الأنسجة انتشارًا في الجسم، ووظيفته الأساسية إنه يربط ويدعم ويحمي ويعزل ويخزن. الفرق الجوهري بينه وبين النسيج الطلائي: الخلايا فيه قليلة والمسافة بينها واسعة، والشغل الحقيقي بتعمله المادة البينية (extracellular matrix) مش الخلايا. ومعظم الأنسجة الضامة أصلها من الميزنكيم (mesenchyme) اللي بيجي من الطبقة الوسطى (mesoderm)."
     }
    ]
   },
   {
    "ar": "المكونات التلاتة",
    "blocks": [
     {
      "t": "p",
      "x": "كل نسيج ضام = خلايا + ألياف + مادة أرضية. الألياف والمادة الأرضية مع بعض اسمهم المادة البينية."
     },
     {
      "t": "h",
      "x": "1. الخلايا"
     },
     {
      "t": "li",
      "x": "الليفية (Fibroblasts): أشهر خلية في النسيج الضام، وبتفرز الألياف والمادة الأرضية. لو النسيج غضروف تبقى chondroblasts، ولو عظم تبقى osteoblasts."
     },
     {
      "t": "li",
      "x": "البلاعم (Macrophages): أصلها monocytes، وظيفتها البلعمة وتنضيف المخلفات وقتل الميكروبات."
     },
     {
      "t": "li",
      "x": "الخلايا البدينة (Mast cells): بتفرز الهيستامين والهيبارين، وليها دور كبير في الحساسية والالتهاب."
     },
     {
      "t": "li",
      "x": "الخلايا البلازمية (Plasma cells): أصلها خلايا B، وبتفرز الأجسام المضادة (antibodies)."
     },
     {
      "t": "li",
      "x": "الخلايا الدهنية (Adipocytes): تخزين الدهون كطاقة وعزل حراري."
     },
     {
      "t": "li",
      "x": "خلايا جذعية ميزنكيمية (Mesenchymal stem cells) وكريات دم بيضاء مهاجرة من الدم."
     },
     {
      "t": "h",
      "x": "2. الألياف"
     },
     {
      "t": "table",
      "rows": [
       [
        "الليف",
        "مكونه",
        "مكانه"
       ],
       [
        "كولاجين (Collagen)",
        "بروتين كولاجين، أنواع I إلى XXVIII",
        "النوع I أكثرهم انتشارًا: الجلد، العظم، الوتر، الغضروف الليفي"
       ],
       [
        "ريتكولين (Reticular)",
        "كولاجين نوع III",
        "الطحال، العقد الليمفاوية، الكبد، نخاع العظم"
       ],
       [
        "مرن (Elastic)",
        "إيلاستين",
        "الشريان الأورطي، الرئة، الأربطة المرنة، الجلد"
       ]
      ]
     },
     {
      "t": "p",
      "x": "مهم تحفظ: كولاجين نوع I هو الأكثر شيوعًا وقوة، نوع II في الغضروف الزجاجي والمرن، نوع III هو الريتكولين، نوع IV في الصفيحة القاعدية للغشاء القاعدي."
     },
     {
      "t": "h",
      "x": "3. المادة الأرضية (Ground Substance)"
     },
     {
      "t": "p",
      "x": "هلام مائي فيه جليكوز أمينوجليكان (GAGs) زي حمض الهيالورونيك، وبروتيوجليكان، وجليكوبروتينات لاصقة زي الفيبرونكتين واللامينين. وظيفتها: تمسك الماء، تقاوم الضغط، تسمح بانتشار الغذاء والأكسجين والهرمونات بين الخلايا، وبتسهّل هجرة الخلايا وقت الالتهاب والشفاء."
     }
    ]
   },
   {
    "ar": "أنواع النسيج الضام",
    "blocks": [
     {
      "t": "h",
      "x": "أ. الأنواع الجنينية"
     },
     {
      "t": "li",
      "x": "الميزنكيم (Mesenchyme): نسيج ضام جنيني، خلاياه نجمية الشكل وله القدرة على التحول لكل أنواع الأنسجة الضامة."
     },
     {
      "t": "li",
      "x": "النسيج المخاطي (Mucous CT): زي Wharton's jelly في الحبل السري."
     },
     {
      "t": "h",
      "x": "ب. النسيج الضام الحقيقي (Connective Tissue Proper)"
     },
     {
      "t": "p",
      "x": "رخو (Loose / Areolar): كل المكونات موجودة بس الألياف قليلة ومتباعدة. تحت الظهارة، وفي الأغشية المخاطية، وحوالين الأوعية. أكثر أنواع النسيج الضام انتشارًا في الجسم."
     },
     {
      "t": "p",
      "x": "دهني (Adipose): خلايا دهنية مليانة دهون، بتخزن الطاقة وبتعزل حراريًا. بيوجد تحت الجلد وحوالين الكلى والقلب."
     },
     {
      "t": "p",
      "x": "شبكي (Reticular): شبكة ألياف ريتكولين بتدعم خلايا الأعضاء الليمفاوية زي الطحال والعقد الليمفاوية."
     },
     {
      "t": "p",
      "x": "كثيف منتظم (Dense Regular): ألياف كولاجين متوازية في اتجاه واحد، مقاومة عالية للشد في اتجاه واحد. مكانه: الأوتار والأربطة."
     },
     {
      "t": "p",
      "x": "كثيف غير منتظم (Dense Irregular): ألياف في كل الاتجاهات، بيقاوم الشد من أي ناحية. مكانه: أدمة الجلد (dermis) وكبسولات الأعضاء والسمحاق."
     },
     {
      "t": "p",
      "x": "كثيف مرن (Elastic): ألياف مرنة كتيرة، بيتمدد ويرجع. مكانه: الشريان الأورطي والأربطة المرنة."
     },
     {
      "t": "h",
      "x": "ج. الأنسجة الداعمة"
     },
     {
      "t": "p",
      "x": "الغضروف والعظم (لهم شباتر منفصلة)."
     },
     {
      "t": "h",
      "x": "د. الأنسجة السائلة"
     },
     {
      "t": "p",
      "x": "الدم واللمف."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "الرباط اللثوي (Periodontal ligament): نسيج ضام كثيف منتظم، أليافه (Sharpey's fibers) بتدخل في العظم السنخي والملاط وبتثبت الضرس. ده اللي بيسمح للضرس يتحرك شوية تحت الضغط ويمنع كسره."
     },
     {
      "t": "li",
      "x": "اللب السني (Dental pulp): نسيج ضام رخو غني بالأوعية والأعصاب داخل تجويف الضرس، وهو اللي بيحس بالألم."
     },
     {
      "t": "li",
      "x": "التهاب اللثة (Gingivitis): في النسيج الضام تحت الظهارة بتزيد الخلايا الالتهابية (بلازما وخلايا بدينة وليمفاويات) والسائل الالتهابي، وده اللي بيخلي اللثة تحمر وتتورّم وتنزف."
     },
     {
      "t": "li",
      "x": "التليف اللثوي (Fibrosis): التهاب مزمن بيحوّل النسيج الضام لألياف كولاجين كثيفة، فتفقد اللثة مرونتها."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "الليفية (fibroblast) هي أكثر خلية في النسيج الضام، مش أكثر خلية في الجسم (دي خلية الدم الحمرا)."
     },
     {
      "t": "li",
      "x": "الريتكولين = كولاجين نوع III، والصفيحة القاعدية = كولاجين نوع IV."
     },
     {
      "t": "li",
      "x": "الألياف المرنة مش كولاجين، مكونها إيلاستين."
     },
     {
      "t": "li",
      "x": "المادة الأرضية مش ألياف، هي هلام بيمسك الماء."
     },
     {
      "t": "li",
      "x": "النسيج الدهني بيتصنف تحت النسيج الضام الحقيقي (CT proper)، مش نسيج مستقل."
     },
     {
      "t": "li",
      "x": "الكثيف المنتظم في الوتر (شد في اتجاه واحد)، والكثيف غير المنتظم في أدمة الجلد (شد في كل الاتجاهات)."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "نسيج ضام",
    "en": "Connective tissue"
   },
   {
    "ar": "مادة بينية",
    "en": "Extracellular matrix (ECM)"
   },
   {
    "ar": "مادة أرضية",
    "en": "Ground substance"
   },
   {
    "ar": "ليفية",
    "en": "Fibroblast"
   },
   {
    "ar": "بلعم",
    "en": "Macrophage"
   },
   {
    "ar": "خلية بدينة",
    "en": "Mast cell"
   },
   {
    "ar": "خلية بلازمية",
    "en": "Plasma cell"
   },
   {
    "ar": "خلية دهنية",
    "en": "Adipocyte"
   },
   {
    "ar": "كولاجين",
    "en": "Collagen"
   },
   {
    "ar": "ألياف ريتكولين",
    "en": "Reticular fibers"
   },
   {
    "ar": "ألياف مرنة",
    "en": "Elastic fibers"
   },
   {
    "ar": "نسيج ضام رخو",
    "en": "Loose (areolar) connective tissue"
   },
   {
    "ar": "نسيج ضام كثيف منتظم",
    "en": "Dense regular connective tissue"
   },
   {
    "ar": "نسيج ضام كثيف غير منتظم",
    "en": "Dense irregular connective tissue"
   },
   {
    "ar": "ميزنكيم",
    "en": "Mesenchyme"
   },
   {
    "ar": "ألياف شاربي",
    "en": "Sharpey's fibers"
   }
  ],
  "sources": [
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 4.3 Connective Tissue Supports and Protects",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/4-3-connective-tissue-supports-and-protects"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Anatomy, Connective Tissue",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK538534/"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Physiology, Connective Tissue",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK542226/"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/409_Adipose_Tissue.jpg/1280px-409_Adipose_Tissue.jpg",
    "caption": "النسيج الدهني: خلايا دهنية كبيرة والدهون جواها اتشالت في التحضير فبقت فراغات. الرسم من OpenStax (CC BY 3.0) — المكتوب على الصورة إنجليزي والمفتاح تحت بيترجمه.",
    "key": [
     {
      "n": 1,
      "ar": "خلية دهنية (Adipocyte)",
      "en": "Adipocyte"
     },
     {
      "n": 2,
      "ar": "قطرة الدهون المخزنة (الفراغ الأبيض)",
      "en": "Stored lipid droplet"
     },
     {
      "n": 3,
      "ar": "النواة والسيتوبلازم مدفوعين على طرف الخلية",
      "en": "Nucleus and cytoplasm pushed to the periphery"
     }
    ]
   },
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Dense_regular1.jpg/1280px-Dense_regular1.jpg",
    "caption": "نسيج ضام كثيف منتظم (وتر): ألياف كولاجين متوازية في اتجاه واحد، وده اللي يديه مقاومة شد عالية. صورة: Echinaceapallida، رخصة CC BY-SA 4.0.",
    "key": [
     {
      "n": 1,
      "ar": "ألياف كولاجين متوازية",
      "en": "Parallel collagen fibers"
     },
     {
      "n": 2,
      "ar": "أنوية الليفية (fibroblasts) محشورة بين الألياف",
      "en": "Fibroblast nuclei between fibers"
     },
     {
      "n": 3,
      "ar": "اتجاه الشد (على طول الألياف)",
      "en": "Direction of tension"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "Connective Tissue: Cells, Matrix & Histology (FULL LECTURE)",
    "channel": "Human Anatomy Brad",
    "url": "https://www.youtube.com/watch?v=Tjw2kCvLlmM"
   },
   {
    "title": "Tissues, Part 3 - Connective Tissues: Crash Course Anatomy & Physiology #4",
    "channel": "CrashCourse",
    "url": "https://www.youtube.com/watch?v=D-SzmURNBH0"
   }
  ],
  "quiz": [
   {
    "q": "أكثر خلية انتشارًا في النسيج الضام هي:",
    "options": [
     "الخلية البلازمية",
     "الليفية (fibroblast)",
     "الخلية البدينة",
     "البلعم"
    ],
    "answer": 1,
    "why": "الليفية هي الخلية الأساسية وبتفرز الألياف والمادة الأرضية. البلازمية والبدينة والبلاعم موجودة لكن بأعداد أقل وبوظايف مناعية.",
    "qEn": "The most widespread cell in connective tissue is:",
    "optionsEn": ["the plasma cell", "the fibroblast", "the mast cell", "the macrophage"],
    "whyEn": "The fibroblast is the main cell and it secretes the fibres and the ground substance. The plasma cell, the mast cell and the macrophage are there too, in smaller numbers and with immune work."
   },
   {
    "q": "ألياف الريتكولين في الأعضاء الليمفاوية مكونة من كولاجين نوع:",
    "options": [
     "I",
     "II",
     "III",
     "IV"
    ],
    "answer": 2,
    "why": "الريتكولين = كولاجين III وبيبان بصبغة الفضة. النوع I في الجلد والعظم والوتر، والنوع II في الغضروف، والنوع IV في الصفيحة القاعدية.",
    "qEn": "The reticular fibres of lymphoid organs are made of collagen type:",
    "optionsEn": ["I", "II", "III", "IV"],
    "whyEn": "Reticulin is collagen III and shows with a silver stain. Type I is in skin, bone and tendon, type II in cartilage, and type IV in the basal lamina."
   },
   {
    "q": "الوتر بيمثل أي نوع من النسيج الضام؟",
    "options": [
     "رخو (areolar)",
     "كثيف منتظم",
     "كثيف غير منتظم",
     "شبكي"
    ],
    "answer": 1,
    "why": "الوتر أليافه متوازية في اتجاه واحد فيقاوم شد في اتجاه واحد = كثيف منتظم. أدمة الجلد هي الكثيف غير المنتظم لأن الشد فيها من كل الاتجاهات.",
    "qEn": "The tendon is which kind of connective tissue?",
    "optionsEn": ["loose (areolar)", "dense regular", "dense irregular", "reticular"],
    "whyEn": "The tendon's fibres run parallel in one direction, so it resists pull in that one direction: dense regular. The dermis is dense irregular, because the pull there comes from every direction."
   },
   {
    "q": "وظيفة الخلايا البدينة (mast cells) الأساسية:",
    "options": [
     "إفراز الأجسام المضادة",
     "إفراز الهيستامين والهيبارين في الحساسية",
     "بلعمة الميكروبات",
     "تخزين الدهون"
    ],
    "answer": 1,
    "why": "الخلايا البدينة بتفرز الهيستامين (يوسّع الأوعية ويزود النفاذية) والهيبارين. الأجسام المضادة من الخلايا البلازمية، والبلعمة من البلاعم، والدهون في الخلايا الدهنية.",
    "qEn": "The main function of mast cells:",
    "optionsEn": ["secreting antibodies", "secreting histamine and heparin in allergy", "phagocytosing microbes", "storing fat"],
    "whyEn": "Mast cells secrete histamine, which widens the vessels and raises their permeability, and heparin. Antibodies come from plasma cells, phagocytosis from macrophages, and fat sits in fat cells."
   },
   {
    "q": "المادة الأرضية بتمسك الماء بشكل أساسي بفضل:",
    "options": [
     "ألياف الكولاجين",
     "الجليكوز أمينوجليكان والبروتيوجليكان",
     "الألياف المرنة",
     "الخلايا الليفية"
    ],
    "answer": 1,
    "why": "الجليكوز أمينوجليكان (زي حمض الهيالورونيك) والبروتيوجليكان بيمسكوا الماء ويعملوا هلام يقاوم الضغط. الكولاجين ألياف مقاومة للشد، والمرن للتمدد.",
    "qEn": "The ground substance holds water mainly thanks to:",
    "optionsEn": ["collagen fibres", "glycosaminoglycans and proteoglycans", "elastic fibres", "fibroblasts"],
    "whyEn": "The glycosaminoglycans, such as hyaluronic acid, and the proteoglycans hold the water and form a gel that resists compression. Collagen resists pull and elastin stretches."
   }
  ]
 },
 "cartilage": {
  "titleAr": "الغضروف",
  "titleEn": "Cartilage",
  "sections": [
   {
    "ar": "إيه هو الغضروف؟",
    "blocks": [
     {
      "t": "p",
      "x": "الغضروف نسيج ضام متخصص، مادته البينية صلبة ومرنة في نفس الوقت، وده اللي يديه وظيفة مزدوجة: يدعم ويحمل ضغط، وفي نفس الوقت ينثني شوية من غير ما يتكسر. زي العظم في الدعم، بس مرن أكتر، وزي النسيج الضام في إنه بيغذّي خلاياه بالانتشار."
     }
    ]
   },
   {
    "ar": "خصائص لازم تعرفها",
    "blocks": [
     {
      "t": "li",
      "x": "عديم الأوعية والأعصاب واللمف: مفيش شعيرات دموية جواه. الغذاء بيوصل بالانتشار من الأوعية اللي في السمحاق (perichondrium) أو من السائل المفصلي. وده سبب إن الغضروف بيشفى ببطء شديد، وسبب إن إصابات الغضروف صعبة."
     },
     {
      "t": "li",
      "x": "الخلايا ساكنة في جيوب: الخلية الغضروفية (chondrocyte) بتقعد في فراغ اسمه جيب (lacuna)، ومحاطة بمادة بينية كتيرة."
     },
     {
      "t": "li",
      "x": "المادة البينية: كولاجين نوع II + بروتيوجليكان كتير + ماء. البروتيوجليكان هو اللي بيمسك الماء ويعمل هلام مقاوم للضغط."
     }
    ]
   },
   {
    "ar": "خلايا الغضروف",
    "blocks": [
     {
      "t": "li",
      "x": "الخلايا الغضروفية المولّدة (Chondroblasts): خلايا شابة على سطح الغضروف تحت السمحاق، بتفرز المادة البينية."
     },
     {
      "t": "li",
      "x": "الخلايا الغضروفية (Chondrocytes): الخلايا الناضجة داخل الجيوب، بتحافظ على المادة البينية. بتقعد لوحدها أو في مجموعات (isogenous groups) من خلية واحدة اتقسمت."
     },
     {
      "t": "li",
      "x": "السمحاق الغضروفي (Perichondrium): غلاف من نسيج ضام كثيف غير منتظم حوالين الغضروف، فيه طبقة ليفية وطبقة داخلية مكوّنة للغضروف (chondrogenic). ملحوظة مهمة: الغضروف الليفي مفيش عليه سمحاق."
     }
    ]
   },
   {
    "ar": "أنواع الغضروف التلاتة",
    "blocks": [
     {
      "t": "table",
      "rows": [
       [
        "النوع",
        "المادة البينية",
        "المكان",
        "ملاحظات"
       ],
       [
        "زجاجي (Hyaline)",
        "كولاجين II + بروتيوجليكان، ألياف مش بتظهر بوضوح",
        "المفاصل (الغضروف المفصلي)، الأضلاع، الأنف، القصبة الهوائية، صفيحة النمو",
        "أشهر نوع وأكثره انتشارًا"
       ],
       [
        "مرن (Elastic)",
        "كولاجين II + ألياف مرنة كتيرة",
        "صيوان الأذن، لسان المزمار (epiglottis)",
        "بيتمدد ويرجع لشكله"
       ],
       [
        "ليفي (Fibrocartilage)",
        "كولاجين I كتير + ألياف سميكة",
        "الأقراص بين الفقرات، الارتفاق العاني، قرص مفصل الفك (TMJ)",
        "أقوى نوع، ومفيش سمحاق"
       ]
      ]
     }
    ]
   },
   {
    "ar": "نمو الغضروف",
    "blocks": [
     {
      "t": "li",
      "x": "نمو داخلي (Interstitial): الخلايا الغضروفية بتتقسم جوه الجيوب وبتفرز مادة بينية، فالغضروف بيكبر من جوه. ده بيحصل في الغضروف الصغير السن."
     },
     {
      "t": "li",
      "x": "نمو بالترسيب (Appositional): خلايا من الطبقة الداخلية للسمحاق بتتحول لخلايا غضروفية وبتضيف طبقات على السطح، فالغضروف بيكبر من بره. ده اللي بيفضل شغال في الكبير."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "قرص مفصل الفك (Temporomandibular joint disc): غضروف ليفي، وده اللي يتحمل الضغط الشديد وقت المضغ. مشاكل المفصل (TMJ disorders) مرتبطة بيه."
     },
     {
      "t": "li",
      "x": "غضروف اللقمة (Condylar cartilage) وصفيحة النمو في الفك السفلي: نمو الفك بيتم بنمو غضروفي، وأي خلل فيه بيأثر على إطباق الأسنان."
     },
     {
      "t": "li",
      "x": "الغضروف الميكل (Meckel's cartilage): هيكل غضروفي جنيني في الفك السفلي، منه بيتكون جزء من عظام الفك. من معلومات التطور اللي بتتسأل في الامتحان."
     },
     {
      "t": "li",
      "x": "الغضروف المفصلي في مفصل الفك بيتهرّى مع التقدم أو الضغط الزايد، ولأن الغضروف عديم الأوعية فالشفاء ضعيف، وده سبب إن خشونة المفصل بتتحول لمشكلة مزمنة."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "الغضروف الزجاجي كولاجينه نوع II، مش I. النوع I في الغضروف الليفي."
     },
     {
      "t": "li",
      "x": "الغضروف الليفي مفيش عليه سمحاق، وعشان كده بيعتمد على الانتشار من الأنسجة المجاورة."
     },
     {
      "t": "li",
      "x": "الغضروف عديم الأوعية، فشفاءه بطيء."
     },
     {
      "t": "li",
      "x": "النمو الداخلي (interstitial) من جوه، والترسيبي (appositional) من السطح — الاتنين موجودين، لكن الأول بيقل مع العمر."
     },
     {
      "t": "li",
      "x": "ألياف الغضروف الزجاجي موجودة لكن مش بتظهر بوضوح بالمجهر الضوئي، مش غايبة."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "غضروف",
    "en": "Cartilage"
   },
   {
    "ar": "خلية غضروفية",
    "en": "Chondrocyte"
   },
   {
    "ar": "خلية غضروفية مولّدة",
    "en": "Chondroblast"
   },
   {
    "ar": "جيب",
    "en": "Lacuna"
   },
   {
    "ar": "سمحاق غضروفي",
    "en": "Perichondrium"
   },
   {
    "ar": "غضروف زجاجي",
    "en": "Hyaline cartilage"
   },
   {
    "ar": "غضروف مرن",
    "en": "Elastic cartilage"
   },
   {
    "ar": "غضروف ليفي",
    "en": "Fibrocartilage"
   },
   {
    "ar": "نمو داخلي",
    "en": "Interstitial growth"
   },
   {
    "ar": "نمو بالترسيب",
    "en": "Appositional growth"
   },
   {
    "ar": "بروتيوجليكان",
    "en": "Proteoglycan"
   },
   {
    "ar": "مجموعة متماثلة المنشأ",
    "en": "Isogenous group"
   }
  ],
  "sources": [
   {
    "title": "StatPearls (NCBI Bookshelf) — Anatomy, Cartilage",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK532964/"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Chondrocytes",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK557576/"
   },
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 4.3 Connective Tissue Supports and Protects (Cartilage)",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/4-3-connective-tissue-supports-and-protects"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Hyaline_cartilage_%28254_01%29_Mammal%3B_section.jpg/1280px-Hyaline_cartilage_%28254_01%29_Mammal%3B_section.jpg",
    "caption": "مقطع في غضروف زجاجي (hyaline cartilage). الخلايا قاعدين في جيوب والمادة البينية شفافة ومتجانسة. اللون الأصفر نتيجة الصبغة المستخدمة مش لون النسيج. صورة: Josef Reischig، رخصة CC BY-SA 3.0.",
    "key": [
     {
      "n": 1,
      "ar": "المادة البينية الزجاجية (matrix)",
      "en": "Hyaline matrix"
     },
     {
      "n": 2,
      "ar": "خلايا غضروفية داخل جيوب (lacunae)",
      "en": "Chondrocytes in lacunae"
     },
     {
      "n": 3,
      "ar": "السطح الخارجي للغضروف",
      "en": "Outer surface of the cartilage"
     }
    ]
   },
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Connective_Tissue_Fibrocartilage_%2841140134634%29.jpg/1280px-Connective_Tissue_Fibrocartilage_(41140134634).jpg",
    "caption": "غضروف ليفي (fibrocartilage): صفوف من الخلايا الغضروفية بين حزم سميكة من الكولاجين. اللون الأزرق من الصبغة المستخدمة (trichrome) مش لون النسيج الطبيعي. صورة: Berkshire Community College Bioscience Image Library، رخصة CC0.",
    "key": [
     {
      "n": 1,
      "ar": "حزم كولاجين سميكة (نوع I)",
      "en": "Thick collagen bundles (type I)"
     },
     {
      "n": 2,
      "ar": "خلايا غضروفية في صفوف بين الحزم",
      "en": "Chondrocytes in rows"
     },
     {
      "n": 3,
      "ar": "مفيش سمحاق مميز على السطح",
      "en": "No distinct perichondrium"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "Structure and Types of Cartilage | Hyaline | Elastic | Fibrocartilage",
    "channel": "Byte Size Med",
    "url": "https://www.youtube.com/watch?v=4inWF4H6pKE"
   },
   {
    "title": "Professor Long 2401 Lab T1 Supportive CT Slides, Cartilage",
    "channel": "Professor Bob Long",
    "url": "https://www.youtube.com/watch?v=lXVTIsDXdQY"
   }
  ],
  "quiz": [
   {
    "q": "الغضروف الزجاجي نوع الكولاجين الأساسي فيه هو:",
    "options": [
     "كولاجين I",
     "كولاجين II",
     "كولاجين III",
     "كولاجين IV"
    ],
    "answer": 1,
    "why": "الغضروف الزجاجي والمرن كولاجينهم نوع II. النوع I في الغضروف الليفي والوتر والعظم، والنوع III هو الريتكولين، والرابع في الصفيحة القاعدية.",
    "qEn": "The main collagen of hyaline cartilage is:",
    "optionsEn": ["collagen I", "collagen II", "collagen III", "collagen IV"],
    "whyEn": "Hyaline and elastic cartilage are type II. Type I is in fibrocartilage, tendon and bone, type III is reticulin, and type IV is in the basal lamina."
   },
   {
    "q": "أي نوع غضروف مفيش عليه سمحاق غضروفي؟",
    "options": [
     "الزجاجي",
     "المرن",
     "الليفي",
     "كلهم ليهم سمحاق"
    ],
    "answer": 2,
    "why": "الغضروف الليفي (زي الأقراص بين الفقرات وقرص مفصل الفك) مفيش عليه سمحاق، فبيتغذى بالانتشار من الأنسجة المجاورة. الزجاجي والمرن عليهم سمحاق.",
    "qEn": "Which cartilage has no perichondrium?",
    "optionsEn": ["hyaline", "elastic", "fibrous", "all of them have one"],
    "whyEn": "Fibrocartilage, such as the intervertebral discs and the disc of the jaw joint, has no perichondrium, so it is fed by diffusion from the tissue around it. Hyaline and elastic have one."
   },
   {
    "q": "الغضروف بيتغذى إزاي؟",
    "options": [
     "شعيرات دموية داخل المادة البينية",
     "بالانتشار من الغشاء الضغروفي أو السائل المفصلي",
     "عن طريق أوعية داخل الجيوب",
     "عن طريق الأعصاب"
    ],
    "answer": 1,
    "why": "الغضروف عديم الأوعية والأعصاب، والغذاء بيوصل بالانتشار من أوعية السمحاق أو السائل المفصلي، وده سبب شفائه البطيء.",
    "qEn": "How is cartilage fed?",
    "optionsEn": ["capillaries inside the matrix", "by diffusion from the perichondrium or the synovial fluid", "through vessels inside the lacunae", "through the nerves"],
    "whyEn": "Cartilage has no vessels and no nerves; food arrives by diffusion from the vessels of the perichondrium or from the synovial fluid, which is why it heals slowly."
   },
   {
    "q": "النمو اللي بيحصل بإضافة طبقات غضروفية من الغشاء الضغروفي اسمه:",
    "options": [
     "نمو داخلي (interstitial)",
     "نمو بالترسيب (appositional)",
     "إعادة تشكيل (remodeling)",
     "تعظم غشائي"
    ],
    "answer": 1,
    "why": "النمو بالترسيب بيجي من الطبقة المكوّنة للغضروف في السمحاق فيضيف من بره. النمو الداخلي بيحصل بانقسام الخلايا داخل الجيوب.",
    "qEn": "Growth by adding cartilage layers from the perichondrium is called:",
    "optionsEn": ["interstitial growth", "appositional growth", "remodelling", "intramembranous ossification"],
    "whyEn": "Appositional growth comes from the chondrogenic layer of the perichondrium and adds from outside. Interstitial growth is division of the cells inside the lacunae."
   },
   {
    "q": "قرص مفصل الفك (TMJ disc) نوعه:",
    "options": [
     "غضروف زجاجي",
     "غضروف مرن",
     "غضروف ليفي",
     "عظم إسفنجي"
    ],
    "answer": 2,
    "why": "قرص مفصل الفك غضروف ليفي (fibrocartilage) لأنه بيتحمل ضغط ومضغ شديد، وده يفسر ليه بيتأثر بالحمل الزايد.",
    "qEn": "The disc of the temporomandibular joint is:",
    "optionsEn": ["hyaline cartilage", "elastic cartilage", "fibrocartilage", "spongy bone"],
    "whyEn": "The TMJ disc is fibrocartilage because it carries heavy load and chewing pressure, which is why it suffers under extra load."
   }
  ]
 },
 "bone": {
  "titleAr": "العظم",
  "titleEn": "Bone Tissue",
  "sections": [
   {
    "ar": "إيه هو العظم؟",
    "blocks": [
     {
      "t": "p",
      "x": "العظم نسيج ضام متخصص، مادته البينية معدنة (calcified)، وده اللي يديه صلابة غير عادية مع خفة نسبية. مش نسيج ميت: العظم نسيج حي بيتغير وبيتجدد طول العمر."
     }
    ]
   },
   {
    "ar": "وظايف العظم",
    "blocks": [
     {
      "t": "li",
      "x": "دعم الجسم وإعطاؤه شكله."
     },
     {
      "t": "li",
      "x": "حماية الأعضاء الحيوية (الجمجمة للمخ، القفص الصدري للقلب والرئة)."
     },
     {
      "t": "li",
      "x": "حركة: العضلات بتشد على العظام عن طريق الأوتار."
     },
     {
      "t": "li",
      "x": "مخزن الكالسيوم والفوسفات: العظم فيه 99% من كالسيوم الجسم، وبيطلعه للدم حسب الحاجة (تحت تأثير هرمون الباراثيرويد)."
     },
     {
      "t": "li",
      "x": "إنتاج خلايا الدم (hematopoiesis) في النخاع العظمي الأحمر."
     }
    ]
   },
   {
    "ar": "النوعين الأساسيين",
    "blocks": [
     {
      "t": "li",
      "x": "العظم الكثيف (Compact / Cortical): كثيف، صلب، بيشكل السطح الخارجي لكل عظمة وله وظيفة الحماية والدعم. بيتبني في وحدات اسمها الأوستيون (osteon)."
     },
     {
      "t": "li",
      "x": "العظم الإسفنجي (Spongy / Cancellous / Trabecular): شبكة من قضبان عظمية (trabeculae) بمسافات بينها فيها نخاع عظمي، وبيستحمل الضغط في اتجاهات متعددة. مفيهوش أوستيونات منتظمة، لكن فيه صفائح عظمية (lamellae) غير منتظمة."
     }
    ]
   },
   {
    "ar": "تركيب الأوستيون (وحدة العظم الكثيف)",
    "blocks": [
     {
      "t": "li",
      "x": "القناة المركزية (Central / Haversian canal): في المركز، وبتمشي طوليًا، وجواها شعيرات دموية وأعصاب وأوعية لمفاوية."
     },
     {
      "t": "li",
      "x": "الصفائح المتحدة المركز (Concentric lamellae): طبقات من العظم متحدة المركز حوالين القناة المركزية."
     },
     {
      "t": "li",
      "x": "الجيوب (Lacunae): فيها الخلايا العظمية، وموصولة ببعضها بقنوات دقيقة اسمها canaliculi، وبكده الخلايا تتواصل وتوصلها التغذية رغم صلابتها."
     },
     {
      "t": "li",
      "x": "القنوات النافذة (Perforating / Volkmann's canals): بتمشي عرضيًا وبتوصل القنوات المركزية ببعض وبسطح العظم."
     },
     {
      "t": "li",
      "x": "الصفائح البينية (Interstitial lamellae): بقايا أوستيونات قديمة بين الأوستيونات الجديدة."
     }
    ]
   },
   {
    "ar": "خلايا العظم",
    "blocks": [
     {
      "t": "table",
      "rows": [
       [
        "الخلية",
        "مكانها",
        "وظيفتها"
       ],
       [
        "الخلية العظمية المولّدة (Osteoprogenitor)",
        "على سطح العظم / السمحاق",
        "خلية جذعية بتتحول لـ osteoblast"
       ],
       [
        "الخلية البانية للعظم (Osteoblast)",
        "على السطح، صف واحد",
        "بتفرز المادة العضوية (osteoid) وبتعظمه"
       ],
       [
        "الخلية العظمية (Osteocyte)",
        "داخل الجيوب",
        "خلية ناضجة تحافظ على العظم وتستشعر الحمل"
       ],
       [
        "الخلية الهادمة للعظم (Osteoclast)",
        "في نقر صغيرة (Howship's lacunae)",
        "خلية كبيرة متعددة الأنوية، بتذيب العظم"
       ]
      ]
     },
     {
      "t": "p",
      "x": "ملحوظة مهمة: الأوستيوبلاست أصلها ميزنكيمي (من نفس سلالة الليفية)، لكن الأوستيوكلاست أصلها من اندماج خلايا من سلالة البلاعم (monocyte–macrophage lineage). ده سؤال بيتكرر كتير."
     }
    ]
   },
   {
    "ar": "المادة البينية",
    "blocks": [
     {
      "t": "li",
      "x": "عضوية (Osteoid): حوالي 35%، أهم مكون فيها كولاجين نوع I، وبتدّي المرونة."
     },
     {
      "t": "li",
      "x": "غير عضوية (Mineral): حوالي 65%، أهم مكون هيدروكسي أباتيت (hydroxyapatite) = فوسفات كالسيوم، وبتدّي الصلابة."
     },
     {
      "t": "p",
      "x": "العظم اللي لسه بيتكون (بعد الكسر مثلاً) لونه بازوفي أكتر في H&E لأن المعدنة لسه ناقصة، وده اللي بيخلي الباثولوجي يفرّق بين العظم القديم والجديد."
     }
    ]
   },
   {
    "ar": "أغشية العظم",
    "blocks": [
     {
      "t": "li",
      "x": "السمحاق (Periosteum): غلاف خارجي من نسيج ضام كثيف، فيه طبقة داخلية غنية بالخلايا المولّدة. مهم في نمو العظم بالسماكة وفي شفاء الكسور. مش موجود على أسطح المفاصل (الغضروف المفصلي بيغطيها)."
     },
     {
      "t": "li",
      "x": "البطانة الداخلية (Endosteum): غشاء رقيق يبطن التجويف النخاعي والأسطح الداخلية."
     }
    ]
   },
   {
    "ar": "تكوين العظم (Ossification)",
    "blocks": [
     {
      "t": "li",
      "x": "تعظم غشائي (Intramembranous): العظم بيتكون مباشرة من نسيج ضام ميزنكيمي بدون نموذج غضروفي. زي عظام الجمجمة والفك السفلي (mandible) وعظام الوجه."
     },
     {
      "t": "li",
      "x": "تعظم غضروفي (Endochondral): نموذج غضروف زجاجي بيتكون الأول، وبعدين بيتبدل بعظم. زي العظام الطويلة والفقرات. صفيحة النمو (epiphyseal plate) هي المسؤولة عن استطالة العظم في الطول لحد سن 18–20."
     }
    ]
   },
   {
    "ar": "إعادة التشكيل (Remodeling)",
    "blocks": [
     {
      "t": "p",
      "x": "العظم في حالة بناء وهدم مستمرة: osteoblasts بتبني و osteoclasts بتذيب. التوازن بينهم بيحدد كثافة العظم. لو الهدم زاد (زي ما بيحصل بعد سن اليأس أو مع أدوية الكورتيزون) بيحصل هشاشة عظام (osteoporosis)."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "العظم السنخي (Alveolar bone): العظم اللي بيحمل الأسنان. لما الضرس يتخلع، العظم السنخي بيتهرّى (resorption) وبيتغير شكله، وده اللي بيأثر على خطة الزرع أو التركيبات."
     },
     {
      "t": "li",
      "x": "تقويم الأسنان (Orthodontics): الحركة بتاعت الضرس مش سحب ميكانيكي بس — الضغط بيخلي osteoclasts تذيب العظم في ناحية (pressure side) و osteoblasts تبني في الناحية التانية (tension side). من غير إعادة التشكيل دي مفيش حركة."
     },
     {
      "t": "li",
      "x": "الالتئام بعد الخلع: الجرح بيتنظم بجلطة، بعدين نسيج حبيبي، بعدين عظم جديد (woven bone) بيتحول لعظم صفائحي. لو العظم مش مغطى كويس ممكن يحصل التهاب عظم (osteomyelitis) أو dry socket."
     },
     {
      "t": "li",
      "x": "الزرع (Implant): نجاح الزرع بيعتمد على الالتحام العظمي (osseointegration) يعني التصاق العظم مباشرة بسطح الزرع من غير نسيج ليفي بينهم."
     },
     {
      "t": "li",
      "x": "أدوية الهشاشة (Bisphosphonates): بتبطّئ الهدم العظمي، وده بيقلل كتلة العظم الميت اللي بيتشال، وممكن يؤدي لـ نخر عظم الفك المرتبط بالأدوية (MRONJ) بعد الخلع. عشان كده بنسأل المريض عن الأدوية دي قبل أي جراحة فم."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "القناة المركزية (Haversian) طولية، والقناة النافذة (Volkmann) عرضية."
     },
     {
      "t": "li",
      "x": "العظم الإسفنجي مفيهوش أوستيونات منتظمة."
     },
     {
      "t": "li",
      "x": "الأوستيوبلاست من سلالة ميزنكيمية، والأوستيوكلاست من سلالة البلاعم."
     },
     {
      "t": "li",
      "x": "كولاجين العظم نوع I، مش II."
     },
     {
      "t": "li",
      "x": "السمحاق مش موجود على أسطح المفاصل."
     },
     {
      "t": "li",
      "x": "صفيحة النمو مسؤولة عن الطول، والسمحاق عن السماكة."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "عظم كثيف",
    "en": "Compact (cortical) bone"
   },
   {
    "ar": "عظم إسفنجي",
    "en": "Spongy (cancellous) bone"
   },
   {
    "ar": "أوستيون",
    "en": "Osteon (Haversian system)"
   },
   {
    "ar": "القناة المركزية",
    "en": "Central (Haversian) canal"
   },
   {
    "ar": "قناة نافذة",
    "en": "Perforating (Volkmann's) canal"
   },
   {
    "ar": "صفائح عظمية",
    "en": "Lamellae"
   },
   {
    "ar": "جيب",
    "en": "Lacuna"
   },
   {
    "ar": "قنوات دقيقة",
    "en": "Canaliculi"
   },
   {
    "ar": "خلية عظمية مولّدة",
    "en": "Osteoprogenitor cell"
   },
   {
    "ar": "خلية بانية للعظم",
    "en": "Osteoblast"
   },
   {
    "ar": "خلية عظمية",
    "en": "Osteocyte"
   },
   {
    "ar": "خلية هادمة للعظم",
    "en": "Osteoclast"
   },
   {
    "ar": "المادة العظمية العضوية",
    "en": "Osteoid"
   },
   {
    "ar": "هيدروكسي أباتيت",
    "en": "Hydroxyapatite"
   },
   {
    "ar": "سمحاق",
    "en": "Periosteum"
   },
   {
    "ar": "تعظم غشائي",
    "en": "Intramembranous ossification"
   },
   {
    "ar": "تعظم غضروفي",
    "en": "Endochondral ossification"
   },
   {
    "ar": "إعادة تشكيل",
    "en": "Remodeling"
   }
  ],
  "sources": [
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 6.3 Bone Structure",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/6-3-bone-structure"
   },
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 6.4 Bone Formation and Development",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/6-4-bone-formation-and-development"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Bone",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK541132/"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/624_Diagram_of_Compact_Bone-new.jpg/1280px-624_Diagram_of_Compact_Bone-new.jpg",
    "caption": "تركيب العظم الكثيف والأوستيون. الرسم من OpenStax (CC BY 3.0) — المكتوب على الصورة إنجليزي والمفتاح تحت بيترجمه للعربي.",
    "key": [
     {
      "n": 1,
      "ar": "العظم الكثيف (Compact bone)",
      "en": "Compact bone"
     },
     {
      "n": 2,
      "ar": "الأوستيون (Osteon)",
      "en": "Osteon"
     },
     {
      "n": 3,
      "ar": "القناة المركزية (Haversian canal)",
      "en": "Central canal"
     },
     {
      "n": 4,
      "ar": "الصفائح المتحدة المركز (Concentric lamellae)",
      "en": "Concentric lamellae"
     },
     {
      "n": 5,
      "ar": "القناة النافذة (Volkmann's canal)",
      "en": "Perforating canal"
     },
     {
      "n": 6,
      "ar": "السمحاق (Periosteum)",
      "en": "Periosteum"
     },
     {
      "n": 7,
      "ar": "العظم الإسفنجي والقضبان العظمية (Trabeculae)",
      "en": "Spongy bone / trabeculae"
     }
    ]
   },
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Compact_bone_-_decalcified_cross_section.jpg/1280px-Compact_bone_-_decalcified_cross_section.jpg",
    "caption": "مقطع عرضي في عظم كثيف بعد إزالة الكالسيوم (decalcified) — كل دايرة فيها فتحة في النص هي أوستيون بقناته المركزية. رخصة CC BY-SA 3.0.",
    "key": [
     {
      "n": 1,
      "ar": "القناة المركزية (الفتحة الغامقة في مركز كل أوستيون)",
      "en": "Central canal"
     },
     {
      "n": 2,
      "ar": "صفائح عظمية متحدة المركز",
      "en": "Concentric lamellae"
     },
     {
      "n": 3,
      "ar": "جيوب بها خلايا عظمية",
      "en": "Lacunae with osteocytes"
     },
     {
      "n": 4,
      "ar": "صفائح بينية بين الأوستيونات",
      "en": "Interstitial lamellae"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "Microscopic Structure of Bone",
    "channel": "A&P Made Easy",
    "url": "https://www.youtube.com/watch?v=s62ZIkTLzu4"
   },
   {
    "title": "Microscopic Bone Structure",
    "channel": "erussellscilady",
    "url": "https://www.youtube.com/watch?v=d9owEvYdouk"
   }
  ],
  "quiz": [
   {
    "q": "القناة اللي بتمشي طوليًا في مركز الأوستيون اسمها:",
    "options": [
     "قناة فولكمان",
     "القناة المركزية (هافرس)",
     "قناة شاربي",
     "قناة لامينا"
    ],
    "answer": 1,
    "why": "القناة المركزية (Haversian) طولية في قلب الأوستيون. قناة فولكمان عرضية وبتوصل القنوات المركزية ببعض.",
    "qEn": "The canal that runs lengthwise through the centre of an osteon is called:",
    "optionsEn": ["Volkmann's canal", "the central (haversian) canal", "the canal of Sharpey", "the lamina canal"],
    "whyEn": "The central, haversian, canal runs lengthwise in the heart of the osteon. Volkmann's canals run across and connect the central canals to each other."
   },
   {
    "q": "الخلية الهادمة للعظم (osteoclast) أصلها من:",
    "options": [
     "سلالة الخلايا الميزنكيمية",
     "سلالة البلاعم (monocyte–macrophage)",
     "الخلايا الليفية",
     "الخلايا الغضروفية"
    ],
    "answer": 1,
    "why": "الأوستيوكلاست خلية كبيرة متعددة الأنوية بتنشأ من اندماج خلايا من سلالة البلاعم. الأوستيوبلاست هو اللي من سلالة ميزنكيمية.",
    "qEn": "The bone-dissolving cell, the osteoclast, comes from:",
    "optionsEn": ["the mesenchymal line", "the monocyte-macrophage line", "fibroblasts", "chondrocytes"],
    "whyEn": "The osteoclast is a large multinucleated cell that arises from the fusion of cells of the macrophage line. The osteoblast is the one that comes from the mesenchymal line."
   },
   {
    "q": "المكوّن غير العضوي الأساسي في العظم هو:",
    "options": [
     "كولاجين نوع I",
     "هيدروكسي أباتيت",
     "إيلاستين",
     "كولاجين نوع II"
    ],
    "answer": 1,
    "why": "هيدروكسي أباتيت (فوسفات كالسيوم) بيدّي الصلابة ويشكل حوالي 65%. الكولاجين نوع I هو المكوّن العضوي الأساسي ومسؤول عن المرونة.",
    "qEn": "The main inorganic part of bone is:",
    "optionsEn": ["type I collagen", "hydroxyapatite", "elastin", "type II collagen"],
    "whyEn": "Hydroxyapatite, calcium phosphate, gives the hardness and makes up about 65%. Type I collagen is the main organic part and gives the flexibility."
   },
   {
    "q": "تعظم عظام الجمجمة والفك السفلي بيتم بطريقة:",
    "options": [
     "تعظم غضروفي",
     "تعظم غشائي",
     "نمو داخلي",
     "نمو بالترسيب"
    ],
    "answer": 1,
    "why": "عظام الجمجمة والفك السفلي بتتعظم مباشرة من نسيج ضام ميزنكيمي بدون نموذج غضروفي = تعظم غشائي. العظام الطويلة بتتعظم غضروفيًا.",
    "qEn": "The bones of the skull and the lower jaw ossify by:",
    "optionsEn": ["endochondral ossification", "intramembranous ossification", "interstitial growth", "appositional growth"],
    "whyEn": "The skull and the lower jaw ossify directly from mesenchymal connective tissue with no cartilage model: intramembranous. The long bones ossify endochondrally."
   },
   {
    "q": "في حركة الأسنان بالتقويم، إيه اللي بيحصل في ناحية الضغط؟",
    "options": [
     "بناء عظم بواسطة osteoblasts",
     "ذوبان العظم بواسطة osteoclasts",
     "زيادة ألياف الكولاجين",
     "تكلس الغضروف"
    ],
    "answer": 1,
    "why": "في ناحية الضغط osteoclasts بتذيب العظم، وفي ناحية الشد osteoblasts بتبني عظم. الخلايا العظمية نفسها بتستشعر الحمل وتوجه العملية دي.",
    "qEn": "When a tooth is moved by orthodontics, what happens on the pressure side?",
    "optionsEn": ["bone is built by osteoblasts", "bone is dissolved by osteoclasts", "collagen fibres increase", "the cartilage calcifies"],
    "whyEn": "On the pressure side the osteoclasts dissolve bone, and on the tension side the osteoblasts build it. The osteocytes themselves sense the load and direct the process."
   }
  ]
 },
 "blood": {
  "titleAr": "الدم",
  "titleEn": "Blood",
  "sections": [
   {
    "ar": "الدم كنوع من الأنسجة",
    "blocks": [
     {
      "t": "p",
      "x": "الدم نسيج ضام سائل: المادة البينية بتاعته سايلة (البلازما)، والخلايا فيه منفصلة وبتتحرك. وظايفه: نقل الأكسجين والغذاء والهرمونات، إخراج ثاني أكسيد الكربون والمخلفات، تنظيم الحرارة، الدفاع المناعي، والتجلط."
     }
    ]
   },
   {
    "ar": "المكونات",
    "blocks": [
     {
      "t": "li",
      "x": "البلازما (Plasma): حوالي 55%، معظمها ماء (90%) + بروتينات (ألبومين، جلوبيولين، فيبرينوجين) + أملاح وجلوكوز وهرمونات."
     },
     {
      "t": "li",
      "x": "العناصر الخلوية (Formed elements): حوالي 45%، وده اللي بنقيسه باسم الهيماتوكريت (hematocrit) — نسبة حجم الكريات الحمرا من حجم الدم."
     }
    ]
   },
   {
    "ar": "1. كريات الدم الحمرا (Erythrocytes / RBCs)",
    "blocks": [
     {
      "t": "li",
      "x": "قرص مقعر الوجهين (biconcave) بقطر 7–8 ميكرومتر، والشكل ده بيزود مساحة السطح لتبادل الغازات."
     },
     {
      "t": "li",
      "x": "مفيهاش نواة ولا عضيّات في الإنسان الناضج، عشان كده مش بتقدر تصلّح نفسها وبتعيش حوالي 120 يوم."
     },
     {
      "t": "li",
      "x": "مليانة هيموجلوبين (hemoglobin) اللي بيحمل الأكسجين. الهيموجلوبين هو اللي بيدّي الكرية لونها الوردي في مسحة الدم."
     },
     {
      "t": "li",
      "x": "العدد الطبيعي: 4–6 مليون في الميكروليتر (الرجل أعلى من المرأة)."
     },
     {
      "t": "li",
      "x": "بتتصنّع في النخاع العظمي الأحمر تحت تحفيز الإريثروبويتين (erythropoietin) اللي بتفرزه الكلى لما تحس بنقص الأكسجين."
     },
     {
      "t": "li",
      "x": "الشبكية (Reticulocyte) = كرية حمرا جديدة لسه فيها بقايا RNA؛ زيادتها في الدم معناها إن النخاع بيشتغل بسرعة."
     }
    ]
   },
   {
    "ar": "2. كريات الدم البيضا (Leukocytes / WBCs)",
    "blocks": [
     {
      "t": "p",
      "x": "العدد الطبيعي 4000–11000 في الميكروليتر. ليها نواة وبتنقسم لمجموعتين:"
     },
     {
      "t": "h",
      "x": "المحببة (Granulocytes)"
     },
     {
      "t": "table",
      "rows": [
       [
        "الخلية",
        "النسبة",
        "الوظيفة"
       ],
       [
        "العدلة (Neutrophil)",
        "60–70%",
        "أكتر كرية بيضا، بلعمة البكتيريا، أول من يوصل للالتهاب"
       ],
       [
        "الحمضة (Eosinophil)",
        "2–4%",
        "الحساسية والطفيليات"
       ],
       [
        "الخلية القاعدية (Basophil)",
        "أقل من 1%",
        "الهيستامين والهيبارين، الحساسية"
       ]
      ]
     },
     {
      "t": "h",
      "x": "غير المحببة (Agranulocytes)"
     },
     {
      "t": "table",
      "rows": [
       [
        "الخلية",
        "النسبة",
        "الوظيفة"
       ],
       [
        "الليمفاوية (Lymphocyte)",
        "20–25%",
        "مناعة نوعية (B و T)"
       ],
       [
        "الوحيدة (Monocyte)",
        "3–8%",
        "أكبر كرية بيضا، بتتحول لماكروفاج في الأنسجة"
       ]
      ]
     }
    ]
   },
   {
    "ar": "3. الصفائح الدموية (Platelets)",
    "blocks": [
     {
      "t": "p",
      "x": "مش خلايا كاملة، لكن أجزاء من خلية كبيرة اسمها megakaryocyte في النخاع العظمي. عددها 150000–450000 في الميكروليتر، وحجمها 2–4 ميكرومتر، ووظيفتها الأساسية التجلط."
     }
    ]
   },
   {
    "ar": "الإرقاء (Hemostasis)",
    "blocks": [
     {
      "t": "p",
      "x": "اللي بيحصل لما وعاء ينزف:"
     },
     {
      "t": "li",
      "x": "انقباض الوعاء (Vascular spasm): الوعاء يضيق فورًا لتقليل النزيف."
     },
     {
      "t": "li",
      "x": "السدادة الصفائحية (Platelet plug): الصفائح تتلزق بالجرح وتتجمع."
     },
     {
      "t": "li",
      "x": "التجلط (Coagulation): سلسلة تفاعلات بتكوّن شبكة فيبرين (fibrin) بتثبت السدادة."
     },
     {
      "t": "li",
      "x": "انكماش الجلطة وإصلاح الوعاء."
     },
     {
      "t": "li",
      "x": "تحلل الجلطة (Fibrinolysis) بعد ما الشفاء يخلص."
     }
    ]
   },
   {
    "ar": "فصائل الدم",
    "blocks": [
     {
      "t": "li",
      "x": "نظام ABO: على حسب وجود أنتيجين A و/أو B على سطح الكرية والأجسام المضادة في البلازما. الفصيلة O ملهاش أنتيجينات، وAB عندها الاتنين."
     },
     {
      "t": "li",
      "x": "نظام Rh: وجود أنتيجين D. لو الأم Rh سالب والجنين Rh موجب ممكن يحصل عدم توافق في الحمل التاني."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "قبل أي خلع أو جراحة فم: لازم تعرف تاريخ النزيف، والأدوية (مضادات التجلط زي الوارفارين، الأسبرين، الـ DOACs). الوارفارين بيتابع بالـ INR، والقيمة لازم تكون في المدى الآمن قبل الجراحة حسب تقييم الطبيب."
     },
     {
      "t": "li",
      "x": "عدد الصفائح: لو أقل من حوالي 50000/ميكروليتر بيبقى فيه خطر نزيف كبير والجراحة بتتأجل."
     },
     {
      "t": "li",
      "x": "فقر الدم (Anemia): شحوب الغشاء المخاطي الفموي واللسان من أول العلامات، ومعاه تعب وضيق نفس."
     },
     {
      "t": "li",
      "x": "اللوكيميا: ممكن تظهر كالتهاب لثة شديد أو تضخم لثة أو نزيف لثة غير مبرر، وأحيانًا تكون أول علامة يلاحظها طبيب الأسنان."
     },
     {
      "t": "li",
      "x": "قلة العدلات (Neutropenia): بتزود خطر العدوى بعد جراحة الفم، فلازم تقييم قبل الشغل الجراحي."
     },
     {
      "t": "li",
      "x": "التجلط: الصفائح بتفرز عوامل نمو بتساعد في شفاء الجرح بعد الخلع؛ وعدم التجلط الكويس = dry socket."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "كريات الدم الحمرا الناضجة مفيهاش نواة."
     },
     {
      "t": "li",
      "x": "الصفائح مش خلايا كاملة، هي أجزاء من الميجاكاريوسايت."
     },
     {
      "t": "li",
      "x": "أكتر كرية بيضا عددًا هي العدلة، وأكبرها حجمًا هي الوحيدة."
     },
     {
      "t": "li",
      "x": "الإريثروبويتين من الكلى، مش من النخاع."
     },
     {
      "t": "li",
      "x": "الهيماتوكريت نسبة الكريات الحمرا للحجم الكلي، مش عدد الكريات."
     },
     {
      "t": "li",
      "x": "الخلية القاعدية (basophil) مش العدلة هي اللي بتفرز الهيستامين في الدم."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "بلازما",
    "en": "Plasma"
   },
   {
    "ar": "هيماتوكريت",
    "en": "Hematocrit"
   },
   {
    "ar": "كرية دم حمراء",
    "en": "Erythrocyte (RBC)"
   },
   {
    "ar": "هيموجلوبين",
    "en": "Hemoglobin"
   },
   {
    "ar": "شبكية",
    "en": "Reticulocyte"
   },
   {
    "ar": "إريثروبويتين",
    "en": "Erythropoietin"
   },
   {
    "ar": "كرية دم بيضاء",
    "en": "Leukocyte (WBC)"
   },
   {
    "ar": "عدلة",
    "en": "Neutrophil"
   },
   {
    "ar": "حمضة",
    "en": "Eosinophil"
   },
   {
    "ar": "خلية قاعدية",
    "en": "Basophil"
   },
   {
    "ar": "ليمفاوية",
    "en": "Lymphocyte"
   },
   {
    "ar": "وحيدة",
    "en": "Monocyte"
   },
   {
    "ar": "صفائح دموية",
    "en": "Platelets (thrombocytes)"
   },
   {
    "ar": "خلية عظمية عملاقة",
    "en": "Megakaryocyte"
   },
   {
    "ar": "إرقاء / تجلط",
    "en": "Hemostasis"
   },
   {
    "ar": "فيبرين",
    "en": "Fibrin"
   }
  ],
  "sources": [
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 18.2 Production of the Formed Elements",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/18-2-production-of-the-formed-elements"
   },
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 18.3 Erythrocytes",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/18-3-erythrocytes"
   },
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 18.4 Leukocytes and Platelets",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/18-4-leukocytes-and-platelets"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Red Blood Cell",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK539702/"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Normal_Adult_Blood_Smear.JPG/1280px-Normal_Adult_Blood_Smear.JPG",
    "caption": "مسحة دم طبيعية: كريات حمرا هي الأغلبية، وبينها عدد قليل من الكريات البيضا. صورة: Keith Chambers، رخصة CC BY-SA 3.0.",
    "key": [
     {
      "n": 1,
      "ar": "كريات دم حمرا (أقراص مقعرة الوجهين، بلا نواة)",
      "en": "Erythrocytes"
     },
     {
      "n": 2,
      "ar": "كرية دم بيضا بنواة بنفسجية واضحة",
      "en": "Leukocyte with purple nucleus"
     },
     {
      "n": 3,
      "ar": "البلازما (الفراغات الفاتحة بين الخلايا)",
      "en": "Plasma"
     }
    ]
   },
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Connective_Tissue_Human_Blood_Leukocyte_Survey_%2826921278147%29.jpg/1280px-Connective_Tissue_Human_Blood_Leukocyte_Survey_%2826921278147%29.jpg",
    "caption": "مسحة دم بتكبير أعلى: كريات حمرا كتيرة وكريات بيضا بأنواعها. صورة: Berkshire Community College Bioscience Image Library، رخصة CC0.",
    "key": [
     {
      "n": 1,
      "ar": "كريات حمرا",
      "en": "Red blood cells"
     },
     {
      "n": 2,
      "ar": "كريات بيضا (الأنوية البنفسجية الكبيرة)",
      "en": "White blood cells"
     },
     {
      "n": 3,
      "ar": "مسافات فاتحة = بلازما",
      "en": "Plasma spaces"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "Practical Histology: Histology of Human blood smear and blood cells (أنسجة عملي: مسحة الدم)",
    "channel": "د. أمين الدعيس",
    "url": "https://www.youtube.com/watch?v=9cHE2PzOccY"
   },
   {
    "title": "Blood, Part 1 - True Blood: Crash Course Anatomy & Physiology #29",
    "channel": "CrashCourse",
    "url": "https://www.youtube.com/watch?v=HQWlcSp9Sls"
   }
  ],
  "quiz": [
   {
    "q": "أكثر نوع من كريات الدم البيضا عددًا في الدم الطبيعي:",
    "options": [
     "الليمفاوية",
     "العدلة (neutrophil)",
     "الوحيدة",
     "الحمضة"
    ],
    "answer": 1,
    "why": "العدلة حوالي 60–70% من الكريات البيضا وهي أول من يوصل مكان الالتهاب. الوحيدة هي الأكبر حجمًا، والحمضة بتزيد في الحساسية والطفيليات.",
    "qEn": "The most numerous white cell in normal blood:",
    "optionsEn": ["the lymphocyte", "the neutrophil", "the monocyte", "the eosinophil"],
    "whyEn": "The neutrophil is about 60 to 70% of the white cells and is the first to reach a site of inflammation. The monocyte is the largest, and the eosinophil rises in allergy and parasites."
   },
   {
    "q": "الصفائح الدموية أصلها من:",
    "options": [
     "خلايا النخاع العظمي العملاقة (megakaryocyte)",
     "كريات الدم الحمرا",
     "الليمفاويات",
     "خلايا الكبد"
    ],
    "answer": 0,
    "why": "الصفائح مش خلايا كاملة، هي أجزاء من سيتوبلازم الميجاكاريوسايت في النخاع العظمي، وبتدخل في تكوين السدادة الصفائحية.",
    "qEn": "Platelets come from:",
    "optionsEn": ["the megakaryocyte of the bone marrow", "red cells", "lymphocytes", "liver cells"],
    "whyEn": "Platelets are not whole cells; they are pieces of the cytoplasm of the megakaryocyte in the marrow, and they take part in forming the platelet plug."
   },
   {
    "q": "الهرمون المسؤول عن تحفيز إنتاج كريات الدم الحمرا:",
    "options": [
     "الثيروكسين",
     "الإريثروبويتين",
     "الأنسولين",
     "الكورتيزول"
    ],
    "answer": 1,
    "why": "الإريثروبويتين بتفرزه الكلى استجابة لنقص الأكسجين، وبيحفز النخاع العظمي على إنتاج كريات حمرا جديدة.",
    "qEn": "The hormone that drives red cell production:",
    "optionsEn": ["thyroxine", "erythropoietin", "insulin", "cortisol"],
    "whyEn": "Erythropoietin is released by the kidney in answer to low oxygen, and it drives the marrow to make new red cells."
   },
   {
    "q": "الشكل المقعر الوجهين لكريات الدم الحمرا بيفيد في إيه؟",
    "options": [
     "زيادة مساحة السطح لتبادل الغازات",
     "مساعدتها على الانقسام",
     "إنتاج الأجسام المضادة",
     "تخزين الحديد"
    ],
    "answer": 0,
    "why": "الشكل ده بيزود مساحة السطح بالنسبة للحجم وبيقصر مسافة الانتشار، فبيخلي تبادل الأكسجين أسرع. الكرية الناضجة مش بتتقسم وملهاش نواة.",
    "qEn": "What does the biconcave shape of the red cell do?",
    "optionsEn": ["it increases the surface area for gas exchange", "it helps the cell divide", "it makes antibodies", "it stores iron"],
    "whyEn": "That shape raises the surface for the volume and shortens the diffusion distance, so oxygen exchange is faster. The mature red cell does not divide and has no nucleus."
   },
   {
    "q": "أول خطوة في الإرقاء بعد جرح وعاء دموي:",
    "options": [
     "تكوين شبكة الفيبرين",
     "انقباض الوعاء الدموي",
     "تحلل الجلطة",
     "هجرة الكريات البيضا"
    ],
    "answer": 1,
    "why": "الانقباض الوعائي بيجي الأول لتقليل فقد الدم، وبعده السدادة الصفائحية، وبعدها سلسلة التجلط وتكوين الفيبرين.",
    "qEn": "The first step of haemostasis after a vessel is cut:",
    "optionsEn": ["forming the fibrin net", "constriction of the vessel", "clot lysis", "migration of the white cells"],
    "whyEn": "Vessel constriction comes first, to cut the blood loss, then the platelet plug, then the clotting cascade and the fibrin."
   }
  ]
 },
 "muscular": {
  "titleAr": "النسيج العضلي",
  "titleEn": "Muscle Tissue",
  "sections": [
   {
    "ar": "ليه العضلة نوع من الأنسجة الأساسية؟",
    "blocks": [
     {
      "t": "p",
      "x": "النسيج العضلي متخصص في الحركة والانقباض، وده بيعتمد على بروتينات داخلية (أكتين وميوزين) بتبدأ تنزلق على بعض لما الكالسيوم يدخل الخلية. فيه تلات أنواع، والفرق بينهم سؤال أساسي في أي امتحان."
     }
    ]
   },
   {
    "ar": "المقارنة الأساسية بين التلاتة",
    "blocks": [
     {
      "t": "table",
      "rows": [
       [
        "الصفة",
        "عضلة هيكلية (Skeletal)",
        "عضلة قلبية (Cardiac)",
        "عضلة ملساء (Smooth)"
       ],
       [
        "الشكل",
        "ألياف أسطوانية طويلة مستقيمة",
        "ألياف متفرعة",
        "خلايا مغزلية (spindle)"
       ],
       [
        "الأنوية",
        "كتير، على المحيط",
        "واحدة أو اتنين، في المركز",
        "واحدة، في المركز"
       ],
       [
        "الخطوط العرضية (striations)",
        "موجودة",
        "موجودة",
        "غير موجودة"
       ],
       [
        "التحكم",
        "إرادي",
        "غير إرادي",
        "غير إرادي"
       ],
       [
        "المكان",
        "العضلات الهيكلية، اللسان، عضلات المضغ",
        "القلب فقط",
        "جدران الأوعية، الأمعاء، الرحم، القصبات"
       ],
       [
        "التجديد",
        "محدود جدًا (satellite cells)",
        "مفيش",
        "موجود"
       ]
      ]
     }
    ]
   },
   {
    "ar": "1. العضلة الهيكلية",
    "blocks": [
     {
      "t": "li",
      "x": "الليف العضلي هو خلية واحدة طويلة جدًا، وبيتغلف بـ sarcolemma (الغشاء الخلوي)، والسيتوبلازم اسمه sarcoplasm."
     },
     {
      "t": "li",
      "x": "جواه ليفات عضلية (myofibrils)، وكل ليفة مقسمة لوحدات اسمها الساركومير (sarcomere) = الوحدة الوظيفية للانقباض."
     },
     {
      "t": "li",
      "x": "الساركومير بيتكون من خيوط رفيعة (actin) وتخينة (myosin)، والنطاقات الغامقة والفاتحة هي اللي بتعمل الخطوط العرضية."
     },
     {
      "t": "li",
      "x": "الأنوية كتير وموجودة على المحيط تحت الـ sarcolemma — ده أهم علامة مميزة في المقطع العرضي."
     },
     {
      "t": "li",
      "x": "الانقباض إرادي عن طريق العصب الحركي، والوحدة الحركية = عصب حركي + كل الألياف اللي بيغذيها."
     },
     {
      "t": "li",
      "x": "التجديد محدود: فيه خلايا جذعية صغيرة اسمها satellite cells، لكن قدرتها محدودة، وعشان كده تمزق العضلة بيشفى بالنسيج الليفي (scar) جزئيًا."
     }
    ]
   },
   {
    "ar": "2. العضلة القلبية",
    "blocks": [
     {
      "t": "li",
      "x": "ألياف متفرعة، بتتصل ببعضها بتركيبات اسمها الأقراص البينية (intercalated discs) — وهي أهم علامة مميزة للعضلة القلبية."
     },
     {
      "t": "li",
      "x": "الأقراص البينية فيها ديزموسومات (تلزق الخلايا) وروابط فجوة (gap junctions) بتنقل الإشارة الكهربية بسرعة عشان القلب ينقبض كوحدة واحدة."
     },
     {
      "t": "li",
      "x": "النواة واحدة أو اتنين في مركز الخلية، وفيها خطوط عرضية."
     },
     {
      "t": "li",
      "x": "مفيش تجديد: لو خلايا القلب ماتت (زي ما بيحصل في الجلطة) بتتحول لنسيج ليفي ومش بترجع. عشان كده الأزمة القلبية بتسيب ضعف دائم."
     }
    ]
   },
   {
    "ar": "3. العضلة الملساء",
    "blocks": [
     {
      "t": "li",
      "x": "خلايا مغزلية، كل خلية نواة واحدة في المركز، مفيش خطوط عرضية لأن خيوط الأكتين والميوزين مش مرتبة في ساركوميرات."
     },
     {
      "t": "li",
      "x": "موجودة في جدار الأوعية الدموية، الجهاز الهضمي، المثانة، الرحم، والمجاري التنفسية."
     },
     {
      "t": "li",
      "x": "الانقباض بطيء ومستمر (زي الحركة الدودية في الأمعاء) وغير إرادي."
     },
     {
      "t": "li",
      "x": "بتتجدد: قادرة على الانقسام والتجديد، وده اللي يخلي جدار الأوعية يلتئم."
     }
    ]
   },
   {
    "ar": "كيف بتنقبض العضلة؟ (Sliding Filament)",
    "blocks": [
     {
      "t": "p",
      "x": "الإشارة العصبية بتوصل → الكالسيوم بيدخل السيتوبلازم → الكالسيوم بيرتبط بالتوروبونين (troponin) → بيتحرك التروبوميوزين ويبان مكان على الأكتين → الميوزين يمسك الأكتين ويسحب → الساركومير يقصر → العضلة تنقبض. لما الكالسيوم يرجع لمخزنه (sarcoplasmic reticulum)، العضلة ترتخي."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "عضلات المضغ (Muscles of mastication) — ماسيتر، صدغي، جناحي داخلي وخارجي — كلها عضلات هيكلية، فبتكبر مع الاستخدام (زي حالات bruxism / جزّ على الأسنان) وبتضمر لو مش بتشتغل."
     },
     {
      "t": "li",
      "x": "اللسان عضلة هيكلية بترتيب خاص (bundles في اتجاهات مختلفة)، وده اللي يديه حركة مرنة في كل الاتجاهات."
     },
     {
      "t": "li",
      "x": "الأوعية الدموية في اللب السني واللثة جدرها فيها عضلة ملساء، بتتحكم في تدفق الدم للنسيج."
     },
     {
      "t": "li",
      "x": "التخدير الموضعي بيستهدف الأعصاب اللي بتغذي العضلات دي، ولازم تعرف مسار العصب الحركي عشان تعرف مكان الحقن."
     },
     {
      "t": "li",
      "x": "إصابات العضلة الهيكلية بتشفى بنسيج ليفي، وده اللي يفسر الندبات في العضلات بعد الرضوض."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "الأنوية في العضلة الهيكلية على المحيط، وفي القلبية في المركز."
     },
     {
      "t": "li",
      "x": "الأقراص البينية موجودة في القلبية بس."
     },
     {
      "t": "li",
      "x": "العضلة الملساء هي الوحيدة اللي مفيهاش خطوط عرضية."
     },
     {
      "t": "li",
      "x": "العضلة القلبية ملهاش تجديد، والملساء بتتجدد، والهيكلية تجديدها محدود."
     },
     {
      "t": "li",
      "x": "الـ sarcolemma هو غشاء الخلية العضلية، مش غشاء الليف العضلي ككل (دي الـ endomysium)."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "نسيج عضلي",
    "en": "Muscle tissue"
   },
   {
    "ar": "ليف عضلي",
    "en": "Muscle fiber"
   },
   {
    "ar": "غشاء الخلية العضلية",
    "en": "Sarcolemma"
   },
   {
    "ar": "سيتوبلازم الخلية العضلية",
    "en": "Sarcoplasm"
   },
   {
    "ar": "شبكة إندوبلازمية عضلية",
    "en": "Sarcoplasmic reticulum"
   },
   {
    "ar": "ليفة عضلية",
    "en": "Myofibril"
   },
   {
    "ar": "ساركومير",
    "en": "Sarcomere"
   },
   {
    "ar": "أكتين",
    "en": "Actin"
   },
   {
    "ar": "ميوزين",
    "en": "Myosin"
   },
   {
    "ar": "خطوط عرضية",
    "en": "Striations"
   },
   {
    "ar": "قرص بيني",
    "en": "Intercalated disc"
   },
   {
    "ar": "رابط فجوة",
    "en": "Gap junction"
   },
   {
    "ar": "خلية عضلية ملساء مغزلية",
    "en": "Smooth muscle cell (spindle-shaped)"
   },
   {
    "ar": "خلية مرافقة",
    "en": "Satellite cell"
   },
   {
    "ar": "عضلات المضغ",
    "en": "Muscles of mastication"
   }
  ],
  "sources": [
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 4.4 Muscle Tissue and Motion",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/4-4-muscle-tissue-and-motion"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Muscle",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK537195/"
   },
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 10.1 Overview of Muscle Tissues",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/10-1-overview-of-muscle-tissues"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Skeletal_muscle_-_longitudinal_section.jpg/1280px-Skeletal_muscle_-_longitudinal_section.jpg",
    "caption": "عضلة هيكلية مقطع طولي: ألياف أسطوانية بخطوط عرضية وأنوية على المحيط. رخصة CC BY-SA 3.0.",
    "key": [
     {
      "n": 1,
      "ar": "ألياف عضلية أسطوانية طويلة",
      "en": "Long cylindrical muscle fibers"
     },
     {
      "n": 2,
      "ar": "خطوط عرضية (striations)",
      "en": "Cross striations"
     },
     {
      "n": 3,
      "ar": "أنوية على محيط الليف",
      "en": "Peripheral nuclei"
     }
    ]
   },
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Cardiac_muscle_histology_400x.jpg/1280px-Cardiac_muscle_histology_400x.jpg",
    "caption": "عضلة قلبية: ألياف متفرعة وأنوية في المركز، مع خطوط عرضية. صورة: Alexander G. Cheroske، رخصة CC BY-SA 4.0.",
    "key": [
     {
      "n": 1,
      "ar": "ألياف متفرعة",
      "en": "Branching fibers"
     },
     {
      "n": 2,
      "ar": "نواة في مركز الخلية",
      "en": "Central nucleus"
     },
     {
      "n": 3,
      "ar": "خطوط عرضية",
      "en": "Striations"
     },
     {
      "n": 4,
      "ar": "أقراص بينية بين الخلايا (أماكن الاتصال)",
      "en": "Intercalated discs"
     }
    ]
   },
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Smooth_muscle_-_histology.jpg/1280px-Smooth_muscle_-_histology.jpg",
    "caption": "عضلة ملساء: خلايا مغزلية بأنوية مركزية من غير خطوط عرضية. صورة: Juan Carlos Fonseca Mata، رخصة CC BY-SA 4.0.",
    "key": [
     {
      "n": 1,
      "ar": "خلايا مغزلية مدببة الطرفين",
      "en": "Spindle-shaped cells"
     },
     {
      "n": 2,
      "ar": "نواة واحدة في المركز (بيضاوية)",
      "en": "Single central nucleus"
     },
     {
      "n": 3,
      "ar": "مفيش خطوط عرضية",
      "en": "No striations"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "Muscles, Part 1 - Muscle Cells: Crash Course Anatomy & Physiology #21",
    "channel": "CrashCourse",
    "url": "https://www.youtube.com/watch?v=Ktv-CaOt6UQ"
   },
   {
    "title": "Skeletal, Cardiac, and Smooth muscles | Types of muscles",
    "channel": "Bio Scholar",
    "url": "https://www.youtube.com/watch?v=dz_mzo55A8E"
   }
  ],
  "quiz": [
   {
    "q": "أهم علامة مميزة للعضلة القلبية تحت المجهر:",
    "options": [
     "أنوية على المحيط",
     "الأقراص البينية",
     "غياب الخطوط العرضية",
     "خلايا مغزلية"
    ],
    "answer": 1,
    "why": "الأقراص البينية (intercalated discs) موجودة في العضلة القلبية بس، وفيها ديزموسومات وروابط فجوة. الأنوية على المحيط في الهيكلية، وغياب الخطوط في الملساء.",
    "qEn": "The clearest sign of cardiac muscle under the microscope:",
    "optionsEn": ["nuclei at the edge", "intercalated discs", "no striations", "spindle-shaped cells"],
    "whyEn": "Intercalated discs are in cardiac muscle only, and they carry desmosomes and gap junctions. Edge nuclei belong to skeletal muscle, and absent striations to smooth."
   },
   {
    "q": "أي عضلة مفيهاش خطوط عرضية؟",
    "options": [
     "الهيكلية",
     "القلبية",
     "الملساء",
     "الهيكلية والقلبية"
    ],
    "answer": 2,
    "why": "العضلة الملساء خيوطها مش مرتبة في ساركوميرات فمفيهاش خطوط عرضية. الهيكلية والقلبية الاتنين فيهم خطوط.",
    "qEn": "Which muscle has no striations?",
    "optionsEn": ["skeletal", "cardiac", "smooth", "skeletal and cardiac"],
    "whyEn": "Smooth muscle filaments are not arranged in sarcomeres, so there are no striations. Skeletal and cardiac both have them."
   },
   {
    "q": "العضلة اللي ملهاش قدرة على التجديد خالص هي:",
    "options": [
     "العضلة الهيكلية",
     "العضلة القلبية",
     "العضلة الملساء",
     "كلهم بيتجددوا"
    ],
    "answer": 1,
    "why": "خلايا العضلة القلبية مش بتتقسم، ولو ماتت بتتحول لنسيج ليفي. الملساء بتتجدد، والهيكلية تجديدها محدود بخلايا satellite.",
    "qEn": "The muscle with no power of regeneration at all:",
    "optionsEn": ["skeletal muscle", "cardiac muscle", "smooth muscle", "all of them regenerate"],
    "whyEn": "Cardiac muscle cells do not divide, and when they die they are replaced by fibrous tissue. Smooth regenerates, and skeletal regeneration is limited to the satellite cells."
   },
   {
    "q": "مكان أنوية العضلة الهيكلية:",
    "options": [
     "في المركز",
     "على المحيط تحت الـ sarcolemma",
     "في الساركومير",
     "مفيش أنوية"
    ],
    "answer": 1,
    "why": "الليف العضلي الهيكلي متعدد الأنوية وأنويته مدفوعة للمحيط، وده اللي بيميزه في المقطع العرضي عن القلبية اللي نواتها مركزية.",
    "qEn": "Where the nuclei sit in skeletal muscle:",
    "optionsEn": ["in the centre", "at the edge, under the sarcolemma", "in the sarcomere", "there are no nuclei"],
    "whyEn": "The skeletal fibre is multinucleated with its nuclei pushed to the edge, and that is what tells it from cardiac muscle in cross section, where the nuclei are central."
   },
   {
    "q": "الوحدة الوظيفية للانقباض في العضلة الهيكلية هي:",
    "options": [
     "الليفة العضلية (myofibril)",
     "الساركومير",
     "القرص البيني",
     "الليف العضلي كله"
    ],
    "answer": 1,
    "why": "الساركومير هو الجزء بين خطين Z وهو الوحدة الوظيفية، ومتكون من أكتين وميوزين. الليفة العضلية مجموعة ساركوميرات متتالية.",
    "qEn": "The functional unit of contraction in skeletal muscle is:",
    "optionsEn": ["the myofibril", "the sarcomere", "the intercalated disc", "the whole muscle fibre"],
    "whyEn": "The sarcomere is the length between two Z lines and is the functional unit, made of actin and myosin. The myofibril is a run of sarcomeres."
   }
  ]
 },
 "nervous": {
  "titleAr": "النسيج العصبي",
  "titleEn": "Nervous Tissue",
  "sections": [
   {
    "ar": "مقدمة",
    "blocks": [
     {
      "t": "p",
      "x": "النسيج العصبي هو نسيج التحكم والتواصل: بيستقبل المعلومات، بيعالجها، وبيبعت أوامر. بيتكون من نوعين من الخلايا: الخلايا العصبية (neurons) اللي بتشتغل كهربائيًا، والخلايا الدبقية (neuroglia) اللي بتدعم وتغذي وتحمي."
     }
    ]
   },
   {
    "ar": "تقسيم عام",
    "blocks": [
     {
      "t": "li",
      "x": "الجهاز العصبي المركزي (CNS): المخ والنخاع الشوكي."
     },
     {
      "t": "li",
      "x": "الجهاز العصبي المحيطي (PNS): الأعصاب والعقد خارج CNS."
     }
    ]
   },
   {
    "ar": "تركيب الخلية العصبية",
    "blocks": [
     {
      "t": "table",
      "rows": [
       [
        "الجزء",
        "وظيفته"
       ],
       [
        "جسم الخلية (Soma / perikaryon)",
        "فيه النواة والعضيّات، وبيصنّع البروتين"
       ],
       [
        "التشعبات (Dendrites)",
        "بتستقبل الإشارات من الخلايا التانية وتوصلها للجسم"
       ],
       [
        "المحور (Axon)",
        "بيوصّل الإشارة بعيدًا عن الجسم، واحد لكل خلية"
       ],
       [
        "تل المحور (Axon hillock)",
        "منطقة بداية المحور، فيها أعلى كثافة قنوات صوديوم"
       ],
       [
        "غمد الميالين (Myelin sheath)",
        "عزل بيزود سرعة التوصيل"
       ],
       [
        "عقد رانفييه (Nodes of Ranvier)",
        "فراغات في الميالين، التوصيل بيقفز بينها (saltatory conduction)"
       ],
       [
        "النهايات العصبية (Synaptic terminals)",
        "بتفرز الناقل العصبي للخلية التالية"
       ]
      ]
     },
     {
      "t": "p",
      "x": "أجسام نيسل (Nissl bodies) = الشبكة الإندوبلازمية الخشنة والريبوسومات، وبتبان بازوفيلية في جسم الخلية والتشعبات، ومش موجودة في المحور. دي نقطة امتحان كلاسيكية."
     }
    ]
   },
   {
    "ar": "تصنيف الخلايا العصبية",
    "blocks": [
     {
      "t": "li",
      "x": "حسب عدد الأفرع: متعددة الأقطاب (multipolar، زي الخلايا الحركية)، ثنائية القطب (bipolar، في شبكية العين)، كاذبة أحادية القطب (pseudounipolar، في العقد الحسية)."
     },
     {
      "t": "li",
      "x": "حسب الوظيفة: حسية (بتنقل من الأطراف للمركز)، حركية (من المركز للعضلات)، بينية (interneurons، بتوصل بينهم في CNS)."
     }
    ]
   },
   {
    "ar": "الخلايا الدبقية (Neuroglia)",
    "blocks": [
     {
      "t": "table",
      "rows": [
       [
        "الخلية",
        "المكان",
        "الوظيفة"
       ],
       [
        "الخلايا النجمية (Astrocytes)",
        "CNS",
        "دعم، تغذية، تكوين الحاجز الدموي المخي، إصلاح الندبة"
       ],
       [
        "الخلايا قليلة التغصن (Oligodendrocytes)",
        "CNS",
        "تكوين الميالين في CNS"
       ],
       [
        "الخلايا الدبقية الصغيرة (Microglia)",
        "CNS",
        "بلعمة، خط دفاع مناعي، أصلها من النخاع العظمي"
       ],
       [
        "الخلايا البطانية العصبية (Ependymal)",
        "CNS",
        "تبطين بطينات المخ وإنتاج السائل المخي الشوكي"
       ],
       [
        "خلايا شوان (Schwann cells)",
        "PNS",
        "تكوين الميالين في الأعصاب المحيطية"
       ],
       [
        "الخلايا الساتلة (Satellite cells)",
        "PNS",
        "دعم الخلايا العصبية في العقد"
       ]
      ]
     },
     {
      "t": "p",
      "x": "قاعدة سهلة: الأوليجودندروسايت في المركزي، وشوان في المحيطي. الاتنين بيعملوا ميالين، لكن في مكانين مختلفين."
     }
    ]
   },
   {
    "ar": "المادة الرمادية والبيضاء",
    "blocks": [
     {
      "t": "li",
      "x": "المادة الرمادية: أجسام الخلايا العصبية والتشعبات والخلايا الدبقية، مفيش ميالين كتير."
     },
     {
      "t": "li",
      "x": "المادة البيضاء: ألياف عصبية مليانة ميالين، لونها فاتح بسبب الدهون في الميالين."
     },
     {
      "t": "p",
      "x": "في النخاع الشوكي المادة الرمادية في النص (شكل فراشة) والبيضاء حوالينها. في المخ العكس: الرمادية على السطح (القشرة) والبيضاء جوه."
     }
    ]
   },
   {
    "ar": "العصب المحيطي وأغشيته",
    "blocks": [
     {
      "t": "li",
      "x": "الإندونيريوم (Endoneurium): نسيج ضام رقيق حوالين كل ليف عصبي."
     },
     {
      "t": "li",
      "x": "البيرينيريوم (Perineurium): حوالين كل حزمة (fascicle)."
     },
     {
      "t": "li",
      "x": "الإيبينيريوم (Epineurium): الغلاف الخارجي للعصب كله."
     }
    ]
   },
   {
    "ar": "المشبك (Synapse)",
    "blocks": [
     {
      "t": "p",
      "x": "المشبك الكيميائي: النهاية العصبية فيها حويصلات (vesicles) فيها الناقل العصبي (neurotransmitter). الإشارة بتوصل → حويصلات تندمج مع الغشاء → الناقل يطلع للفراغ المشبكي → يرتبط بمستقبلات الخلية التالية → إشارة جديدة. أشهر الناقلات: أستيل كولين، نورأدرينالين، دوبامين، جابا."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "العصب ثلاثي التوائم (Trigeminal nerve — V): العصب الحسي الأساسي للفم والأسنان. فرعه الثالث (الفكي السفلي) فيه العصب السنخي السفلي اللي بيغذي الأسنان السفلية، والعصب اللساني للحس العام للسان."
     },
     {
      "t": "li",
      "x": "التخدير الموضعي: الحقن بيستهدف عصب محدد. حقنة العصب السنخي السفلي بتخدر الضروس السفلية ونص اللسان والشفة. معرفة المسار ده بتقلل فشل التخدير ومضاعفاته."
     },
     {
      "t": "li",
      "x": "إصابة عصبية بعد خلع ضرس العقل: العصب السنخي السفلي أو اللساني ممكن يتأثر، فبيحصل تنميل مؤقت أو دائم في الشفة أو اللسان. ده أشهر مضاعفة عصبية في جراحة الفم."
     },
     {
      "t": "li",
      "x": "أعصاب اللب السني: ألياف عصبية حرة في اللب بتحس بالألم. الالتهاب بيزود حساسية الضرس."
     },
     {
      "t": "li",
      "x": "التهاب العصب الثلاثي (Trigeminal neuralgia): ألم كهربي حاد في ناحية الوش، لازم تعرفه كتشخيص تفريقي لألم الأسنان."
     },
     {
      "t": "li",
      "x": "التخدير الموضعي بيأثر على الأعصاب مش العضلات، فمعرفة الفرق بين النسيج العصبي والعضلي مهمة عمليًا."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "الميالين في CNS من الأوليجودندروسايت، وفي PNS من شوان."
     },
     {
      "t": "li",
      "x": "الميكروجليا أصلها من النخاع العظمي (سلالة بلاعم)، مش من الأنبوب العصبي."
     },
     {
      "t": "li",
      "x": "الخلايا العصبية الناضجة مش بتتقسم، فالإصابات العصبية الشديدة صعب تتعوض."
     },
     {
      "t": "li",
      "x": "أجسام نيسل في الجسم والتشعبات، مش في المحور."
     },
     {
      "t": "li",
      "x": "المادة الرمادية = أجسام الخلايا؛ البيضاء = ألياف ميالينية."
     },
     {
      "t": "li",
      "x": "الـ astrocytes مش بيعملوا ميالين، بيعملوا حاجز دموي مخي ودعم."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "خلية عصبية",
    "en": "Neuron"
   },
   {
    "ar": "جسم الخلية",
    "en": "Soma (perikaryon)"
   },
   {
    "ar": "تشعبات",
    "en": "Dendrites"
   },
   {
    "ar": "محور",
    "en": "Axon"
   },
   {
    "ar": "تل المحور",
    "en": "Axon hillock"
   },
   {
    "ar": "غمد الميالين",
    "en": "Myelin sheath"
   },
   {
    "ar": "عقدة رانفييه",
    "en": "Node of Ranvier"
   },
   {
    "ar": "أجسام نيسل",
    "en": "Nissl bodies"
   },
   {
    "ar": "خلية نجمية",
    "en": "Astrocyte"
   },
   {
    "ar": "خلية قليلة التغصن",
    "en": "Oligodendrocyte"
   },
   {
    "ar": "خلية دبقية صغيرة",
    "en": "Microglia"
   },
   {
    "ar": "خلية شوان",
    "en": "Schwann cell"
   },
   {
    "ar": "مشبك",
    "en": "Synapse"
   },
   {
    "ar": "ناقل عصبي",
    "en": "Neurotransmitter"
   },
   {
    "ar": "مادة رمادية",
    "en": "Gray matter"
   },
   {
    "ar": "مادة بيضاء",
    "en": "White matter"
   },
   {
    "ar": "عصب ثلاثي التوائم",
    "en": "Trigeminal nerve"
   }
  ],
  "sources": [
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 4.5 Nervous Tissue Mediates Perception and Response",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/4-5-nervous-tissue-mediates-perception-and-response"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Axon",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK554388/"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Glial Cells",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK441945/"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Neuron_with_oligodendrocyte_and_myelin_sheath-2.svg/1280px-Neuron_with_oligodendrocyte_and_myelin_sheath-2.svg.png",
    "caption": "تركيب الخلية العصبية وغمد الميالين. الصورة الأصلية إنجليزية (ملكية عامة) والمفتاح تحت بيترجم عناصرها للعربي.",
    "key": [
     {
      "n": 1,
      "ar": "جسم الخلية والتشعبات (Dendrites)",
      "en": "Soma and dendrites"
     },
     {
      "n": 2,
      "ar": "المحور (Axon)",
      "en": "Axon"
     },
     {
      "n": 3,
      "ar": "غمد الميالين",
      "en": "Myelin sheath"
     },
     {
      "n": 4,
      "ar": "عقدة رانفييه (فجوة في الميالين)",
      "en": "Node of Ranvier"
     },
     {
      "n": 5,
      "ar": "خلية قليلة التغصن — بتبني الميالين في الجهاز العصبي المركزي",
      "en": "Oligodendrocyte"
     },
     {
      "n": 6,
      "ar": "تل المحور (بداية المحور)",
      "en": "Axon hillock"
     }
    ]
   },
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Nervous_Tissue_Spinal_Cord_Motor_Neuron_%2841850850342%29.jpg/1280px-Nervous_Tissue_Spinal_Cord_Motor_Neuron_%2841850850342%29.jpg",
    "caption": "خلية عصبية حركية متعددة الأقطاب في النخاع الشوكي، حوالين جسمها خلايا دبقية صغيرة. صورة: Berkshire Community College Bioscience Image Library، رخصة CC0.",
    "key": [
     {
      "n": 1,
      "ar": "جسم الخلية العصبية (كبير وملون)",
      "en": "Neuron cell body"
     },
     {
      "n": 2,
      "ar": "تشعبات ممتدة في كل اتجاه",
      "en": "Dendrites"
     },
     {
      "n": 3,
      "ar": "النواة الفاتحة الواضحة داخل الجسم",
      "en": "Pale nucleus"
     },
     {
      "n": 4,
      "ar": "خلايا دبقية صغيرة (الأنوية الصغيرة المنتشرة)",
      "en": "Glial cells"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "Nervous Tissue Histology Explained for Beginners",
    "channel": "Corporis",
    "url": "https://www.youtube.com/watch?v=Le20k-Rysg8"
   },
   {
    "title": "Types of Tissue Part 4: Nervous Tissue",
    "channel": "Professor Dave Explains",
    "url": "https://www.youtube.com/watch?v=4RS-3Ex04NU"
   }
  ],
  "quiz": [
   {
    "q": "الخلية المسؤولة عن تكوين الميالين في الجهاز العصبي المحيطي:",
    "options": [
     "الأوليجودندروسايت",
     "خلية شوان",
     "الخلية النجمية",
     "الميكروجليا"
    ],
    "answer": 1,
    "why": "خلايا شوان بتعمل الميالين في الأعصاب المحيطية، والأوليجودندروسايت في الجهاز العصبي المركزي. الاتنين بيعزلوا لكن في مكانين مختلفين.",
    "qEn": "The cell that makes myelin in the peripheral nervous system:",
    "optionsEn": ["the oligodendrocyte", "the Schwann cell", "the astrocyte", "the microglia"],
    "whyEn": "Schwann cells make myelin in peripheral nerves and the oligodendrocyte in the central nervous system. Both insulate, in different places."
   },
   {
    "q": "أجسام نيسل موجودة في:",
    "options": [
     "المحور فقط",
     "جسم الخلية والتشعبات",
     "غمد الميالين",
     "المشبك"
    ],
    "answer": 1,
    "why": "أجسام نيسل هي الشبكة الإندوبلازمية الخشنة والريبوسومات، موجودة في الجسم والتشعبات لأنها مواقع تصنيع البروتين، ومش موجودة في المحور.",
    "qEn": "Nissl bodies are found in:",
    "optionsEn": ["the axon only", "the cell body and the dendrites", "the myelin sheath", "the synapse"],
    "whyEn": "Nissl bodies are the rough endoplasmic reticulum and the ribosomes, found in the body and the dendrites because that is where protein is made, and absent from the axon."
   },
   {
    "q": "الخلية الدبقية اللي أصلها من النخاع العظمي ووظيفتها البلعمة:",
    "options": [
     "الخلية النجمية",
     "الخلية البطانية العصبية",
     "الميكروجليا",
     "خلية شوان"
    ],
    "answer": 2,
    "why": "الميكروجليا هي البلاعم المقيمة في الجهاز العصبي المركزي، وأصلها من سلالة الخلايا النخاعية، ووظيفتها الدفاع والبلعمة.",
    "qEn": "The glial cell that comes from the bone marrow and phagocytoses:",
    "optionsEn": ["the astrocyte", "the ependymal cell", "the microglia", "the Schwann cell"],
    "whyEn": "The microglia are the resident macrophages of the central nervous system, of myeloid origin, and their work is defence and phagocytosis."
   },
   {
    "q": "المادة البيضاء في الجهاز العصبي بتبان فاتحة اللون بسبب:",
    "options": [
     "وجود أجسام الخلايا",
     "الميالين الدهني",
     "الأوعية الدموية",
     "الكولاجين"
    ],
    "answer": 1,
    "why": "المادة البيضاء فيها ألياف عصبية مغلفة بالميالين، والميالين دهني فبيبان فاتح. المادة الرمادية فيها أجسام الخلايا وأقل ميالين.",
    "qEn": "White matter looks pale because of:",
    "optionsEn": ["the cell bodies", "the fatty myelin", "the blood vessels", "the collagen"],
    "whyEn": "White matter holds nerve fibres wrapped in myelin, and myelin is fatty, so it looks pale. Grey matter holds the cell bodies and less myelin."
   },
   {
    "q": "عقد رانفييه وظيفتها:",
    "options": [
     "إفراز الناقل العصبي",
     "تسريع التوصيل بالقفز بين العقد",
     "تكوين الميالين",
     "حماية جسم الخلية"
    ],
    "answer": 1,
    "why": "عقد رانفييه فراغات في غمد الميالين، والإشارة بتقفز بينها (saltatory conduction) فبتوصل أسرع بكتير من التوصيل المستمر.",
    "qEn": "The nodes of Ranvier serve to:",
    "optionsEn": ["release the transmitter", "speed conduction by jumping between them", "form myelin", "protect the cell body"],
    "whyEn": "The nodes of Ranvier are gaps in the myelin sheath, and the signal jumps between them (saltatory conduction), so it arrives far faster than continuous conduction."
   }
  ]
 },
 "circulatory": {
  "titleAr": "الجهاز الدوري",
  "titleEn": "Circulatory System",
  "sections": [
   {
    "ar": "إيه هو الجهاز الدوري؟",
    "blocks": [
     {
      "t": "p",
      "x": "الجهاز الدوري = القلب + الأوعية الدموية (شرايين، شرايين صغيرة، شعيرات، وريدات، أوردة). وظيفته توصيل الدم لكل خلية في الجسم: أكسجين وغذاء وهرمونات، وسحب ثاني أكسيد الكربون والمخلفات. من ناحية هستولوجية، كل وعاء هو أنبوبة من بطانة طلائية (endothelium) محاطة بطبقات عضلية وضامة، وسمك الطبقات بيتغير حسب وظيفة الوعاء."
     }
    ]
   },
   {
    "ar": "التركيب العام لجدار الوعاء (ثلاث طبقات)",
    "blocks": [
     {
      "t": "li",
      "x": "البطانة الداخلية (Tunica intima): طبقة واحدة من خلايا طلائية مفلطحة (endothelium) على غشاء قاعدي، وتحتها نسيج ضام تحت باطني، وفي الشرايين طبقة مرنة داخلية (internal elastic lamina)."
     },
     {
      "t": "li",
      "x": "الطبقة الوسطى (Tunica media): العضلة الملساء + ألياف مرنة. هي اللي بتتحكم في قطر الوعاء والضغط."
     },
     {
      "t": "li",
      "x": "الطبقة الخارجية (Tunica externa / adventitia): نسيج ضام كثيف غير منتظم بألياف كولاجين، بيثبت الوعاء في الأنسجة حواليه."
     }
    ]
   },
   {
    "ar": "مقارنة الأنواع",
    "blocks": [
     {
      "t": "table",
      "rows": [
       [
        "الوعاء",
        "الطبقة الوسطى",
        "الصفة المميزة",
        "الوظيفة"
       ],
       [
        "شريان مرن (Elastic artery)",
        "ألياف مرنة كتيرة",
        "زي الشريان الأورطي",
        "يمتص نبضة القلب"
       ],
       [
        "شريان عضلي (Muscular artery)",
        "عضلة ملساء سميكة",
        "مرنة داخلية وخارجية واضحة",
        "توزيع وتنظيم الضغط"
       ],
       [
        "شريين صغير (Arteriole)",
        "عضلة ملساء 1–2 طبقة",
        "أصغر شريان",
        "التحكم في مقاومة الطرف"
       ],
       [
        "شعيرة (Capillary)",
        "مفيش",
        "طبقة بطانة واحدة على غشاء قاعدي",
        "تبادل الغازات والمواد"
       ],
       [
        "وريد صغير (Venule)",
        "رقيقة جدًا",
        "أكثر نفاذية من الشعيرة",
        "تجميع الدم"
       ],
       [
        "وريد (Vein)",
        "رقيقة، عضلة قليلة",
        "صمامات (valves) وتجويف واسع",
        "إرجاع الدم للقلب"
       ]
      ]
     },
     {
      "t": "p",
      "x": "قاعدة عملية للامتحان: الشريان جداره أسمك وتجويفه أصغر ومستدير، والوريد جداره أرق وتجويفه أوسع ومفلطح وغالبًا فيه صمامات."
     }
    ]
   },
   {
    "ar": "أنواع الشعيرات الدموية",
    "blocks": [
     {
      "t": "li",
      "x": "مستمرة (Continuous): أكثر نوع، بطانة متصلة، في العضلات والرئة والجلد. نفاذية محدودة."
     },
     {
      "t": "li",
      "x": "مثقبة (Fenestrated): فيها ثقوب، في الكلى والأمعاء والغدد الصماء، بسمح بمرور أسرع."
     },
     {
      "t": "li",
      "x": "جيوبية (Sinusoidal): واسعة ومليانة فتحات، في الكبد والطحال ونخاع العظم، بتسمح بخروج الخلايا نفسها."
     }
    ]
   },
   {
    "ar": "القلب: ثلاث طبقات",
    "blocks": [
     {
      "t": "li",
      "x": "الشغاف (Endocardium): بطانة داخلية من endothelium ونسيج ضام، متصلة ببطانة الأوعية."
     },
     {
      "t": "li",
      "x": "عضلة القلب (Myocardium): أسمك طبقة، عضلة قلبية (ألياف متفرعة وأقراص بينية) هي اللي بتعمل الضخ."
     },
     {
      "t": "li",
      "x": "التامور الحشوي / النخاب (Epicardium): طبقة رقيقة على السطح الخارجي، وفيها دهن وأوعية تاجية."
     }
    ]
   },
   {
    "ar": "الشرايين التاجية والدورة الدموية الدقيقة",
    "blocks": [
     {
      "t": "p",
      "x": "القلب نفسه بيتغذى من الشرايين التاجية اللي بتطلع من الشريان الأورطي. لو اتسدت → جلطة قلبية. الـ microcirculation = شريين صغير + شعيرات + وريد صغير، وهي المكان اللي بيحصل فيه التبادل الحقيقي مع الأنسجة."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "دم اللثة واللب: اللثة واللب السني مغذّيين من فروع الشريان الفكي العلوي والسفلي. فهم التغذية الدموية بيفسر ليه اللثة بتنزف بسهولة في الالتهاب (احتقان الأوعية)."
     },
     {
      "t": "li",
      "x": "الأدرينالين في التخدير الموضعي: معظم محاليل التخدير فيها مادة قابضة للأوعية (vasoconstrictor) عشان تقلل النزيف وتطوّل مفعول التخدير. ممنوعة أو بحذر مع مرضى الضغط غير المنتظم وأمراض القلب."
     },
     {
      "t": "li",
      "x": "الضغط المرتفع: تغيرات في جدار الأوعية الدقيقة للثة، وزيادة خطر النزيف أثناء الجراحة."
     },
     {
      "t": "li",
      "x": "التئام الجرح بعد الخلع: بيعتمد على تكوين أوعية جديدة (angiogenesis) في النسيج الحبيبي. مريض السكر أو المدخن بيقل عندهم تكوين الأوعية فبيتأخر الشفاء."
     },
     {
      "t": "li",
      "x": "أمراض اللثة والقلب: الالتهاب المزمن في اللثة مرتبط بزيادة علامات الالتهاب العامة، وده موضوع بيتسأل عنه في الامتحانات السريرية."
     },
     {
      "t": "li",
      "x": "تصلب الشرايين (atherosclerosis): ترسب دهون في الطبقة الداخلية للشريان، وده بيضيّق التجويف وبيقلل تدفق الدم؛ سبب أساسي للجلطات."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "الشعيرة الدموية مفيهاش طبقة وسطى ولا عضلة؛ طبقة بطانة واحدة بس."
     },
     {
      "t": "li",
      "x": "الصمامات في الأوردة، ومش في الشرايين."
     },
     {
      "t": "li",
      "x": "الشريان الأسمك جداره مش بالضرورة الأكبر تجويفًا — العكس هو الصحيح."
     },
     {
      "t": "li",
      "x": "الشريين الصغير (arteriole) هو اللي بيتحكم في المقاومة، مش الشعيرة."
     },
     {
      "t": "li",
      "x": "الـ endothelium نسيج طلائي بسيط حرشفي، مش نسيج ضام."
     },
     {
      "t": "li",
      "x": "الشرايين المرنة في القلب الكبير (الأورطي) والشرايين العضلية في الأطراف."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "جهاز دوري",
    "en": "Circulatory system"
   },
   {
    "ar": "بطانة الوعاء",
    "en": "Endothelium"
   },
   {
    "ar": "الطبقة الداخلية",
    "en": "Tunica intima"
   },
   {
    "ar": "الطبقة الوسطى",
    "en": "Tunica media"
   },
   {
    "ar": "الطبقة الخارجية",
    "en": "Tunica externa (adventitia)"
   },
   {
    "ar": "الصفيحة المرنة الداخلية",
    "en": "Internal elastic lamina"
   },
   {
    "ar": "شريان مرن",
    "en": "Elastic artery"
   },
   {
    "ar": "شريان عضلي",
    "en": "Muscular artery"
   },
   {
    "ar": "شريين صغير",
    "en": "Arteriole"
   },
   {
    "ar": "شعيرة دموية",
    "en": "Capillary"
   },
   {
    "ar": "شعيرة مثقبة",
    "en": "Fenestrated capillary"
   },
   {
    "ar": "شعيرة جيبية",
    "en": "Sinusoidal capillary"
   },
   {
    "ar": "وريد",
    "en": "Vein"
   },
   {
    "ar": "صمام وريدي",
    "en": "Venous valve"
   },
   {
    "ar": "شغاف",
    "en": "Endocardium"
   },
   {
    "ar": "عضلة القلب",
    "en": "Myocardium"
   },
   {
    "ar": "نخاب",
    "en": "Epicardium"
   },
   {
    "ar": "تصلب الشرايين",
    "en": "Atherosclerosis"
   }
  ],
  "sources": [
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 20.1 Structure and Function of Blood Vessels",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-1-structure-and-function-of-blood-vessels"
   },
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 19.1 Heart Anatomy",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Blood Vascular System",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK553217/"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Blood_vessels_%28retouched%29_-en.svg/1280px-Blood_vessels_%28retouched%29_-en.svg.png",
    "caption": "مقارنة بين الشريان والوريد والشعيرات في مقطع طولي. الصورة الأصلية إنجليزية (CC BY-SA 3.0) والمفتاح تحت بيترجم عناصرها.",
    "key": [
     {
      "n": 1,
      "ar": "الشريان: بطانة داخلية (Endothelium) وتجويف (Lumen)",
      "en": "Artery: endothelium and lumen"
     },
     {
      "n": 2,
      "ar": "عضلة ملساء سميكة في الطبقة الوسطى",
      "en": "Thick smooth muscle (media)"
     },
     {
      "n": 3,
      "ar": "الصفيحة المرنة الداخلية والخارجية",
      "en": "Internal and external elastic lamina"
     },
     {
      "n": 4,
      "ar": "الطبقة الخارجية (Adventitia)",
      "en": "Adventitia"
     },
     {
      "n": 5,
      "ar": "الشعيرات: طبقة بطانة واحدة على غشاء قاعدي",
      "en": "Capillaries: single endothelium on basement membrane"
     },
     {
      "n": 6,
      "ar": "الوريد: تجويف واسع وصمام",
      "en": "Vein: wide lumen and valve"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "Structure of Blood Vessels | Layers of the Vessel Wall | Blood Vessel Histology",
    "channel": "Byte Size Med",
    "url": "https://www.youtube.com/watch?v=BAo2UqqyL3g"
   },
   {
    "title": "Blood Vessels, Part 1 - Form and Function: Crash Course Anatomy & Physiology #27",
    "channel": "CrashCourse",
    "url": "https://www.youtube.com/watch?v=v43ej5lCeBo"
   }
  ],
  "quiz": [
   {
    "q": "أي وعاء دموي مفيهوش طبقة وسطى (عضلة ملساء)؟",
    "options": [
     "الشريان العضلي",
     "الشعيرة الدموية",
     "الوريد",
     "الشريين الصغير"
    ],
    "answer": 1,
    "why": "الشعيرة عبارة عن طبقة بطانة واحدة على غشاء قاعدي، وسمكها الرقيق ضروري للتبادل. الشريان والوريد والشريين الصغير كلهم فيهم عضلة ملساء.",
    "qEn": "Which vessel has no middle layer of smooth muscle?",
    "optionsEn": ["the muscular artery", "the capillary", "the vein", "the arteriole"],
    "whyEn": "A capillary is one endothelial layer on a basement membrane, and that thin wall is what exchange needs. The artery, the vein and the arteriole all have smooth muscle."
   },
   {
    "q": "الصمامات بتوجد بشكل مميز في:",
    "options": [
     "الشرايين",
     "الأوردة",
     "الشعيرات",
     "الشريينات"
    ],
    "answer": 1,
    "why": "الأوردة فيها صمامات بتمنع رجوع الدم لأن ضغط الدم فيها منخفض، خصوصًا في الأطراف. الشرايين ضغطها عالي فمش محتاجة صمامات.",
    "qEn": "Valves are found characteristically in:",
    "optionsEn": ["arteries", "veins", "capillaries", "arterioles"],
    "whyEn": "Veins have valves that stop the blood running back, because the pressure there is low, especially in the limbs. Arteries run at high pressure and need none."
   },
   {
    "q": "الشعيرات الجيبية (sinusoidal) موجودة في:",
    "options": [
     "العضلات والرئة",
     "الكبد والطحال ونخاع العظم",
     "الجلد",
     "القلب"
    ],
    "answer": 1,
    "why": "الشعيرات الجيبية واسعة وفيها فتحات كبيرة بتسمح بخروج الخلايا نفسها، وده مطلوب في الكبد والطحال ونخاع العظم. المستمرة في الجلد والعضلات، والمثقبة في الكلى والأمعاء.",
    "qEn": "Sinusoidal capillaries are found in:",
    "optionsEn": ["muscle and lung", "the liver, the spleen and the bone marrow", "the skin", "the heart"],
    "whyEn": "Sinusoidal capillaries are wide with large openings that let whole cells out, which the liver, the spleen and the marrow need. Continuous ones are in skin and muscle, fenestrated ones in kidney and intestine."
   },
   {
    "q": "الطبقة اللي بتتحكم في قطر الوعاء الدموي والضغط هي:",
    "options": [
     "البطانة الداخلية",
     "الطبقة الوسطى (media)",
     "الطبقة الخارجية",
     "الغشاء القاعدي"
    ],
    "answer": 1,
    "why": "الطبقة الوسطى فيها العضلة الملساء والألياف المرنة، وهي اللي بتتحكم في القطر والضغط. البطانة للتبادل، والخارجية للتثبيت.",
    "qEn": "The layer that controls the vessel's diameter and the pressure is:",
    "optionsEn": ["the inner lining", "the middle layer (media)", "the outer layer", "the basement membrane"],
    "whyEn": "The media holds the smooth muscle and the elastic fibres, and it is what sets the diameter and the pressure. The lining is for exchange and the outer layer anchors the vessel."
   },
   {
    "q": "الشريين الصغير (arteriole) أهميته الأساسية:",
    "options": [
     "تبادل الغازات",
     "التحكم في مقاومة الطرف وتوزيع الدم",
     "تخزين الدم",
     "إنتاج خلايا الدم"
    ],
    "answer": 1,
    "why": "الأرتيريول هو أصغر شريان وفيه طبقة أو اتنين عضلة ملساء، وبيمثل المقاومة الأساسية في الدورة الدموية، فبيتحكم في توزيع الدم والضغط.",
    "qEn": "The main importance of the arteriole:",
    "optionsEn": ["gas exchange", "controlling peripheral resistance and distributing the blood", "storing blood", "making blood cells"],
    "whyEn": "The arteriole is the smallest artery, with one or two layers of smooth muscle, and it is the main resistance of the circulation, so it sets how the blood is distributed and what the pressure is."
   }
  ]
 },
 "skin": {
  "titleAr": "الجلد",
  "titleEn": "Skin",
  "sections": [
   {
    "ar": "الجلد: أكبر عضو في الجسم",
    "blocks": [
     {
      "t": "p",
      "x": "الجلد (integument) بيغطي الجسم كله ووزنه حوالي 16% من وزن الجسم. وظايفه: حماية من الميكروبات والاحتكاك والأشعة، تنظيم حرارة الجسم، حس (لمس، ضغط، ألم، حرارة)، إفراز العرق والدهون، تخليق فيتامين D بأشعة الشمس، ومناعة (خلايا لانجرهانز)."
     }
    ]
   },
   {
    "ar": "طبقات الجلد التلاتة",
    "blocks": [
     {
      "t": "h",
      "x": "1. البشرة (Epidermis)"
     },
     {
      "t": "p",
      "x": "نسيج طلائي حرشفي طبقي متقرن، وأصلها من الإكتودرم. خلاياها الأساسية كيراتينوسايت، وبتتكون من القاعدة للسطح في طبقات:"
     },
     {
      "t": "table",
      "rows": [
       [
        "الطبقة",
        "الوصف"
       ],
       [
        "القاعدية (Basale)",
        "طبقة واحدة من خلايا مولّدة، فيها الخلايا الجذعية"
       ],
       [
        "الشوكية (Spinosum)",
        "خلايا متعددة الأضلاع مربوطة بديزموسومات"
       ],
       [
        "الحبيبية (Granulosum)",
        "فيها حبيبات كيراتوهيالين، بداية التقرن"
       ],
       [
        "الشفافة (Lucidum)",
        "في الجلد السميك بس (راحة اليد والقدم)"
       ],
       [
        "القرنية (Corneum)",
        "خلايا ميتة مليانة كيراتين، بتتقشر باستمرار"
       ]
      ]
     },
     {
      "t": "p",
      "x": "خلايا تانية في البشرة (مهمة في الامتحان):"
     },
     {
      "t": "li",
      "x": "ميلانوسايت: بتفرز الميلانين اللي بيحمي من الأشعة فوق البنفسجية."
     },
     {
      "t": "li",
      "x": "خلايا لانجرهانز: خلايا مناعية (dendritic) بتعرض الأنتيجينات."
     },
     {
      "t": "li",
      "x": "خلايا ميركل: مستقبلات حسية للضغط الخفيف."
     },
     {
      "t": "p",
      "x": "البشرة عديمة الأوعية، وبتتغذى بالانتشار من الأدمة."
     },
     {
      "t": "h",
      "x": "2. الأدمة (Dermis)"
     },
     {
      "t": "p",
      "x": "نسيج ضام: حلمية (papillary) رخوة تحت البشرة مباشرة، وشبكية (reticular) كثيفة غير منتظمة بألياف كولاجين ومرنة. فيها الأوعية الدموية والأعصاب والغدد وبصيلات الشعر. الألياف المرنة هي اللي بتدّي الجلد مرونته، وقلتها مع العمر = التجاعيد."
     },
     {
      "t": "h",
      "x": "3. النسيج تحت الجلد (Hypodermis / Subcutaneous)"
     },
     {
      "t": "p",
      "x": "نسيج ضام رخو + نسيج دهني. وظيفته تثبيت الجلد بالعضلات والعظام، وعزل حراري، ومخزون طاقة."
     }
    ]
   },
   {
    "ar": "ملحقات الجلد",
    "blocks": [
     {
      "t": "li",
      "x": "بصيلة الشعر (Hair follicle): انغماد من البشرة في الأدمة، وفي قاعدتها الحُلَيمة اللي فيها الأوعية؛ العضلة الناصبة (arrector pili) بتخلي الشعر يقف."
     },
     {
      "t": "li",
      "x": "الغدة الدهنية (Sebaceous gland): بتصب في بصيلة الشعر، وبتفرز الدهن (sebum). نشاطها الزائد مع انسداد القناة = حب الشباب."
     },
     {
      "t": "li",
      "x": "غدة العرق: مفترزة (eccrine) في كل الجلد ووظيفتها تنظيم الحرارة، ومفرزة (apocrine) في الإبط والمنطقة التناسلية."
     },
     {
      "t": "li",
      "x": "الظفر (Nail): صفيحة كيراتينية من خلايا البشرة."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "الفرق بين الجلد والغشاء المخاطي الفموي: الفم مبطن بنسيج طلائي حرشفي طبقي غير متقرن في أغلب مناطق (متقرن في اللثة والحنك الصلب)، وده لأنه مبلل باللعاب فمش محتاج طبقة كيراتين جافة."
     },
     {
      "t": "li",
      "x": "الشفايف: منطقة انتقالية بين الجلد (متقرن) والغشاء المخاطي (غير متقرن)، ورفيعة جدًا — عشان كده بتنزف بسرعة وبتتشقق."
     },
     {
      "t": "li",
      "x": "هربس الشفايف (Herpes labialis): بيثير حويصلات على حدود الشفة على قاعدة جلدية؛ لازم تتشخص وتتعامل بحذر عشان مينتقلش للعين أو للعاملين."
     },
     {
      "t": "li",
      "x": "التهاب زوايا الفم (Angular cheilitis): تشقق والتهاب في زاوية الفم، مرتبط بجفاف الجلد أو عدوى فطرية أو نقص فيتامينات."
     },
     {
      "t": "li",
      "x": "الأدوية والجلد: بعض الحالات الجلدية (زي الصدفية والحساسية الدوائية) بتظهر كالتهاب لثة أو تقرحات فموية، فلازم تسأل عن التاريخ الطبي."
     },
     {
      "t": "li",
      "x": "سرطان الشفة السفلية: التعرض المزمن للشمس بيعمل cheilitis actinica (التهاب شفايف بالشمس) وهي حالة ما قبل سرطانية؛ ولازم تتعلم تفرقها عن التشقق العادي."
     },
     {
      "t": "li",
      "x": "التئام الجروح: بيمر بمراحل: جلطة، التهاب، نسيج حبيبي، إعادة تشكيل. نفس المراحل بتحصل في جرح الخلع داخل الفم."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "البشرة عديمة الأوعية؛ الأوعية في الأدمة."
     },
     {
      "t": "li",
      "x": "طبقة الشفافة (lucidum) موجودة في الجلد السميك بس."
     },
     {
      "t": "li",
      "x": "الميلانين بيتصنع في الميلانوسايت (خلايا البشرة)، مش في خلايا الأدمة."
     },
     {
      "t": "li",
      "x": "النسيج تحت الجلد (hypodermis) مش جزء من الجلد بالتعريف الضيق."
     },
     {
      "t": "li",
      "x": "الغدد الدهنية بتصب في بصيلة الشعر، والعرقية بتفتح على السطح مباشرة."
     },
     {
      "t": "li",
      "x": "الكيراتين مش كولاجين: الكيراتين بروتين داخل الخلايا، والكولاجين بروتين في المادة البينية."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "جلد",
    "en": "Skin"
   },
   {
    "ar": "بشرة",
    "en": "Epidermis"
   },
   {
    "ar": "أدمة",
    "en": "Dermis"
   },
   {
    "ar": "نسيج تحت الجلد",
    "en": "Hypodermis (subcutaneous)"
   },
   {
    "ar": "كيراتينوسايت",
    "en": "Keratinocyte"
   },
   {
    "ar": "الطبقة القاعدية",
    "en": "Stratum basale"
   },
   {
    "ar": "الطبقة الشوكية",
    "en": "Stratum spinosum"
   },
   {
    "ar": "الطبقة الحبيبية",
    "en": "Stratum granulosum"
   },
   {
    "ar": "الطبقة القرنية",
    "en": "Stratum corneum"
   },
   {
    "ar": "ميلانوسايت",
    "en": "Melanocyte"
   },
   {
    "ar": "خلايا لانجرهانز",
    "en": "Langerhans cells"
   },
   {
    "ar": "خلايا ميركل",
    "en": "Merkel cells"
   },
   {
    "ar": "بصيلة الشعر",
    "en": "Hair follicle"
   },
   {
    "ar": "غدة دهنية",
    "en": "Sebaceous gland"
   },
   {
    "ar": "غدة عرق",
    "en": "Sweat gland"
   },
   {
    "ar": "ظفر",
    "en": "Nail"
   }
  ],
  "sources": [
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Skin",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK537325/"
   },
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 5.1 Layers of the Skin",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/5-1-layers-of-the-skin"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Dermis",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK535346/"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Labeled_layers_of_the_skin.jpg/1280px-Labeled_layers_of_the_skin.jpg",
    "caption": "مقطع في الجلد يوضح الطبقات والملحقات. الصورة أصلها إنجليزي (CC0) والمفتاح تحت بيترجم عناصرها للعربي.",
    "key": [
     {
      "n": 1,
      "ar": "البشرة (Epidermis)",
      "en": "Epidermis"
     },
     {
      "n": 2,
      "ar": "الطبقة الحلمية من الأدمة",
      "en": "Papillary layer"
     },
     {
      "n": 3,
      "ar": "الطبقة الشبكية من الأدمة",
      "en": "Reticular layer"
     },
     {
      "n": 4,
      "ar": "النسيج تحت الجلد",
      "en": "Subcutaneous tissue"
     },
     {
      "n": 5,
      "ar": "غدة دهنية",
      "en": "Sebaceous gland"
     },
     {
      "n": 6,
      "ar": "بصيلة شعر",
      "en": "Hair follicle"
     },
     {
      "n": 7,
      "ar": "غدة عرق",
      "en": "Sweat gland"
     },
     {
      "n": 8,
      "ar": "وعاء دموي في الأدمة",
      "en": "Blood vessel"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "Histology of the Skin",
    "channel": "PathologyNOW",
    "url": "https://www.youtube.com/watch?v=acXjaANVK4M"
   },
   {
    "title": "The Integumentary System, Part 1 - Skin Deep: Crash Course Anatomy & Physiology #6",
    "channel": "CrashCourse",
    "url": "https://www.youtube.com/watch?v=Orumw-PyNjw"
   }
  ],
  "quiz": [
   {
    "q": "البشرة بتتغذى إزاي وهي عديمة الأوعية؟",
    "options": [
     "شعيرات دموية بين خلاياها",
     "بالانتشار من الأدمة",
     "من الغدد الدهنية",
     "عن طريق بصيلة الشعر"
    ],
    "answer": 1,
    "why": "البشرة مفيش فيها أوعية، والغذاء والأكسجين بيوصلوا بالانتشار من الأوعية في الأدمة اللي تحتها. وده سبب إن الجروح السطحية بتلتئم أسرع.",
    "qEn": "How is the epidermis fed, having no vessels?",
    "optionsEn": ["capillaries between its cells", "by diffusion from the dermis", "from the sebaceous glands", "through the hair follicle"],
    "whyEn": "The epidermis has no vessels; food and oxygen arrive by diffusion from the vessels of the dermis beneath it, which is why surface wounds heal faster."
   },
   {
    "q": "الخلايا اللي بتفرز الميلانين:",
    "options": [
     "الكيراتينوسايت",
     "الميلانوسايت",
     "خلايا لانجرهانز",
     "خلايا ميركل"
    ],
    "answer": 1,
    "why": "الميلانوسايت في الطبقة القاعدية للبشرة وبتفرز الميلانين اللي بيحمي من الأشعة فوق البنفسجية. لانجرهانز مناعية، وميركل حسية.",
    "qEn": "The cells that secrete melanin:",
    "optionsEn": ["the keratinocytes", "the melanocytes", "the Langerhans cells", "the Merkel cells"],
    "whyEn": "The melanocyte sits in the basal layer of the epidermis and secretes melanin, which protects against ultraviolet. The Langerhans cells are immune and the Merkel cells are sensory."
   },
   {
    "q": "أي طبقة من البشرة موجودة في الجلد السميك بس؟",
    "options": [
     "القاعدية",
     "الشوكية",
     "الشفافة (lucidum)",
     "القرنية"
    ],
    "answer": 2,
    "why": "طبقة الشفافة موجودة في الجلد السميك (راحة اليد وأخمص القدم) بس، وبتكون واضحة في مقاطع الجلد السميك. باقي الطبقات موجودة في كل أنواع الجلد.",
    "qEn": "Which layer of the epidermis is only in thick skin?",
    "optionsEn": ["the basal", "the spinous", "the lucid layer", "the horny layer"],
    "whyEn": "The lucid layer is only in thick skin, the palm and the sole, and it shows clearly in sections of thick skin. The other layers are in every kind of skin."
   },
   {
    "q": "الغدد الدهنية بتصب في:",
    "options": [
     "سطح الجلد مباشرة",
     "بصيلة الشعر",
     "الأدمة الشبكية",
     "الأوعية الليمفاوية"
    ],
    "answer": 1,
    "why": "الغدة الدهنية بتصب في بصيلة الشعر، وده سبب ارتباط حب الشباب بالبصيلات. غدد العرق المفترزة هي اللي بتفتح على السطح مباشرة.",
    "qEn": "Sebaceous glands empty into:",
    "optionsEn": ["the skin surface directly", "the hair follicle", "the reticular dermis", "the lymph vessels"],
    "whyEn": "The sebaceous gland empties into the hair follicle, which is why acne goes with the follicles. It is the eccrine sweat glands that open straight onto the surface."
   },
   {
    "q": "النسيج اللي بيدّي الجلد مرونته ورجوعه لشكله:",
    "options": [
     "ألياف الكولاجين في الأدمة",
     "الألياف المرنة في الأدمة",
     "طبقة الكيراتين",
     "النسيج الدهني تحت الجلد"
    ],
    "answer": 1,
    "why": "الألياف المرنة (elastin) هي اللي بترجع الجلد لشكله بعد الشد، وقلتها مع العمر بتسبب التجاعيد. الكولاجين بيدّي قوة ومقاومة للشد بس مش مرونة.",
    "qEn": "What gives the skin its elasticity and its return to shape:",
    "optionsEn": ["the collagen fibres of the dermis", "the elastic fibres of the dermis", "the keratin layer", "the fat under the skin"],
    "whyEn": "The elastic fibres bring the skin back after it is stretched, and their loss with age causes wrinkles. Collagen gives strength and resistance to pull, but not elasticity."
   }
  ]
 },
 "lymphatic": {
  "titleAr": "الجهاز اللمفاوي",
  "titleEn": "Lymphatic System",
  "sections": [
   {
    "ar": "ليه فيه جهاز لمفاوي؟",
    "blocks": [
     {
      "t": "p",
      "x": "الدم بيطلع سائل من الشعيرات للأنسجة (سائل بين الخلايا) عشان يغذيها. معظمه بيرجع للشعيرات، لكن جزء بيفضل في الأنسجة. الجهاز اللمفاوي وظيفته يرجّع الجزء ده للدم، ويمتص الدهون من الأمعاء، ويشتغل كخط دفاع مناعي."
     }
    ]
   },
   {
    "ar": "الوظايف التلاتة الأساسية",
    "blocks": [
     {
      "t": "li",
      "x": "إرجاع السائل الزائد للدم (fluid balance) — لو وقف بيحصل تورم (edema)."
     },
     {
      "t": "li",
      "x": "امتصاص الدهون في الأمعاء الدقيقة عن طريق أوعية لمفاوية خاصة اسمها lacteals، واللمف اللي بيطلع منها لونه أبيض لبني اسمه chyle."
     },
     {
      "t": "li",
      "x": "المناعة: اللمف بيتفلتر في العقد الليمفاوية اللي فيها ليمفاويات وماكروفاجات، فبتشيل الميكروبات والخلايا الميتة."
     }
    ]
   },
   {
    "ar": "الأوعية اللمفاوية",
    "blocks": [
     {
      "t": "li",
      "x": "الشعيرات اللمفاوية: بتبدأ مقفولة (blind-ended) في الأنسجة، وجدرها أرق وأكثر نفاذية من الشعيرات الدموية، وبتبدأ في الأنسجة زي الغشاء المخاطي والجلد."
     },
     {
      "t": "li",
      "x": "الأوعية بتتجمع في أوعية أكبر، وبتعدي على عقد ليمفاوية، وبعدين جذوع (trunks)، وبعدين قناتين كبيرتين:"
     },
     {
      "t": "li",
      "x": "القناة الصدرية (Thoracic duct): بتجمع أغلب الجسم (الأطراف السفلية والبطن والصدر والذراع الشمال)، وبتصب في الوريد تحت الترقوة الشمال."
     },
     {
      "t": "li",
      "x": "القناة اللمفاوية اليمنى: بتجمع الناحية اليمنى من الراس والصدر والذراع اليمين بس."
     },
     {
      "t": "li",
      "x": "اللمف بيتحرك بضغط الأنسجة والعضلات والصمامات، مفيش مضخة زي القلب."
     }
    ]
   },
   {
    "ar": "العقدة الليمفاوية (Lymph Node)",
    "blocks": [
     {
      "t": "p",
      "x": "تركيبها مهم جدًا في الامتحان:"
     },
     {
      "t": "li",
      "x": "الكبسولة (Capsule): نسيج ضام كثيف حوالين العقدة، وبيتداخل جواها كترابيق (trabeculae)."
     },
     {
      "t": "li",
      "x": "القشرة (Cortex): فيها حويصلات ليمفاوية (follicles) فيها مراكز متماثلة (germinal centers) — مكان تكاثر خلايا B."
     },
     {
      "t": "li",
      "x": "المنطقة حول القشرة (Paracortex): غنية بخلايا T."
     },
     {
      "t": "li",
      "x": "النخاع (Medulla): حبال ليمفاوية وجيوب فيها ماكروفاجات."
     },
     {
      "t": "li",
      "x": "المنطقة السفلية (Hilum): مكان دخول الشريان وخروج الوريد والأوعية اللمفاوية الصادرة."
     },
     {
      "t": "li",
      "x": "الجيوب (Sinuses): مسار اللمف جوه العقدة، وفيها خلايا بلعمية بتفلتر."
     }
    ]
   },
   {
    "ar": "أعضاء ليمفاوية تانية",
    "blocks": [
     {
      "t": "li",
      "x": "الطحال (Spleen): بيفلتر الدم نفسه (مش اللمف)، وبيشيل كريات الدم الحمرا القديمة، وبيدخل في المناعة ضد ميكروبات الدم."
     },
     {
      "t": "li",
      "x": "الغدة الزعترية (Thymus): مكان نضوج خلايا T، وحجمها بيقل بعد البلوغ."
     },
     {
      "t": "li",
      "x": "اللوزتان (Tonsils): نسيج ليمفاوي تحت الظهارة في الفم والبلعوم، من غير كبسولة كاملة."
     },
     {
      "t": "li",
      "x": "حلق والداير (Waldeyer's ring): حلقة من النسيج الليمفاوي حوالين البلعوم تشمل اللوزتين الحنكيتين واللسانيتين والبلعومية والأنبوبية."
     },
     {
      "t": "li",
      "x": "النسيج الليمفاوي المرتبط بالأغشية المخاطية (MALT): زي Peyer's patches في الأمعاء."
     }
    ]
   },
   {
    "ar": "الأهمية عندك كطالب أسنان",
    "blocks": [
     {
      "t": "li",
      "x": "التهاب اللوزتين (Tonsillitis): اللوز الحنكية هي الأكثر إصابة، وممكن تتضخم وتسد المجرى الهوائي، أو تتقيح (quinsy). استئصالها شائع."
     },
     {
      "t": "li",
      "x": "انتشار أورام الفم: سرطان اللسان أو اللثة بينتشر أول حاجة للعقد الليمفاوية في الرقبة (cervical lymph nodes) بترتيب مستويات I–V. عشان كده فحص الرقبة جزء أساسي من فحص أي مريض بأورام فم."
     },
     {
      "t": "li",
      "x": "الخزعة الليمفاوية الحارسة (sentinel lymph node): أول عقدة بيوصلها اللمف من الورم، بتتفحص لتحديد مرحلة المرض."
     },
     {
      "t": "li",
      "x": "تضخم العقد الليمفاوية (lymphadenopathy): ممكن يكون بسبب التهاب سني أو لثة أو التهاب لوزتين، أو ورم. أي تضخم مستمر لازم يتقيّم."
     },
     {
      "t": "li",
      "x": "انتشار العدوى من الأسنان: خراج سني ممكن يمتد للمسافات الليمفاوية والعقد في الرقبة، ولو أهمل ممكن يوصل لالتهاب النسيج الخلوي (cellulitis) أو مشكلة في المجرى الهوائي."
     },
     {
      "t": "li",
      "x": "التهاب اللثة المزمن: بيعمل تحفيز مستمر للعقد الليمفاوية في الرقبة، وممكن تلاقي تضخم بسيط في الفحص."
     },
     {
      "t": "li",
      "x": "اللمف والشفاء: الأوعية اللمفاوية الجديدة (lymphangiogenesis) جزء من التئام جرح الخلع والالتهاب."
     }
    ]
   },
   {
    "ar": "أخطاء شائعة في الامتحان",
    "blocks": [
     {
      "t": "li",
      "x": "الطحال بيفلتر الدم، والعقد الليمفاوية بتفلتر اللمف."
     },
     {
      "t": "li",
      "x": "الشعيرات اللمفاوية بتبدأ مقفولة، والشعيرات الدموية بتبدأ من شريين صغير (arteriole) وتنتهي في وريد."
     },
     {
      "t": "li",
      "x": "القناة الصدرية بتجمع أغلب الجسم، والقناة اليمنى بتجمع الربع العلوي اليمين بس."
     },
     {
      "t": "li",
      "x": "الغدة الزعترية مسؤولة عن نضوج خلايا T، ونخاع العظم عن خلايا B."
     },
     {
      "t": "li",
      "x": "الجهاز اللمفاوي مفيهوش مضخة؛ الحركة بضغط العضلات والأنسجة والصمامات."
     },
     {
      "t": "li",
      "x": "اللوزتين نسيج ليمفاوي من غير كبسولة كاملة، على عكس العقدة الليمفاوية."
     }
    ]
   }
  ],
  "terms": [
   {
    "ar": "جهاز لمفاوي",
    "en": "Lymphatic system"
   },
   {
    "ar": "لمف",
    "en": "Lymph"
   },
   {
    "ar": "شعيرة لمفاوية",
    "en": "Lymphatic capillary"
   },
   {
    "ar": "عقدة ليمفاوية",
    "en": "Lymph node"
   },
   {
    "ar": "حويصلة ليمفاوية",
    "en": "Lymphoid follicle"
   },
   {
    "ar": "مركز متماثل (تكاثري)",
    "en": "Germinal center"
   },
   {
    "ar": "القناة الصدرية",
    "en": "Thoracic duct"
   },
   {
    "ar": "الطحال",
    "en": "Spleen"
   },
   {
    "ar": "الغدة الزعترية",
    "en": "Thymus"
   },
   {
    "ar": "اللوزتان الحنكيتان",
    "en": "Palatine tonsils"
   },
   {
    "ar": "حلقة والداير",
    "en": "Waldeyer's ring"
   },
   {
    "ar": "نسيج ليمفاوي مرتبط بالأغشية المخاطية",
    "en": "MALT"
   },
   {
    "ar": "عقدة ليمفاوية حارسة",
    "en": "Sentinel lymph node"
   },
   {
    "ar": "تضخم العقد الليمفاوية",
    "en": "Lymphadenopathy"
   }
  ],
  "sources": [
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 21.1 Anatomy of the Lymphatic and Immune Systems",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/21-1-anatomy-of-the-lymphatic-and-immune-systems"
   },
   {
    "title": "OpenStax, Anatomy and Physiology 2e — 21.2 Barrier Defenses and the Innate Immune Response",
    "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/21-2-barrier-defenses-and-the-innate-immune-response"
   },
   {
    "title": "StatPearls (NCBI Bookshelf) — Histology, Lymphoid Tissue",
    "url": "https://www.ncbi.nlm.nih.gov/books/NBK537300/"
   }
  ],
  "figures": [
   {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Anatomy_of_the_lymphatic_system.jpg/1280px-Anatomy_of_the_lymphatic_system.jpg",
    "caption": "توزيع الجهاز اللمفاوي في الجسم: الأعضاء والأوعية والعقد. الصورة أصلها إنجليزي (CC BY-SA 4.0) والمفتاح تحت بيترجم عناصرها.",
    "key": [
     {
      "n": 1,
      "ar": "اللوزتان والزوائد الأنفية (Tonsils & Adenoids)",
      "en": "Tonsils and adenoids"
     },
     {
      "n": 2,
      "ar": "العقد الليمفاوية الرقبية",
      "en": "Cervical nodes"
     },
     {
      "n": 3,
      "ar": "الغدة الزعترية",
      "en": "Thymus"
     },
     {
      "n": 4,
      "ar": "القناة الصدرية",
      "en": "Thoracic duct"
     },
     {
      "n": 5,
      "ar": "الطحال",
      "en": "Spleen"
     },
     {
      "n": 6,
      "ar": "عقد ليمفاوية في الإبط",
      "en": "Axillary nodes"
     },
     {
      "n": 7,
      "ar": "لطخات باير في الأمعاء (نسيج ليمفاوي)",
      "en": "Peyer's patches"
     },
     {
      "n": 8,
      "ar": "العقد الليمفاوية الأربية",
      "en": "Inguinal nodes"
     },
     {
      "n": 9,
      "ar": "نخاع العظم",
      "en": "Bone marrow"
     }
    ]
   }
  ],
  "videos": [
   {
    "title": "Understanding Lymphatic Organs: Tonsils, Lymph Nodes, and the Spleen",
    "channel": "Human Anatomy Brad",
    "url": "https://www.youtube.com/watch?v=iMIn449YuvM"
   },
   {
    "title": "The Lymphatic System and Lymphoid Organs | Chapter 20 - Human Anatomy & Physiology",
    "channel": "Last Minute Lecture",
    "url": "https://www.youtube.com/watch?v=vVhsjLPfgmA"
   }
  ],
  "quiz": [
   {
    "q": "الطحال بيفلتر:",
    "options": [
     "اللمف",
     "الدم",
     "الهواء",
     "اللعاب"
    ],
    "answer": 1,
    "why": "الطحال عضو ليمفاوي بيفلتر الدم نفسه ويشيل كريات الدم الحمرا القديمة. العقد الليمفاوية هي اللي بتفلتر اللمف.",
    "qEn": "The spleen filters:",
    "optionsEn": ["lymph", "blood", "air", "saliva"],
    "whyEn": "The spleen is a lymphoid organ that filters the blood itself and removes old red cells. The lymph nodes are what filter lymph."
   },
   {
    "q": "الشعيرات اللمفاوية بتتميز بأنها:",
    "options": [
     "بتنتهي في وريد مباشرة",
     "بتبدأ مقفولة وأكثر نفاذية",
     "أسمك من الشعيرات الدموية",
     "فيها عضلة ملساء سميكة"
    ],
    "answer": 1,
    "why": "الشعيرات اللمفاوية بتبدأ مقفولة في الأنسجة وجدرها أكثر نفاذية، وده اللي يسمح بسحب السائل الزائد والبروتينات.",
    "qEn": "Lymph capillaries are distinctive in that they:",
    "optionsEn": ["end straight into a vein", "begin closed and are more permeable", "are thicker than blood capillaries", "have a thick smooth muscle layer"],
    "whyEn": "Lymph capillaries begin closed in the tissues and their walls are more permeable, which is what lets them draw off the extra fluid and protein."
   },
   {
    "q": "القناة الصدرية بتجمع اللمف من:",
    "options": [
     "الربع العلوي الأيمن فقط",
     "أغلب أجزاء الجسم",
     "الراس بس",
     "الأمعاء بس"
    ],
    "answer": 1,
    "why": "القناة الصدرية تجمع من الأطراف السفلية والبطن والصدر والذراع الشمال، أما الربع العلوي الأيمن فبيتجمع في القناة اللمفاوية اليمنى.",
    "qEn": "The thoracic duct collects lymph from:",
    "optionsEn": ["the right upper quarter only", "most of the body", "the head only", "the intestine only"],
    "whyEn": "The thoracic duct collects from the lower limbs, the abdomen, the chest and the left arm, while the right upper quarter drains into the right lymphatic duct."
   },
   {
    "q": "المنطقة اللي فيها خلايا T بكثرة في العقدة الليمفاوية:",
    "options": [
     "القشرة (حويصلات B)",
     "المنطقة حول القشرة (paracortex)",
     "النخاع",
     "الكبسولة"
    ],
    "answer": 1,
    "why": "حويصلات القشرة فيها خلايا B ومراكز تكاثر، والمنطقة حول القشرة غنية بخلايا T، والنخاع فيه حبال وجيوب فيها بلاعم.",
    "qEn": "The region of the lymph node that is rich in T cells:",
    "optionsEn": ["the cortex, with the B follicles", "the paracortex", "the medulla", "the capsule"],
    "whyEn": "The cortical follicles hold B cells and germinal centres, the paracortex is rich in T cells, and the medulla has cords and sinuses with macrophages."
   },
   {
    "q": "أهمية العقد الليمفاوية في الرقبة عند مريض سرطان الفم:",
    "options": [
     "بتدعم الأسنان",
     "بتحدد انتشار الورم ومرحلته",
     "بتفرز اللعاب",
     "بتخزن الكالسيوم"
    ],
    "answer": 1,
    "why": "أورام الفم بينتشر أولًا للعقد الرقبية، وفحصها وخزعتها الحارسة بيحددوا مرحلة المرض وخطة العلاج، وعشان كده فحص الرقبة أساسي.",
    "qEn": "Why the neck nodes matter in a patient with cancer of the mouth:",
    "optionsEn": ["they support the teeth", "they show how far the tumour has spread and its stage", "they secrete saliva", "they store calcium"],
    "whyEn": "Tumours of the mouth spread first to the neck nodes, and examining them and taking a sentinel node biopsy sets the stage of the disease and the plan of treatment, which is why the neck examination is basic."
   }
  ]
 }
};
