/* The preview pages: five real pages out of each openly licensed book, rendered from the
   publisher's own PDF at 800px wide and imported by name, because the host hands out asset
   links that expire and the build has no import.meta. Books whose licence is unclear carry no
   preview at all — a link to the publisher's page stands in its place. */

import i0 from './bookimg/grays-anatomy-1918-0.webp';
import i1 from './bookimg/grays-anatomy-1918-1.webp';
import i2 from './bookimg/grays-anatomy-1918-2.webp';
import i3 from './bookimg/grays-anatomy-1918-3.webp';
import i4 from './bookimg/grays-anatomy-1918-4.webp';
import i5 from './bookimg/biology-2e-0.webp';
import i6 from './bookimg/biology-2e-1.webp';
import i7 from './bookimg/biology-2e-2.webp';
import i8 from './bookimg/biology-2e-3.webp';
import i9 from './bookimg/biology-2e-4.webp';
import i10 from './bookimg/concepts-of-biology-0.webp';
import i11 from './bookimg/concepts-of-biology-1.webp';
import i12 from './bookimg/concepts-of-biology-2.webp';
import i13 from './bookimg/concepts-of-biology-3.webp';
import i14 from './bookimg/concepts-of-biology-4.webp';
import i15 from './bookimg/concepts-of-biology-canada-0.webp';
import i16 from './bookimg/concepts-of-biology-canada-1.webp';
import i17 from './bookimg/concepts-of-biology-canada-2.webp';
import i18 from './bookimg/concepts-of-biology-canada-3.webp';
import i19 from './bookimg/concepts-of-biology-canada-4.webp';
import i20 from './bookimg/biology-part-i-0.webp';
import i21 from './bookimg/biology-part-i-1.webp';
import i22 from './bookimg/biology-part-i-2.webp';
import i23 from './bookimg/biology-part-i-3.webp';
import i24 from './bookimg/biology-part-i-4.webp';
import i25 from './bookimg/mt-hood-community-college-bi-0.webp';
import i26 from './bookimg/mt-hood-community-college-bi-1.webp';
import i27 from './bookimg/mt-hood-community-college-bi-2.webp';
import i28 from './bookimg/mt-hood-community-college-bi-3.webp';
import i29 from './bookimg/mt-hood-community-college-bi-4.webp';
import i30 from './bookimg/anatomy-and-physiology-2e-0.webp';
import i31 from './bookimg/anatomy-and-physiology-2e-1.webp';
import i32 from './bookimg/anatomy-and-physiology-2e-2.webp';
import i33 from './bookimg/anatomy-and-physiology-2e-3.webp';
import i34 from './bookimg/anatomy-and-physiology-2e-4.webp';
import i35 from './bookimg/anatomy-physiology-2e-oreg-0.webp';
import i36 from './bookimg/anatomy-physiology-2e-oreg-1.webp';
import i37 from './bookimg/anatomy-physiology-2e-oreg-2.webp';
import i38 from './bookimg/anatomy-physiology-2e-oreg-3.webp';
import i39 from './bookimg/anatomy-physiology-2e-oreg-4.webp';
import i40 from './bookimg/fundamentals-of-anatomy-and--0.webp';
import i41 from './bookimg/fundamentals-of-anatomy-and--1.webp';
import i42 from './bookimg/fundamentals-of-anatomy-and--2.webp';
import i43 from './bookimg/fundamentals-of-anatomy-and--3.webp';
import i44 from './bookimg/fundamentals-of-anatomy-and--4.webp';
import i45 from './bookimg/human-anatomy-and-physiolo-0.webp';
import i46 from './bookimg/human-anatomy-and-physiolo-1.webp';
import i47 from './bookimg/human-anatomy-and-physiolo-2.webp';
import i48 from './bookimg/human-anatomy-and-physiolo-3.webp';
import i49 from './bookimg/human-anatomy-and-physiolo-4.webp';
import i50 from './bookimg/human-physiology-0.webp';
import i51 from './bookimg/human-physiology-1.webp';
import i52 from './bookimg/human-physiology-2.webp';
import i53 from './bookimg/human-physiology-3.webp';
import i54 from './bookimg/human-physiology-4.webp';
import i55 from './bookimg/physiology-0.webp';
import i56 from './bookimg/physiology-1.webp';
import i57 from './bookimg/physiology-2.webp';
import i58 from './bookimg/physiology-3.webp';
import i59 from './bookimg/physiology-4.webp';
import i60 from './bookimg/a-mixed-course-based-researc-0.webp';
import i61 from './bookimg/a-mixed-course-based-researc-1.webp';
import i62 from './bookimg/a-mixed-course-based-researc-2.webp';
import i63 from './bookimg/a-mixed-course-based-researc-3.webp';
import i64 from './bookimg/a-mixed-course-based-researc-4.webp';
import i65 from './bookimg/histology-and-embryology-f-0.webp';
import i66 from './bookimg/histology-and-embryology-f-1.webp';
import i67 from './bookimg/histology-and-embryology-f-2.webp';
import i68 from './bookimg/histology-and-embryology-f-3.webp';
import i69 from './bookimg/histology-and-embryology-f-4.webp';
import i70 from './bookimg/veterinary-histology-0.webp';
import i71 from './bookimg/veterinary-histology-1.webp';
import i72 from './bookimg/veterinary-histology-2.webp';
import i73 from './bookimg/veterinary-histology-3.webp';
import i74 from './bookimg/veterinary-histology-4.webp';
import i75 from './bookimg/biochemistry-free-for-all-0.webp';
import i76 from './bookimg/biochemistry-free-for-all-1.webp';
import i77 from './bookimg/biochemistry-free-for-all-2.webp';
import i78 from './bookimg/biochemistry-free-for-all-3.webp';
import i79 from './bookimg/biochemistry-free-for-all-4.webp';
import i80 from './bookimg/cell-biology-genetics-and-0.webp';
import i81 from './bookimg/cell-biology-genetics-and-1.webp';
import i82 from './bookimg/cell-biology-genetics-and-2.webp';
import i83 from './bookimg/cell-biology-genetics-and-3.webp';
import i84 from './bookimg/cell-biology-genetics-and-4.webp';
import i85 from './bookimg/threshold-concepts-in-bioc-0.webp';
import i86 from './bookimg/threshold-concepts-in-bioc-1.webp';
import i87 from './bookimg/threshold-concepts-in-bioc-2.webp';
import i88 from './bookimg/threshold-concepts-in-bioc-3.webp';
import i89 from './bookimg/threshold-concepts-in-bioc-4.webp';
import i90 from './bookimg/the-fundamentals-of-healthca-0.webp';
import i91 from './bookimg/the-fundamentals-of-healthca-1.webp';
import i92 from './bookimg/the-fundamentals-of-healthca-2.webp';
import i93 from './bookimg/the-fundamentals-of-healthca-3.webp';
import i94 from './bookimg/the-fundamentals-of-healthca-4.webp';
import i95 from './bookimg/exploring-the-u-s-healthca-0.webp';
import i96 from './bookimg/exploring-the-u-s-healthca-1.webp';
import i97 from './bookimg/exploring-the-u-s-healthca-2.webp';
import i98 from './bookimg/exploring-the-u-s-healthca-3.webp';
import i99 from './bookimg/exploring-the-u-s-healthca-4.webp';
import i100 from './bookimg/histology-atlas-cuny-0.webp';
import i101 from './bookimg/histology-atlas-cuny-1.webp';
import i102 from './bookimg/histology-atlas-cuny-2.webp';
import i103 from './bookimg/histology-atlas-cuny-3.webp';
import i104 from './bookimg/histology-atlas-cuny-4.webp';

