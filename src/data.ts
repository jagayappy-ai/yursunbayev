/*
  Saytning boshlang'ich matni. Asosiy nusxa bazada turadi va admin paneldan
  o'zgartiriladi. Baza ochilmay qolsa, sayt shu fayldagi matnni ko'rsatadi.

  Apostrof: o', g', ma'lumot kabi so'zlarni oddiy ' bilan yozavering,
  sayt uni o'zi to'g'ri belgiga almashtiradi (src/matn.ts).
*/

// Telegram username, @ belgisisiz. Hamma Telegram havolalari shundan olinadi.
const telegram = "yursunbayev";

export const sayt = {
  // Domen ulaganda faqat shu qatorni almashtiring.
  manzil: "https://yursunbayev.vercel.app",

  // Brauzer varag'ida va havola yuborilganda ko'rinadi.
  nom: "Rahimjon Yursunbayev, veb dasturchi",
  tavsif:
    "React saytlar, login va ma'lumotlar bazasi bor saytlar, admin panellar va brauzerda ochiladigan 3D o'yinlar qilaman.",
};

export type Havola = { nom: string; havola: string };

export const menyu: Havola[] = [
  { nom: "haqimda", havola: "#haqimda" },
  { nom: "ishlar", havola: "#ishlar" },
  { nom: "ko'nikmalar", havola: "#konikmalar" },
  { nom: "narxlar", havola: "#narxlar" },
  { nom: "aloqa", havola: "#aloqa" },
];

export const bosh = {
  ism: "YURSUNBAYEV",
  kasb: "VEB DASTURCHI",
  yuqoriMatn: "Saytning ko'rinishini ham, orqasida ishlaydigan qismini ham qilaman.",
  pastMatn: "Hozir Vionex ustida ishlayapman. Bu o'zimning Telegram klientim.",
  havola: { nom: "Telegram", havola: `https://t.me/${telegram}` } satisfies Havola,

  rasm: "/qush.webp",
  telefonRasmi: "/qush-telefon.webp", // telefon uchun yengilroq nusxa
  rasmMatni: "Devor yonida uchayotgan qush va uning devorga tushgan soyasi",
};

export const haqimda = {
  sarlavha: "HAQIMDA",
  asosiy:
    "Men Rahimjon Yursunbayev, Quvasoydanman. Full-stack dasturchiman: saytning ko'rinishini ham, bazasini ham, admin panelini ham o'zim qilaman.",
  qolgani: [
    "Brauzerda ochiladigan 3D o'yinlar ham qilaman. Bittasida telefon rulga aylanadi, uni pastda, ishlar orasida ko'rasiz.",
  ],
  ustun: [
    { nom: "Ism", matn: "Rahimjon Yursunbayev" },
    { nom: "Qayerdan", matn: "Quvasoy, Farg'ona" },
    { nom: "Hozir", matn: "Vionex" },
    { nom: "Asosiy vositalar", matn: "React, TypeScript, Supabase" },
  ],
};

export type Ish = {
  nom: string;
  matn: string;
  texnologiyalar: string[];
  rasm: string;
  rasmMatni: string;
  telefonRasmi?: string;
  telefonRasmiMatni?: string;
  telefonTik?: boolean; // telefon rasmi bo'yiga cho'zilgan bo'lsa: true
  havola?: string; // bo'lmasa, havola chiqmaydi
  belgi?: string; // masalan: "ishlab chiqilmoqda"
};

export const ishlar: { sarlavha: string; royxat: Ish[] } = {
  sarlavha: "ISHLAR",
  royxat: [
    {
      nom: "StudyPath",
      matn: "O'zbekiston va chet el universitetlari bo'yicha qo'llanma. Universitetni qidirib topasiz, qabul talablarini o'qiysiz. Ro'yxatdan o'tish ham bor.",
      texnologiyalar: ["React", "Supabase"],
      rasm: "/ishlar/studypath.webp",
      rasmMatni: "StudyPath saytidagi universitetlar sahifasi",
      havola: "https://studypath-uz.vercel.app",
    },
    {
      nom: "3D mashina o'yini",
      matn: "O'yin kompyuterda ochiladi, telefon esa rul bo'ladi. Telefonni qo'lga olasiz va mashinani o'shandan boshqarasiz.",
      texnologiyalar: ["React"],
      rasm: "/ishlar/oyin.webp",
      rasmMatni: "O'yinning kompyuterdagi ekrani: mashina maydonda burilyapti",
      telefonRasmi: "/ishlar/oyin-telefon.webp",
      telefonRasmiMatni: "O'yinning telefondagi ekrani: rul, gaz va tormoz",
      havola: "https://oyin-three-drab.vercel.app",
    },
    {
      nom: "Vionex",
      matn: "O'zimning Telegram klientim, ya'ni Telegram uchun alohida ilova. Windows va telefon uchun qilyapman.",
      texnologiyalar: ["React", "TypeScript", "GramJS", "Electron"],
      rasm: "/ishlar/vionex.webp",
      rasmMatni: "Vionex'ning kompyuterdagi kirish sahifasi",
      telefonRasmi: "/ishlar/vionex-telefon.webp",
      telefonRasmiMatni: "Vionex'ning telefondagi kirish sahifasi",
      telefonTik: true,
      havola: "https://dist-lemon-nu.vercel.app",
      belgi: "ishlab chiqilmoqda",
    },
  ],
};

