"""English subject, chapter five: book unit five — dentistry in Ancient Egypt, and the future tenses.

Everything here comes from the official unit: the Egyptian origins, the paste recipe, bridges,
attrition, Hesy-Re, and the four future forms. Nothing outside the course text goes in.
"""
import json

AR = [
 ("ليه الكلام ده مهم؟", [
  "الوحدة دي بتحكي بداية المهنة اللي إنت داخل عليها: طب الأسنان في مصر القديمة، من أقدم إشارات لتركيب أسنان بديلة، لمعجون من ملح صخري وزهرة سوسن وفلفل ونعناع، لجسور أسنان، لطبيب اسمه معروف في التاريخ.",
  "والجزء اللغوي هو الأزمنة المستقبلة الأربعة: will، وwill be + ing، وwill have + التصريف التالت، وwill have been + ing. الأربعة عن المستقبل، واللي بيفرّقهم علاقة الفعل بنقطة في المستقبل.",
  "الماضي والحاضر والمستقبل بيتقابلو في جملة واحدة عن المهنة: Dentistry began in Egypt, it is changing now, and it will change again.",
 ]),
 ("الكلام ده بيطلب منك إيه", [
  "تطلع من الوحدة عارف ثلاث حاجات عن مصر القديمة (بدايات التركيب، أدوات التنظيف، والدليل الأثري)، وعارف اسم أقدم طبيب أسنان معروف، وقادر تتكلم عن المستقبل بالأربع صيغ.",
  "والأسئلة في الآخر على الاتنين: حقيقة تاريخية، وزمن جملة.",
 ]),
 ("بدايات طب الأسنان في مصر", [
  "الوحدة بتقول إن العناية الأساسية بالأسنان كانت موجودة في مصر القديمة، وإن فيه ادعاءات إن أقدم أمثلة طب الأسنان ترجع لحد 7500 قبل الميلاد، لما المصريين استخدموا أسنان بديلة مكان الأسنان المفقودة.",
  "كلمة «ادعاءات» هنا مهمة: ده تاريخ قديم والدليل أثري، فالوحدة نفسها بتقدمه كادعاء مش كحقيقة مؤكدة. والطالب اللي بيكتب «أول طب أسنان في التاريخ» من غير التحفظ ده بيبالغ.",
  "أقدم الإشارات ترجع لـ7500 قبل الميلاد، والوحدة بتقدمها كادعاء.",
 ]),
 ("معجون الأسنان المصري", [
  "المصريون القدماء، وخصوصًا الفراعنة والأغنياء، كانوا بيهتموا بالنظافة وصحة الفم، وجرّبوا شكل مبكر من معجون الأسنان: ملح صخري، وزهرة سوسن مجففة، وفلفل، ونعناع، بيتطحنوا بودرة ناعمة أو معجون ويتخلطوا بقليل من الماء.",
  "الملاحظة العملية: المكونات دي كاشطة ومطهّرة أكتر منها منظفة بالمعنى الحديث، لكنها بتوريك إن الفكرة نفسها قديمة جدًا.",
  "ملح وزهرة سوسن وفلفل ونعناع: أقدم تركيبة معجون في الوحدة.",
 ]),
 ("الجسور والأسنان البديلة", [
  "المصريون القدماء بيتحسب لهم تطوير واستخدام بعض من أقدم جسور الأسنان، اللي كانت بتعوّض الأسنان اللي بتضيع. وفيه كمان استخدام لأسنان بديلة بدل المفقودة.",
  "ودي بداية فكرة التعويض: مش بس علاج الألم، لكن رجوع الشكل والوظيفة. وهي نفس الفكرة اللي بتكمل بعد آلاف السنين في التاج والزرع اللي في الوحدة اللي فاتت.",
  "الجسور والأسنان البديلة: أقدم شكل من التعويض.",
 ]),
 ("التآكل: مشكلة مصر القديمة", [
  "أشهر مشكلة سنية في مصر القديمة كانت التآكل (attrition)، وسببه طبيعة الأكل الخشن اللي كان فيه حبيبات رمل ومواد صلبة. وعلماء الآثار لقوا جماجم وفكوك في المدافن فيها علامات تآكل شديد.",
  "الفرق المهم: التآكل ده ميكانيكي (احتكاك)، مش التسوس ولا التآكل الحمضي (erosion) اللي اتكلمنا عنه في وحدة تانية. السبب هنا حبيبات صلبة في الأكل.",
  "attrition = احتكاك ميكانيكي بالأكل الخشن، مش حمض ولا بكتيريا.",
 ]),
 ("معرفناش منين؟ الدليل", [
  "الدليل جاي من ترجمة النقوش الهيروغليفية اللي اتلقت في المقابر، ومن الفكوك والجماجم نفسها. يعني المصدر مش حكاية، هو نقش وأثر.",
  "وده اللي بيخلي طب الأسنان المصري القديم مادة بتتدرس: عندنا اسم، وعندنا أداة، وعندنا نص.",
  "الدليل نقش وأثر، مش رواية.",
 ]),
 ("أقدم طبيب أسنان معروف", [
  "الوحدة بتقول إن حسي رع (Hesy-Re) بيتحسب غالبًا أقدم طبيب أسنان معروف. كان موظف مصري كبير، وعاش في عصر الأسرة التالتة تقريبًا، وكان بيخدم الفرعون والعمال اللي بنوا الأهرامات.",
  "والنقش اللي بيوصفه فيه لقب «الأكبر بين اللي بيتعاملوا مع الأسنان». والمكانة دي بتوريك إن المهنة كانت محترمة في المجتمع المصري القديم مش حرفة صغيرة.",
  "حسي رع: أقدم اسم معروف، ولقبه «الأكبر بين اللي بيتعاملوا مع الأسنان».",
 ]),
 ("المستقبل البسيط", [
  "المستقبل البسيط = will + الفعل الأساسي، وبيوصف قرار أو توقع أو وعد: I will visit my uncle tomorrow. و«going to» بتستعمل للنية اللي اتقررت قبل الكلام.",
  "الفرق العملي: will قرار لحظي أو توقع، وgoing to خطة موجودة بالفعل. والاتنين مستقبل بسيط في المعنى.",
  "will للقرار والتوقع، going to للخطة.",
 ]),
 ("المستقبل المستمر", [
  "المستقبل المستمر = will be + الفعل + ing، وبيوصف فعل هيبقى شغال في لحظة معينة في المستقبل: At 10 a.m. tomorrow, the dentist will be taking the impression.",
  "استخدامه العملي في العيادة إنه بيوصف إجراء جاري في وقت متفق عليه، مش وعد إنه هيحصل.",
  "will be + ing = شغال في لحظة مستقبلية.",
 ]),
 ("المستقبل التام والتام المستمر", [
  "المستقبل التام = will have + التصريف التالت، وبيوصف فعل هيخلص قبل نقطة في المستقبل: By next month, the patient will have finished the implant course.",
  "والمستقبل التام المستمر = will have been + الفعل + ing، وبيوصف فعل هيكون شغال لفترة لحد نقطة في المستقبل: By June, she will have been wearing the aligners for a year.",
  "التام بيقول «هيخلص قبل»، والتام المستمر بيقول «هيكون شغال لحد».",
 ]),
 ("أخطاء شائعة في المستقبل", [
  "أشهر خطأ: will مع if في الشرط (If it will rain) — الشرط بياخد حاضر بسيط والتاني بياخد will. والتاني: will + ing من غير be (will taking).",
  "والتالت: استخدام المستقبل في جملة زمنية بعد when أو until، والصح إن الجملة الزمنية بتاخد حاضر: When the crown is ready, we will fit it.",
  "بعد if وwhen وuntil: حاضر مش مستقبل.",
 ]),
]

