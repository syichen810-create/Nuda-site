import React from "react";
import ReactDOM from "react-dom/client";
import "../styles/index.css";
import { PageShell } from "../components/PageShell";
import { PrivacyPage } from "../pages/PrivacyPage";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PageShell subPage>
      <PrivacyPage />
    </PageShell>
  </React.StrictMode>,
);
