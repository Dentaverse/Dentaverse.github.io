"""English subject, chapter three: book unit three — viruses in dental practice, and the present tenses.

Same shape as chapter two: twelve sections, equal block counts in the English mirror, six questions,
a terms table, one source (the official unit), and the Arabic title of every section carried on the
English section so the translation lands under the right one.
"""
import json

AR = [
 ("ليه الكلام ده مهم؟", [
  "الوحدة دي عن الفيروسات في ممارسة طب الأسنان: اللي بيوصلك من المريض، واللي بيوصلك من الأدوات، واللي بتحمله إنت وبتنقله له. وده مش موضوع نظري — ده اللي بيحدد إنت بتلبس إيه، وبتعقم إزاي، وبتتعامل إزاي مع وخز الإبرة.",
  "الجزء اللغوي في نفس الوحدة هو الأزمنة الحاضرة: البسيط والمستمر والتام. وهي أكتر تلات أزمنة هتستخدمهم وإنت بتكتب عن العدوى، لأنك بتوصف حاجة بتحصل دايمًا، وحاجة بتحصل دلوقتي، وحاجة حصلت ونتيجتها لسه موجودة.",
  "فيروسات في العيادة + تلات أزمنة حاضرة: الاتنين بيتقابلو في جملة واحدة زي The virus stays in the nerve ganglion.",
 ]),
 ("الكلام ده بيطلب منك إيه", [
  "تطلع من الوحدة عارف أربع فيروسات بتقابلك في العيادة، وعارف لكل واحد فيهم طريق العدوى والاحتياط الأساسي، وقادر تحكي عن العدوى بجملة في الزمن الصح.",
  "والأسئلة في الآخر على الاتنين: سؤال عن طريق العدوى، وسؤال عن زمن الجملة.",
 ]),
 ("فيروس الهربس البسيط", [
  "فيروس الهربس البسيط من النوع الأول هو المسؤول عن القروح الباردة حوالين الفم، والنوع التاني حوالين الأعضاء التناسلية، والاتنين ممكن يصيبوا الفم. العدوى بتيجي من اللعاب أو من لمس القروح، وأهم حاجة إن الفيروس بيفضل نايم في العقدة العصبية وبيرجع تاني.",
  "عشان كده القروح بترجع في نفس المكان تقريبًا: الفيروس مش بيدخل من جديد، هو بيصحى من العقدة. وفي العيادة: لمس القروح من غير جوانتي هو أشهر طريق لنقل العدوى من إيد الطبيب لعين المريض.",
  "الهربس بيفضل نايم في العقدة، فالنكس جزء من المرض مش عدوى جديدة.",
 ]),
 ("التهاب الكبد B وC", [
  "فيروس B بينتقل بالدم وسوائل الجسم، وفيروس C بالدم أساسًا. الاتنين ممكن يعدّوا من غير أعراض لسنين، وده اللي بيخليهم خطر في العيادة: المريض اللي شكله سليم ممكن يكون حامل للفيروس.",
  "الاحتياط الأساسي واحد للاتنين: تعقيم الأدوات اللي بتخترق الجلد، والتخلص الآمن من الحاد، وجوانتي ونظارة لما فيه احتمال رشاش. فيه تطعيم فعال ضد B، ومفيش تطعيم ضد C لحد الآن.",
  "B له تطعيم وC مفيش، والاحتياط العملي واحد للاتنين.",
 ]),
 ("فيروس HIV في العيادة", [
  "HIV بينتقل بالدم وسوائل الجسم، وخطر الانتقال في العيادة منخفض جدًا لو الإجراءات الوقائية متبعة. أهم موقف عملي هو وخز الإبرة: غسل المكان بالماء والصابون من غير ضغط، وتقرير فوري، ومتابعة طبية.",
  "واللي بيتسأل في الامتحان: HIV مش بينتقل باللمس ولا بالهوا ولا بأدوات سليمة، وده الفرق بينه وبين الخوف الشائع منه.",
  "HIV خطر مهني منخفض مع الاحتياط، مش عدوى بالتعامل العادي.",
 ]),
 ("فيروس الورم الحلمي البشري HPV", [
  "HPV بينتقل بالتلامس المباشر، وليه أنواع بتعمل الثآليل الفموية وأنواع مرتبطة بأورام الفم والبلعوم. في العيادة: الثآليل بتتشال بإجراءات بتطلّع رشاش أو دخان، والاحتياط هنا تنفسي كمان مش بس دموي.",
  "وده اللي بيفرّقه عن التلاتة التانيين: الطريق الأساسي تلامس مش دم، فالكمامة والنظارة مش رفاهية.",
  "HPV طريقه التلامس، فالحماية فيه تنفسية وتلامسية مش دموية بس.",
 ]),
 ("العدوى العابرة والاحتياطات القياسية", [
  "الاحتياطات القياسية معناها إنك بتعامل كل مريض كأنه مصدر عدوى محتمل، من غير ما تحتاج تعرف تشخيصه. السبب إن أغلب الحاملين للفيروسات من غير أعراض، فسؤال «عندك مرض معدٍ؟» مش أداة وقاية.",
  "الاحتياطات دي: نظافة الإيد، والجوانتي والكمامة والنظارة، والتعامل الآمن مع الحاد، وتعقيم الأدوات، وتغطية الأسطح. وهي نفسها لكل مريض، وده اللي بيخليها قابلة للتنفيذ.",
  "الاحتياطات القياسية لكل مريض، لأن التشخيص مش معروف ولا مضمون.",
 ]),
 ("الأزمنة الحاضرة: بسيط ومستمر وتام", [
  "الحاضر البسيط بيوصف حقيقة أو عادة أو جدول: The virus stays latent in the ganglion. والحاضر المستمر بيوصف حاجة بتحصل دلوقتي أو في الفترة دي: The patient is taking antivirals. والمضارع التام بيربط ماضي بحاضر: The wound has healed.",
  "الفرق العملي في الكتابة العلمية: الحاضر البسيط هو الافتراضي للحقائق، والمستمر لما الحاجة مؤقتة أو جارية، والتام لما النتيجة هي المهمة مش وقت الحدث.",
  "حقيقة = بسيط، مؤقت = مستمر، نتيجة مستمرة = تام.",
 ]),
 ("علامات الحاضر البسيط", [
  "الحاضر البسيط بياخد s مع he/she/it، وبيجي معه ظروف زي every day وusually وalways. وأي جملة بتقول قاعدة ثابتة في الطب بتتكتب بيه: Saliva contains enzymes.",
  "والغلطة الشائعة هنا هي المطابقة: The virus stay بدل stays، خصوصًا لما الفاعل بعيد عن الفعل أو بينهم كلام كتير.",
  "s مع he/she/it، والظرف المتكرر علامة إن الزمن بسيط.",
 ]),
 ("علامات الحاضر المستمر", [
  "الحاضر المستمر = am/is/are + الفعل + ing، وبيجي مع now وat the moment وcurrently. وفي العيادة بيوصف إجراء جاري: The dentist is removing the restoration.",
  "وهو الزمن اللي بيتغلط فيه الطالب لما بيوصف حقيقة: الأسنان بتتأثر بالسكر — دي حقيقة، فبسيط، مش مستمر.",
  "is/are + ing للإجراء الجاري، مش للحقيقة الثابتة.",
 ]),
 ("المضارع التام: النتيجة مش الوقت", [
  "المضارع التام = have/has + التصريف التالت، وبيستعمل لما الحدث حصل في وقت مش محدد والنتيجة موجودة دلوقتي: The patient has completed the course of antibiotics.",
  "والفرق عن الماضي البسيط إن الماضي بيحدد وقت: The patient completed the course last week. لو فيه وقت محدد، مفيش تام.",
  "فيه وقت محدد = ماضي بسيط. مفيش وقت والنتيجة مهمة = مضارع تام.",
 ]),
 ("أخطاء شائعة في الأزمنة الحاضرة", [
  "أشهر تلات أخطاء: مطابقة الفاعل في البسيط، واستخدام المستمر مع أفعال الحالة زي know وcontain، ووضع ظرف زمن ماضي مع المضارع التام (has left yesterday).",
  "والرابع في الكتابة العلمية: الخلط بين البسيط والتام في نفس الفقرة، فالنص بيبقى مرة «العدوى بتنتقل» ومرة «العدوى انتقلت» من غير سبب واضح للقارئ.",
  "أفعال الحالة مابتيجيش مستمرة، والظرف الماضي بيخرج الجملة من التام.",
 ]),
]

