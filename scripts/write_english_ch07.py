"""English subject, chapter seven: book section eight — medical and dental abbreviations, part one.

Only pairs that appear in the book's own list, in its own order. Nothing invented.
"""
import json

AR = [
 ("ليه الكلام ده مهم؟", [
  "المجتمع الطبي بيستخدم اختصارات لكلمات وعبارات وأمراض وأجزاء جسم بتتكرر، والاختصار بيوفر وقت في الكتابة وبيخلي تفاعل الطبيب مع المريض أسرع، وبيخلي ملف المريض أصغر وأسهل في النقل من عيادة لعيادة.",
  "لكن الاختلاف بيجي من هنا: الاختصار لازم يكون متعارف عليه في المهنة كلها. لو مش كده، بيعمل ضرر أكتر من نفعه، لأن قراءة كلمة مكان كلمة ممكن تعمل خطأ غالي ومضر للمريض وللطبيب.",
  "الاختصار مفيد بشرط إنه متعارف عليه، ومضر لو مش كده.",
 ]),
 ("الكلام ده بيطلب منك إيه", [
  "تطلع من الوحدة قادر تفرّق بين الاختصار والأكرونيم، وتقرا لستة اختصارات سنية شائعة، وتفهم ليه اختصار غامض في ملف مريض خطر.",
  "والأسئلة في الآخر على التلاتة دول.",
 ]),
 ("الاختصار إيه؟", [
  "الاختصار (abbreviation) هو شكل مختصر من كلمة أو عبارة بيتستخدم بدل الكلمة الكاملة. أمثلة الكتاب: Dr. بدل doctor، وpars. بدل paragraphs، وFound. بدل Foundation، وlbs. بدل pounds، وAK بدل Alaska.",
  "لاحظ إن الاختصار مش لازم يتنطق كلمة: AK بيتنطق حرفين، وlbs. بيتقرا pounds.",
  "الاختصار بيختصر الشكل، ومش لازم يتنطق كلمة واحدة.",
 ]),
 ("الأكرونيم إيه؟", [
  "الأكرونيم (acronym) بيتكوّن من الحروف الأولى لعبارة أو مصطلح مركب، وبيتنطق كلمة واحدة. مثال الكتاب: radar جاية من radio detecting and ranging.",
  "وأكرونيمات تانية بتتكتب بحروف كبيرة لأن كلماتها الأصلية بحروف كبيرة، زي NATO وAIDS وUNICEF.",
  "الأكرونيم بيتنطق كلمة، والاختصار ممكن يتنطق حروف.",
 ]),
 ("الفرق في سطر", [
  "الاتنين شكل مختصر، لكن الأكرونيم بيختصر عبارة وبيتبني من حروفها الأولى وبيتنطق كلمة، زي NATO من North Atlantic Treaty Organization وASAP من as soon as possible.",
  "والاختصار ممكن يكون كلمة واحدة أو عبارة، ومش شرط يتنطق كلمة واحدة.",
  "عبارة + حروف أولى + نطق كلمة = أكرونيم. غير كده = اختصار.",
 ]),
 ("الاختصارات السنية: العلامات والقياسات", [
  "من اللستة في الكتاب: ↑ معناها increase، و↓ معناها decrease، وadv معناها advanced، وapprox معناها approximately، وbilat معناها bilateral (على الناحيتين)، وBP معناها blood pressure.",
  "وفيه اختصارات للجرعة والتكرار: bid معناها twice a day (مرتين في اليوم)، وea معناها each.",
  "العلامات ↑ و↓ بتتكتب في الملف بدل كلمة كاملة، وده أسرع وأوضح في القراءة السريعة.",
 ]),
 ("اختصارات التشخيص والعلاج", [
  "Dx معناها diagnosis، وDOB معناها date of birth، وASA معناها aspirin، وCNS معناها central nervous system.",
  "وفي العلاج: Endo معناها endodontic، وCR معناها crown، وcomp معناها composite، وext معناها extraction، وFl معناها fluoride، وDC معناها discontinue (وقف).",
  "خد بالك: نفس الحروف ممكن يكون ليها أكتر من معنى في سياقين مختلفين، والسياق هو اللي بيحدد.",
 ]),
 ("اختصارات الأرباع والاتجاهات", [
  "في وصف مكان السن، الاختصارات بتوصف الربع: UR معناها upper right quadrant، وD معناها distal (الجانب البعيد عن منتصف الفم)، وDB معناها distobuccal، وDL معناها distolingual، وDI معناها disto-incisal.",
  "والاتجاهات دي بتيجي مع بعض في جملة واحدة في الملف، فلو حرف اتقرا غلط، السن نفسها تتغير.",
  "حرف واحد في الربع أو الاتجاه = سن مختلفة.",
 ]),
 ("اختصارات الزيارة والملف", [
  "من لستة الزيارة: eval معناها evaluation، وEX معناها examination، وEmer معناها emergency، وER معناها emergency room، وBWX معناها bitewings، وclm معناها claim، وdn معناها down payment.",
  "والاختصارات دي بتظهر في وصف الجلسة والفواتير، والغلط فيها بيمتد للمحاسبة مش للعلاج بس.",
  "نفس الاختصار بيخدم العلاج والفلوس، فالدقة فيه مزدوجة.",
 ]),
 ("ليه لازم يكون متعارف عليه", [
  "الكتاب بيقول صريح: الاختصارات في الملفات والملاحظات لازم تكون موحّدة في المهنة كلها، وإلا بتعمل ضرر أكتر من نفعها.",
  "والسبب إن الخلط بين كلمة مكتوبة وكلمة تانية ممكن يعمل أخطاء مكلفة وغير صحية للطبيب والمريض، وأسوأ حاجة إن طبيب جديد يقرا ملاحظات طبيب قديم غلط.",
  "التوحيد مش شكل، هو اللي بيمنع الخطأ.",
 ]),
 ("إزاي تقرا ملاحظة مكتوبة بالاختصارات", [
  "اقرا الربع الأول (UR/LR/UL/LL)، وبعده الاتجاه (D/M/B/L)، وبعده الإجراء (CR/comp/ext)، وبعده الحالة (Dx). الترتيب ده هو اللي بيخلي الجملة مفهومة.",
  "ولو حرف مش واضح في الملف، متخمّنش: اسأل أو ارجع للمفتاح المتعارف عليه في العيادة.",
  "متعرفش الحرف؟ متخمّنش.",
 ]),
]

