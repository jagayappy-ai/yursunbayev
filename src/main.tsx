import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { tashrifYoz } from "./tashrif.ts";
import "./uslub.css";

const ildiz = document.getElementById("root")!;
const sahifa = (
  <StrictMode>
    <App nusxa={__NUSXA__} />
  </StrictMode>
);

// Tayyor saytda matn HTML ichida keladi, "npm run dev" paytida esa shu yerda chiziladi.
if (ildiz.hasChildNodes()) hydrateRoot(ildiz, sahifa);
else createRoot(ildiz).render(sahifa);

tashrifYoz(new URL(__NUSXA__.kontent.sayt.manzil).hostname).catch(() => {});
