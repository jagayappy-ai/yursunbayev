import { createContext, Fragment, useContext, useEffect, useMemo, useState } from "react";
import type { ComponentProps, CSSProperties } from "react";
import { bazadanOl, type Nusxa } from "./baza.ts";
import { Doira, Strelka, Tolqin } from "./Chizma.tsx";
import type * as data from "./data.ts";
import { togrila } from "./matn.ts";

const Matnlar = createContext<data.Kontent>(null!);
const useMatn = () => useContext(Matnlar);

/** Ulkan yozuv ekranga sig'ishi uchun CSS'ga harflar sonini beradi. */
const harflar = (soni: number) => ({ "--n": soni }) as CSSProperties;
const engUzunSoz = (matn: string) => Math.max(1, ...matn.split(" ").map((s) => s.length));

/** Zich sarlavhada ‘ va ’ belgilari yonidagi harfga yopishib qolmasligi uchun. */
function Zich({ children }: { children: string }) {
  return children.split(/([‘’])/).map((qism, i) =>
    i % 2 ? (
      <span key={i} className="apostrof">
        {qism}
      </span>
    ) : (
      qism
    ),
  );
}

function Havola({ nom, havola, hozirgi }: data.Havola & { hozirgi?: boolean }) {
  const tashqi = havola.startsWith("http");
  return (
    <a
      className="havola"
      href={havola}
      aria-current={hozirgi || undefined}
      {...(tashqi && { target: "_blank", rel: "noopener" })}
    >
      <span>
        {nom}
        <Tolqin matn={nom} />
      </span>
      {tashqi && <Strelka />}
    </a>
  );
}

/** Ekranda hozir qaysi bo'lim turganini kuzatadi. Bosh ekranda menyuning birinchisi belgilanadi. */
function useHozirgiBolim(menyu: data.Havola[]) {
  const [hozirgi, setHozirgi] = useState(menyu[0]?.havola);
  useEffect(() => {
    if (!menyu.length) return;
    const yangila = () => {
      const oxirida = scrollY + innerHeight > document.documentElement.scrollHeight - 10;
      const yetganlar = menyu.filter(({ havola }) => {
        const bolim = document.getElementById(havola.slice(1));
        return bolim && (oxirida || bolim.getBoundingClientRect().top < innerHeight * 0.4);
      });
      setHozirgi((yetganlar[yetganlar.length - 1] ?? menyu[0]).havola);
    };
    yangila();
    addEventListener("scroll", yangila, { passive: true });
    addEventListener("resize", yangila);
    return () => {
      removeEventListener("scroll", yangila);
      removeEventListener("resize", yangila);
    };
  }, [menyu]);
  return hozirgi;
}

function Menyu({ menyu }: { menyu: data.Havola[] }) {
  const hozirgi = useHozirgiBolim(menyu);
  return (
    <nav className="menyu" aria-label="Menyu">
      {menyu.map((m) => (
        <Havola key={m.havola} {...m} hozirgi={m.havola === hozirgi} />
      ))}
    </nav>
  );
}

/** Eski iPhone'lar webp'ni ochmaydi, ular uchun yonida shu nomli .jpg turadi. */
function Surat({ src, ...qolgani }: ComponentProps<"img"> & { src: string }) {
  if (!src.endsWith(".webp")) return <img src={src} {...qolgani} />;
  return (
    <picture>
      <source type="image/webp" srcSet={src} />
      <img src={src.replace(/\.webp$/, ".jpg")} {...qolgani} />
    </picture>
  );
}

function Bosh() {
  const { bosh } = useMatn();
  const qush = bosh.rasm.endsWith(".webp"); // admin paneldan qo'yilgan rasm .jpg bo'ladi
  return (
    <header className="bosh" id="bosh" style={harflar(bosh.ism.length)}>
      <h1 className="ism">{bosh.ism}</h1>
      <p className="bosh-yuqori">{bosh.yuqoriMatn}</p>
      <figure className="bosh-rasm">
        {!qush ? (
          <img className="men" src={bosh.rasm} alt={bosh.rasmMatni || bosh.ism} fetchPriority="high" />
        ) : (
          <picture>
            <source media="(max-width: 599px)" type="image/webp" srcSet={bosh.telefonRasmi} />
            <source type="image/webp" srcSet={bosh.rasm} />
            <img src={bosh.rasm.replace(/\.webp$/, ".jpg")} alt={bosh.rasmMatni} fetchPriority="high" />
          </picture>
        )}
      </figure>
      <p className="kasb" style={{ "--k": engUzunSoz(bosh.kasb) } as CSSProperties}>
        {bosh.kasb.split(" ").map((soz) => (
          <span key={soz}>{soz} </span>
        ))}
      </p>
      <div className="bosh-past">
        <p>{bosh.pastMatn}</p>
        <Havola {...bosh.havola} />
      </div>
    </header>
  );
}

function Sarlavha({ children }: { children: string }) {
  if (!children) return null;
  return (
    <h2 className="sarlavha" style={harflar(children.length)}>
      <Zich>{children}</Zich>
    </h2>
  );
}