EN = [
 ("Why this matters", [
  "This unit is about viruses in dental practice: what reaches you from the patient, what reaches you from the instruments, and what you carry and pass on. It is not theory; it decides what you wear, how you sterilise, and what you do after a needlestick.",
  "The language part of the same unit is the present tenses: simple, continuous and perfect. They are the three you will use most when writing about infection, because you describe what always happens, what is happening now, and what happened with a result that is still here.",
  "Viruses in the clinic and three present tenses meet in one sentence, such as The virus stays in the nerve ganglion.",
 ]),
 ("What this lecture asks of you", [
  "By the end you should know four viruses that meet you in the clinic, the route of each and the basic precaution against it, and you should be able to describe an infection in the right tense.",
  "The questions at the end test both: a question on the route of transmission, and a question on the tense of a sentence.",
 ]),
 ("Herpes simplex virus", [
  "Herpes simplex type 1 causes cold sores around the mouth, type 2 causes genital sores, and both can affect the mouth. Infection comes from saliva or from touching a sore, and the important fact is that the virus stays latent in a nerve ganglion and reactivates later.",
  "That is why sores return in roughly the same place: the virus is not caught again, it wakes up in the ganglion. In the clinic, touching a sore without gloves is the classic route from the clinician's hand to the patient's eye.",
  "Herpes stays latent in the ganglion, so a recurrence is part of the disease, not a new infection.",
 ]),
 ("Hepatitis B and C", [
  "Hepatitis B spreads through blood and body fluids, hepatitis C mainly through blood. Both can be carried for years without symptoms, which is what makes them dangerous in the clinic: a patient who looks well may be carrying the virus.",
  "The basic precaution is the same for both: sterilise anything that breaks the skin, dispose of sharps safely, and wear gloves and eye protection wherever splatter is possible. There is an effective vaccine against B, and none against C so far.",
  "B has a vaccine and C does not; the practical precaution is the same for both.",
 ]),
 ("HIV in the clinic", [
  "HIV spreads through blood and body fluids, and the risk of transmission in a dental clinic is very low when standard precautions are followed. The practical situation that matters is a needlestick: wash the site with soap and water without squeezing, report it at once, and follow medical advice.",
  "The exam point is that HIV is not transmitted by touch, by air, or by a sterilised instrument, which is what separates it from the fear around it.",
  "HIV is a low occupational risk with precautions, not an infection of ordinary contact.",
 ]),
 ("Human papillomavirus", [
  "HPV spreads by direct contact. Some types cause oral warts, and some are linked to cancers of the mouth and pharynx. In the clinic, warts are removed with procedures that produce splatter or smoke, so protection here is respiratory as well as blood-borne.",
  "That is what separates it from the other three: the main route is contact rather than blood, so a mask and eye protection are not optional.",
  "HPV travels by contact, so protection is contact and respiratory, not blood alone.",
 ]),
 ("Cross-infection and standard precautions", [
  "Standard precautions mean treating every patient as a possible source of infection without needing to know the diagnosis. Most carriers of these viruses have no symptoms, so asking whether a patient has an infectious disease is not a protective measure.",
  "The precautions are hand hygiene, gloves, mask and eye protection, safe handling of sharps, sterilisation of instruments, and surface covers. They are the same for every patient, which is what makes them workable.",
  "Standard precautions apply to every patient, because the diagnosis is neither known nor reliable.",
 ]),
 ("Present tenses: simple, continuous, perfect", [
  "The present simple states a fact, a habit or a schedule: The virus stays latent in the ganglion. The present continuous describes what is happening now or around now: The patient is taking antivirals. The present perfect links a past event to the present: The wound has healed.",
  "In scientific writing the practical difference is that the simple is the default for facts, the continuous marks something temporary or in progress, and the perfect marks a result that matters now rather than the time it happened.",
  "Fact, temporary, result: simple, continuous, perfect.",
 ]),
 ("Signals of the present simple", [
  "The present simple takes s with he, she and it, and it appears with every day, usually and always. Any sentence stating a fixed rule in medicine is written in it: Saliva contains enzymes.",
  "The common error is agreement: The virus stay instead of stays, especially when the subject is far from the verb.",
  "s with he, she and it, and a frequency adverb is a sign of the simple.",
 ]),
 ("Signals of the present continuous", [
  "The present continuous is am, is or are plus the verb plus ing, and it appears with now, at the moment and currently. In the clinic it describes a procedure in progress: The dentist is removing the restoration.",
  "It is the tense students reach for when they mean a fact: teeth are affected by sugar is a fact, so it takes the simple, not the continuous.",
  "Is or are plus ing is for what is happening, not for what is always true.",
 ]),
 ("Present perfect: the result, not the time", [
  "The present perfect is have or has plus the third form, and it is used when the event happened at an unspecified time and the result is present: The patient has completed the course of antibiotics.",
  "The contrast is with the past simple, which names the time: The patient completed the course last week. With a definite past time, the perfect is not used.",
  "A named past time takes the past simple; an unnamed one with a present result takes the perfect.",
 ]),
 ("Common mistakes with present tenses", [
  "Three errors come up most: agreement in the simple, the continuous with state verbs such as know and contain, and a past time expression inside a perfect sentence, as in has left yesterday.",
  "A fourth, in scientific writing, is mixing the simple and the perfect inside one paragraph, so the text says the infection spreads and then the infection has spread without a reason the reader can follow.",
  "State verbs avoid the continuous, and a past time expression takes the sentence out of the perfect.",
 ]),
]

