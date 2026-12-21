"""English subject, chapter four: book unit four — cosmetic dentistry, and the past tenses.

Same shape as chapters two and three. Every section's English mirror carries the Arabic title so the
translation lands under its own section, and the block counts match section by section.
"""
import json

AR = [
 ("ليه الكلام ده مهم؟", [
  "الوحدة دي عن طب الأسنان التجميلي: الإجراءات اللي بتغيّر شكل الأسنان والابتسامة، والفرق بينها وبين اللي بيصلّح الوظيفة. الفرق ده هو أول سؤال في الوحدة، وأول سؤال بيتلخبط فيه الطالب.",
  "والجزء اللغوي هو الأزمنة الماضية الأربعة: البسيط والمستمر والتام والتام المستمر. الأربعة بيتكلموا عن الماضي، واللي بيفرّقهم إزاي الحكاية بتتحكي: حاجة خلصت، ولا كانت شغالة، ولا خلصت قبل حاجة تانية.",
  "الحاجة والزمن بيتقابلو في جملة زي The patient had lost two incisors before the veneers were fitted.",
 ]),
 ("الكلام ده بيطلب منك إيه", [
  "تطلع من الوحدة عارف الفرق بين التجميلي والترميمي، وعارف كل إجراء تجميلي بيعمل إيه وبيدخل على أنهي جزء من السن، وقادر تحكي عن حالة مريض بالأربع أزمنة الماضية.",
  "والأسئلة في الآخر على الاتنين: إجراء ولا مصطلح، وزمن جملة.",
 ]),
 ("التجميلي ولا الترميمي", [
  "طب الأسنان الترميمي (restorative) هدفه يرجع الوظيفة والصحة: حشو ضرس متسوس، أو تاج على سن مكسور. طب الأسنان التجميلي (cosmetic) هدفه يغيّر الشكل: لون، أو ترتيب، أو خط الابتسامة.",
  "الحد بينهم مش حاد: تاج ممكن يبقى ترميمي وتجميلي في نفس الوقت. اللي بيحدد هو الهدف الأساسي من الإجراء، مش اسم الإجراء نفسه.",
  "الوظيفة = ترميمي، الشكل = تجميلي، وبعض الإجراءات في النص.",
 ]),
 ("الفينير والحشو المركب", [
  "الفينير (veneer) قشرة رقيقة بتتلزق على وش السن الأمامي عشان تغيّر لونه أو شكله. والحشو المركب (composite) مادة بلون السن بتتحط جوه السن أو عليه.",
  "الفرق العملي: الفينير بيغطي سطح السن، والحشو بيملأ جزء ناقص. والاتنين بيعتمدوا على المينا كسطح للالتصاق، فلو المينا اتآكلت أو اتشالت كتير، الخيارات بتضيق.",
  "الفينير غلاف، والحشو ترقيع، والاتنين بيحتاجوا مينا سليمة يلزقوا فيها.",
 ]),
 ("التاج والزرع", [
  "التاج (crown) غطاء كامل بيغطي السن اللي فضل، والزرع (implant) جذر صناعي من التيتانيوم بيتحط في عظم الفك (jawbone) وبعدها بيتحط عليه تاج.",
  "التيتانيوم مش اختيار عشوائي: بيتقبله العظم (osseointegration)، وده اللي بيخلي الزرع يثبت. وده الفرق بين الزرع والطقم (denture) اللي بيقعد على اللثة.",
  "التاج بيغطي سن موجود، والزرع بيحل مكان جذر مخلوع.",
 ]),
 ("التبييض وتغيّر اللون", [
  "تغيّر اللون (discoloration) ممكن يكون خارجي (staining) على السطح من الشاي والقهوة والدخان، أو داخلي جوه السن من صبغة أو إصابة قديمة أو دواء.",
  "التبييض (whitening/bleaching) بيشتغل على الصبغة، ونتيجته على التصبغ الخارجي أسرع من الداخلي. ولو السبب بنيوي (زي تلف المينا) فالتبييض مش الحل الأول.",
  "اعرف السبب الأول: خارجي ولا داخلي، وبعدها اختار الإجراء.",
 ]),
 ("التقويم وتصحيح الشكل", [
  "التقويم (orthodontics) بيحرّك الأسنان عشان يرتّبها (alignment) ويصلّح تراكب أو فراغات. وتشكيل المينا (enamel shaping) بيغيّر حدود السن نفسه من غير ما يتحرك.",
  "الفرق إن التقويم بيشتغل على المكان، وتشكيل المينا بيشتغل على الشكل. وسن مكسور (chipped) ممكن يتصلّح بالحشو المركب أو بالفينير حسب حجم الكسر.",
  "التقويم مكان، والتشكيل شكل، والكسر حسب حجمه.",
 ]),
 ("الماضي البسيط", [
  "الماضي البسيط بيوصف فعل بدأ وخلص في وقت ماضي معروف: The dentist removed the decayed tooth yesterday. صيغته: الفعل + ed في المنتظم، والشكل التاني في الشاذ.",
  "وبيستعمل كمان لسلسلة أفعال ورا بعض (He examined, cleaned and filled the tooth)، ولعادة قديمة انتهت (When I was a child, I visited the clinic every month).",
  "وقت معروف + فعل خلص = ماضي بسيط.",
 ]),
 ("الماضي المستمر", [
  "الماضي المستمر = was/were + الفعل + ing، وبيوصف فعل كان شغال في لحظة معينة في الماضي: The dentist was taking the impression when the light went out.",
  "وأشهر استخدام ليه إنه بيبقى الخلفية لحاجة تانية حصلت: الخلفية مستمر، والحدث اللي قطعها بسيط.",
  "خلفية جارية = مستمر، وحدث قطعها = بسيط.",
 ]),
 ("الماضي التام والتام المستمر", [
  "الماضي التام = had + التصريف التالت، وبيوصف فعل خلص قبل فعل تاني في الماضي: The patient had lost two incisors before the veneers were fitted. الترتيب هنا هو اللي بيهم، مش الوقت.",
  "والماضي التام المستمر = had been + الفعل + ing، وبيوصف فعل كان شغال لفترة قبل لحظة في الماضي: She had been wearing a denture for five years before the implants.",
  "التام بيقول «قبل»، والتام المستمر بيقول «كان شغال لفترة قبل».",
 ]),
 ("أخطاء شائعة في الأزمنة الماضية", [
  "أشهر خطأ: استخدام الماضي التام من غير حاجة قبله، فالجملة تبقى فيها «قبل» ومفيش حاجة بعدها. والتاني: الماضي المستمر مع فعل حالة زي knew وhad.",
  "والتالت في الكتابة السريرية: الخلط بين الماضي البسيط والمضارع التام في نفس الفقرة، فالحالة بتبقى مرة «المريض راجع» ومرة «المريض كان راجع» من غير سبب.",
  "التام محتاج نقطة تانية يقارن بيها، وأفعال الحالة مابتيجيش مستمرة.",
 ]),
]

