"""English subject, chapter six: book unit six — verb tenses in context, and business letters and emails.

The last unit of the official book's six. Everything here comes from the unit itself.
"""
import json

AR = [
 ("ليه الكلام ده مهم؟", [
  "الوحدة دي بتقفل موضوع الأزمنة: مش «إزاي بتتصرف» لكن «إمتى تختار أنهي زمن». وفيها كمان الجزء اللي هتستخدمه في شغلك الحقيقي: الخطابات والأيميلات في التواصل الطبي.",
  "الفكرة المركزية إن الزمن مش علامة على الوقت بس، هو علامة على العلاقة بين الحدث ونقطة الكلام: خلص، ولا مستمر، ولا قبل حاجة، ولا اتكرر.",
  "الزمن اختيار معنى، مش اختيار وقت.",
 ]),
 ("الكلام ده بيطلب منك إيه", [
  "تطلع من الوحدة قادر تختار الزمن من المعنى مش من الظرف، وقادر تكتب أيميل مهني قصير لوظيفة محددة: تحويل مريض، أو طلب استشارة، أو إرسال نتيجة.",
  "والأسئلة في الآخر على الاتنين: اختيار زمن في سياق، ووظيفة أو تركيب في خطاب مهني.",
 ]),
 ("الزمن في السياق: مش وقت بس", [
  "الوحدة بتقول إن اللي بيتكلم مش بيختار الزمن لأنه «ماضي» أو «حاضر» بس، هو بيختار عشان يعبّر عن علاقة زمنية محددة: الترتيب، أو المدة، أو الاكتمال، أو التكرار، أو الصلة بين حدثين.",
  "يعني الكلمات اللي حوالين الفعل — ظرف الزمن، والأفعال التانية، والسياق — هي اللي بتحدد الاختيار، مش الفعل لوحده.",
  "السياق هو اللي بيحدد الزمن، مش الظرف لوحده.",
 ]),
 ("حاضر بسيط ولا مستمر: الفرق في المعنى", [
  "الوحدة بتقارن: I live in Cairo معناها وضعي الحالي، وI am living in Cairo this year معناها وضع مؤقت. نفس الفعل، فرق في المعنى مش في الوقت.",
  "والقاعدة العملية: لو الحالة دايمة أو حقيقة، بسيط. لو مؤقتة أو في الفترة دي، مستمر.",
  "دايم = بسيط، مؤقت = مستمر.",
 ]),
 ("الماضي: أربع صيغ بتقول أربع علاقات", [
  "الوحدة بتقارن أربع جمل بنفس الفعل: I worked at the hospital for five years (فترة ماضية خلصت)، I was working there when I met my wife (نشاط جاري في وقت ماضي)، I had worked there before I moved abroad (خبرة أسبق من حدث ماضي)، I had been working there for five years before I moved (مدة نشاط جاري قبل حدث).",
  "الأربعة كلهم ماضي، واللي بيفرّقهم علاقة الفعل بالحدث التاني أو بنقطة الكلام.",
  "نفس الفعل، أربع علاقات، أربع صيغ.",
 ]),
 ("الاختيار بين الصيغ في جملة واحدة", [
  "لو الجملة فيها «قبل» أو «بعد»، الصيغة اللي بتاخد التام هي الأسبق. ولو الجملة فيها «بينما» أو «لما» مع حدث قاطع، الجارية بتاخد المستمر والحدث بياخد البسيط.",
  "ولو الجملة بتقول «لكم سنة» لحد دلوقتي، فالتام (أو التام المستمر) هو اللي بيحمل المدة.",
  "قبل/بعد = تام للأسبق. بينما = مستمر للجارية. لحد دلوقتي = تام.",
 ]),
 ("ليه الخطابات والأيميلات في الطب", [
  "الوحدة بتقول إن الخطابات والأيميلات في القطاع الصحي بتضمن تواصل مهني ودقيق وسريع بين الأطباء والمرضى والمستشفيات وشركات الأدوية وشركات التأمين والمؤسسات الطبية.",
  "وبعكس الرسايل غير الرسمية، الشكل ده بيتبع ترتيب ثابت بيزوّد الوضوح والمهنية والمسؤولية وبيقلل سوء الفهم.",
  "الاتصال المهني المكتوب له شكل ثابت، والشكل هو اللي بيحمي المعنى.",
 ]),
 ("وظايفها: تحويل ونتائج وطلب استشارة", [
  "من أهم وظايفها تبادل المعلومات الطبية: تحويل مريض، نتائج معمل، تقارير طبية، وصفات، طلبات استشارة، وتحديثات عن رعاية المريض.",
  "مثال الوحدة: طبيب عام بيبعت أيميل لأخصائي يطلب استشارة لحالة معقدة، أو مستشفى بتبعت ملخص خروج لطبيب المريض الأساسي عشان استمرارية الرعاية.",
  "التحويل والنتيجة والاستشارة: تلات وظايف متكررة.",
 ]),
 ("سجل رسمي مش مجرد رسالة", [
  "الخطابات والأيميلات كمان سجل رسمي وتوثيق في المؤسسات الصحية: دليل مكتوب ممكن يستخدم لأغراض قانونية أو أخلاقية أو إدارية.",
  "عشان كده الدقة في الكتابة مش شكلية: جملة غامضة في تحويل مريض ممكن تبقى مشكلة إدارية بعد شهور.",
  "الأيميل الطبي وثيقة، مش كلام عابر.",
 ]),
 ("تركيب الخطاب: افتتاحية وجسم وخاتمة", [
  "الخطاب المهني بيتقسم لتلاتة: افتتاحية بتقول مين بيكتب ولمين وبخصوص إيه، وجسم فيه المعلومة والطلب، وخاتمة فيها الخطوة اللي بعدها.",
  "واللي بيميّزه عن الرسالة العادية: الغرض واضح من أول سطرين، والمعلومة مرتبة، والطلب محدد، والخاتمة بتقول مين بيعمل إيه.",
  "غرض واضح، معلومة مرتبة، طلب محدد، خطوة بعدها.",
 ]),
 ("أخطاء شائعة في الكتابة الرسمية", [
  "أشهر خطأ: خلط الأزمنة في نفس الفقرة من غير سبب، فالحالة بتبقى مرة «المريض راجع» ومرة «المريض كان راجع». والتاني: جملة طويلة فيها أكتر من فكرة.",
  "والتالت: خاتمة مفتوحة من غير خطوة محددة («لو محتاج حاجة كلمني»)، والصح إنك تقول المطلوب: «أرسل النتيجة قبل الخميس».",
  "زمن واحد للسياق، جملة لفكرة واحدة، وخاتمة بخطوة.",
 ]),
]

