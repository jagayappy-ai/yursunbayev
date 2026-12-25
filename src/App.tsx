import { Fragment, useEffect, useState, type ComponentProps, type CSSProperties } from "react";
import { Doira, Strelka, Tolqin } from "./Chizma.tsx";
import * as data from "./data.ts";
import { togrila } from "./matn.ts";

const { bosh, menyu, haqimda, ishlar, konikmalar, narxlar, aloqa } = togrila({ ...data });

/** Ulkan yozuv ekranga sig'ishi uchun CSS'ga harflar sonini beradi. */
const harflar = (soni: number) => ({ "--n": soni }) as CSSProperties;
const engUzunSoz = (matn: string) => Math.max(...matn.split(" ").map((s) => s.length));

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
function useHozirgiBolim() {
  const [hozirgi, setHozirgi] = useState(menyu[0].havola);
  useEffect(() => {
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
  }, []);
  return hozirgi;
}

function Menyu() {
  const hozirgi = useHozirgiBolim();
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
  return (
    <picture>
      <source type="image/webp" srcSet={src} />
      <img src={src.replace(/\.webp$/, ".jpg")} {...qolgani} />
    </picture>
  );
}

function Bosh() {
  return (
    <header className="bosh" id="bosh" style={harflar(bosh.ism.length)}>
      <h1 className="ism">{bosh.ism}</h1>
      <p className="bosh-yuqori">{bosh.yuqoriMatn}</p>
      <figure className="bosh-rasm">
        {__MEN_BOR__ ? (
          <img className="men" src="/men.jpg" alt={bosh.ism} fetchPriority="high" />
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
  return (
    <h2 className="sarlavha" style={harflar(children.length)}>
      <Zich>{children}</Zich>
    </h2>
  );
}

function Haqimda() {
  return (
    <section className="haqimda" id="haqimda">
      <Sarlavha>{haqimda.sarlavha}</Sarlavha>
      <p className="haqimda-asosiy">{haqimda.asosiy}</p>
      <div className="haqimda-qolgani">
        {haqimda.qolgani.map((matn) => (
          <p key={matn}>{matn}</p>
        ))}
      </div>
      <dl className="haqimda-ustun">
        {haqimda.ustun.map(({ nom, matn }) => (
          <div key={nom}>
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
      <Surat className="ish-ekran" src={ish.rasm} alt={ish.rasmMatni} loading="lazy" />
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
  return (
    <section className="ishlar" id="ishlar">
      <Sarlavha>{ishlar.sarlavha}</Sarlavha>
      {ishlar.royxat.map((ish) => (
        <article className="ish" key={ish.nom}>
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
            <p>{ish.matn}</p>
            <p className="kul">{ish.texnologiyalar.join(", ")}</p>
            {ish.havola && <Havola nom={ish.havola.replace(/^https?:\/\//, "")} havola={ish.havola} />}
          </div>
        </article>
      ))}
    </section>
  );
}

function Konikmalar() {
  return (
    <section className="konikmalar" id="konikmalar">
      <Sarlavha>{konikmalar.sarlavha}</Sarlavha>
      <ul>
        {konikmalar.royxat.map(({ nom, izoh, loyiha }) => (
          <li key={nom}>
            <h3>
              <Zich>{nom}</Zich>
            </h3>
            <p className="kul">{izoh}</p>
            {loyiha && <Havola {...loyiha} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Narxlar() {
  return (
    <section className="narxlar" id="narxlar">
      <Sarlavha>{narxlar.sarlavha}</Sarlavha>
      <div className="narxlar-asosiy">
        <p>{narxlar.asosiy}</p>
        <Havola {...narxlar.havola} />
      </div>
      <ul>
        {narxlar.royxat.map(({ nom, matn, narx }) => (
          <li key={nom}>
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
  const { asosiy } = aloqa;
  return (
    <footer className="aloqa" id="aloqa">
      <h2 style={{ ...harflar(asosiy.nom.length), "--k": engUzunSoz(asosiy.nom) } as CSSProperties}>
        <a className="yozing" href={asosiy.havola} target="_blank" rel="noopener">
          {asosiy.nom.split(" ").map((soz, i) => (
            <Fragment key={soz}>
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

export function App() {
  return (
    <>
      <Menyu />
      <Bosh />
      <main>
        <Haqimda />
        <Ishlar />
        <Konikmalar />
        <Narxlar />
      </main>
      <Aloqa />
    </>
  );
}
