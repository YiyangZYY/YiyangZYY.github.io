import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/source-sans-3/index.css";
import "@fontsource-variable/source-serif-4/index.css";
import "@fontsource/kaushan-script/index.css";
import "./index.css";
import { App } from "./App";

const root = document.getElementById("root")!;

// The text fades in when the site is opened; a change of page has its own animation (index.css)
document.documentElement.classList.add("entering");
addEventListener("pagereveal", event => {
  if (event.viewTransition) document.documentElement.classList.remove("entering");
});

// Drawn at once, because the change from the page before starts right after this script
flushSync(() =>
  createRoot(root).render(
    <StrictMode>
      <App pageId={root.dataset.page} postSlug={root.dataset.post} />
    </StrictMode>
  )
);
