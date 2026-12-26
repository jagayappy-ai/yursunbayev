import { kontent as asl, type Kontent } from "./data.ts";

// Bu kalit ochiq turadi: u bilan faqat saytdagi matnni o'qish mumkin.
// O'zgartirish huquqi bazaning o'zida tekshiriladi (supabase/baza.sql).
export const bazaManzili = "https://dqpxzkoqyrijyiqgrveb.supabase.co";
export const ochiqKalit = "sb_publishable_r6hmt4Cg8jGE-i7-X-WjJA_zOSZcu2N";

export type Nusxa = { kontent: Kontent; yangilangan: string };

/** Bazadagi matnni data.ts ustiga qo'yadi: bazada yo'q bo'lim data.ts dagidek qoladi. */
export function birlashtir(malumot: Partial<Kontent>): Kontent {
  const natija = { ...asl, ...malumot };
  return { ...natija, sayt: { ...asl.sayt, ...natija.sayt, manzil: asl.sayt.manzil } };
}

export async function bazadanOl(signal?: AbortSignal): Promise<Nusxa | null> {
  const javob = await fetch(`${bazaManzili}/rest/v1/kontent?select=malumot,yangilangan&id=eq.1`, {
    headers: { apikey: ochiqKalit },
    signal,
  });
  if (!javob.ok) throw new Error(`Baza javobi: ${javob.status}`);
  const [qator] = await javob.json();
  return qator ? { kontent: birlashtir(qator.malumot), yangilangan: qator.yangilangan } : null;
}
