import { useEffect, useState, type ComponentType, type CSSProperties, type FormEvent } from "react";
import { Strelka, Tolqin } from "../src/Chizma.tsx";
import { kontent as asl, type Kontent } from "../src/data.ts";
import { adminmi, baza, Eskirgan, kir, kontentniOl, kontentniSaqla, type Holat } from "./baza.ts";
import { Statistika } from "./Statistika.tsx";
import { IshlarTahriri, MatnlarTahriri, NarxlarTahriri, type Props } from "./Tahrir.tsx";

function Kirish({ xabar }: { xabar: string }) {
  const [holat, setHolat] = useState(xabar);
  const [band, setBand] = useState(false);
  const yubor = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBand(true);
    setHolat("");
    setHolat(await kir(String(f.get("login")), String(f.get("parol"))));
    setBand(false);
  };
  return (
    <main className="kirish">
      <h1 className="ism">KIRISH</h1>
      <form onSubmit={yubor}>
        <div className="maydon">
          <label htmlFor="login">Login</label>
          <input id="login" name="login" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
        </div>
        <div className="maydon">
          <label htmlFor="parol">Parol</label>
          <input id="parol" name="parol" type="password" autoComplete="current-password" required />
        </div>
        <button className="asosiy-tugma" disabled={band}>
          {band ? "Tekshirilyapti" : "Kirish"}
        </button>
        <p role="alert">{holat}</p>
      </form>
    </main>
  );
}

function Parol() {
  const [holat, setHolat] = useState("");
  const yubor = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const shakl = e.currentTarget;
    const f = new FormData(shakl);
    const yangi = String(f.get("yangi"));
    if (yangi !== f.get("yana")) return setHolat("Ikki joyga yozilgan parol bir xil emas.");
    setHolat("Saqlanyapti...");
    const { error } = await baza.auth.updateUser({ password: yangi });
    if (!error) shakl.reset();
    setHolat(
      !error
        ? "Parol almashdi."
        : error.code === "same_password"
          ? "Bu eski parolning o‘zi."
          : error.code === "reauthentication_needed"
            ? "Chiqib, qayta kiring va yana urinib ko‘ring."
            : "Parol almashmadi. Uzunroq parol yozib ko‘ring.",
    );
  };
  return (
    <form className="parol" onSubmit={yubor}>
      <input type="text" autoComplete="username" value="yursunbayev" readOnly hidden />
      <div className="maydon">
        <label htmlFor="yangi">Yangi parol, kamida 8 ta belgi</label>
        <input id="yangi" name="yangi" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      <div className="maydon">
        <label htmlFor="yana">Yana bir marta</label>
        <input id="yana" name="yana" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      <button className="asosiy-tugma">Almashtirish</button>
      <p role="status">{holat}</p>
    </form>
  );
}

const BOLIMLAR: { id: string; nom: string; Tahrir?: ComponentType<Props>; Oddiy?: ComponentType }[] = [
  { id: "statistika", nom: "statistika", Oddiy: Statistika },
  { id: "ishlar", nom: "ishlar", Tahrir: IshlarTahriri },
  { id: "matnlar", nom: "matnlar", Tahrir: MatnlarTahriri },
  { id: "narxlar", nom: "narxlar", Tahrir: NarxlarTahriri },
  { id: "parol", nom: "parol", Oddiy: Parol },
];

const hozirgiId = () => location.hash.slice(1) || "statistika";

/** Bo'sh qolgan qatorlarni saqlashdan oldin olib tashlaydi. */
function tozala(k: Kontent): Kontent {
  return {
    ...k,
    ishlar: {
      ...k.ishlar,
      royxat: k.ishlar.royxat
        .filter((i) => i.nom.trim())
        .map((i) => ({ ...i, texnologiyalar: i.texnologiyalar.map((t) => t.trim()).filter(Boolean) })),
    },
    haqimda: {
      ...k.haqimda,
      qolgani: k.haqimda.qolgani.filter((m) => m.trim()),
      ustun: k.haqimda.ustun.filter((u) => u.nom.trim() || u.matn.trim()),
    },
    konikmalar: { ...k.konikmalar, royxat: k.konikmalar.royxat.filter((n) => n.nom.trim()) },
    narxlar: { ...k.narxlar, royxat: k.narxlar.royxat.filter((n) => n.nom.trim()) },
    aloqa: {
      ...k.aloqa,
      telefonlar: k.aloqa.telefonlar.filter((t) => /\d{7}/.test(t.replace(/\D/g, ""))),
      tarmoqlar: k.aloqa.tarmoqlar.filter((t) => t.nom.trim() && t.havola),
    },
  };
}

function yomonHavola(k: Kontent) {
  const hammasi = [
    k.aloqa.asosiy.havola,
    ...k.ishlar.royxat.map((i) => i.havola),
    ...k.konikmalar.royxat.map((n) => n.loyiha?.havola),
    ...k.aloqa.tarmoqlar.map((t) => t.havola),
  ];
  return hammasi.find((h) => h && !/^https?:\/\/[^\s/]+\.[^\s]+$/.test(h));
}

