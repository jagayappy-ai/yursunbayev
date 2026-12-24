/*
  O'zbekcha apostroflar.

  o' va g' uchun ‘ (U+2018), ma'lumot kabi so'zlar uchun ’ (U+2019) qo'yiladi.
  Rasmiy ʻ (U+02BB) belgisi Bricolage Grotesque shriftida yo'q: uni yozsak,
  brauzer boshqa shriftdan olib qo'yadi va sarlavhada ko'rinib qoladi.
*/
function apostroflar(matn: string) {
  return matn.replace(/([oOgG])['`ʻ]/g, "$1‘").replace(/['`ʻʼ]/g, "’");
}

const havolami = (matn: string) => /^(https?:|\/|#)/.test(matn);

/** Matnni yoki ichida matnlari bor istalgan ma'lumotni to'g'rilab qaytaradi. */
export function togrila<T>(qiymat: T): T {
  if (typeof qiymat === "string") {
    return (havolami(qiymat) ? qiymat : apostroflar(qiymat)) as T;
  }
  if (Array.isArray(qiymat)) {
    return qiymat.map((q) => togrila(q)) as T;
  }
  if (qiymat && typeof qiymat === "object") {
    return Object.fromEntries(Object.entries(qiymat).map(([k, q]) => [k, togrila(q)])) as T;
  }
  return qiymat;
}