EN = [
 ("Why this matters", [
  "The medical community uses abbreviations for commonly used words, phrases, ailments and body parts. Abbreviated notes save time, make the patient and doctor interaction better, and keep the file smaller and easier to move from practice to practice.",
  "The problem starts here: abbreviations in files and notes have to be universal across the profession. Otherwise they do more harm than good, because confusing one noted word for another can cause expensive and unhealthy mistakes for both the doctor and the patient.",
  "An abbreviation helps when it is standard, and harms when it is not.",
 ]),
 ("What this lecture asks of you", [
  "By the end you should be able to tell an abbreviation from an acronym, read a list of common dental abbreviations, and explain why an ambiguous abbreviation in a patient file is dangerous.",
  "The questions at the end test those three things.",
 ]),
 ("What an abbreviation is", [
  "An abbreviation is a shortened form of a word or phrase used in place of the whole one. The book's examples are Dr. for doctor, pars. for paragraphs, Found. for Foundation, lbs. for pounds, and AK for Alaska.",
  "Note that an abbreviation is not necessarily pronounced as a word: AK is read as two letters, and lbs. is read as pounds.",
  "An abbreviation shortens the form and need not be spoken as one word.",
 ]),
 ("What an acronym is", [
  "An acronym is formed from the initial letters of a phrase or compound term and is pronounced as one word. The book's example is radar, from radio detecting and ranging.",
  "Other acronyms are capitalised because the original words are capitalised, such as NATO, AIDS and UNICEF.",
  "An acronym is spoken as a word; an abbreviation may be spoken letter by letter.",
 ]),
 ("The difference in one line", [
  "Both are shortened forms, but an acronym shortens a phrase, is built from its initial letters and is spoken as a word, as NATO from North Atlantic Treaty Organization and ASAP from as soon as possible.",
  "An abbreviation may stand for a single word or a phrase, and it need not be spoken as one word.",
  "Phrase, initial letters and one spoken word make an acronym; anything else is an abbreviation.",
 ]),
 ("Dental abbreviations: signs and measures", [
  "From the book's list: an up arrow means increase, a down arrow means decrease, adv means advanced, approx means approximately, bilat means bilateral, and BP means blood pressure.",
  "There are also dose and frequency abbreviations: bid means twice a day, and ea means each.",
  "The arrows are written in the file instead of a whole word, which is faster and clearer at a glance.",
 ]),
 ("Diagnosis and treatment abbreviations", [
  "Dx means diagnosis, DOB means date of birth, ASA means aspirin, and CNS means central nervous system.",
  "In treatment: Endo means endodontic, CR means crown, comp means composite, ext means extraction, Fl means fluoride, and DC means discontinue.",
  "The same letters can carry more than one meaning in different settings, and the context decides.",
 ]),
 ("Quadrant and direction abbreviations", [
  "In describing where a tooth is, abbreviations name the quadrant: UR means upper right quadrant, D means distal, DB means distobuccal, DL means distolingual, and DI means disto-incisal.",
  "These directions appear together in one line of the file, so a letter read wrongly changes the tooth itself.",
  "One wrong letter in quadrant or direction is a different tooth.",
 ]),
 ("Visit and file abbreviations", [
  "From the visit list: eval means evaluation, EX means examination, Emer means emergency, ER means emergency room, BWX means bitewings, clm means claim, and dn means down payment.",
  "These appear in the visit note and the invoice, so an error here reaches the billing as well as the treatment.",
  "The same abbreviation serves treatment and money, so accuracy counts twice.",
 ]),
 ("Why it has to be standard", [
  "The book says plainly that abbreviations in files and notes must be uniform across the whole profession, or they do more harm than good.",
  "The reason is that confusing one noted word for another can cause expensive and unhealthy mistakes for the doctor and the patient, and the worst case is a new dentist misreading notes taken by an old one.",
  "Standardisation is not decoration; it is what prevents the error.",
 ]),
 ("Reading a note written in abbreviations", [
  "Read the quadrant first (UR, LR, UL, LL), then the direction (D, M, B, L), then the procedure (CR, comp, ext), then the state (Dx). That order is what makes the line readable.",
  "When a letter in the file is not clear, do not guess: ask, or go back to the practice's agreed key.",
  "If the letter is not clear, do not guess.",
 ]),
]