EN = [
 ("Why this matters", [
  "This unit closes the subject of tense: not how tenses are formed but when to choose which. It also carries the part you will use in real work: letters and emails in medical communication.",
  "The central idea is that a tense is not only a marker of time; it marks the relation between the action and the point of speaking: finished, in progress, earlier than something, or repeated.",
  "Choosing a tense is choosing a meaning, not choosing a time.",
 ]),
 ("What this lecture asks of you", [
  "By the end you should be able to choose a tense from the meaning rather than from the adverb, and to write a short professional email for one job: a referral, a consultation request, or a result.",
  "The questions at the end test both: choosing a tense in context, and a function or a structure in professional writing.",
 ]),
 ("Tense in context: more than time", [
  "The unit states that a speaker does not choose a tense only because an action is past, present or future; they choose it to express a specific time relation: sequence, duration, completion, repetition, or connection between events.",
  "The words around the verb, the time expressions, the other verbs and the situation decide the choice, not the verb alone.",
  "Context decides the tense, not the adverb alone.",
 ]),
 ("Simple or continuous: the difference in meaning", [
  "The unit compares I live in Cairo, which describes a current situation, with I am living in Cairo this year, which describes a temporary one. Same verb, a difference in meaning rather than in time.",
  "The practical rule is that a permanent state or a fact takes the simple, and a temporary or current-period situation takes the continuous.",
  "Permanent is simple, temporary is continuous.",
 ]),
 ("The past: four forms, four relations", [
  "The unit compares four sentences with one verb: I worked at the hospital for five years (a completed past period), I was working there when I met my wife (an activity in progress at a past time), I had worked there before I moved abroad (an earlier experience before another past event), and I had been working there for five years before I moved (the duration of an ongoing activity before another event).",
  "All four are past, and what separates them is the relation of the action to another event or to the point of speaking.",
  "One verb, four relations, four forms.",
 ]),
 ("Choosing between them in one sentence", [
  "When a sentence says before or after, the perfect form carries the earlier action. When it says while, or when with an interrupting event, the ongoing action takes the continuous and the event takes the simple.",
  "When a sentence says for five years up to now, the perfect or perfect continuous carries the duration.",
  "Before and after take the perfect for the earlier action; while takes the continuous for the ongoing one; up to now takes the perfect.",
 ]),
 ("Why letters and emails in medicine", [
  "The unit states that business letters and emails in healthcare ensure professional, accurate and timely communication among clinicians, patients, hospitals, pharmaceutical companies, insurers and medical institutions.",
  "Unlike informal messages, they follow a structured format that promotes clarity, professionalism and accountability while reducing misunderstanding.",
  "Professional written communication has a fixed shape, and the shape is what protects the meaning.",
 ]),
 ("Their functions: referrals, results, consultations", [
  "Their primary functions include exchanging medical information: referrals, laboratory results, medical reports, prescriptions, consultation requests and updates on patient care.",
  "The unit's example is a general practitioner emailing a specialist to request a consultation for a complex case, or a hospital sending a discharge summary to the patient's primary care physician for continuity of care.",
  "Referral, result and consultation are the three recurring jobs.",
 ]),
 ("An official record, not just a message", [
  "Letters and emails are also official records and documentation in healthcare settings: written evidence that may be used for legal, ethical or administrative purposes.",
  "That is why accuracy is not decoration: an ambiguous sentence in a referral can become an administrative problem months later.",
  "A medical email is a document, not a passing message.",
 ]),
 ("The shape: opening, body, closing", [
  "A professional letter has three parts: an opening that says who is writing to whom and about what, a body that carries the information and the request, and a closing that states the next step.",
  "What separates it from an ordinary message is that the purpose is clear in the first two lines, the information is ordered, the request is specific, and the closing says who does what next.",
  "Clear purpose, ordered information, specific request, next step.",
 ]),
 ("Common mistakes in professional writing", [
  "The most common error is mixing tenses inside one paragraph without a reason, so the case is once reported and once was reported. The second is a long sentence carrying more than one idea.",
  "The third is an open closing with no next step (let me know if you need anything), where the correct form names the action: please send the result before Thursday.",
  "One tense per context, one idea per sentence, and a closing that names the step.",
 ]),
]

