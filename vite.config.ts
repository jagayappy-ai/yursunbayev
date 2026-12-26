import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer, defineConfig, type Plugin } from "vite";
import { bazadanOl, type Nusxa } from "./src/baza.ts";
import { kontent } from "./src/data.ts";
import { togrila } from "./src/matn.ts";

// Sahifaga bazadagi oxirgi matn qo'yiladi, baza ochilmasa data.ts dagisi
const nusxa: Nusxa = (await bazadanOl(AbortSignal.timeout(15000)).catch((xato) => {
  console.warn("Bazadan matn olinmadi, data.ts dagisi qo'yildi:", String(xato));
  return null;
})) ?? { kontent, yangilangan: "" };

const { sayt } = nusxa.kontent;
const define = { __NUSXA__: JSON.stringify(nusxa) };
const manzil = sayt.manzil.replace(/\/+$/, "");
const htmlga = (matn: string) =>
  togrila(matn).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Sahifa matnini oldindan HTML qilib beradi: sayt JavaScript yuklanmasdan ham o'qiladi. */
async function sahifaniChiz() {
  const server = await createServer({
    configFile: false,
    define,
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  try {
    const { App } = await server.ssrLoadModule("/src/App.tsx");
    return renderToString(createElement(App, { nusxa }));
  } finally {
    await server.close();
  }
}

/** Sayt nomi, tavsifi va manzilini index.html, sitemap va robots.txt ga qo'yadi. */
function saytMalumoti(): Plugin {
  let build = false;
  return {
    name: "sayt-malumoti",
    configResolved(config) {
      build = config.command === "build";
    },
    transformIndexHtml: {
      order: "pre",
      async handler(html) {
        const sahifa = build ? await sahifaniChiz() : "";
        return html
          .replaceAll("%MANZIL%", manzil)
          .replaceAll("%NOM%", () => htmlga(sayt.nom))
          .replaceAll("%TAVSIF%", () => htmlga(sayt.tavsif))
          .replace("%SAHIFA%", () => sahifa);
      },
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\n\nSitemap: ${manzil}/sitemap.xml\n`,
      });
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${manzil}/</loc></url>\n</urlset>\n`,
      });
    },
  };
}

/** CSS'ni HTML ichiga qo'yadi, skriptni esa navbat oxiriga suradi: sekin internetda ham bosh ekran darrov chiqadi. */
function tezChizish(): Plugin {
  return {
    name: "tez-chizish",
    transformIndexHtml: {
      order: "post",
      handler(html, { bundle }) {
        if (!bundle) return html;
        for (const [nom, fayl] of Object.entries(bundle)) {
          if (fayl.type !== "asset" || !nom.endsWith(".css")) continue;
          html = html.replace(new RegExp(`<link[^>]*href="/${nom}"[^>]*>`), () => `<style>${fayl.source}</style>`);
          delete bundle[nom];
        }
        return html.replace('<script type="module"', '<script type="module" fetchpriority="low"');
      },
    },
  };
}

export default defineConfig({
  // Eski telefonlar ham ochsin: iPhone 5s (iOS 12) va undan yangilari
  build: { target: ["es2019", "safari12", "chrome70"] },
  define,
  plugins: [react(), saytMalumoti(), tezChizish()],
});
