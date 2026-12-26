import { createClient } from "@supabase/supabase-js";
import { bazaManzili, birlashtir, ochiqKalit } from "../src/baza.ts";
import { kontent as asl, type Kontent } from "../src/data.ts";

export const baza = createClient(bazaManzili, ochiqKalit);

// Supabase login o'rniga email so'raydi, shuning uchun login ortiga shu manzil qo'shiladi.
const emaili = (login: string) => `${login.trim().toLowerCase()}@yursunbayev.vercel.app`;

export async function kir(login: string, parol: string) {
  const { error } = await baza.auth.signInWithPassword({ email: emaili(login), password: parol });
  if (!error) return "";
  if (error.code === "invalid_credentials" || error.status === 400) return "Login yoki parol noto'g'ri.";
  if (error.status === 429) return "Ko'p urinildi. Birozdan keyin qayta kiring.";
  return "Bazaga ulanib bo'lmadi. Internetni tekshiring.";
}

/** Kirgan odam rostdan adminmi, buni baza aytadi. */
export async function adminmi() {
  const { data, error } = await baza.rpc("adminmi");
  if (error) throw error;
  return data === true;
}

export type Holat = { kontent: Kontent; yangilangan: string | null };

export async function kontentniOl(): Promise<Holat> {
  const { data, error } = await baza.from("kontent").select("malumot, yangilangan").eq("id", 1).maybeSingle();
  if (error) throw error;
  return data
    ? { kontent: birlashtir(data.malumot), yangilangan: data.yangilangan }
    : { kontent: asl, yangilangan: null };
}

export class Eskirgan extends Error {}

/** Boshqa qurilmada o'zgartirilgan bo'lsa ustidan yozib yubormaydi, Eskirgan xatosini beradi. */
export async function kontentniSaqla({ kontent, yangilangan }: Holat): Promise<Holat> {
  const sorov = yangilangan
    ? baza.from("kontent").update({ malumot: kontent }).eq("id", 1).eq("yangilangan", yangilangan)
    : baza.from("kontent").insert({ id: 1, malumot: kontent });
  const { data, error } = await sorov.select("yangilangan");
  if (error?.code === "23505" || (!error && !data.length)) throw new Eskirgan();
  if (error) throw error;
  saytniYangila();
  return { kontent, yangilangan: data![0].yangilangan };
}

/** Saytning tayyor HTML nusxasini ham yangilatadi. Ishlamasa ham sayt yangi matnni bazadan oladi. */
async function saytniYangila() {
  const { data } = await baza.from("sozlama").select("qiymat").eq("kalit", "deploy").maybeSingle();
  if (data) await fetch(data.qiymat, { method: "POST", mode: "no-cors" }).catch(() => {});
}

export type Qator = { nom: string; kishi: number };
export type Tashrif = {
  oxirgi: string;
  ochish: number;
  turi: string;
  qurilma: string;
  tizim: string;
  brauzer: string;
  manba: string;
};
export type Statistika = {
  jami: number;
  kunlik: { kun: string; kishi: number; ochish: number }[];
  bolimlar: Partial<Record<"turi" | "qurilma" | "tizim" | "brauzer" | "manba", Qator[]>>;
  oxirgilar: Tashrif[];
};

export async function statistikaniOl(kunlar: number): Promise<Statistika> {
  const { data, error } = await baza.rpc("statistika", { kunlar });
  if (error) throw error;
  return data;
}

/** Rasmni kichraytirib jpg qiladi (hamma telefon ochadi) va bazaga yuklaydi. */
export async function rasmYukla(fayl: File): Promise<string> {
  const rasm = new Image();
  const manzil = URL.createObjectURL(fayl);
  try {
    rasm.src = manzil;
    await rasm.decode();
    const nisbat = Math.min(1, 1600 / Math.max(rasm.naturalWidth, rasm.naturalHeight));
    const taxta = document.createElement("canvas");
    taxta.width = Math.round(rasm.naturalWidth * nisbat);
    taxta.height = Math.round(rasm.naturalHeight * nisbat);
    const qalam = taxta.getContext("2d")!;
    qalam.fillStyle = "#131212";
    qalam.fillRect(0, 0, taxta.width, taxta.height);
    qalam.drawImage(rasm, 0, 0, taxta.width, taxta.height);
    const jpg = await new Promise<Blob | null>((tayyor) => taxta.toBlob(tayyor, "image/jpeg", 0.84));
    if (!jpg) throw new Error("rasm o'girilmadi");

    const nom = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const { error } = await baza.storage
      .from("rasmlar")
      .upload(nom, jpg, { contentType: "image/jpeg", cacheControl: "31536000" });
    if (error) throw error;
    return baza.storage.from("rasmlar").getPublicUrl(nom).data.publicUrl;
  } finally {
    URL.revokeObjectURL(manzil);
  }
}