QUIZ = [
 {"q": "«I am living in Cairo this year» بتقول إيه عن الزمن والمعنى؟",
  "options": ["وضع مؤقت في الفترة الحالية (حاضر مستمر)", "حقيقة دايمة (حاضر بسيط)", "فعل خلص في الماضي", "خطة للمستقبل"],
  "answer": 0,
  "why": "الحاضر المستمر مع «this year» بيقول إن الوضع مؤقت؛ الحقيقة الدايمة بتاخد الحاضر البسيط I live in Cairo."},
 {"q": "«I had worked at the hospital before I moved abroad» — إيه علاقة الفعل الأول بالتاني؟",
  "options": ["حدث أسبق من الحدث الماضي التاني (ماضي تام)", "حدث جاري في وقت ماضي", "حدث هيحصل في المستقبل", "عادة اتكررت في الماضي"],
  "answer": 0,
  "why": "الماضي التام (had worked) بيقول إن الفعل ده حصل قبل الفعل الماضي التاني (moved)."},
 {"q": "لو الجملة بتقول «for five years» لحد دلوقتي، أنهي صيغة تحمل المدة؟",
  "options": ["المضارع التام أو التام المستمر", "الماضي البسيط", "المستقبل البسيط", "الحاضر المستمر"],
  "answer": 0,
  "why": "المدة اللي مستمرة لحد نقطة الكلام بيحملها المضارع التام (have worked) أو التام المستمر (have been working)."},
 {"q": "من أهم وظايف الخطابات والأيميلات في القطاع الصحي إيه؟",
  "options": ["تبادل المعلومات الطبية زي التحويل ونتائج المعمل وطلب الاستشارة", "الإعلان عن العيادة", "بيع المنتجات الطبية", "تسجيل الحضور"],
  "answer": 0,
  "why": "الوحدة بتذكر التحويل ونتائج المعمل والتقارير والوصفات وطلبات الاستشارة وتحديثات رعاية المريض."},
 {"q": "ليه الخطاب الطبي بيتعامل كسجل رسمي؟",
  "options": ["لأنه دليل مكتوب ممكن يستخدم لأغراض قانونية أو أخلاقية أو إدارية", "لأنه أطول من الرسالة العادية", "لأنه بيتكتب بالإنجليزي", "لأنه بيتبعت بالبريد"],
  "answer": 0,
  "why": "الوحدة بتقول إنه توثيق رسمي ودليل مكتوب لأغراض قانونية وإدارية وأخلاقية، وعشان كده الدقة مهمة."},
 {"q": "أي خاتمة أيميل مهني أصح؟",
  "options": ["Please send the result before Thursday.", "Let me know if you need anything.", "Thanks a lot, bye.", "I hope this helps!"],
  "answer": 0,
  "why": "الخاتمة المهنية بتسمّي الخطوة اللي بعدها ووقتها؛ «لو محتاج حاجة كلمني» مفتوحة ومش بتحدد مطلوب."},
]

