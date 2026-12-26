import { useId, useRef, useState, type ReactNode } from "react";
import { rasmYukla } from "./baza.ts";

/** Tagiga chizilgan yozuv joyi. Matn uzaysa, o'zi pastga cho'ziladi. */
export function Maydon(props: {
  nom: string;
  qiymat: string;
  ozgardi: (q: string) => void;
  yirik?: boolean;
  namuna?: string;
}) {
  const id = useId();
  return (
    <div className={props.yirik ? "maydon yirik" : "maydon"}>
      <label htmlFor={id}>{props.nom}</label>
      <div className="choziladi" data-matn={props.qiymat}>
        <textarea
          id={id}
          rows={1}
          value={props.qiymat}
          placeholder={props.namuna}
          onChange={(e) => props.ozgardi(e.target.value.replace(/\n/g, " "))}
        />
      </div>
    </div>
  );
}

export function Belgilash({ nom, qiymat, ozgardi }: { nom: string; qiymat: boolean; ozgardi: (q: boolean) => void }) {
  return (
    <label className="belgilash">
      <input type="checkbox" checked={qiymat} onChange={(e) => ozgardi(e.target.checked)} />
      {nom}
    </label>
  );
}

export function RasmMaydon({ nom, qiymat, ozgardi, ochirsaBoladi = true }: {
  nom: string;
  qiymat: string;
  ozgardi: (q: string) => void;
  ochirsaBoladi?: boolean;
}) {
  const tanla = useRef<HTMLInputElement>(null);
  const [holat, setHolat] = useState("");
  const yukla = async (fayl?: File) => {
    if (!fayl) return;
    setHolat("Yuklanyapti...");
    try {
      ozgardi(await rasmYukla(fayl));
      setHolat("");
    } catch {
      setHolat("Rasm yuklanmadi. JPG yoki PNG tanlab, qayta urinib ko'ring.");
    }
  };
  return (
    <div className="maydon rasm-maydon">
      <span className="maydon-nomi">{nom}</span>
      {qiymat && <img src={qiymat} alt="" />}
      <input
        ref={tanla}
        type="file"
        accept="image/*"
        hidden
        aria-label={nom}
        onChange={(e) => {
          yukla(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="tugmalar">
        <button type="button" disabled={holat === "Yuklanyapti..."} onClick={() => tanla.current?.click()}>
          {qiymat ? "rasmni almashtirish" : "rasm tanlash"}
        </button>
        {qiymat && ochirsaBoladi && (
          <button type="button" onClick={() => ozgardi("")}>
            rasmni olib tashlash
          </button>
        )}
      </div>
      {holat && <p role="status">{holat}</p>}
    </div>
  );
}

/** Qo'shsa, o'chirsa va joyini almashtirsa bo'ladigan ro'yxat. */
export function Royxat<T>({ royxat, ozgardi, yangi, qoshish, nomi, children }: {
  royxat: T[];
  ozgardi: (r: T[]) => void;
  yangi: () => T;
  qoshish: string;
  nomi: (q: T) => string;
  children: (q: T, ozgardi: (q: T) => void) => ReactNode;
}) {
  const kochir = (dan: number, ga: number) => {
    const r = [...royxat];
    r.splice(ga, 0, ...r.splice(dan, 1));
    ozgardi(r);
  };
  return (
    <div className="royxat">
      {royxat.map((q, i) => {
        const nom = nomi(q) || "nomsiz";
        return (
          <div className="qator" key={i}>
            <div className="qator-ichi">{children(q, (y) => ozgardi(royxat.map((e, j) => (j === i ? y : e))))}</div>
            <div className="tugmalar">
              {i > 0 && (
                <button type="button" aria-label={`${nom}: tepaga`} onClick={() => kochir(i, i - 1)}>
                  tepaga
                </button>
              )}
              {i < royxat.length - 1 && (
                <button type="button" aria-label={`${nom}: pastga`} onClick={() => kochir(i, i + 1)}>
                  pastga
                </button>
              )}
              <button
                type="button"
                aria-label={`${nom}: o'chirish`}
                onClick={() => ozgardi(royxat.filter((_, j) => j !== i))}
              >
                o‘chirish
              </button>
            </div>
          </div>
        );
      })}
      <button type="button" className="qoshish" onClick={() => ozgardi([...royxat, yangi()])}>
        + {qoshish}
      </button>
    </div>
  );
}
