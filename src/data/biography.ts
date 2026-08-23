export type BiographyParagraph = {
  en: string;
  tr: string;
};

/**
 * Source: homepage_texts/melih-cansiz-biyografi.md — 6 paragraphs, each
 * already written in both languages. Kept as structured data (transcribed
 * once here) rather than parsed from markdown at runtime. `**text**` marks
 * the identity-defining phrases (fine arts education, the Farabi/OKKHIO
 * personas, working under his own name) that BioScreen renders in white;
 * everything else renders in the default de-emphasized gray. Phrase
 * boundaries are a judgment call per SYSTEM_UPDATE_PROMPT_14.md Section 2,
 * not a rigid transcription of the source file.
 */
export const BIOGRAPHY: BiographyParagraph[] = [
  {
    en: "Born in Antalya, Turkey, in 1995, Melih Cansız **shaped his education around the visual arts** from an early age, drawn by a natural interest and talent for painting. This path culminated in **a degree from the Painting Department of the Faculty of Fine Arts at Eskişehir Anadolu University**.",
    tr: "1995 yılında Antalya'da doğdu. Küçük yaşlardan itibaren resme duyduğu ilgi ve yetenek doğrultusunda **eğitim hayatını görsel sanatlar üzerine şekillendirdi**; bu süreç **Eskişehir Anadolu Üniversitesi Güzel Sanatlar Fakültesi Resim Bölümü'nde tamamlandı**.",
  },
  {
    en: "Music entered this journey during his high school years, running parallel to his engagement with painting. The visual training he received at university **gave him a framework through which to approach music on his own terms**, developing his own concepts and forms — a shift that **pushed him toward a multidisciplinary practice**.",
    tr: "Resimle iç içe geçen bu yolculuğa, lise yıllarında müzik de dahil oldu. Üniversite döneminde aldığı resim eğitimi, **müziği kendi kavramları ve tasarımları üzerinden okuyabileceği bir zemine dönüştü**; bu da **onu multidisipliner bir üretim anlayışına yöneltti**.",
  },
  {
    en: "Around 2012, **he created the persona Farabi** as part of his musical journey. Active under this identity until 2024, **he produced work that merged organic and electronic synthesis, carrying psychedelic, abstract, and experimental tones**, largely instrumental in nature. During this period, he collaborated with the label Badmash for five years, took part in numerous events both locally and abroad, and worked on collaborative projects with a range of artists.",
    tr: "2012 yılı civarında, müzikal yolculuğunda **Farabi ismiyle bir persona yarattı**. 2024 yılına kadar sürdürdüğü bu kimlik altında, **organik ve elektronik sentezlerin bir araya geldiği; psikedelik, abstract ve deneysel tınılara sahip, ağırlıklı olarak instrumental işler üretti**. Bu dönemde Badmash isimli bir label ile beş yıl boyunca birlikte çalıştı, çok sayıda şehir içi ve şehir dışı etkinlikte yer aldı ve farklı sanatçılarla ortak projeler gerçekleştirdi.",
  },
  {
    en: "After 2024, **he launched the persona OKKHIO**. This identity **leans further into electronic production and sound design, drawing on UK sound aesthetics** and working through drum & bass, jungle, and their derivatives. **OKKHIO's sound is defined by experimental explorations of space and atmosphere, foregrounding timelessness and a sense of \"causelessness\" in art**.",
    tr: "2024 sonrasında **OKKHIO personasını açtı**. Bu kimlik, **daha çok elektronik ve sound design odaklı; UK sound estetiğini benimseyen**, drum & bass, jungle ve türevlerini işleyen bir üretim alanı oldu. **OKKHIO'nun sesi, uzay ve atmosfer temalı deneysel denemeler ile zamansızlığı ve sanattaki \"sebepsizliği\" ön plana çıkarır**.",
  },
  {
    en: "In 2025, he presented his experimental work exploring the simultaneous creation of painting and music at the Polish Consulate in Ankara. Building on this, he researched the historical and conceptual links between painting and sound, designing a four-week workshop program titled Sinestezi Laboratuvarı (Synesthesia Laboratory), through which he introduced participants to the historical intersections of visual and auditory art through applied, conceptual exercises. He continues to run these workshops today.",
    tr: "2025 yılında Ankara'daki Polonya Konsolosluğu'nda, resim ve müziğin eşzamanlı üretildiği deneysel çalışmalarını sundu. Bu deneyimlerin ardından, resim ve ses arasındaki tarihsel ve kavramsal bağlantıları araştırarak Sinestezi Laboratuvarı adını verdiği, dört hafta süren atölye programını tasarladı; katılımcıları görsel ve işitsel sanatların tarihteki kesişimleriyle ve farklı uygulamalı çalışmalarla buluşturdu. Bu atölye çalışmalarını halen sürdürmektedir.",
  },
  {
    en: "Beyond these personas, **Melih Cansız works independently under his own name in mix-mastering and sound design**, contributing to post-production, music video, and audio projects for various companies and individual clients.",
    tr: "Tüm bu kimliklerin dışında, **Melih Cansız adıyla mix-mastering ve sound design alanlarında da çalışmalar yürütmektedir**; çeşitli şirketler ve bireysel müşteriler için post prodüksiyon, klip ve ses projelerinde yer almıştır.",
  },
];