TERMS = [
 ("الزمن في السياق", "Verb tenses in context"),
 ("علاقة زمنية", "Time relationship"),
 ("الترتيب", "Sequence"),
 ("المدة", "Duration"),
 ("الاكتمال", "Completion"),
 ("التكرار", "Repetition"),
 ("الخطاب المهني", "Business letter"),
 ("البريد الإلكتروني", "Email"),
 ("تحويل مريض", "Referral"),
 ("نتيجة معمل", "Laboratory result"),
 ("تقرير طبي", "Medical report"),
 ("طلب استشارة", "Consultation request"),
 ("ملخص خروج", "Discharge summary"),
 ("استمرارية الرعاية", "Continuity of care"),
 ("سجل رسمي", "Official record"),
 ("الافتتاحية", "Salutation / opening"),
 ("الخاتمة", "Closing"),
]

chapter = {
 "titleAr": "الأزمنة في السياق والخطابات والأيميلات الطبية",
 "titleEn": "Verb Tenses in Context, and Business Letters and Emails",
 "deep": True,
 "sections": [{"ar": title, "blocks": [{"t": "p", "x": text} for text in texts]} for title, texts in AR],
 "figures": [],
 "quiz": QUIZ,
 "essays": [
  {"q": "اشرح بأربع جمل (بنفس الفعل) الفرق بين الماضي البسيط والمستمر والتام والتام المستمر، وبيّن علاقة كل واحدة بالحدث التاني.",
   "a": "I worked at the hospital for five years (فترة ماضية خلصت). I was working there when I met my wife (نشاط جاري وقت حدث ماضي). I had worked there before I moved abroad (خبرة أسبق من حدث ماضي). I had been working there for five years before I moved (مدة نشاط جاري قبل حدث ماضي)."},
  {"q": "اكتب أيميل قصير لطبيب أخصائي تطلب فيه استشارة لمريض، واذكر الأجزاء التلاتة اللي الأيميل لازم يحتوي عليها.",
   "a": "الافتتاحية: مين بيكتب ولمين وبخصوص إيه (طلب استشارة للمريض فلان). الجسم: المعلومة (الشكوى، الفحص، النتائج) والطلب المحدد. الخاتمة: الخطوة اللي بعدها ومين بيعملها، مع وقت. مثال خاتمة: Please send your opinion before Thursday so we can book the treatment."},
 ],
 "terms": [{"ar": a, "en": e} for a, e in TERMS],
 "sources": [
  {"title": "English for Dentistry (One) — Unit Six: Verb Tenses in Context; Business Letters and Emails in Medical Communication",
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
ar['english-ch06'] = chapter
json.dump(ar, open('src/content/json/english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

en = json.load(open('src/content/en-english.json', encoding='utf-8'))
en['english-ch06'] = {"sections": [
    {"headingEn": title, "arabic": {"ar": AR[i][0]},
     "blocks": [{"type": "paragraph", "text": text} for text in texts]}
    for i, (title, texts) in enumerate(EN)]}
json.dump(en, open('src/content/en-english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print('chapter six written:', len(chapter['sections']), 'sections,',
      sum(len(s['blocks']) for s in chapter['sections']), 'blocks,',
      len(QUIZ), 'questions,', len(TERMS), 'terms')
