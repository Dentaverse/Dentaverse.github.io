"""Writes the English subject's chapter two (book unit two) into the Arabic and English trees.

The Arabic chapter follows the official unit's own order: the nutrition reading first, then the verb
system. The English mirror carries the same number of blocks in every section, because the parity
check compares block counts and a short mirror shows up as a broken chapter.
"""
import json

AR = [
 ("ليه الكلام ده مهم؟", [
  "الوحدة دي بتجمع حاجتين بييجوا مع بعض في الامتحان: كلام عن الغذاء وصحة الفم، وقواعد نظام الفعل الإنجليزي. الطالب اللي بيذاكر الموضوع من غير الأفعال بيحفظ كلام، واللي بيذاكر الأفعال لوحده بيعرف قاعدة ومش عارف يستخدمها في جملة عن أسنانه.",
  "الوحدة في الكتاب الرسمي بتبدأ بقراءة عن الغذاء وصحة الفم، وبعدها الجزء اللغوي عن نظام الفعل: الزمن، والجهة، والصيغة، وأنواع الأفعال. الشرح هنا بيمشي بنفس الترتيب ده.",
  "الوحدة = موضوع سني + قاعدة لغوية، والامتحان بيسأل في الاتنين.",
 ]),
 ("الكلام ده بيطلب منك إيه", [
  "المطلوب منك تطلع من الوحدة بتلات حاجات: تفهم نص إنجليزي عن الغذاء وصحة الفم، وتعرف تعبّر عن نفسك بفعل في الزمن الصح، وتعرف تفرّق بين أنواع الفعل لما يتقالك «حدد نوع الفعل في الجملة دي».",
  "الأسئلة في آخر الشابتر مبنية على التلاتة دول، مش على حفظ تعريفات.",
 ]),
 ("السكريات وتسوس الأسنان", [
  "السكر نفسه مش هو اللي بيعمل التسوس؛ البكتيريا في البلاك بتخمّر السكريات وتطلّع أحماض، والأحماض دي هي اللي بتذوّب المينا. عشان كده السؤال الصح مش «كام سكر أكلت؟» بس، لكن «السكر فضل على الأسنان قد إيه؟».",
  "النشا المطبوخ (عيش، بطاطس، مكرونة) بيتكسر في الفم لسكريات بسيطة، فبيغذي نفس البكتيريا. يعني الأكل اللي مش حلو طعمه ممكن يكون وقود للتسوس.",
  "التسوس نتيجة حمض، والحمض نتيجة تخمير السكريات على سطح السن.",
 ]),
 ("عدد المرات أهم من الكمية", [
  "اللعاب بيغسل السكر ويرجّع حموضة الفم لطبيعتها، وعملية الرجوع دي بتاخد وقت. لو الطالب بياكل حلويات صغيرة كل نص ساعة، الفم بيفضل في الحموضة طول اليوم، ولو نفس الكمية اتاكلت مرة واحدة، الفم بيرجع لطبيعته بعدها.",
  "عشان كده النصيحة العملية في الوحدة: قلّل عدد المرات اللي السكر بيلمس الأسنان، مش الكمية بس.",
  "اللي بيأذي هو تكرار نوبات السكر، مش مجموع السكر في اليوم.",
 ]),
 ("الحمض والتآكل", [
  "غير التسوس، فيه التآكل: حمض جاي من بره السن، من مشروبات غازية أو عصير ليمون أو ارتجاع معدي، بيدوّب المينا من غير بكتيريا. السن في الحالة دي بيبان لامع ومقعرّ، وبعدها بيحصل حساسية.",
  "الفرق في الفحص: التسوس بيبدأ في مناطق البلاك (شقوق وأسطح جانبية)، والتآكل بيصيب الأسطح اللي الحمض بيلمسها، زي السطح الداخلي للأسنان الأمامية العلوية في الارتجاع.",
  "تسوس = حمض من بكتيريا. تآكل = حمض من بره. الاتنين بيدوّبوا المينا، والسبب مختلف.",
 ]),
 ("الفلورايد", [
  "الفلورايد بيقلل ذوبان المينا في الحمض، وبييسّر إعادة التمعدن، وبيقلل قدرة البكتيريا على إنتاج الحمض. عشان كده معجون فيه فلورايد بيشتغل على تلات محاور مرة واحدة.",
  "ومعنى كده للامتحان: الفلورايد مش «بيقتل البكتيريا» بس، ده أشهر خطأ في الأسئلة. الفعل الأساسي بتاعه كيميائي على سطح المينا.",
  "الفلورايد بيقلل الذوبان ويزوّد التمعدن، مش مجرد مطهّر.",
 ]),
 ("نظام الفعل: أربع زوايا", [
  "الكتاب بيقسّم نظام الفعل لأربع زوايا: الزمن (tense) وبيقول إمتى حصل الفعل، والجهة (aspect) وبتقول إزاي الفعل ممتد في الوقت، والصيغة (mood) وبتقول موقف المتكلم من الفعل، وأنواع الأفعال الخاصة (special types) اللي بتتصنّف حسب وظيفتها في الجملة.",
  "كل زاوية ليها سؤال مختلف. لو السؤال «إمتى؟» فالجواب زمن. لو «مستمر ولا خلص؟» فالجواب جهة. لو «طلب ولا شرط ولا حقيقة؟» فالجواب صيغة.",
  "أربع زوايا: إمتى، وإزاي ممتد، وموقف المتكلم، ووظيفة الفعل.",
 ]),
 ("الزمن: حاضر وماضي ومستقبل", [
  "الزمن بيحدد وقت الحدث: She studies every day (حاضر)، She studied yesterday (ماضي)، She will study tomorrow (مستقبل). العلامة الأوضح في الجملة عادةً ظرف الزمن، مش شكل الفعل لوحده.",
  "غلطة شائعة: الطالب بيشوف ing ويفتكرها زمن مستقبل. ing دي جهة استمرار، مش زمن؛ الزمن جاي من الفعل المساعد: is studying حاضر مستمر، was studying ماضي مستمر.",
  "الزمن من الفعل المساعد والظرف، وing لوحدها مش زمن.",
 ]),
 ("الجهة: بسيط ومستمر وتام", [
  "الجهة بتقول إزاي الفعل ممتد: بسيط (simple) بيقول إن الفعل حصل، ومستمر (progressive) بيقول إنه شغال في اللحظة، وتام (perfect) بيربط فعل سابق بلحظة الحاضر، وتام مستمر بيجمع الاتنين.",
  "أوضح مثال للفرق: I read the book (خلصته أو قريت فيه)، I am reading the book (شغال فيه دلوقتي)، I have read the book (خلصته والنتيجة موجودة دلوقتي).",
  "الجهة مش وقت، الجهة شكل امتداد الفعل في الوقت.",
 ]),
 ("الصيغة: خبر وطلب وشرط", [
  "الصيغة بتقول موقف المتكلم: خبرية (indicative) بتقول حقيقة أو معلومة، وأمرية (imperative) بتطلب طلب، وشرطية (subjunctive) بتقول افتراض أو رغبة: If I were the dentist, I would take an x-ray.",
  "علامة الشرطية اللي بتتسأل كتير: were مع كل الضمائر في الافتراض، مش was. وده اللي بيفرّقها عن الماضي العادي.",
  "were في الافتراض = صيغة شرطية، مش ماضي.",
 ]),
 ("أنواع الأفعال الخاصة", [
  "الفعل الرابط (linking) بيربط المبتدأ بوصف: The enamel is hard، وطعم: The soup tastes salty. والفعل المتعدي (transitive) بياخد مفعول به، واللازم (intransitive) مابياخدش. والمساعد (auxiliary) بيساعد الفعل الأساسي: is, has, do. والناقص (modal) بيضيف معنى إمكانية أو وجوب: can, must, should.",
  "التمييز العملي: اسأل «فيه مفعول به بعد الفعل؟» لو أيوه فمتعدي. واسأل «الفعل لوحده بيكفي؟» لو أيوه فلازم.",
  "نوع الفعل بيتحدد من وظيفته في الجملة، مش من شكله.",
 ]),
 ("أخطاء شائعة في الفعل", [
  "أشهر خطأ: مطابقة الفاعل بالفعل في الحاضر (He go بدل He goes)، وخصوصًا لما الفاعل بعيد عن الفعل. وتاني خطأ: استخدام do مع فعل مساعد تاني (doesn't has بدل doesn't have).",
  "وتالت خطأ في الكتابة العلمية: الخلط بين المعلوم والمجهول في نفس الفقرة، فالنص بيبقى مرة «الأسنان بتتأثر» ومرة «السكر بيأثر» من غير سبب.",
  "المطابقة، وتكرار المساعد، والخلط بين المعلوم والمجهول: تلات أخطاء بتيجي في كل امتحان.",
 ]),
]