EN = [
 ("Why this matters", [
  "This unit is about cosmetic dentistry: the procedures that change the appearance of teeth and the smile, and how they differ from the ones that restore function. That difference is the first question in the unit, and the first one students mix up.",
  "The language part is the four past tenses: simple, continuous, perfect and perfect continuous. All four speak about the past, and what separates them is how the story is told: what finished, what was in progress, and what had finished before something else.",
  "The subject and the tense meet in a sentence such as The patient had lost two incisors before the veneers were fitted.",
 ]),
 ("What this lecture asks of you", [
  "By the end you should know the difference between cosmetic and restorative dentistry, what each cosmetic procedure does and which part of the tooth it touches, and you should be able to describe a case in the four past tenses.",
  "The questions at the end test both: a procedure or a term, and the tense of a sentence.",
 ]),
 ("Cosmetic and restorative", [
  "Restorative dentistry aims to bring back function and health: a filling in a decayed tooth, or a crown on a broken one. Cosmetic dentistry aims to change appearance: colour, alignment, or the smile line.",
  "The border is not sharp: a crown can be both restorative and cosmetic at once. What decides is the main purpose of the procedure, not its name.",
  "Function is restorative, appearance is cosmetic, and some procedures sit in between.",
 ]),
 ("Veneers and composite", [
  "A veneer is a thin layer bonded to the front of an anterior tooth to change its colour or shape. A composite is a tooth-coloured material placed in or on the tooth.",
  "The practical difference is that a veneer covers a surface while a filling replaces a missing part, and both rely on enamel as the surface they bond to. The more enamel is lost, the fewer the options.",
  "A veneer is a cover, a filling is a repair, and both need sound enamel to hold on to.",
 ]),
 ("Crowns and implants", [
  "A crown is a full cover over the remaining tooth, and an implant is a titanium root placed in the jawbone and later fitted with a crown.",
  "Titanium is not an arbitrary choice: bone accepts it, which is what lets the implant hold. That is the difference between an implant and a denture, which rests on the gum.",
  "A crown covers a tooth that exists; an implant replaces a root that was lost.",
 ]),
 ("Whitening and discoloration", [
  "Discoloration can be extrinsic, staining on the surface from tea, coffee and smoking, or intrinsic, inside the tooth from pigment, old trauma or medication.",
  "Whitening works on the pigment, and its result on extrinsic staining comes faster than on intrinsic. When the cause is structural, such as damaged enamel, whitening is not the first answer.",
  "Find the cause first, extrinsic or intrinsic, then choose the procedure.",
 ]),
 ("Orthodontics and shaping", [
  "Orthodontics moves teeth to correct alignment, crowding or spacing. Enamel shaping changes the contour of the tooth itself without moving it.",
  "Orthodontics works on position and shaping works on form, and a chipped tooth is repaired with composite or a veneer depending on the size of the chip.",
  "Position is orthodontics, form is shaping, and a chip is treated by its size.",
 ]),
 ("The simple past", [
  "The simple past describes an action that started and finished at a known past time: The dentist removed the decayed tooth yesterday. It is formed with the past form of the verb.",
  "It also carries a series of actions in order (He examined, cleaned and filled the tooth) and a past habit that has ended (When I was a child, I visited the clinic every month).",
  "A known time and a finished action take the simple past.",
 ]),
 ("The past continuous", [
  "The past continuous is was or were plus the verb plus ing, and it describes an action in progress at a particular past moment: The dentist was taking the impression when the light went out.",
  "Its most common job is to be the background to another action: the background is continuous and the event that interrupts it is simple.",
  "A background in progress is continuous; the event that cuts across it is simple.",
 ]),
 ("The past perfect and past perfect continuous", [
  "The past perfect is had plus the third form, and it describes an action finished before another past action: The patient had lost two incisors before the veneers were fitted. The order matters here, not the clock.",
  "The past perfect continuous is had been plus the verb plus ing, and it describes an action running for a period before a past moment: She had been wearing a denture for five years before the implants.",
  "The perfect says before, and the perfect continuous says running for a period before.",
 ]),
 ("Common mistakes with past tenses", [
  "The most common error is a past perfect with nothing to be before, so the sentence says before and nothing follows it. The second is the past continuous with a state verb such as knew or had.",
  "The third, in clinical writing, is mixing the simple past and the present perfect in one paragraph, so the case is once reported and once has been reported without a reason.",
  "The perfect needs a second point to compare with, and state verbs avoid the continuous.",
 ]),
]