function Panel({ boshi }: { boshi: Holat }) {
  const [saqlangan, setSaqlangan] = useState(boshi);
  const [k, setK] = useState(boshi.kontent);
  const [id, setId] = useState(hozirgiId);
  const [xabar, setXabar] = useState("");
  const [band, setBand] = useState(false);
  const ozgargan = k !== saqlangan.kontent;

  useEffect(() => {
    const almash = () => {
      setId(hozirgiId());
      scrollTo({ top: 0, behavior: "instant" });
    };
    addEventListener("hashchange", almash);
    return () => removeEventListener("hashchange", almash);
  }, []);

  useEffect(() => {
    if (!ozgargan) return;
    const toxtat = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", toxtat);
    return () => removeEventListener("beforeunload", toxtat);
  }, [ozgargan]);

  const saqla = async () => {
    const toza = tozala(k);
    const yomon = yomonHavola(toza);
    if (yomon) return setXabar(`Havola https:// bilan boshlansin: ${yomon}`);
    if (!toza.bosh.ism.trim() || !toza.aloqa.asosiy.nom.trim() || !toza.aloqa.asosiy.havola)
      return setXabar("Ulkan ism, pastdagi yozuv va Telegram havolasi bo‘sh qolmasin.");
    setBand(true);
    setXabar("");
    try {
      const yangi = await kontentniSaqla({ kontent: toza, yangilangan: saqlangan.yangilangan });
      setSaqlangan(yangi);
      setK(yangi.kontent);
      setXabar("Saqlandi. Saytda ko‘rinadi.");
    } catch (xato) {
      setXabar(
        xato instanceof Eskirgan
          ? "Matn boshqa qurilmada o‘zgartirilgan. Sahifani yangilab, qaytadan kiriting."
          : "Saqlanmadi. Internetni tekshirib, yana bosing.",
      );
    }
    setBand(false);
  };

  const { nom, Tahrir, Oddiy } = BOLIMLAR.find((b) => b.id === id) ?? BOLIMLAR[0];
  return (
    <>
      <nav className="menyu" aria-label="Menyu">
        {BOLIMLAR.map((b) => (
          <a key={b.id} className="havola" href={`#${b.id}`} aria-current={b.nom === nom || undefined}>
            <span>
              {b.nom}
              <Tolqin matn={b.nom} />
            </span>
          </a>
        ))}
      </nav>
      <main className="panel">
        <h1 className="sarlavha" style={{ "--n": Math.max(nom.length, 7) } as CSSProperties}>
          {nom.toUpperCase()}
        </h1>
        <div className="panel-ichi">
          {Tahrir ? (
            <Tahrir
              k={k}
              ozgardi={(yangi) => {
                setK(yangi);
                setXabar("");
              }}
            />
          ) : (
            Oddiy && <Oddiy />
          )}
        </div>
        <footer className="tugmalar panel-osti">
          <a className="havola" href={asl.sayt.manzil} target="_blank" rel="noopener">
            <span>
              saytni ochish
              <Tolqin matn="saytni ochish" />
            </span>
            <Strelka />
          </a>
          <button
            type="button"
            onClick={() => {
              if (!ozgargan || confirm("Saqlanmagan o'zgarishlar yo'qoladi. Chiqasizmi?")) baza.auth.signOut();
            }}
          >
            chiqish
          </button>
        </footer>
      </main>
      {(ozgargan || xabar) && (
        <div className="saqlash">
          <p role="status">{xabar || "O‘zgarish hali saqlanmagan."}</p>
          {ozgargan && (
            <div className="tugmalar">
              <button
                type="button"
                disabled={band}
                onClick={() => {
                  setK(saqlangan.kontent);
                  setXabar("");
                }}
              >
                bekor qilish
              </button>
              <button type="button" className="asosiy-tugma" disabled={band} onClick={saqla}>
                {band ? "Saqlanyapti" : "Saqlash"}
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export function Admin() {
  const [kishi, setKishi] = useState<string | null | undefined>(undefined); // undefined: hali noma'lum
  const [holat, setHolat] = useState<Holat | null>(null);
  const [xabar, setXabar] = useState("");
  const [urinish, setUrinish] = useState(0);

  useEffect(() => {
    const { data } = baza.auth.onAuthStateChange((_, s) => setKishi(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setHolat(null);
    if (!kishi) return;
    let kerak = true;
    setXabar("");
    (async () => {
      try {
        if (!(await adminmi())) {
          if (kerak) setXabar("Bu login admin emas.");
          await baza.auth.signOut();
          return;
        }
        const h = await kontentniOl();
        if (kerak) setHolat(h);
      } catch {
        if (kerak) setXabar("Ma'lumot ochilmadi. Internetni tekshiring.");
      }
    })();
    return () => {
      kerak = false;
    };
  }, [kishi, urinish]);

  if (kishi === null) return <Kirish xabar={xabar} />;
  if (holat) return <Panel boshi={holat} />;
  return (
    <main className="kutish">
      <p role="status">{xabar || "Ochilyapti..."}</p>
      {xabar && (
        <button type="button" className="asosiy-tugma" onClick={() => setUrinish((u) => u + 1)}>
          Qayta urinish
        </button>
      )}
    </main>
  );
}
