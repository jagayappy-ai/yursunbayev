# Yursunbayev

Shaxsiy saytim: https://yursunbayev.vercel.app

React, TypeScript va Vite'da qilingan. Uslubi oddiy CSS, boshqa kutubxona yo'q.

## Ishga tushirish

```
npm install
npm run dev
```

Tayyor sayt `npm run build` bilan yig'iladi, natija `dist` papkasiga tushadi.

## Saytni yangilash

```
vercel --prod
```

GitHub'ga push qilishning o'zi saytni yangilamaydi.

## Nimani qayerdan o'zgartirish mumkin

| Nima | Qayerda |
| --- | --- |
| Hamma matn va havolalar | `src/data.ts` |
| Telegram username | `src/data.ts` boshidagi `telegram` |
| Narxlar va telefon raqamlar | `src/data.ts` ichidagi `narxlar` va `aloqa` |
| Sayt manzili | `src/data.ts` ichidagi `sayt.manzil` |
| Bosh ekrandagi rasm | `public/men.jpg` |
| Havola yuborilganda chiqadigan rasm | `public/og.jpg`, 1200×630 |

Domen ulaganda faqat `sayt.manzil` qatori almashadi. Canonical, Open Graph, `sitemap.xml` va `robots.txt` manzilni o'shandan oladi.

`public/men.jpg` qo'yilsa, keyingi build'da qush o'rniga o'sha rasm chiqadi. Uni oq-qora qilish shart emas, sayt o'zi qiladi. Hajmi 300 KB dan oshmagani yaxshi, aks holda telefonda sekin ochiladi.

## Rasm va shrift

- Bosh ekrandagi rasm: [Magpie's Shadow](https://commons.wikimedia.org/wiki/File:Magpie%27s_Shadow_(Unsplash).jpg), muallifi Darius K (Unsplash'da drazgoosh), litsenziyasi [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- Shrift: [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), SIL Open Font License 1.1. Litsenziya matni `public/shrift/OFL.txt` da. Shrift faylida faqat saytga kerakli belgilar qoldirilgan.
- Loyiha rasmlari o'sha saytlarning o'zidan olingan skrinshotlar. Vionex'da faqat kirish sahifasi ko'rsatilgan.

Har bir `.webp` rasm yonida shu nomli `.jpg` ham turadi: eski iPhone'lar webp'ni ochmaydi. Rasmni almashtirsangiz, ikkalasini ham almashtiring.
