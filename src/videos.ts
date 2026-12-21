/** Verified YouTube lectures per Histology chapter: Arabic first, then English. */
export type ChapterVideo = {
    title: string;
    channel: string;
    duration: string;
    language: 'ar' | 'en';
    url: string;
    /** Only set when the video does not cover the whole chapter. */
    gap?: string;
    optional?: boolean;
};

export const chapterVideos: Record<string, ChapterVideo[]> = {
    microscopy: [
        { title: 'Microtechniques & Micoroscopy part 1 Dr.Zahra 2025/2026 Ain shams', channel: 'Ahmed Zahra - أحمد زهرة', duration: '59:04', language: 'ar', url: 'https://www.youtube.com/watch?v=WMM0ZyTC9qw', gap: 'الجزء الأول بس؛ مفيش جزء تاني متحقق.' },
        { title: 'تحضير المقاطع النسيجية للفحص المجهري', channel: 'Dr. Huzaifa Maznouk', duration: '7:12', language: 'ar', url: 'https://www.youtube.com/watch?v=Oh08SuiLOM8', gap: 'ملخص قصير مش محاضرة كاملة.' },
    ],
    cell: [
        { title: 'Lecture 1. Introduction. Basic Cytology', channel: 'Histology Department KNMU', duration: '1:24:20', language: 'en', url: 'https://www.youtube.com/watch?v=7EZsP9-Z36s', gap: 'قناة القسم؛ اسم المحاضر مش مكتوب.' },
        { title: 'Cell Biology | Cell Structure & Function', channel: 'Ninja Nerd', duration: '55:34', language: 'en', url: 'https://www.youtube.com/watch?v=t5DvF5OVr1Y', gap: 'مفيش اسم محاضر؛ بيتكلم في بيولوجيا الخلية مش على شرائح.' },
    ],
    epithelium: [
        { title: 'شرح الأنسجه الطلائيه / Epithelial Tissues', channel: 'Dr. Mohamed Hamdy', duration: '27:16', language: 'ar', url: 'https://www.youtube.com/watch?v=qmUZwr8L80U' },
        { title: 'FULL LECTURE | Epithelial Tissue: Functions, Characteristics, Layers & Histology', channel: 'Human Anatomy Brad', duration: '26:55', language: 'en', url: 'https://www.youtube.com/watch?v=kgvwxAe_jmw', gap: 'اسم المحاضر مش مكتوب.' },
    ],
    connective: [
        { title: 'Connective Tissue Histology: Loose, Dense, Adipose, Reticular | Histology Made Easy', channel: 'Dr. Aleks Digital Pathology & AI', duration: '37:14', language: 'en', url: 'https://www.youtube.com/watch?v=RTYcat-lV_4' },
        { title: 'Connective Tissue | Connective Tissue Proper | Body Tissues | Human Histology', channel: 'Byte Size Med', duration: '13:32', language: 'en', url: 'https://www.youtube.com/watch?v=xw_ALdt5n-A', gap: 'اسم المحاضر مش مكتوب.' },
    ],
    cartilage: [
        { title: '2020 Histology of cartilage part 1: hyaline cartilage', channel: 'HistoTube dr.Shereen Hamed', duration: '25:13', language: 'ar', url: 'https://www.youtube.com/watch?v=xWSHeoRFmqA', gap: 'الجزء الأول (الهيالين) بس؛ المرن والليفي مش في الفيديو.' },
        { title: 'Structure and Types of Cartilage | Hyaline | Elastic | Fibrocartilage', channel: 'Byte Size Med', duration: '10:24', language: 'en', url: 'https://www.youtube.com/watch?v=4inWF4H6pKE', gap: 'اسم المحاضر مش مكتوب.' },
    ],
    bone: [
        { title: 'Histology of Bone Tissue', channel: 'Stephanie Britton', duration: '27:11', language: 'en', url: 'https://www.youtube.com/watch?v=yxIDQ_qN3HM' },
        { title: 'Osteogenesis Histology (Membranous and Endochondral Ossification) [Bone Histology Part 3 of 3]', channel: 'DaVinci Academy', duration: '19:00', language: 'en', url: 'https://www.youtube.com/watch?v=0YE-2275i8A', gap: 'الجزء الثالث من سلسلة؛ التعظم بس.' },
    ],
    blood: [
        { title: 'Practical Histology: Histology of Human blood smear (film), and blood cells', channel: 'د. أمين الدعيس DR. Amin A. Al-Doaiss', duration: '15:46', language: 'ar', url: 'https://www.youtube.com/watch?v=9cHE2PzOccY', gap: 'فيديو عملي؛ مش بيغطي تكوين الدم.' },
        { title: 'Histology of Blood', channel: 'Dewan Raja', duration: '17:18', language: 'en', url: 'https://www.youtube.com/watch?v=bLd4-cpAhcs' },
    ],
    muscular: [
        { title: '4a-Histology of Skeletal muscles-Muscular tissue', channel: 'Dr. Iman Nabil Histology for medical students', duration: '1:20:18', language: 'en', url: 'https://www.youtube.com/watch?v=aaRq6DgKzfI' },
        { title: 'Histology of Muscle Tissue Skeletal, Cardiac, and Smooth Muscle', channel: 'Human Anatomy Brad', duration: '6:17', language: 'en', url: 'https://www.youtube.com/watch?v=kJcy82okWSA', gap: 'ملخص قصير؛ اسم المحاضر مش مكتوب.' },
    ],
    nervous: [
        { title: 'Histology of nerves and ganglia', channel: 'Sam Webster', duration: '29:10', language: 'en', url: 'https://www.youtube.com/watch?v=8-08hV9GHNw' },
        { title: 'Nervous Tissue Histology Explained for Beginners', channel: 'Corporis', duration: '8:19', language: 'en', url: 'https://www.youtube.com/watch?v=Le20k-Rysg8', gap: 'مستوى مبتدئ؛ اسم المحاضر مش مكتوب.' },
    ],
    circulatory: [
        { title: '2a-Histology of general structure of blood vessels and large arteries-Cardiovascular system', channel: 'Dr. Iman Nabil Histology for medical students', duration: '36:42', language: 'en', url: 'https://www.youtube.com/watch?v=MGvkCM2iBRM' },
        { title: 'Structure of Blood Vessels | Layers of the Vessel Wall | Blood Vessel Histology', channel: 'Byte Size Med', duration: '6:22', language: 'en', url: 'https://www.youtube.com/watch?v=BAo2UqqyL3g', gap: 'اسم المحاضر مش مكتوب.' },
        { title: 'Histology of heart wall layers - Quick Histology', channel: 'Kenhub - Learn Human Anatomy', duration: '4:46', language: 'en', url: 'https://www.youtube.com/watch?v=HFXbeekO_x0', gap: 'اختياري: جزء القلب بس، ومختصر جدًا.', optional: true },
    ],
    skin: [
        { title: 'Histology | skin (part 1)', channel: 'Dr. Ali Atheer', duration: '52:33', language: 'ar', url: 'https://www.youtube.com/watch?v=_oE1FHuOOp0', gap: 'الجزء الأول؛ الأدمة والغدد في الجزء التاني.' },
        { title: 'Skin Histology Made Easy', channel: 'Dr. Aleks Digital Pathology & AI', duration: '8:58', language: 'en', url: 'https://www.youtube.com/watch?v=CD-5E9aSSgM' },
    ],
    lymphatic: [
        { title: 'Histology of Lymphatic tissue - Part 5 | Thymus, Tonsil, MALT', channel: 'Human Anatomy Lessons', duration: '17:15', language: 'en', url: 'https://www.youtube.com/watch?v=swkHR5Qzh0s', gap: 'الجزء الخامس من سلسلة؛ التيموس واللوز والـMALT بس.' },
        { title: 'Understanding Lymphatic Organs: Tonsils, Lymph Nodes, and the Spleen', channel: 'Human Anatomy Brad', duration: '8:49', language: 'en', url: 'https://www.youtube.com/watch?v=iMIn449YuvM', gap: 'مفيش تيموس؛ اسم المحاضر مش مكتوب.' },
    ],
};