QUIZ = [
 {"q": "أي فيروس بيرجع تاني بعد ما يفضل نايم في العقدة العصبية؟",
  "options": ["الهربس البسيط", "فيروس C", "HIV", "HPV"],
  "answer": 0,
  "why": "الهربس بيدخل العقدة ويفضل فيها، والنكس معناه إنه صحى من العقدة مش عدوى جديدة."},
 {"q": "أي فيروس ليه تطعيم فعال؟",
  "options": ["التهاب الكبد B", "التهاب الكبد C", "HIV", "HPV"],
  "answer": 0,
  "why": "B ليه تطعيم فعال، وC مفيش له تطعيم لحد الآن، والاحتياط العملي واحد للاتنين."},
 {"q": "الاحتياطات القياسية معناها إيه؟",
  "options": ["تطبيق الاحتياطات على المرضى المعروف إنهم مصابون فقط", "تطبيق نفس الاحتياطات على كل مريض", "سؤال المريض عن الأمراض المعدية قبل العلاج", "استخدام جوانتي في الحالات المشتبهة بس"],
  "answer": 1,
  "why": "أغلب الحاملين للفيروسات من غير أعراض، فالتشخيص مش أداة وقاية؛ الاحتياطات لكل مريض."},
 {"q": "في جملة «The virus stays latent in the ganglion»، الزمن بيقول إيه؟",
  "options": ["حقيقة ثابتة (حاضر بسيط)", "إجراء جاري دلوقتي (حاضر مستمر)", "حدث بوقت محدد في الماضي", "نتيجة مستمرة (مضارع تام)"],
  "answer": 0,
  "why": "الحاضر البسيط بيوصف حقيقة أو قاعدة ثابتة، وده اللي بيتقال عن سلوك الفيروس."},
 {"q": "أي جملة صح؟",
  "options": ["The patient has left yesterday.", "The patient left yesterday.", "The patient is knowing the diagnosis.", "The virus stay latent."],
  "answer": 1,
  "why": "وجود ظرف زمن ماضي محدد (yesterday) بيخرج الجملة من المضارع التام للماضي البسيط؛ وknow فعل حالة مابيجيش مستمر، وstay محتاجة s مع virus."},
 {"q": "فيروس HPV في العيادة بيحتاج احتياط إضافي ليه؟",
  "options": ["لأنه بينتقل بالدم", "لأنه بينتقل بالتلامس والإجراءات بتطلّع رشاش أو دخان", "لأنه بيقاوم التعقيم", "لأنه بينتقل بالهوا لمسافات طويلة"],
  "answer": 1,
  "why": "الطريق الأساسي تلامس، وإزالة الثآليل بتطلّع رشاش أو دخان، فالحماية تنفسية كمان."},
]