function Haqimda() {
  const { haqimda } = useMatn();
  return (
    <section className="haqimda" id="haqimda">
      <Sarlavha>{haqimda.sarlavha}</Sarlavha>
      {haqimda.asosiy && <p className="haqimda-asosiy">{haqimda.asosiy}</p>}
      <div className="haqimda-qolgani">
        {haqimda.qolgani.filter(Boolean).map((matn, i) => (
          <p key={i}>{matn}</p>
        ))}
      </div>
      <dl className="haqimda-ustun">
        {haqimda.ustun.map(({ nom, matn }, i) => (
          <div key={i}>
            <dt className="kul">{nom}</dt>
            <dd>{matn}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Rasm({ ish }: { ish: data.Ish }) {
  const rasmlar = (
    <>
      {ish.rasm && <Surat className="ish-ekran" src={ish.rasm} alt={ish.rasmMatni || ish.nom} loading="lazy" />}
      {ish.telefonRasmi && (
        <Surat
          className={ish.telefonTik ? "ish-telefon tik" : "ish-telefon"}
          src={ish.telefonRasmi}
          alt={ish.telefonRasmiMatni}
          loading="lazy"
        />
      )}
    </>
  );
  return (
    <figure className={`ish-rasm${ish.telefonRasmi ? " telefonli" : ""}${ish.telefonTik ? " tikli" : ""}`}>
      {ish.havola ? (
        <a href={ish.havola} target="_blank" rel="noopener" tabIndex={-1}>
          {rasmlar}
        </a>
      ) : (
        rasmlar
      )}
    </figure>
  );
}

function Ishlar() {
  const { ishlar } = useMatn();
  return (
    <section className="ishlar" id="ishlar">
      <Sarlavha>{ishlar.sarlavha}</Sarlavha>
      {ishlar.royxat.map((ish, i) => (
        <article className="ish" key={i}>
          <Rasm ish={ish} />
          <div className="ish-matn">
            <h3>
              <Zich>{ish.nom}</Zich>
            </h3>
            {ish.belgi && (
              <p className="belgi">
                {ish.belgi}
                <Doira />
              </p>
            )}
            {ish.matn && <p>{ish.matn}</p>}
            {ish.texnologiyalar.length > 0 && <p className="kul">{ish.texnologiyalar.join(", ")}</p>}
            {ish.havola && <Havola nom={ish.havola.replace(/^https?:\/\/|\/$/g, "")} havola={ish.havola} />}
          </div>
        </article>
      ))}
    </section>
  );
}

function Konikmalar() {
  const { konikmalar } = useMatn();
  return (
    <section className="konikmalar" id="konikmalar">
      <Sarlavha>{konikmalar.sarlavha}</Sarlavha>
      <ul>
        {konikmalar.royxat.map(({ nom, izoh, loyiha }, i) => (
          <li key={i}>
            <h3>
              <Zich>{nom}</Zich>
            </h3>
            <p className="kul">{izoh}</p>
            {loyiha?.havola && <Havola {...loyiha} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Narxlar() {
  const { narxlar } = useMatn();
  return (
    <section className="narxlar" id="narxlar">
      <Sarlavha>{narxlar.sarlavha}</Sarlavha>
      <div className="narxlar-asosiy">
        <p>{narxlar.asosiy}</p>
        <Havola {...narxlar.havola} />
      </div>
      <ul>
        {narxlar.royxat.map(({ nom, matn, narx }, i) => (
          <li key={i}>
            <h3>
              <Zich>{nom}</Zich>
            </h3>
            <p>{matn}</p>
            {narx && <p className="narx">{narx}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Aloqa() {
  const { aloqa } = useMatn();
  const { asosiy } = aloqa;
  return (
    <footer className="aloqa" id="aloqa">
      <h2 style={{ ...harflar(asosiy.nom.length), "--k": engUzunSoz(asosiy.nom) } as CSSProperties}>
        <a className="yozing" href={asosiy.havola} target="_blank" rel="noopener">
          {asosiy.nom.split(" ").map((soz, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span>
                {soz}
                <Tolqin matn={soz} yirik />
              </span>
            </Fragment>
          ))}
        </a>
      </h2>
      <div className="telefonlar">
        {aloqa.telefonlar.map((t) => (
          <a key={t} href={`tel:${t.replace(/\s/g, "")}`}>
            {t}
          </a>
        ))}
      </div>
      <p className="aloqa-matn">{aloqa.matn}</p>
      <div className="tarmoqlar">
        {aloqa.tarmoqlar.map((t) => (
          <Havola key={t.nom} {...t} />
        ))}
      </div>
      <div className="tepaga">
        <Havola nom={aloqa.tepaga} havola="#bosh" />
      </div>
    </footer>
  );
}

/** Matn sahifa bilan birga keladi. Admin panelda yangisi saqlangan bo'lsa, o'shanga almashadi. */
export function App({ nusxa }: { nusxa: Nusxa }) {
  const [hozirgi, setHozirgi] = useState(nusxa);
  useEffect(() => {
    bazadanOl().then(
      (yangi) => yangi && yangi.yangilangan !== nusxa.yangilangan && setHozirgi(yangi),
      () => {}, // baza ochilmasa, sahifadagi matn qolaveradi
    );
  }, [nusxa]);

  const matn = useMemo(() => togrila(hozirgi.kontent), [hozirgi]);
  const { ishlar, konikmalar, narxlar } = matn;
  // Ichi bo'shab qolgan bo'lim ham, uning menyudagi nomi ham ko'rinmaydi
  const menyu = useMemo(() => {
    const bosh = [ishlar.royxat.length || "#ishlar", konikmalar.royxat.length || "#konikmalar", narxlar.royxat.length || "#narxlar"];
    return matn.menyu.filter((m) => m.nom && !bosh.includes(m.havola));
  }, [matn, ishlar, konikmalar, narxlar]);

  return (
    <Matnlar value={matn}>
      <Menyu menyu={menyu} />
      <Bosh />
      <main>
        <Haqimda />
        {ishlar.royxat.length > 0 && <Ishlar />}
        {konikmalar.royxat.length > 0 && <Konikmalar />}
        {narxlar.royxat.length > 0 && <Narxlar />}
      </main>
      <Aloqa />
    </Matnlar>
  );
}
