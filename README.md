# Yursunbayev

Shaxsiy saytim: https://yursunbayev.vercel.app

React, TypeScript va Vite'da qilingan. Uslubi oddiy CSS. Matn, rasm va statistika Supabase'da turadi.

| Papka | Nima |
| --- | --- |
| `src` | sayt |
| `admin` | admin panel, alohida manzilda ochiladi |
| `supabase/baza.sql` | baza jadvallari va ruxsatlar |

## Ishga tushirish

```
npm install
npm run dev         # sayt
npm run dev:admin   # admin panel
```

`npm run build` saytni `dist` papkasiga, `npm run build:admin` panelni `dist-admin` papkasiga yig'adi.

## Nimani qayerdan o'zgartirish mumkin

Matnlar, loyihalar, narxlar, rasmlar, telefon va havolalar admin paneldan o'zgaradi. Saqlangani saytda darrov ko'rinadi.

`src/data.ts` da boshlang'ich nusxa turadi, baza ochilmay qolsa sayt o'shani ko'rsatadi. Kodda faqat ikki narsa o'zgartiriladi:

- sayt manzili: `src/data.ts` ichidagi `sayt.manzil`. Canonical, Open Graph, `sitemap.xml` va `robots.txt` manzilni o'shandan oladi;
- havola yuborilganda chiqadigan rasm: `public/og.jpg`, 1200×630.

## Baza

Yangi Supabase loyihasida `supabase/baza.sql` SQL Editor'da bir marta ishga tushiriladi, keyin admin akkauntining `id` si `adminlar` jadvaliga qo'shiladi. Matnni hamma o'qiydi, o'zgartirish va statistikani ko'rish esa faqat `adminlar` dagi akkauntga ochiq. Buni bazaning o'zi tekshiradi.

Statistikada qurilma turi, modeli, brauzer va qaysi saytdan kelgani yoziladi. IP manzil va joylashuv yozilmaydi.

## Rasm va shrift

- Bosh ekrandagi rasm: [Magpie's Shadow](https://commons.wikimedia.org/wiki/File:Magpie%27s_Shadow_(Unsplash).jpg), muallifi Darius K (Unsplash'da drazgoosh), litsenziyasi [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- Shrift: [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), SIL Open Font License 1.1. Litsenziya matni `public/shrift/OFL.txt` da. Shrift faylida faqat saytga kerakli belgilar qoldirilgan.
- Loyiha rasmlari o'sha saytlarning o'zidan olingan skrinshotlar. Vionex'da faqat kirish sahifasi ko'rsatilgan.

Har bir `.webp` rasm yonida shu nomli `.jpg` ham turadi: eski iPhone'lar webp'ni ochmaydi. Rasmni almashtirsangiz, ikkalasini ham almashtiring.
