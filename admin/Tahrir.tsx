import type { Ish, Kontent, Konikma, Narx } from "../src/data.ts";
import { Belgilash, Maydon, RasmMaydon, Royxat } from "./Maydon.tsx";

export type Props = { k: Kontent; ozgardi: (k: Kontent) => void };

/** Yozayotganda vergul va bo'sh joylar o'z holicha qoladi, ortiqchasi saqlashda olib tashlanadi. */
const vergulli = (royxat: string[]) => royxat.map((t, i) => (i && t && !t.startsWith(" ") ? ` ${t}` : t)).join(",");

export function IshlarTahriri({ k, ozgardi }: Props) {
  return (
    <Royxat<Ish>
      royxat={k.ishlar.royxat}
      ozgardi={(royxat) => ozgardi({ ...k, ishlar: { ...k.ishlar, royxat } })}
      yangi={() => ({ nom: "", matn: "", texnologiyalar: [], rasm: "", rasmMatni: "", havola: "" })}
      qoshish="yangi loyiha"
      nomi={(i) => i.nom}
    >
      {(ish, yoz) => {
        const q = (qism: Partial<Ish>) => yoz({ ...ish, ...qism });
        return (
          <>
            <Maydon nom="Nomi" yirik qiymat={ish.nom} ozgardi={(nom) => q({ nom })} />
            <Maydon nom="Tavsifi" qiymat={ish.matn} ozgardi={(matn) => q({ matn })} />
            <Maydon nom="Havolasi" namuna="https://" qiymat={ish.havola ?? ""} ozgardi={(havola) => q({ havola: havola.trim() })} />
            <Maydon
              nom="Texnologiyalar, vergul bilan"
              qiymat={vergulli(ish.texnologiyalar)}
              ozgardi={(m) => q({ texnologiyalar: m ? m.split(",") : [] })}
            />
            <Maydon nom="Belgi, masalan: ishlab chiqilmoqda" qiymat={ish.belgi ?? ""} ozgardi={(belgi) => q({ belgi })} />
            <div className="juft">
              <RasmMaydon nom="Asosiy rasm" qiymat={ish.rasm} ozgardi={(rasm) => q({ rasm })} />
              <div>
                <RasmMaydon
                  nom="Telefondagi ko'rinishi, bo'lmasa ham mayli"
                  qiymat={ish.telefonRasmi ?? ""}
                  ozgardi={(telefonRasmi) => q({ telefonRasmi })}
                />
                {ish.telefonRasmi && (
                  <Belgilash
                    nom="Telefon rasmi bo'yiga cho'zilgan"
                    qiymat={!!ish.telefonTik}
                    ozgardi={(telefonTik) => q({ telefonTik })}
                  />
                )}
              </div>
            </div>
          </>
        );
      }}
    </Royxat>
  );
}

export function NarxlarTahriri({ k, ozgardi }: Props) {
  const q = (qism: Partial<Kontent["narxlar"]>) => ozgardi({ ...k, narxlar: { ...k.narxlar, ...qism } });
  return (
    <>
      <Maydon nom="Tepadagi matn" qiymat={k.narxlar.asosiy} ozgardi={(asosiy) => q({ asosiy })} />
      <Royxat<Narx>
        royxat={k.narxlar.royxat}
        ozgardi={(royxat) => q({ royxat })}
        yangi={() => ({ nom: "", matn: "", narx: "" })}
        qoshish="yangi narx"
        nomi={(n) => n.nom}
      >
        {(n, yoz) => (
          <>
            <Maydon nom="Nomi" yirik qiymat={n.nom} ozgardi={(nom) => yoz({ ...n, nom })} />
            <Maydon nom="Narxi" qiymat={n.narx ?? ""} ozgardi={(narx) => yoz({ ...n, narx })} />
            <Maydon nom="Izohi" qiymat={n.matn} ozgardi={(matn) => yoz({ ...n, matn })} />
          </>
        )}
      </Royxat>
    </>
  );
}

