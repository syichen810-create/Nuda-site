import React from "react";
import ReactDOM from "react-dom/client";
import "../styles/index.css";
import { PageShell } from "../components/PageShell";
import { TermsPage } from "../pages/TermsPage";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PageShell subPage>
      <TermsPage />
    </PageShell>
  </React.StrictMode>,
);
