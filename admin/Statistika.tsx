import { useEffect, useState } from "react";
import { statistikaniOl, type Qator, type Statistika as Malumot } from "./baza.ts";

const OYLAR = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];
const sana = (kun: string) => `${+kun.slice(8)}-${OYLAR[+kun.slice(5, 7) - 1]}`;
const vaqti = (iso: string) => {
  const q = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tashkent",
    dateStyle: "short",
    timeStyle: "short",
    hour12: false,
  }).format(new Date(iso));
  const [kun, soat] = q.split(", ");
  return `${sana(kun)}, ${soat}`;
};

function Ustunlar({ kunlik }: { kunlik: Malumot["kunlik"] }) {
  const [tanlangan, setTanlangan] = useState<number | null>(null);
  const eng = Math.max(1, ...kunlik.map((k) => k.kishi));
  const engKun = kunlik.findIndex((k) => k.kishi === eng);
  const oxirgi = kunlik.length - 1;
  const k = kunlik[tanlangan ?? oxirgi];
  return (
    <figure className="grafik">
      <figcaption aria-live="polite">
        <b>{tanlangan === null || tanlangan === oxirgi ? "Bugun" : sana(k.kun)}</b>: {k.kishi} kishi, sahifa {k.ochish} marta
        ochilgan
      </figcaption>
      <div className="ustunlar" onPointerLeave={() => setTanlangan(null)}>
        {kunlik.map((d, i) => (
          <button
            type="button"
            key={d.kun}
            aria-label={`${sana(d.kun)}: ${d.kishi} kishi`}
            className={i === tanlangan ? "tanlangan" : undefined}
            onPointerEnter={() => setTanlangan(i)}
            onFocus={() => setTanlangan(i)}
            onBlur={() => setTanlangan(null)}
          >
            {d.kishi > 0 && (i === engKun || i === oxirgi) && <span>{d.kishi}</span>}
            <i style={{ height: `${(d.kishi / eng) * 100}%` }} />
          </button>
        ))}
      </div>
      <div className="sanalar">
        <span>{sana(kunlik[0].kun)}</span>
        <span>bugun</span>
      </div>
    </figure>
  );
}

function Taqsimot({ nom, royxat = [] }: { nom: string; royxat?: Qator[] }) {
  if (!royxat.length) return null;
  const eng = royxat[0].kishi;
  return (
    <section>
      <h3>{nom}</h3>
      <ul>
        {royxat.map((q) => (
          <li key={q.nom}>
            <span>{q.nom}</span>
            <span>{q.kishi}</span>
            <i style={{ width: `${(q.kishi / eng) * 100}%` }} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Statistika() {
  const [kunlar, setKunlar] = useState(14);
  const [malumot, setMalumot] = useState<Malumot | null>(null);
  const [xato, setXato] = useState(false);

  useEffect(() => {
    let kerak = true;
    const ol = () =>
      statistikaniOl(kunlar).then(
        (m) => kerak && (setMalumot(m), setXato(false)),
        () => kerak && setXato(true),
      );
    ol();
    const takror = setInterval(() => document.visibilityState === "visible" && ol(), 60_000);
    return () => {
      kerak = false;
      clearInterval(takror);
    };
  }, [kunlar]);

  if (!malumot) return <p className="kul">{xato ? "Statistika ochilmadi. Internetni tekshiring." : "Ochilyapti..."}</p>;
  const { kunlik, bolimlar, oxirgilar, jami } = malumot;
  const bugun = kunlik[kunlik.length - 1];
  const kecha = kunlik[kunlik.length - 2];
  return (
    <>
      <div className="bugun">
        <p className="ulkan-son">{bugun.kishi}</p>
        <p>
          kishi bugun kirdi.
          <br />
          <span className="kul">
            Kecha {kecha?.kishi ?? 0}, {kunlik.length} kunda jami {jami}.
          </span>
        </p>
      </div>

      <div className="tugmalar davr">
        {[7, 14, 30, 90].map((n) => (
          <button type="button" key={n} aria-pressed={n === kunlar} onClick={() => setKunlar(n)}>
            {n} kun
          </button>
        ))}
      </div>
      {xato && <p role="status">Yangilanmadi, eski ma’lumot turibdi.</p>}
      <Ustunlar kunlik={kunlik} />

      {oxirgilar.length === 0 ? (
        <p className="kul">Hali hech kim kirmagan. Birinchi odam kirishi bilan shu yerda ko‘rinadi.</p>
      ) : (
        <>
          <div className="taqsimotlar">
            <Taqsimot nom="Nimadan kiryapti" royxat={bolimlar.turi} />
            <Taqsimot nom="Qurilma" royxat={bolimlar.qurilma} />
            <Taqsimot nom="Tizim" royxat={bolimlar.tizim} />
            <Taqsimot nom="Brauzer" royxat={bolimlar.brauzer} />
            <Taqsimot nom="Qayerdan keldi" royxat={bolimlar.manba} />
          </div>
          <section className="oxirgilar">
            <h2>Oxirgi kirganlar</h2>
            <ul>
              {oxirgilar.map((t, i) => (
                <li key={i}>
                  <span className="kul">{vaqti(t.oxirgi)}</span>
                  <b>{t.qurilma}</b>
                  <span>
                    {t.tizim}, {t.brauzer}
                  </span>
                  <span className="kul">
                    {t.manba}
                    {t.ochish > 1 && `, ${t.ochish} marta`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <details>
            <summary>Kunlar jadvali</summary>
            <table>
              <thead>
                <tr>
                  <th>Kun</th>
                  <th>Kishi</th>
                  <th>Ochilgan</th>
                </tr>
              </thead>
              <tbody>
                {[...kunlik].reverse().map((k) => (
                  <tr key={k.kun}>
                    <td>{sana(k.kun)}</td>
                    <td>{k.kishi}</td>
                    <td>{k.ochish}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </>
  );
}