EN = [
 ("Why this matters", [
  "This unit tells the beginning of the profession you are entering: dentistry in Ancient Egypt, from the earliest indications of replacement teeth, to a paste of rock salt, dried iris, pepper and mint, to dental bridges, to a dentist whose name is known.",
  "The language part is the four future forms: will, will be with ing, will have with the third form, and will have been with ing. All four speak about the future, and what separates them is how the action relates to a point in it.",
  "Past, present and future meet in one sentence about the profession: Dentistry began in Egypt, it is changing now, and it will change again.",
 ]),
 ("What this lecture asks of you", [
  "By the end you should know three things about Ancient Egypt, the beginnings of replacement, the cleaning paste and the archaeological evidence, you should know the name of the earliest known dentist, and you should be able to speak about the future in the four forms.",
  "The questions at the end test both: a historical fact, and the tense of a sentence.",
 ]),
 ("The beginnings of dentistry in Egypt", [
  "The unit states that basic dental care was practised in Ancient Egypt, and that some claims trace the earliest examples of dentistry as far back as 7500 BC, when Egyptians used replacement teeth for missing ones.",
  "The word claims matters here: this is ancient history and the evidence is archaeological, so the unit presents it as a claim rather than a settled fact. Writing that it was the first dentistry in history without that qualifier overstates it.",
  "The earliest indications go back to 7500 BC, and the unit presents them as a claim.",
 ]),
 ("The Egyptian toothpaste", [
  "The ancient Egyptians, especially the pharaohs and the wealthy, valued cleanliness and oral health, and experimented with an early toothpaste: rock salt, dried iris flowers, pepper and mint, crushed into a fine powder or paste and mixed with a little water.",
  "The practical note is that these ingredients are abrasive and antiseptic rather than cleaning in the modern sense, but they show how old the idea itself is.",
  "Salt, iris, pepper and mint: the oldest paste in the unit.",
 ]),
 ("Bridges and replacement teeth", [
  "The ancient Egyptians are credited with developing and using some of the earliest dental bridges, which replaced teeth that had been lost, and with using replacement teeth for missing ones.",
  "That is the beginning of the idea of replacement: not only treating pain, but restoring form and function, the same idea that continues thousands of years later in the crown and the implant of the previous unit.",
  "Bridges and replacement teeth are the oldest form of restoration.",
 ]),
 ("Attrition: the Egyptian problem", [
  "The most common dental problem in Ancient Egypt was attrition, caused by the abrasive nature of the diet, which could contain particles of sand and other hard material. Archaeologists have found skulls and jaws in tombs showing severe tooth wear.",
  "The distinction that matters is that attrition here is mechanical wear from friction, not caries and not acid erosion: the cause is hard particles in food.",
  "Attrition is mechanical wear from coarse food, not acid and not bacteria.",
 ]),
 ("How we know: the evidence", [
  "The evidence comes from translations of hieroglyphic inscriptions found in tombs, and from the jaws and skulls themselves. The source is an inscription and a specimen, not a story.",
  "That is what makes Ancient Egyptian dentistry a subject of study: there is a name, an instrument, and a text.",
  "The evidence is an inscription and a specimen, not a narrative.",
 ]),
 ("The earliest known dentist", [
  "The unit states that Hesy-Re is often considered the earliest known dentist. He was a senior Egyptian official who lived around the Third Dynasty and served the pharaoh and the workers who built the pyramids.",
  "The inscription describing him carries the title the greatest of those who deal with teeth, and that standing shows the profession was respected in Egyptian society rather than a minor trade.",
  "Hesy-Re is the earliest known name, and his title is the greatest of those who deal with teeth.",
 ]),
 ("The simple future", [
  "The simple future is will plus the base verb, and it describes a decision, a prediction or a promise: I will visit my uncle tomorrow. Going to is used for an intention already decided.",
  "The practical difference is that will is a decision made now or a prediction, while going to is an existing plan, and both are simple future in meaning.",
  "Will for a decision or prediction, going to for a plan.",
 ]),
 ("The future continuous", [
  "The future continuous is will be plus the verb plus ing, and it describes an action that will be in progress at a particular future moment: At 10 a.m. tomorrow, the dentist will be taking the impression.",
  "Its practical use in the clinic is to describe a procedure running at an agreed time, not to promise that it will happen.",
  "Will be with ing is what will be running at a future moment.",
 ]),
 ("The future perfect and future perfect continuous", [
  "The future perfect is will have plus the third form, and it describes an action that will be finished before a future point: By next month, the patient will have finished the implant course.",
  "The future perfect continuous is will have been plus the verb plus ing, and it describes an action running for a period up to a future point: By June, she will have been wearing the aligners for a year.",
  "The perfect says will have finished before, and the perfect continuous says will have been running until.",
 ]),
 ("Common mistakes with the future", [
  "The most common error is will inside an if clause (If it will rain): the condition takes the present simple and the other clause takes will. The second is will with ing and no be (will taking).",
  "The third is the future inside a time clause after when or until, where the correct form is the present: When the crown is ready, we will fit it.",
  "After if, when and until, use the present, not the future.",
 ]),
]