QUIZ = [
 {"q": "إيه اللي بيفرّق طب الأسنان التجميلي عن الترميمي؟",
  "options": ["الهدف: الشكل ضد الوظيفة", "نوع المادة المستخدمة", "سن المريض", "مكان العيادة"],
  "answer": 0,
  "why": "التجميلي هدفه الشكل، والترميمي هدفه الوظيفة والصحة، وبعض الإجراءات زي التاج بتخدم الاتنين."},
 {"q": "الفينير بيعمل إيه؟",
  "options": ["بيغطي وش السن الأمامي عشان يغيّر لونه أو شكله", "بيحل مكان جذر مخلوع", "بيحرّك السن لمكانه", "بيغطي السن كله من فوق لتحت"],
  "answer": 0,
  "why": "الفينير قشرة بتتلزق على وش السن؛ اللي بيغطي السن كله هو التاج، واللي بيحل مكان الجذر هو الزرع."},
 {"q": "الزرع بيتثبت في العظم ليه؟",
  "options": ["لأنه بيلزق بالجير", "لأن التيتانيوم بيقبله العظم (osseointegration)", "لأنه بيثبت بالغراء", "لأنه بيقعد على اللثة"],
  "answer": 1,
  "why": "التيتانيوم بيقبله العظم فيندمج معاه؛ الطقم هو اللي بيقعد على اللثة."},
 {"q": "«The dentist was taking the impression when the light went out» — إيه وظيفة الماضي المستمر هنا؟",
  "options": ["حدث خلص قبل حدث تاني", "خلفية كانت شغالة وحدث قطعها", "عادة قديمة انتهت", "خطة للمستقبل"],
  "answer": 1,
  "why": "المستمر بيبقى الخلفية الجارية، والبسيط (went out) هو الحدث اللي قطعها."},
 {"q": "أي جملة فيها ترتيب زمني صح بين حدثين في الماضي؟",
  "options": ["The patient had lost two teeth before the veneers were fitted.", "The patient lost two teeth before the veneers had fitted.", "The patient has lost two teeth before the veneers were fitted.", "The patient was losing two teeth before the veneers fit."],
  "answer": 0,
  "why": "الحدث الأسبق بياخد الماضي التام (had lost) واللي بعده ماضي بسيط (were fitted)."},
 {"q": "تغيّر لون السن الداخلي (intrinsic) سببه إيه؟",
  "options": ["شاي وقهوة على السطح", "صبغة أو إصابة قديمة أو دواء جوه السن", "دخان", "عدم استخدام فرشاة"],
  "answer": 1,
  "why": "الخارجي (extrinsic) على السطح من الشاي والقهوة والدخان، والداخلي جوه السن من صبغة أو إصابة أو دواء."},
]