TERMS = [
 ("الهربس البسيط", "Herpes simplex virus"),
 ("كامن", "Latent"),
 ("العقدة العصبية", "Nerve ganglion"),
 ("النكس", "Recurrence"),
 ("التهاب الكبد B", "Hepatitis B"),
 ("التهاب الكبد C", "Hepatitis C"),
 ("فيروس نقص المناعة البشري", "Human immunodeficiency virus (HIV)"),
 ("فيروس الورم الحلمي البشري", "Human papillomavirus (HPV)"),
 ("الاحتياطات القياسية", "Standard precautions"),
 ("العدوى العابرة", "Cross-infection"),
 ("الحاد", "Sharps"),
 ("وخز الإبرة", "Needlestick injury"),
 ("التعقيم", "Sterilisation"),
 ("الحاضر البسيط", "Present simple"),
 ("الحاضر المستمر", "Present continuous"),
 ("المضارع التام", "Present perfect"),
 ("فعل حالة", "State verb"),
 ("رشاش", "Splatter"),
]

chapter = {
 "titleAr": "الفيروسات في ممارسة طب الأسنان والأزمنة الحاضرة",
 "titleEn": "Viruses in Dental Practice, and the Present Tenses",
 "deep": True,
 "sections": [{"ar": title, "blocks": [{"t": "p", "x": text} for text in texts]} for title, texts in AR],
 "figures": [],
 "quiz": QUIZ,
 "essays": [
  {"q": "قارن بين التهاب الكبد B وHIV من ناحية طريق الانتقال والاحتياط في العيادة.",
   "a": "الاتنين بينتقلوا بالدم وسوائل الجسم، والاحتياط العملي واحد: تعقيم الأدوات اللي بتخترق الجلد، وتخلص آمن من الحاد، وجوانتي ونظارة عند احتمال الرشاش. الفرق إن B ليه تطعيم فعال وHIV لأ، وإن خطر الانتقال في العيادة منخفض جدًا مع الالتزام بالاحتياطات."},
  {"q": "اكتب جملتين عن العدوى: واحدة في الحاضر البسيط وواحدة في المضارع التام، واشرح ليه كل واحدة في الزمن ده.",
   "a": "مثال: The virus stays latent in the nerve ganglion (حاضر بسيط لأنه حقيقة ثابتة عن سلوك الفيروس). The wound has healed (مضارع تام لأن النتيجة موجودة دلوقتي والوقت مش محدد)."},
 ],
 "terms": [{"ar": a, "en": e} for a, e in TERMS],
 "sources": [
  {"title": "English for Dentistry (One) — Unit Three: Viruses in Dental Practice; Verb Tenses: Present Tenses",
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
ar['english-ch03'] = chapter
json.dump(ar, open('src/content/json/english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

en = json.load(open('src/content/en-english.json', encoding='utf-8'))
en['english-ch03'] = {"sections": [
    {"headingEn": title, "arabic": {"ar": AR[i][0]},
     "blocks": [{"type": "paragraph", "text": text} for text in texts]}
    for i, (title, texts) in enumerate(EN)]}
json.dump(en, open('src/content/en-english.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print('chapter three written:', len(chapter['sections']), 'sections,',
      sum(len(s['blocks']) for s in chapter['sections']), 'blocks,',
      len(QUIZ), 'questions,', len(TERMS), 'terms')