EN = [
 ("Why this matters", [
  "This unit puts two things together that meet in the exam: the language of nutrition and oral health, and the grammar of the English verb system.",
  "The official unit opens with a reading on nutrition and oral health, then turns to the verb system: tense, aspect, mood and special types of verbs. This chapter follows the same order.",
  "One unit, a dental topic and a grammar topic, and the exam asks about both.",
 ]),
 ("What this lecture asks of you", [
  "By the end you should be able to read an English text about diet and oral health, use a verb in the right tense about your own day, and name the type of a verb when a question asks you to.",
  "The questions at the end of the chapter test those three things, not definitions on their own.",
 ]),
 ("Sugars and dental caries", [
  "Sugar does not decay the tooth by itself. Bacteria in plaque ferment sugars and produce acids, and those acids dissolve enamel. The useful question is therefore not only how much sugar was eaten, but how long sugar stayed on the tooth.",
  "Cooked starch, such as bread, potato and pasta, is broken down in the mouth into simple sugars and feeds the same bacteria, so food that does not taste sweet can still be fuel for decay.",
  "Decay is the result of acid, and the acid is the result of sugar being fermented on the tooth surface.",
 ]),
 ("Frequency matters more than amount", [
  "Saliva washes sugar away and brings the mouth back to its normal acidity, and that return takes time. Small sweet snacks every half hour keep the mouth acidic all day, while the same amount eaten at once lets the mouth recover.",
  "The practical advice in the unit is therefore to reduce how often sugar touches the teeth, not only how much of it is eaten.",
  "What harms the tooth is the number of sugar episodes, not the total sugar in a day.",
 ]),
 ("Acid and erosion", [
  "Beyond decay there is erosion: acid from outside the tooth, from fizzy drinks, lemon juice or stomach reflux, dissolving enamel without bacteria. The tooth then looks glossy and scooped out, and sensitivity follows.",
  "The examination separates them by place: caries starts where plaque sits, in fissures and approximal surfaces, while erosion affects the surfaces the acid reaches, such as the palatal surface of upper front teeth in reflux.",
  "Caries is acid from bacteria; erosion is acid from outside. Both dissolve enamel, for different reasons.",
 ]),
 ("Fluoride", [
  "Fluoride reduces how much enamel dissolves in acid, helps remineralisation, and reduces the bacteria's ability to make acid, which is why a fluoride toothpaste works on three fronts at once.",
  "For the exam this means fluoride is not simply an antibacterial: its main action is chemical at the enamel surface, and that is where the common wrong answer lies.",
  "Fluoride lowers dissolution and raises remineralisation; it is not just a disinfectant.",
 ]),
 ("The verb system: four areas", [
  "The book divides the verb system into four areas: tense, which says when an action happens; aspect, which says how it extends through time; mood, which says the speaker's attitude to it; and special types of verbs, classified by what they do in the sentence.",
  "Each area answers a different question: when, how it extends, what the speaker thinks of it, and what the verb does grammatically.",
  "Four areas: when, how it extends, the speaker's attitude, and the verb's job.",
 ]),
 ("Tense: present, past, future", [
  "Tense places the action in time: She studies every day, She studied yesterday, She will study tomorrow. The clearest signal in the sentence is usually the time expression, not the shape of the verb alone.",
  "A common mistake is to read -ing as a tense. It marks aspect, not time: the tense comes from the auxiliary, as in is studying or was studying.",
  "Tense comes from the auxiliary and the time expression; -ing on its own is not a tense.",
 ]),
 ("Aspect: simple, progressive, perfect", [
  "Aspect says how the action extends: simple states that it happens, progressive that it is in progress, perfect that it is finished with a result in the present, and perfect progressive combines the two.",
  "The clearest contrast is I read the book, I am reading the book, and I have read the book.",
  "Aspect is not time; aspect is the shape of the action across time.",
 ]),
 ("Mood: indicative, imperative, subjunctive", [
  "Mood carries the speaker's attitude: the indicative states a fact, the imperative gives an instruction, and the subjunctive states a hypothesis or a wish, as in If I were the dentist, I would take an x-ray.",
  "The signal students are asked about most is were with every subject in a hypothesis, not was.",
  "Were in a hypothesis marks the subjunctive, not the past.",
 ]),
 ("Special types of verbs", [
  "A linking verb joins the subject to a description, as in The enamel is hard or The soup tastes salty. A transitive verb takes an object, an intransitive one does not, an auxiliary helps the main verb, and a modal adds possibility or obligation.",
  "In practice, ask whether an object follows the verb, and whether the verb makes sense on its own.",
  "The type of a verb is decided by its job in the sentence, not by its shape.",
 ]),
 ("Common mistakes with verbs", [
  "The most common error is subject-verb agreement in the present, especially when the subject is far from the verb, and the second is doubling an auxiliary, as in doesn't has.",
  "The third, in scientific writing, is switching between active and passive inside one paragraph without a reason.",
  "Agreement, doubled auxiliaries, and mixed voice: three errors that come up every term.",
 ]),
]

