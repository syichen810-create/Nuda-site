import React from "react";
import ReactDOM from "react-dom/client";
import "../styles/index.css";
import { PageShell } from "../components/PageShell";
import { ChangelogPage } from "../pages/ChangelogPage";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PageShell subPage>
      <ChangelogPage />
    </PageShell>
  </React.StrictMode>,
);
