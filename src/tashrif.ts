import { bazaManzili, ochiqKalit } from "./baza.ts";

/*
  Kunlik statistika uchun: qurilma turi, modeli, brauzer va qaysi saytdan kelgani.
  IP manzil, ism yoki joylashuv yozilmaydi. Odamlar tasodifiy raqam bilan sanaladi.
*/

type Mijoz = { mobile: boolean; getHighEntropyValues?: (n: string[]) => Promise<{ model?: string }> };

function raqam() {
  const yangi = () => {
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64;
    b[8] = (b[8] & 63) | 128;
    const h = Array.from(b, (x) => (x + 256).toString(16).slice(1)).join("");
    return h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
  };
  try {
    const eski = localStorage.getItem("kishi");
    if (eski) return eski;
    const r = yangi();
    localStorage.setItem("kishi", r);
    return r;
  } catch {
    return yangi(); // shaxsiy oynada xotira yopiq bo'lishi mumkin
  }
}

function tizimi(ua: string, planshet: boolean) {
  const ios = /(?:iPhone|CPU) OS (\d+)/.exec(ua);
  if (/iPhone/.test(ua)) return ios ? `iOS ${ios[1]}` : "iOS";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && planshet)) return "iPadOS";
  if (/Android/.test(ua)) return "Android";
  if (/Windows/.test(ua)) return "Windows";
  if (/Mac OS X/.test(ua)) return "macOS";
  if (/CrOS/.test(ua)) return "ChromeOS";
  return /Linux/.test(ua) ? "Linux" : "";
}

function brauzeri(ua: string) {
  const royxat: [RegExp, string][] = [
    [/Telegram/i, "Telegram"],
    [/Instagram/i, "Instagram"],
    [/FBAN|FBAV/, "Facebook"],
    [/YaBrowser/, "Yandex"],
    [/SamsungBrowser/, "Samsung Internet"],
    [/MiuiBrowser/, "Mi Browser"],
    [/OPR\/|OPT\//, "Opera"],
    [/Edg/, "Edge"],
    [/Firefox|FxiOS/, "Firefox"],
    [/Chrome|CriOS/, "Chrome"],
    [/Safari/, "Safari"],
  ];
  return royxat.find(([belgi]) => belgi.test(ua))?.[1] ?? "";
}

async function modeli(ua: string, turi: string, mijoz?: Mijoz) {
  if (/iPhone/.test(ua)) return "iPhone"; // iPhone aniq modelini saytlarga aytmaydi
  if (turi === "Planshet" && !/Android/.test(ua)) return "iPad";
  if (turi === "Kompyuter") return "Kompyuter";
  let model = "";
  try {
    model = (await mijoz?.getHighEntropyValues?.(["model"]))?.model ?? "";
  } catch {
    /* brauzer aytmasa, pastdagisi ishlaydi */
  }
  model = model || (/Android [^;)]*; (?:[a-z]{2}[-_][a-z]{2}; )?([^;)]+?)(?: Build|; wv|\))/i.exec(ua)?.[1] ?? "");
  if (!model || model === "K") return "Android";
  return /^SM-/.test(model) ? `Samsung ${model}` : model;
}

export async function tashrifYoz(sayt: string) {
  const ua = navigator.userAgent;
  const bot = navigator.webdriver || /bot|crawl|spider|preview|lighthouse|headless/i.test(ua);
  if (bot || !(location.hostname === sayt || location.hostname === "yursunbayev.vercel.app")) return;

  const mijoz = (navigator as Navigator & { userAgentData?: Mijoz }).userAgentData;
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const planshet = ipad || (/Android/.test(ua) && !/Mobile/.test(ua));
  const turi = planshet ? "Planshet" : /iPhone|Android|Mobile/.test(ua) ? "Telefon" : "Kompyuter";
  let manba = "";
  try {
    const kelgan = new URL(document.referrer).hostname.replace(/^www\./, "");
    if (kelgan !== location.hostname) manba = kelgan;
  } catch {
    /* havola bilan emas, o'zi yozib kirgan */
  }

  const qurilma = await modeli(ua, turi, mijoz);
  await fetch(`${bazaManzili}/rest/v1/rpc/tashrif_yoz`, {
    method: "POST",
    keepalive: true,
    headers: { apikey: ochiqKalit, "content-type": "application/json" },
    body: JSON.stringify({
      kishi: raqam(),
      turi,
      qurilma,
      tizim: tizimi(ua, ipad),
      brauzer: brauzeri(ua),
      manba,
    }),
  });
}