export type BookPreview = { files: string[]; credit: string; licence: string; nc: boolean; hind?: boolean };

const SRC: Record<string, string> = {
  "grays-anatomy-1918-0.webp": i0,
  "grays-anatomy-1918-1.webp": i1,
  "grays-anatomy-1918-2.webp": i2,
  "grays-anatomy-1918-3.webp": i3,
  "grays-anatomy-1918-4.webp": i4,
  "biology-2e-0.webp": i5,
  "biology-2e-1.webp": i6,
  "biology-2e-2.webp": i7,
  "biology-2e-3.webp": i8,
  "biology-2e-4.webp": i9,
  "concepts-of-biology-0.webp": i10,
  "concepts-of-biology-1.webp": i11,
  "concepts-of-biology-2.webp": i12,
  "concepts-of-biology-3.webp": i13,
  "concepts-of-biology-4.webp": i14,
  "concepts-of-biology-canada-0.webp": i15,
  "concepts-of-biology-canada-1.webp": i16,
  "concepts-of-biology-canada-2.webp": i17,
  "concepts-of-biology-canada-3.webp": i18,
  "concepts-of-biology-canada-4.webp": i19,
  "biology-part-i-0.webp": i20,
  "biology-part-i-1.webp": i21,
  "biology-part-i-2.webp": i22,
  "biology-part-i-3.webp": i23,
  "biology-part-i-4.webp": i24,
  "mt-hood-community-college-bi-0.webp": i25,
  "mt-hood-community-college-bi-1.webp": i26,
  "mt-hood-community-college-bi-2.webp": i27,
  "mt-hood-community-college-bi-3.webp": i28,
  "mt-hood-community-college-bi-4.webp": i29,
  "anatomy-and-physiology-2e-0.webp": i30,
  "anatomy-and-physiology-2e-1.webp": i31,
  "anatomy-and-physiology-2e-2.webp": i32,
  "anatomy-and-physiology-2e-3.webp": i33,
  "anatomy-and-physiology-2e-4.webp": i34,
  "anatomy-physiology-2e-oreg-0.webp": i35,
  "anatomy-physiology-2e-oreg-1.webp": i36,
  "anatomy-physiology-2e-oreg-2.webp": i37,
  "anatomy-physiology-2e-oreg-3.webp": i38,
  "anatomy-physiology-2e-oreg-4.webp": i39,
  "fundamentals-of-anatomy-and--0.webp": i40,
  "fundamentals-of-anatomy-and--1.webp": i41,
  "fundamentals-of-anatomy-and--2.webp": i42,
  "fundamentals-of-anatomy-and--3.webp": i43,
  "fundamentals-of-anatomy-and--4.webp": i44,
  "human-anatomy-and-physiolo-0.webp": i45,
  "human-anatomy-and-physiolo-1.webp": i46,
  "human-anatomy-and-physiolo-2.webp": i47,
  "human-anatomy-and-physiolo-3.webp": i48,
  "human-anatomy-and-physiolo-4.webp": i49,
  "human-physiology-0.webp": i50,
  "human-physiology-1.webp": i51,
  "human-physiology-2.webp": i52,
  "human-physiology-3.webp": i53,
  "human-physiology-4.webp": i54,
  "physiology-0.webp": i55,
  "physiology-1.webp": i56,
  "physiology-2.webp": i57,
  "physiology-3.webp": i58,
  "physiology-4.webp": i59,
  "a-mixed-course-based-researc-0.webp": i60,
  "a-mixed-course-based-researc-1.webp": i61,
  "a-mixed-course-based-researc-2.webp": i62,
  "a-mixed-course-based-researc-3.webp": i63,
  "a-mixed-course-based-researc-4.webp": i64,
  "histology-and-embryology-f-0.webp": i65,
  "histology-and-embryology-f-1.webp": i66,
  "histology-and-embryology-f-2.webp": i67,
  "histology-and-embryology-f-3.webp": i68,
  "histology-and-embryology-f-4.webp": i69,
  "veterinary-histology-0.webp": i70,
  "veterinary-histology-1.webp": i71,
  "veterinary-histology-2.webp": i72,
  "veterinary-histology-3.webp": i73,
  "veterinary-histology-4.webp": i74,
  "biochemistry-free-for-all-0.webp": i75,
  "biochemistry-free-for-all-1.webp": i76,
  "biochemistry-free-for-all-2.webp": i77,
  "biochemistry-free-for-all-3.webp": i78,
  "biochemistry-free-for-all-4.webp": i79,
  "cell-biology-genetics-and-0.webp": i80,
  "cell-biology-genetics-and-1.webp": i81,
  "cell-biology-genetics-and-2.webp": i82,
  "cell-biology-genetics-and-3.webp": i83,
  "cell-biology-genetics-and-4.webp": i84,
  "threshold-concepts-in-bioc-0.webp": i85,
  "threshold-concepts-in-bioc-1.webp": i86,
  "threshold-concepts-in-bioc-2.webp": i87,
  "threshold-concepts-in-bioc-3.webp": i88,
  "threshold-concepts-in-bioc-4.webp": i89,
  "the-fundamentals-of-healthca-0.webp": i90,
  "the-fundamentals-of-healthca-1.webp": i91,
  "the-fundamentals-of-healthca-2.webp": i92,
  "the-fundamentals-of-healthca-3.webp": i93,
  "the-fundamentals-of-healthca-4.webp": i94,
  "exploring-the-u-s-healthca-0.webp": i95,
  "exploring-the-u-s-healthca-1.webp": i96,
  "exploring-the-u-s-healthca-2.webp": i97,
  "exploring-the-u-s-healthca-3.webp": i98,
  "exploring-the-u-s-healthca-4.webp": i99,
  "histology-atlas-cuny-0.webp": i100,
  "histology-atlas-cuny-1.webp": i101,
  "histology-atlas-cuny-2.webp": i102,
  "histology-atlas-cuny-3.webp": i103,
  "histology-atlas-cuny-4.webp": i104,
};

