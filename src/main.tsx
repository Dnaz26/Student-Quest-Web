import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { QuestySplash } from "./components/QuestySplash";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <QuestySplash />
  </StrictMode>,
);