QUIZ = [
 {"q": "أي جملة فيها فعل رابط (linking verb)؟", "options": ["The soup tastes salty.", "The dentist removed the tooth.", "She brushes twice a day.", "They will come tomorrow."], "answer": 0, "why": "tastes هنا بيربط المبتدأ بوصف، مش بيعمل حركة على مفعول. الباقي أفعال حركة أو زمن."},
 {"q": "في جملة «She is studying now»، الفعل المساعد is بيحدد إيه؟", "options": ["الجهة فقط", "الزمن (حاضر) والجهة (مستمر)", "الصيغة الشرطية", "نوع الفعل المتعدي"], "answer": 1, "why": "الفعل المساعد is بيحدد الحاضر، وing بتحدد الاستمرار. الاتنين مع بعض: حاضر مستمر."},
 {"q": "أي جملة صيغتها شرطية (subjunctive)؟", "options": ["If I were the dentist, I would take an x-ray.", "If I was late, I called the clinic.", "I am taking an x-ray now.", "The x-ray is on the table."], "answer": 0, "why": "were مع I في الافتراض علامة الشرطية، مش ماضي عادي."},
 {"q": "إيه اللي بيخلي السكر يأذي السن أكتر؟", "options": ["كمية السكر في اليوم", "عدد المرات اللي السكر بيلمس السن", "نوع السكر أبيض ولا بني", "درجة حرارة السكر"], "answer": 1, "why": "كل نوبة سكر بتفتح فترة حمض، واللعاب محتاج وقت يرجّع الفم لطبيعته. التكرار هو العامل الحاسم."},
 {"q": "التآكل (erosion) بيختلف عن التسوس في إيه؟", "options": ["التآكل سببه حمض من بره السن، والتسوس حمض من بكتيريا البلاك", "التآكل بيصيب الأطفال بس", "التسوس مش بيأثر على المينا", "الاتنين نفس الحاجة باسمين"], "answer": 0, "why": "المصدر هو الفرق: حمض خارجي (مشروب أو ارتجاع) ضد حمض بكتيري من تخمير السكريات."},
 {"q": "أي جملة فيها فعل لازم (intransitive)؟", "options": ["He opened the clinic.", "The patient slept.", "She gave the child a brush.", "They cleaned the chair."], "answer": 1, "why": "slept مابياخدش مفعول به. الباقي أفعال متعدية ومحتاجة مفعول."},
]