export const previewUrl = (file: string) => SRC[file] ?? "";
export const bookPreviews: Record<string, BookPreview> = {
  "Gray's Anatomy (1918)": {"files": ["grays-anatomy-1918-0.webp", "grays-anatomy-1918-1.webp", "grays-anatomy-1918-2.webp", "grays-anatomy-1918-3.webp", "grays-anatomy-1918-4.webp"], "credit": "Gray's Anatomy, 20th edition, 1918 — Henry Gray, illustrations by Henry Vandyke Carter — public domain", "licence": "Public domain", "nc": false},
  "Biology 2e": {"files": ["biology-2e-0.webp", "biology-2e-1.webp", "biology-2e-2.webp", "biology-2e-3.webp", "biology-2e-4.webp"], "credit": "Biology 2e — Mary Ann Clark, Matthew Douglas, Jung Choi — OpenStax (Rice University) — CC BY-NC-SA 4.0", "licence": "CC BY-NC-SA 4.0", "nc": true},
  "Concepts of Biology": {"files": ["concepts-of-biology-0.webp", "concepts-of-biology-1.webp", "concepts-of-biology-2.webp", "concepts-of-biology-3.webp", "concepts-of-biology-4.webp"], "credit": "Concepts of Biology — Nick Reeves, Jean DeSaix, Barbara Kuehner, Brenda Leady — OpenStax (Rice University) — CC BY-NC-SA 4.0", "licence": "CC BY-NC-SA 4.0", "nc": true},
  "Concepts of Biology - 1st Canadian Edition": {"files": ["concepts-of-biology-canada-0.webp", "concepts-of-biology-canada-1.webp", "concepts-of-biology-canada-2.webp", "concepts-of-biology-canada-3.webp", "concepts-of-biology-canada-4.webp"], "credit": "Concepts of Biology - 1st Canadian Edition — Charles Molnar — eCampusOntario — CC BY 2.0", "licence": "CC BY 2.0", "nc": false},
  "Biology Part I": {"files": ["biology-part-i-0.webp", "biology-part-i-1.webp", "biology-part-i-2.webp", "biology-part-i-3.webp", "biology-part-i-4.webp"], "credit": "Biology Part I — Jung Choi — LOUIS: The Louisiana Library Network — CC BY 4.0", "licence": "CC BY 4.0", "nc": false},
  "Mt Hood Community College Biology 101": {"files": ["mt-hood-community-college-bi-0.webp", "mt-hood-community-college-bi-1.webp", "mt-hood-community-college-bi-2.webp", "mt-hood-community-college-bi-3.webp", "mt-hood-community-college-bi-4.webp"], "credit": "Mt Hood Community College Biology 101 — Lisa Bartee — Open Oregon Educational Resources — CC BY 4.0", "licence": "CC BY 4.0", "nc": false},
  "Anatomy and Physiology 2e": {"files": ["anatomy-and-physiology-2e-0.webp", "anatomy-and-physiology-2e-1.webp", "anatomy-and-physiology-2e-2.webp", "anatomy-and-physiology-2e-3.webp", "anatomy-and-physiology-2e-4.webp"], "credit": "Anatomy and Physiology 2e — J. Gordon Betts, Kelly A. Young, James A. Wise, et al. — OpenStax (Rice University) — CC BY-NC-SA 4.0", "licence": "CC BY-NC-SA 4.0", "nc": true},
  "Anatomy & Physiology 2e (Oregon State edition)": {"files": ["anatomy-physiology-2e-oreg-0.webp", "anatomy-physiology-2e-oreg-1.webp", "anatomy-physiology-2e-oreg-2.webp", "anatomy-physiology-2e-oreg-3.webp", "anatomy-physiology-2e-oreg-4.webp"], "credit": "Anatomy & Physiology 2e (Oregon State edition) — Lindsay M. Biga et al. — Open Oregon State (Oregon State University) — CC BY-NC-SA 4.0", "licence": "CC BY-NC-SA 4.0", "nc": true},
  "Fundamentals of Anatomy and Physiology - Australian Edition": {"files": ["fundamentals-of-anatomy-and--0.webp", "fundamentals-of-anatomy-and--1.webp", "fundamentals-of-anatomy-and--2.webp", "fundamentals-of-anatomy-and--3.webp", "fundamentals-of-anatomy-and--4.webp"], "credit": "Fundamentals of Anatomy and Physiology - Australian Edition — Anna Chruścik — University of Southern Queensland (UniSQ Open Textbooks) — CC BY-SA 4.0", "licence": "CC BY-SA 4.0", "nc": false},
  "Human Anatomy and Physiology Laboratory Manual: Understanding How Structure Determines Function": {"files": ["human-anatomy-and-physiolo-0.webp", "human-anatomy-and-physiolo-1.webp", "human-anatomy-and-physiolo-2.webp", "human-anatomy-and-physiolo-3.webp", "human-anatomy-and-physiolo-4.webp"], "credit": "Human Anatomy and Physiology Laboratory Manual: Understanding How Structure Determines Function — Maria Carles — ROTEL Project — CC BY-NC-SA 4.0", "licence": "CC BY-NC-SA 4.0", "nc": true},
  "Human Physiology": {"files": ["human-physiology-0.webp", "human-physiology-1.webp", "human-physiology-2.webp", "human-physiology-3.webp", "human-physiology-4.webp"], "credit": "Human Physiology — Human Physiology Students from University of Guelph، تحرير Coral Murrant وKerry Ritchie وJustine Tishinsky وAli Versluis — University of Guelph (Pressbooks) — CC BY 4.0", "licence": "CC BY 4.0", "nc": false},
  "Physiology": {"files": ["physiology-0.webp", "physiology-1.webp", "physiology-2.webp", "physiology-3.webp", "physiology-4.webp"], "credit": "Physiology — Charles Asbury — University of Washington (Pressbooks) — CC BY 4.0", "licence": "CC BY 4.0", "nc": false},
  "A Mixed Course-Based Research Approach to Human Physiology": {"files": ["a-mixed-course-based-researc-0.webp", "a-mixed-course-based-researc-1.webp", "a-mixed-course-based-researc-2.webp", "a-mixed-course-based-researc-3.webp", "a-mixed-course-based-researc-4.webp"], "credit": "A Mixed Course-Based Research Approach to Human Physiology — Karri Haen Whitmer — Iowa State University Digital Press — CC BY-SA 4.0", "licence": "CC BY-SA 4.0", "nc": false},
  "Histology and Embryology for Dental Hygiene": {"files": ["histology-and-embryology-f-0.webp", "histology-and-embryology-f-1.webp", "histology-and-embryology-f-2.webp", "histology-and-embryology-f-3.webp", "histology-and-embryology-f-4.webp"], "credit": "Histology and Embryology for Dental Hygiene — Laird C. Sheldahl — Open Oregon Educational Resources — CC BY-NC-SA 4.0", "licence": "CC BY-NC-SA 4.0", "nc": true},
  "Veterinary Histology": {"files": ["veterinary-histology-0.webp", "veterinary-histology-1.webp", "veterinary-histology-2.webp", "veterinary-histology-3.webp", "veterinary-histology-4.webp"], "credit": "Veterinary Histology — Ryan Jennings, Christopher Premanandan — The Ohio State University Libraries — CC BY-NC 4.0", "licence": "CC BY-NC 4.0", "nc": true},
  "Biochemistry: Free For All": {"files": ["biochemistry-free-for-all-0.webp", "biochemistry-free-for-all-1.webp", "biochemistry-free-for-all-2.webp", "biochemistry-free-for-all-3.webp", "biochemistry-free-for-all-4.webp"], "credit": "Biochemistry: Free For All — Kevin Ahern, Indira Rajagopal, Taralyn Tan — Oregon State University — CC BY-NC 4.0", "licence": "CC BY-NC 4.0", "nc": true},
  "Cell Biology, Genetics, and Biochemistry for Pre-Clinical Students": {"files": ["cell-biology-genetics-and-0.webp", "cell-biology-genetics-and-1.webp", "cell-biology-genetics-and-2.webp", "cell-biology-genetics-and-3.webp", "cell-biology-genetics-and-4.webp"], "credit": "Cell Biology, Genetics, and Biochemistry for Pre-Clinical Students — Renée J. LeClair — Virginia Tech Publishing — CC BY-NC-SA 4.0", "licence": "CC BY-NC-SA 4.0", "nc": true},
  "Threshold Concepts in Biochemistry": {"files": ["threshold-concepts-in-bioc-0.webp", "threshold-concepts-in-bioc-1.webp", "threshold-concepts-in-bioc-2.webp", "threshold-concepts-in-bioc-3.webp", "threshold-concepts-in-bioc-4.webp"], "credit": "Threshold Concepts in Biochemistry — Julian Pakay — La Trobe eBureau (La Trobe University) — CC BY-NC-SA 4.0", "licence": "CC BY-NC-SA 4.0", "nc": true},
  "The Fundamentals of Healthcare Administration: Navigating Challenges and Coordinating Care": {"files": ["the-fundamentals-of-healthca-0.webp", "the-fundamentals-of-healthca-1.webp", "the-fundamentals-of-healthca-2.webp", "the-fundamentals-of-healthca-3.webp", "the-fundamentals-of-healthca-4.webp"], "credit": "The Fundamentals of Healthcare Administration: Navigating Challenges and Coordinating Care — Dorothy Howell, Whitney Hamilton, Melissa Jordan — University of North Georgia Press — CC BY-SA 4.0", "licence": "CC BY-SA 4.0", "nc": false},
  "Exploring the U.S. Healthcare System": {"files": ["exploring-the-u-s-healthca-0.webp", "exploring-the-u-s-healthca-1.webp", "exploring-the-u-s-healthca-2.webp", "exploring-the-u-s-healthca-3.webp", "exploring-the-u-s-healthca-4.webp"], "credit": "Exploring the U.S. Healthcare System — Karen Valaitis — University of West Florida Pressbooks — CC BY-NC-SA 4.0", "licence": "CC BY-NC-SA 4.0", "nc": true},
  "Histology Atlas: Basic Mammalian Tissue Types (BIOL 105)": {"files": ["histology-atlas-cuny-0.webp", "histology-atlas-cuny-1.webp", "histology-atlas-cuny-2.webp", "histology-atlas-cuny-3.webp", "histology-atlas-cuny-4.webp"], "credit": "Histology Atlas: Basic Mammalian Tissue Types (BIOL 105) — Joshua Barnes, Daniel J. Yakubov, Nathalia G. Holtzman, Corinna Singleman — CUNY Academic Works (Queens College) — CC BY-NC 4.0", "licence": "CC BY-NC 4.0", "nc": true},
};
