/*
  Saytdagi hamma matn va havolalar shu faylda. Saytni o'zgartirish uchun
  boshqa faylga tegish shart emas.

  Apostrof: o', g', ma'lumot kabi so'zlarni oddiy ' bilan yozavering,
  sayt uni o'zi to'g'ri belgiga almashtiradi (src/matn.ts).
*/

// Telegram username, @ belgisisiz. Hamma Telegram havolalari shundan olinadi.
const telegram = "yursunbayev";

export const sayt = {
  // Domen ulaganda faqat shu qatorni almashtiring.
  manzil: "https://yursunbayev.vercel.app",

  // Brauzer varag'ida va havola yuborilganda ko'rinadi.
  nom: "Yursunbayev, veb dasturchi",
  tavsif:
    "React saytlar, login va ma'lumotlar bazasi bor saytlar, admin panellar va brauzerda ochiladigan 3D o'yinlar qilaman.",
};

export type Havola = { nom: string; havola: string };

export const menyu: Havola[] = [
  { nom: "haqimda", havola: "#haqimda" },
  { nom: "ishlar", havola: "#ishlar" },
  { nom: "ko'nikmalar", havola: "#konikmalar" },
  { nom: "aloqa", havola: "#aloqa" },
];

export const bosh = {
  ism: "YURSUNBAYEV",
  kasb: "VEB DASTURCHI",
  yuqoriMatn: "Saytning ko'rinishini ham, orqasida ishlaydigan qismini ham qilaman.",
  pastMatn: "Hozir Vionex ustida ishlayapman. Bu o'zimning Telegram klientim.",
  havola: { nom: "Telegram", havola: `https://t.me/${telegram}` } satisfies Havola,

  // public/men.jpg qo'shilsa, sayt uning o'rniga o'shani oq-qora qilib qo'yadi.
  rasm: "/qush.webp",
  rasmMatni: "Devor yonida uchayotgan qush va uning devorga tushgan soyasi",
};

export const haqimda = {
  sarlavha: "HAQIMDA",
  asosiy:
    "Veb dasturchiman. React'da sayt qilaman, kerak bo'lsa login, ma'lumotlar bazasi va admin paneli bilan.",
  qolgani: [
    "Brauzerda ochiladigan 3D o'yinlar ham qilaman. Bittasida telefon rulga aylanadi, uni pastda, ishlar orasida ko'rasiz.",
    "Ishlayotganda Claude Code'dan foydalanaman.",
    // Qiziqishlaringizni shu yerga yangi qator qilib qo'shing, masalan:
    // "Ishdan tashqari ... qiziqaman.",
  ],
};

export type Ish = {
  nom: string;
  matn: string;
  texnologiyalar: string[];
  rasm: string;
  rasmMatni: string;
  rasmIzohi?: string;
  telefonRasmi?: string;
  telefonRasmiMatni?: string;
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
      matn: "O'zimning Telegram klientim, ya'ni Telegram uchun alohida ilova. Windows va telefon uchun qilyapman. Hali tayyor emas, shuning uchun havolasi yo'q.",
      texnologiyalar: ["React", "TypeScript", "GramJS", "Electron"],
      rasm: "/ishlar/vionex-eskiz.webp",
      rasmMatni: "Vionex ilovasining qo'lda chizilgandek eskizi",
      rasmIzohi: "Bu eskiz, ilovaning o'zi emas.",
      belgi: "ishlab chiqilmoqda",
    },
  ],
};

export const konikmalar: { sarlavha: string; royxat: { nom: string; izoh?: string }[] } = {
  sarlavha: "KO'NIKMALAR",
  royxat: [
    { nom: "React saytlar" },
    { nom: "Full-stack saytlar", izoh: "Login va ma'lumotlar bazasi bilan. Baza uchun Supabase ishlataman." },
    { nom: "Admin panel" },
    { nom: "Brauzerdagi 3D o'yinlar" },
  ],
};

export const aloqa = {
  asosiy: { nom: "Telegramdan yozing", havola: `https://t.me/${telegram}` } satisfies Havola,
  matn: "Sayt kerak bo'lsa yoki savolingiz bo'lsa, yozavering.",

  // Username'ni yozib, qator boshidagi // ni olib tashlang.
  tarmoqlar: [
    { nom: `@${telegram}`, havola: `https://t.me/${telegram}` },
    // { nom: "Instagram", havola: "https://instagram.com/USERNAME" },
    // { nom: "GitHub", havola: "https://github.com/USERNAME" },
  ] as Havola[],

  tepaga: "tepaga",
};