TERMS = [
 ("السكريات القابلة للتخمير", "Fermentable carbohydrates"),
 ("البلاك", "Dental plaque"),
 ("التسوس", "Dental caries"),
 ("التآكل", "Erosion"),
 ("المينا", "Enamel"),
 ("إعادة التمعدن", "Remineralization"),
 ("الفلورايد", "Fluoride"),
 ("اللعاب", "Saliva"),
 ("الزمن", "Tense"),
 ("الجهة", "Aspect"),
 ("الصيغة", "Mood"),
 ("فعل رابط", "Linking verb"),
 ("فعل متعدي", "Transitive verb"),
 ("فعل لازم", "Intransitive verb"),
 ("فعل مساعد", "Auxiliary verb"),
 ("فعل ناقص", "Modal verb"),
 ("المبني للمجهول", "Passive voice"),
 ("المضارع البسيط", "Present simple"),
]

chapter = {
 "titleAr": "الغذاء وصحة الفم ونظام الفعل الإنجليزي",
 "titleEn": "Nutrition and Oral Health, and the English Verb System",
 "sections": [{"ar": title, "blocks": [{"t": "p", "x": text} for text in texts]} for title, texts in AR],
 "figures": [],
 "quiz": QUIZ,
 "essays": [
  {"q": "اشرح الفرق بين التسوس والتآكل، وإزاي كل واحد بيظهر في الفحص.",
   "why": "التسوس حمض بكتيري في مناطق البلاك، والتآكل حمض خارجي على الأسطح المكشوفة. الفحص بيوضح المكان والشكل: تسوس في الشقوق والأسطح الجانبية، وتآكل لامع مقعرّ على السطح اللي بيلمسه الحمض."},
  {"q": "استخدم نظام الفعل الإنجليزي في وصف عادة يومية لمريض: جملة في الحاضر البسيط، وجملة في الحاضر المستمر، وجملة في المضارع التام.",
   "why": "مثال: He brushes twice a day (حاضر بسيط). He is using a soft brush now (حاضر مستمر). He has stopped drinking soda (مضارع تام بنتيجة في الحاضر)."},
 ],
 "terms": [{"ar": a, "en": e} for a, e in TERMS],
 "sources": [
  {"title": "English for Dentistry (One) — Unit Two: Nutrition and Oral/Dental Health; Verb System in English Language",
   "author": "Dr. Ahmed Abd El-Salam Edries",
   "publisher": "Zagazig National University, Faculty of Dentistry",
   "year": "2027",
   "note": "الكتاب الرسمي للمقرر، وهو المصدر الوحيد للوحدة دي."},
 ],
 "videos": [],
}

mirror = {"english-ch02": {
 "sections": [{"headingEn": title, "blocks": [{"type": "paragraph", "text": text} for text in texts]} for title, texts in EN],
}}

for i, (sec, (_, texts)) in enumerate(zip(chapter["sections"], EN)):
    assert len(sec["blocks"]) == len(texts), (i, len(sec["blocks"]), len(texts))
assert len(AR) == len(EN)

ar = json.load(open('src/content/json/english.json', encoding='utf-8'))
ar['english-ch02'] = chapter
json.dump(ar, open('src/content/json/english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

en = json.load(open('src/content/en-english.json', encoding='utf-8'))
en.update(mirror)
json.dump(en, open('src/content/en-english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print('chapter two written:', len(chapter['sections']), 'sections,',
      sum(len(s['blocks']) for s in chapter['sections']), 'blocks,',
      len(QUIZ), 'questions,', len(TERMS), 'terms')