QUIZ = [
 {"q": "إيه الفرق الأساسي بين الاختصار والأكرونيم؟",
  "options": ["الأكرونيم بيتكوّن من الحروف الأولى لعبارة وبيتنطق كلمة واحدة", "الاختصار دايمًا أطول", "الأكرونيم بيتكتب بحروف صغيرة دايمًا", "مفيش فرق"],
  "answer": 0,
  "why": "الأكرونيم من الحروف الأولى لعبارة وبيتنطق كلمة زي NATO وASAP؛ الاختصار ممكن يكون كلمة واحدة ومش شرط يتنطق كلمة."},
 {"q": "«bid» في الملف معناها إيه؟",
  "options": ["مرتين في اليوم (twice a day)", "قبل الأكل", "مرة واحدة يوميًا", "عند اللزوم"],
  "answer": 0,
  "why": "bid من لستة الكتاب معناها twice a day."},
 {"q": "«UR» في وصف مكان السن معناها إيه؟",
  "options": ["الربع العلوي الأيمن (upper right quadrant)", "الربع السفلي الأيسر", "الجانب البعيد", "السن الأمامية"],
  "answer": 0,
  "why": "UR = upper right quadrant، ودي بتتكتب قبل الاتجاه والإجراء في الملف."},
 {"q": "ليه الاختصارات لازم تكون موحّدة في المهنة كلها؟",
  "options": ["لأن الخلط بين كلمة وكلمة ممكن يعمل أخطاء مكلفة للمريض والطبيب", "عشان الملف يبقى أشيك", "عشان الاختصارات أسهل في النطق", "عشان الطالب يحفظ أقل"],
  "answer": 0,
  "why": "الكتاب بيقول إن الخلط بين كلمة مكتوبة وكلمة تانية ممكن يعمل أخطاء مكلفة وغير صحية، وأسوأ حالة إن طبيب جديد يقرا ملاحظات قديمة غلط."},
 {"q": "«DC» في خطة العلاج معناها إيه؟",
  "options": ["وقف الدواء أو الإجراء (discontinue)", "تشخيص", "حشو مركب", "أشعة"],
  "answer": 0,
  "why": "DC = discontinue. التشخيص Dx، والحشو المركب comp، والأشعة ليها اختصارات تانية زي BWX للبايت وينج."},
 {"q": "لو حرف في اختصار الملف مش واضح، تعمل إيه؟",
  "options": ["تسأل أو ترجع للمفتاح المتعارف عليه، مش تخمّن", "تكمّل بالمعنى الأقرب", "تسيب الملف وتكتب ملاحظة جديدة", "تفترض إنه الجانب البعيد"],
  "answer": 0,
  "why": "حرف واحد غلط في الربع أو الاتجاه بيغيّر السن نفسها، فالتخمين خطر؛ الصح السؤال أو الرجوع للمفتاح."},
]

