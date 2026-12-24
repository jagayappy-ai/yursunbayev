/* Qo'lda chizilgandek chiziqlar: to'lqin, strelka va belgi atrofidagi doira. */

/** Bir xil matn uchun har safar bir xil "tasodifiy" sonlar beradi. */
function tasodif(matn: string) {
  let holat = 2166136261;
  for (const harf of matn) holat = Math.imul(holat ^ harf.codePointAt(0)!, 16777619);
  return () => {
    holat = (holat + 0x6d2b79f5) | 0;
    let t = Math.imul(holat ^ (holat >>> 15), 1 | holat);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Nuqta = { x: number; y: number; qalin: number };

const son = (n: number) => String(Math.round(n * 100) / 100);

function egri(nuqtalar: { x: number; y: number }[]) {
  return nuqtalar
    .slice(1)
    .map((n, i) => {
      const oldingi = nuqtalar[i];
      const orta = son((oldingi.x + n.x) / 2);
      return `C${orta} ${son(oldingi.y)} ${orta} ${son(n.y)} ${son(n.x)} ${son(n.y)}`;
    })
    .join("");
}

/** Qalinligi joyiga qarab o'zgaradigan to'lqin, xuddi ruchka bosimidek. */
function tolqinYoli(matn: string, eni: number, qadam: number, baland: number, qalin: number) {
  const r = tasodif(matn);
  const nuqtalar: Nuqta[] = [];
  let tomon = r() > 0.5 ? 1 : -1;
  for (let x = 0; x < eni - qadam * 0.7; x += qadam * (0.78 + r() * 0.5)) {
    nuqtalar.push({
      x,
      y: 5 + tomon * baland * (0.6 + r() * 0.6) + (r() - 0.5) * baland * 0.4,
      qalin: qalin * (0.7 + r() * 0.6),
    });
    tomon = -tomon;
  }
  nuqtalar.push({ x: eni, y: 5 + tomon * baland * 0.4, qalin: qalin * 0.4 });
  nuqtalar[0].qalin = qalin * 0.5;

  const ust = nuqtalar.map((n) => ({ x: n.x, y: n.y - n.qalin / 2 }));
  const ost = nuqtalar.map((n) => ({ x: n.x, y: n.y + n.qalin / 2 })).reverse();
  return `M${son(ust[0].x)} ${son(ust[0].y)}${egri(ust)}L${son(ost[0].x)} ${son(ost[0].y)}${egri(ost)}Z`;
}

export function Tolqin({ matn, yirik = false }: { matn: string; yirik?: boolean }) {
  const eni = matn.length * (yirik ? 14 : 8);
  const d = yirik ? tolqinYoli(matn, eni, 9.5, 2.5, 1.5) : tolqinYoli(matn, eni, 5.4, 1.9, 1.5);
  return (
    <svg className="tolqin" viewBox={`0 0 ${eni} 10`} preserveAspectRatio="none" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function Strelka() {
  return (
    <svg className="strelka" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3.4 16.8C7 12.9 11.2 8.7 16.3 3.9" />
      <path d="M6.3 4.5C9.6 3.7 13 3.5 16.7 3.5C16.4 6.8 16.5 9.9 15.7 13.4" />
    </svg>
  );
}

export function Doira() {
  return (
    <svg className="doira" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M38 4.5C82 .8 158 1.2 184 8.5C203 14 199 27 176 33C142 40.5 58 40 22 33.5C-3 28.5-2 14.5 24 8C52 1.5 96 1.8 128 4.2" />
    </svg>
  );
}
