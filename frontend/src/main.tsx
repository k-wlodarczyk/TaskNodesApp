import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.scss";
import App from "./App.tsx";
import { I18nProvider } from "react-aria-components";
import { APP_LOCALE } from "./config/locale.ts";
import { BrowserRouter } from "react-router";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <I18nProvider locale={APP_LOCALE}>
        <App />
      </I18nProvider>
    </BrowserRouter>
  </StrictMode>,
);