TERMS = [
 ("طب الأسنان التجميلي", "Cosmetic dentistry"),
 ("علم الجمال", "Aesthetics"),
 ("ابتسامة جديدة", "Smile makeover"),
 ("طب الأسنان الترميمي", "Restorative dentistry"),
 ("التعويضات السنية", "Dental prosthetics"),
 ("تغيّر اللون", "Discoloration"),
 ("تصبغ", "Staining"),
 ("تبييض الأسنان", "Teeth whitening (bleaching)"),
 ("قشرة الأسنان", "Veneer"),
 ("مادة مركبة", "Composite material"),
 ("زراعة الأسنان", "Dental implant"),
 ("تيتانيوم", "Titanium"),
 ("عظم الفك", "Jawbone"),
 ("تاج", "Dental crown (cap)"),
 ("طقم أسنان", "Denture"),
 ("تجميل السن بالحشو", "Tooth bonding"),
 ("تشكيل المينا", "Enamel shaping"),
 ("تقويم الأسنان", "Orthodontics"),
 ("ترتيب الأسنان", "Alignment"),
 ("سن مكسور", "Chipped tooth"),
 ("الماضي البسيط", "Simple past"),
 ("الماضي المستمر", "Past continuous"),
 ("الماضي التام", "Past perfect"),
]

chapter = {
 "titleAr": "تجميل الأسنان: الفن والعلم والأزمنة الماضية",
 "titleEn": "Cosmetic Dentistry: Art and Science, and the Past Tenses",
 "deep": True,
 "sections": [{"ar": title, "blocks": [{"t": "p", "x": text} for text in texts]} for title, texts in AR],
 "figures": [],
 "quiz": QUIZ,
 "essays": [
  {"q": "اشرح الفرق بين الفينير والتاج والزرع من ناحية الجزء اللي كل واحد بيغطيه أو بيحلّه.",
   "a": "الفينير قشرة بتغطي وش السن الأمامي وبتغيّر لونه أو شكله. التاج غطاء كامل بيغطي السن اللي فضل بعد التحضير. الزرع جذر صناعي من التيتانيوم بيتحط في عظم الفك وبعدها بيتحط عليه تاج. يعني الفينير سطح، والتاج غلاف كامل، والزرع بديل للجذر."},
  {"q": "اكتب جملتين عن حالة مريض: واحدة بالماضي المستمر وواحدة بالماضي التام، واشرح ليه كل واحدة في الزمن ده.",
   "a": "مثال: The dentist was taking the impression when the light went out (المستمر للخلفية الجارية، والبسيط للحدث اللي قطعها). The patient had lost two incisors before the veneers were fitted (التام للحدث الأسبق، والبسيط للحدث اللي بعده)."},
 ],
 "terms": [{"ar": a, "en": e} for a, e in TERMS],
 "sources": [
  {"title": "English for Dentistry (One) — Unit Four: Cosmetic Dentistry: Art and Science; Past Tenses in English",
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
ar['english-ch04'] = chapter
json.dump(ar, open('src/content/json/english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

en = json.load(open('src/content/en-english.json', encoding='utf-8'))
en['english-ch04'] = {"sections": [
    {"headingEn": title, "arabic": {"ar": AR[i][0]},
     "blocks": [{"type": "paragraph", "text": text} for text in texts]}
    for i, (title, texts) in enumerate(EN)]}
json.dump(en, open('src/content/en-english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print('chapter four written:', len(chapter['sections']), 'sections,',
      sum(len(s['blocks']) for s in chapter['sections']), 'blocks,',
      len(QUIZ), 'questions,', len(TERMS), 'terms')