const BOLIMLAR = [
  { id: "haqimda", nom: "Haqimda" },
  { id: "ishlar", nom: "Ishlar" },
  { id: "konikmalar", nom: "Ko'nikmalar" },
  { id: "narxlar", nom: "Narxlar" },
  { id: "aloqa", nom: "Aloqa" },
] as const;

export function MatnlarTahriri({ k, ozgardi }: Props) {
  const { bosh, haqimda, konikmalar, aloqa, sayt } = k;
  const b = (q: Partial<Kontent["bosh"]>) => ozgardi({ ...k, bosh: { ...bosh, ...q } });
  const h = (q: Partial<Kontent["haqimda"]>) => ozgardi({ ...k, haqimda: { ...haqimda, ...q } });
  const a = (q: Partial<Kontent["aloqa"]>) => ozgardi({ ...k, aloqa: { ...aloqa, ...q } });
  const s = (q: Partial<Kontent["sayt"]>) => ozgardi({ ...k, sayt: { ...sayt, ...q } });
  return (
    <>
      <section className="guruh">
        <h2>Bosh ekran</h2>
        <Maydon nom="Ulkan ism" yirik qiymat={bosh.ism} ozgardi={(ism) => b({ ism })} />
        <Maydon nom="Kasb" yirik qiymat={bosh.kasb} ozgardi={(kasb) => b({ kasb })} />
        <Maydon nom="Tepadagi matn" qiymat={bosh.yuqoriMatn} ozgardi={(yuqoriMatn) => b({ yuqoriMatn })} />
        <Maydon nom="Pastdagi matn" qiymat={bosh.pastMatn} ozgardi={(pastMatn) => b({ pastMatn })} />
        <RasmMaydon
          nom="Rasm. O'z rasmingizni qo'ysangiz, sayt uni oq-qora qiladi"
          qiymat={bosh.rasm}
          ochirsaBoladi={false}
          ozgardi={(rasm) => b({ rasm, rasmMatni: "" })}
        />
      </section>

      <section className="guruh">
        <h2>Haqimda</h2>
        <Maydon nom="Asosiy matn" qiymat={haqimda.asosiy} ozgardi={(asosiy) => h({ asosiy })} />
        <Royxat
          royxat={haqimda.qolgani}
          ozgardi={(qolgani) => h({ qolgani })}
          yangi={() => ""}
          qoshish="yangi matn"
          nomi={(m) => m.slice(0, 30)}
        >
          {(m, yoz) => <Maydon nom="Matn" qiymat={m} ozgardi={yoz} />}
        </Royxat>
        <Royxat
          royxat={haqimda.ustun}
          ozgardi={(ustun) => h({ ustun })}
          yangi={() => ({ nom: "", matn: "" })}
          qoshish="yangi qator"
          nomi={(u) => u.nom}
        >
          {(u, yoz) => (
            <div className="juft">
              <Maydon nom="Nomi" qiymat={u.nom} ozgardi={(nom) => yoz({ ...u, nom })} />
              <Maydon nom="Matni" qiymat={u.matn} ozgardi={(matn) => yoz({ ...u, matn })} />
            </div>
          )}
        </Royxat>
      </section>

      <section className="guruh">
        <h2>Ko‘nikmalar</h2>
        <Royxat<Konikma>
          royxat={konikmalar.royxat}
          ozgardi={(royxat) => ozgardi({ ...k, konikmalar: { ...konikmalar, royxat } })}
          yangi={() => ({ nom: "", izoh: "" })}
          qoshish="yangi ko‘nikma"
          nomi={(n) => n.nom}
        >
          {(n, yoz) => {
            const loyiha = n.loyiha ?? { nom: "", havola: "" };
            return (
              <>
                <Maydon nom="Nomi" yirik qiymat={n.nom} ozgardi={(nom) => yoz({ ...n, nom })} />
                <Maydon nom="Izohi" qiymat={n.izoh} ozgardi={(izoh) => yoz({ ...n, izoh })} />
                <div className="juft">
                  <Maydon nom="Loyiha nomi" qiymat={loyiha.nom} ozgardi={(nom) => yoz({ ...n, loyiha: { ...loyiha, nom } })} />
                  <Maydon
                    nom="Loyiha havolasi"
                    namuna="https://"
                    qiymat={loyiha.havola}
                    ozgardi={(havola) => yoz({ ...n, loyiha: { ...loyiha, havola: havola.trim() } })}
                  />
                </div>
              </>
            );
          }}
        </Royxat>
      </section>

      <section className="guruh">
        <h2>Aloqa</h2>
        <Maydon nom="Matn" qiymat={aloqa.matn} ozgardi={(matn) => a({ matn })} />
        <Royxat
          royxat={aloqa.telefonlar}
          ozgardi={(telefonlar) => a({ telefonlar })}
          yangi={() => "+998 "}
          qoshish="yangi raqam"
          nomi={(t) => t}
        >
          {(t, yoz) => <Maydon nom="Telefon raqam" qiymat={t} ozgardi={yoz} />}
        </Royxat>
        <Royxat
          royxat={aloqa.tarmoqlar}
          ozgardi={(tarmoqlar) => a({ tarmoqlar })}
          yangi={() => ({ nom: "", havola: "" })}
          qoshish="yangi tarmoq"
          nomi={(t) => t.nom}
        >
          {(t, yoz) => (
            <div className="juft">
              <Maydon nom="Nomi" qiymat={t.nom} ozgardi={(nom) => yoz({ ...t, nom })} />
              <Maydon nom="Havolasi" namuna="https://" qiymat={t.havola} ozgardi={(havola) => yoz({ ...t, havola: havola.trim() })} />
            </div>
          )}
        </Royxat>
      </section>

      <section className="guruh">
        <h2>Telegram tugmalari</h2>
        <Maydon
          nom="Bosh ekran, narxlar va pastdagi tugma shu yerga olib boradi"
          namuna="https://t.me/"
          qiymat={aloqa.asosiy.havola}
          ozgardi={(m) => {
            const havola = m.trim();
            ozgardi({
              ...k,
              aloqa: { ...aloqa, asosiy: { ...aloqa.asosiy, havola } },
              bosh: { ...bosh, havola: { ...bosh.havola, havola } },
              narxlar: { ...k.narxlar, havola: { ...k.narxlar.havola, havola } },
            });
          }}
        />
        <Maydon
          nom="Pastdagi ulkan yozuv"
          yirik
          qiymat={aloqa.asosiy.nom}
          ozgardi={(nom) => a({ asosiy: { ...aloqa.asosiy, nom } })}
        />
      </section>

      <section className="guruh">
        <h2>Sarlavhalar va menyu</h2>
        {BOLIMLAR.map(({ id, nom }) => {
          const m = k.menyu.find((x) => x.havola === `#${id}`);
          return (
            <div className="juft" key={id}>
              {id !== "aloqa" && (
                <Maydon
                  nom={`${nom}: sarlavhasi`}
                  qiymat={k[id].sarlavha}
                  ozgardi={(sarlavha) => ozgardi({ ...k, [id]: { ...k[id], sarlavha } })}
                />
              )}
              {m && (
                <Maydon
                  nom={`${nom}: menyudagi nomi`}
                  qiymat={m.nom}
                  ozgardi={(n) => ozgardi({ ...k, menyu: k.menyu.map((x) => (x === m ? { ...x, nom: n } : x)) })}
                />
              )}
            </div>
          );
        })}
      </section>

      <section className="guruh">
        <h2>Google va havola yuborilganda</h2>
        <Maydon nom="Sayt nomi" qiymat={sayt.nom} ozgardi={(nom) => s({ nom })} />
        <Maydon nom="Tavsifi" qiymat={sayt.tavsif} ozgardi={(tavsif) => s({ tavsif })} />
      </section>
    </>
  );
}
