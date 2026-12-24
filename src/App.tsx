import { Fragment, type CSSProperties } from "react";
import { Doira, Strelka, Tolqin } from "./Chizma.tsx";
import * as data from "./data.ts";
import { togrila } from "./matn.ts";

const { bosh, menyu, haqimda, ishlar, konikmalar, aloqa } = togrila({ ...data });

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

function Havola({ nom, havola }: data.Havola) {
  const tashqi = havola.startsWith("http");
  return (
    <a className="havola" href={havola} {...(tashqi && { target: "_blank", rel: "noopener" })}>
      <span>
        {nom}
        <Tolqin matn={nom} />
      </span>
      {tashqi && <Strelka />}
    </a>
  );
}

function Bosh() {
  return (
    <header className="bosh" id="bosh" style={harflar(bosh.ism.length)}>
      <nav className="menyu" aria-label="Menyu">
        {menyu.map((m) => (
          <Havola key={m.havola} {...m} />
        ))}
      </nav>
      <h1 className="ism">{bosh.ism}</h1>
      <p className="bosh-yuqori">{bosh.yuqoriMatn}</p>
      <figure className="bosh-rasm">
        {__MEN_BOR__ ? (
          <img className="men" src="/men.jpg" alt={bosh.ism} fetchPriority="high" />
        ) : (
          <img src={bosh.rasm} alt={bosh.rasmMatni} fetchPriority="high" />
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
    </section>
  );
}

function Rasm({ ish }: { ish: data.Ish }) {
  const rasmlar = (
    <>
      <img className="ish-ekran" src={ish.rasm} alt={ish.rasmMatni} loading="lazy" />
      {ish.telefonRasmi && (
        <img className="ish-telefon" src={ish.telefonRasmi} alt={ish.telefonRasmiMatni} loading="lazy" />
      )}
    </>
  );
  return (
    <figure className="ish-rasm">
      {ish.havola ? (
        <a href={ish.havola} target="_blank" rel="noopener" tabIndex={-1}>
          {rasmlar}
        </a>
      ) : (
        rasmlar
      )}
      {ish.rasmIzohi && <figcaption>{ish.rasmIzohi}</figcaption>}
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
        {konikmalar.royxat.map(({ nom, izoh }) => (
          <li key={nom}>
            <span>
              <Zich>{nom}</Zich>
            </span>
            {izoh && <span className="kul">{izoh}</span>}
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
      <Bosh />
      <main>
        <Haqimda />
        <Ishlar />
        <Konikmalar />
      </main>
      <Aloqa />
    </>
  );
}