TERMS = [
 ("اختصار", "Abbreviation"),
 ("أكرونيم", "Acronym"),
 ("زيادة", "Increase (up arrow)"),
 ("نقص", "Decrease (down arrow)"),
 ("تقريبًا", "Approximately (approx)"),
 ("على الناحيتين", "Bilateral (bilat)"),
 ("ضغط الدم", "Blood pressure (BP)"),
 ("مرتين في اليوم", "Twice a day (bid)"),
 ("تشخيص", "Diagnosis (Dx)"),
 ("تاريخ الميلاد", "Date of birth (DOB)"),
 ("أسبرين", "Aspirin (ASA)"),
 ("الجهاز العصبي المركزي", "Central nervous system (CNS)"),
 ("علاج جذور", "Endodontic (Endo)"),
 ("تاج", "Crown (CR)"),
 ("حشو مركب", "Composite (comp)"),
 ("خلع", "Extraction (ext)"),
 ("فلورايد", "Fluoride (Fl)"),
 ("وقف", "Discontinue (DC)"),
 ("الربع العلوي الأيمن", "Upper right quadrant (UR)"),
 ("بايت وينج", "Bitewings (BWX)"),
]

chapter = {
 "titleAr": "الاختصارات الطبية والسنية: الجزء الأول",
 "titleEn": "Medical & Dental Abbreviations: Part One",
 "deep": True,
 "sections": [{"ar": title, "blocks": [{"t": "p", "x": text} for text in texts]} for title, texts in AR],
 "figures": [],
 "quiz": QUIZ,
 "essays": [
  {"q": "اشرح الفرق بين الاختصار والأكرونيم بمثالين من الكتاب لكل واحد.",
   "a": "الاختصار شكل مختصر من كلمة أو عبارة، زي Dr. بدل doctor وlbs. بدل pounds. الأكرونيم بيتكوّن من الحروف الأولى لعبارة وبيتنطق كلمة واحدة، زي radar من radio detecting and ranging، وNATO من North Atlantic Treaty Organization."},
  {"q": "اكتب ملاحظة ملف مريض قصيرة بالاختصارات (الربع، الاتجاه، الإجراء)، وبعدها اشرحها بالكامل بالكلمات.",
   "a": "مثال: UR D CR — المعنى: الربع العلوي الأيمن، الجانب البعيد، تاج. الشرح: التاج على الجانب البعيد في الربع العلوي الأيمن. ولو الحرف مش واضح، مايخمّنش ويرجع للمفتاح."},
 ],
 "terms": [{"ar": a, "en": e} for a, e in TERMS],
 "sources": [
  {"title": "English for Dentistry (One) — Medical & Dental Abbreviations (Part One)",
   "author": "Dr. Ahmed Abd El-Salam Edries",
   "publisher": "Zagazig National University, Faculty of Dentistry",
   "year": "2027",
   "note": "الكتاب الرسمي للمقرر، وهو المصدر الوحيد للجزء ده."},
 ],
 "videos": [],
}

assert len(AR) == len(EN)
for i, (sec, (_, texts)) in enumerate(zip(chapter["sections"], EN)):
    assert len(sec["blocks"]) == len(texts), (i, len(sec["blocks"]), len(texts))

ar = json.load(open('src/content/json/english.json', encoding='utf-8'))
ar['english-ch07'] = chapter
json.dump(ar, open('src/content/json/english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

en = json.load(open('src/content/en-english.json', encoding='utf-8'))
en['english-ch07'] = {"sections": [
    {"headingEn": title, "arabic": {"ar": AR[i][0]},
     "blocks": [{"type": "paragraph", "text": text} for text in texts]}
    for i, (title, texts) in enumerate(EN)]}
json.dump(en, open('src/content/en-english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print('chapter seven written:', len(chapter['sections']), 'sections,',
      sum(len(s['blocks']) for s in chapter['sections']), 'blocks,',
      len(QUIZ), 'questions,', len(TERMS), 'terms')