QUIZ = [
 {"q": "أقدم إشارات طب الأسنان في مصر القديمة بترجع لحد إمتى حسب الوحدة؟",
  "options": ["7500 قبل الميلاد", "3000 قبل الميلاد", "1000 قبل الميلاد", "500 ميلادي"],
  "answer": 0,
  "why": "الوحدة بتقول إن فيه ادعاءات إن أقدم أمثلة طب الأسنان ترجع لـ7500 قبل الميلاد، وبتقدمها كادعاء مش حقيقة مؤكدة."},
 {"q": "معجون الأسنان المصري القديم كان فيه إيه؟",
  "options": ["ملح صخري وزهرة سوسن مجففة وفلفل ونعناع", "صابون وماء ورد", "فحم وحليب", "عسل وليمون"],
  "answer": 0,
  "why": "التركيبة المذكورة في الوحدة: ملح صخري، زهرة سوسن مجففة، فلفل، نعناع، بتتطحن وتتخلط بقليل من مية."},
 {"q": "أشهر مشكلة سنية في مصر القديمة كانت إيه؟",
  "options": ["التآكل (attrition) بسبب أكل خشن فيه رمل", "التسوس بسبب السكر", "التآكل الحمضي من المشروبات", "التهاب اللثة من التدخين"],
  "answer": 0,
  "why": "الوحدة بتقول attrition، وسببه طبيعة الأكل الخشن اللي فيه حبيبات رمل ومواد صلبة؛ ده تآكل ميكانيكي مش حمضي."},
 {"q": "مين أقدم طبيب أسنان معروف في الوحدة؟",
  "options": ["حسي رع (Hesy-Re)", "أبقراط", "ابن سينا", "هيرودوت"],
  "answer": 0,
  "why": "الوحدة بتقول إن حسي رع بيتحسب غالبًا أقدم طبيب أسنان معروف، ولقبه «الأكبر بين اللي بيتعاملوا مع الأسنان»."},
 {"q": "في جملة «By next month, the patient will have finished the implant course»، الزمن بيقول إيه؟",
  "options": ["الفعل هيخلص قبل نقطة في المستقبل (مستقبل تام)", "الفعل هيكون شغال في لحظة مستقبلية", "قرار اتاخد دلوقتي", "خطة موجودة بالفعل"],
  "answer": 0,
  "why": "will have + التصريف التالت = مستقبل تام، وبيوصف فعل هيخلص قبل نقطة في المستقبل (by next month)."},
 {"q": "أي جملة صح؟",
  "options": ["If it will rain, we will cancel the appointment.", "If it rains, we will cancel the appointment.", "When the crown will be ready, we fit it.", "The dentist will taking the impression."],
  "answer": 1,
  "why": "بعد if وwhen بنستخدم الحاضر مش المستقبل، وwill بيجي في الجملة التانية؛ وwill be + ing لازم يكون فيها be."},
]

