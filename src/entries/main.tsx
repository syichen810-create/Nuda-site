import React from "react";
import ReactDOM from "react-dom/client";
import "../styles/index.css";
import { PageShell } from "../components/PageShell";
import { HomePage } from "../pages/HomePage";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PageShell>
      <HomePage />
    </PageShell>
  </React.StrictMode>,
);