export type Konikma = { nom: string; izoh: string; loyiha?: Havola };

export const konikmalar: { sarlavha: string; royxat: Konikma[] } = {
  sarlavha: "KO'NIKMALAR",
  royxat: [
    {
      nom: "React saytlar",
      izoh: "Telefonda ham, kompyuterda ham ishlaydi. Qidiruv, filtr va bir nechta til qo'sha olaman.",
      loyiha: { nom: "StudyPath", havola: "https://studypath-uz.vercel.app" },
    },
    {
      nom: "Full-stack saytlar",
      izoh: "Ro'yxatdan o'tish, login va ma'lumotlar bazasi bilan. Bazasi Supabase'da.",
      loyiha: { nom: "StudyPath", havola: "https://studypath-uz.vercel.app" },
    },
    {
      nom: "Admin panel",
      izoh: "Saytdagi ma'lumotni kod yozmasdan o'zgartirasiz.",
      loyiha: { nom: "StudyPath", havola: "https://studypath-uz.vercel.app" },
    },
    {
      nom: "Kompyuter va telefon ilovalari",
      izoh: "Windows uchun Electron'da. Hozir Telegram klientini shunday qilyapman.",
      loyiha: { nom: "Vionex", havola: "https://dist-lemon-nu.vercel.app" },
    },
    {
      nom: "Brauzerdagi 3D o'yinlar",
      izoh: "O'rnatish shart emas. Ikki kishilik rejim va telefondan boshqarish ham bo'ladi.",
      loyiha: { nom: "3D mashina o'yini", havola: "https://oyin-three-drab.vercel.app" },
    },
  ],
};

export type Narx = { nom: string; matn: string; narx?: string };

export const narxlar: { sarlavha: string; asosiy: string; havola: Havola; royxat: Narx[] } = {
  sarlavha: "NARXLAR",
  asosiy: "Bular boshlang'ich narxlar. Nima kerakligini yozing, aniq summasini ish boshlanishidan oldin aytaman.",
  havola: { nom: "Telegramdan so'rash", havola: `https://t.me/${telegram}` },

  royxat: [
    {
      nom: "Bir sahifali sayt",
      matn: "O'zingiz, xizmatingiz yoki bitta mahsulot haqida. Telefonga ham moslangan.",
      narx: "1 500 000 so'mdan",
    },
    {
      nom: "Ko'p sahifali sayt",
      matn: "Kompaniya, o'quv markaz yoki restoran uchun. Narxi sahifalar soniga bog'liq.",
      narx: "3 000 000 so'mdan",
    },
    {
      nom: "Admin panel",
      matn: "Tayyor saytga qo'shiladi. Matn, rasm va narxlarni o'zingiz o'zgartirasiz.",
      narx: "2 500 000 so'mdan",
    },
    {
      nom: "Login va bazasi bor sayt",
      matn: "Ro'yxatdan o'tish, qidiruv, shaxsiy sahifa. Admin panel ham ichida.",
      narx: "6 000 000 so'mdan",
    },
    {
      nom: "Ilova yoki 3D o'yin",
      matn: "Windows ilovasi yoki brauzerdagi o'yin. Narxi g'oyaning kattaligiga bog'liq.",
      narx: "8 000 000 so'mdan",
    },
  ],
};

export const aloqa = {
  asosiy: { nom: "Telegramdan yozing", havola: `https://t.me/${telegram}` } satisfies Havola,
  matn: "Sayt kerak bo'lsa yoki savolingiz bo'lsa, yozavering.",

  telefonlar: ["+998 20 001 30 85"],

  tarmoqlar: [
    { nom: "Telegram", havola: `https://t.me/${telegram}` },
    { nom: "GitHub", havola: "https://github.com/jagayappy-ai" },
    { nom: "Instagram", havola: "https://www.instagram.com/yursunboyev._/" },
  ] as Havola[],

  tepaga: "tepaga",
};

export const kontent = { sayt, menyu, bosh, haqimda, ishlar, konikmalar, narxlar, aloqa };
export type Kontent = typeof kontent;