TERMS = [
 ("مصر القديمة", "Ancient Egypt"),
 ("الفراعنة", "The pharaohs"),
 ("حسي رع", "Hesy-Re"),
 ("النقوش الهيروغليفية", "Hieroglyphic inscriptions"),
 ("جسر الأسنان", "Dental bridge"),
 ("أسنان بديلة", "Replacement teeth"),
 ("التآكل", "Attrition"),
 ("أكل خشن", "Abrasive diet"),
 ("زهرة السوسن", "Iris flower"),
 ("ملح صخري", "Rock salt"),
 ("المستقبل البسيط", "Simple future"),
 ("المستقبل المستمر", "Future continuous"),
 ("المستقبل التام", "Future perfect"),
 ("المستقبل التام المستمر", "Future perfect continuous"),
 ("جملة الشرط", "If clause"),
 ("جملة زمنية", "Time clause"),
]

chapter = {
 "titleAr": "الفراعنة: أول جراحي أسنان والأزمنة المستقبلة",
 "titleEn": "Pharaohs: The First Dental Surgeons, and the Future Tenses",
 "deep": True,
 "sections": [{"ar": title, "blocks": [{"t": "p", "x": text} for text in texts]} for title, texts in AR],
 "figures": [],
 "quiz": QUIZ,
 "essays": [
  {"q": "اذكر ثلاث حاجات بتدل على إن المصريين القدماء مارسوا طب الأسنان، واشرح الدليل على كل واحدة.",
   "a": "الأسنان البديلة والجسور (دليلها الفكوك والجماجم والتركيبات اللي لقوها)، والتآكل الشديد في الفكوك (دليل أثري في المدافن بيوضح تأثير الأكل الخشن)، والنقوش الهيروغليفية اللي منها اتعرف لقب حسي رع «الأكبر بين اللي بيتعاملوا مع الأسنان»."},
  {"q": "اكتب جملتين عن مستقبل عيادة: واحدة بالمستقبل التام وواحدة بالمستقبل المستمر، واشرح الفرق بينهم.",
   "a": "مثال: By next month, the patient will have finished the implant course (المستقبل التام: الفعل هيخلص قبل نقطة في المستقبل). At 10 a.m. tomorrow, the dentist will be taking the impression (المستقبل المستمر: الفعل هيكون شغال في لحظة مستقبلية)."},
 ],
 "terms": [{"ar": a, "en": e} for a, e in TERMS],
 "sources": [
  {"title": "English for Dentistry (One) — Unit Five: Pharaohs: The First Dental Surgeons; Future Tenses in English",
   "author": "Dr. Ahmed Abd El-Salam Edries",
   "publisher": "Zagazig National University, Faculty of Dentistry",
   "year": "2027",
   "note": "الكتاب الرسمي للمقرر، وهو المصدر الوحيد للوحدة دي."},
 ],
 "videos": [],
}

assert len(AR) == len(EN)
for i, (sec, (_, texts)) in enumerate(zip(chapter["sections"], EN)):
    assert len(sec["blocks"]) == len(texts), (i, len(sec["blocks"]), len(texts))

ar = json.load(open('src/content/json/english.json', encoding='utf-8'))
ar['english-ch05'] = chapter
json.dump(ar, open('src/content/json/english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

en = json.load(open('src/content/en-english.json', encoding='utf-8'))
en['english-ch05'] = {"sections": [
    {"headingEn": title, "arabic": {"ar": AR[i][0]},
     "blocks": [{"type": "paragraph", "text": text} for text in texts]}
    for i, (title, texts) in enumerate(EN)]}
json.dump(en, open('src/content/en-english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print('chapter five written:', len(chapter['sections']), 'sections,',
      sum(len(s['blocks']) for s in chapter['sections']), 'blocks,',
      len(QUIZ), 'questions,', len(TERMS), 'terms')
