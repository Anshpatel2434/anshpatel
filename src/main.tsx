import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/sections.css";
import "./styles/mobile.css";

/* The built HTML ships the whole portfolio as plain markup
   inside #root, so a crawler or an assistant reading the page
   without running any JavaScript still gets the content. React
   clears the container on its first commit anyway; taking the
   seed out first makes that explicit and rules out a frame
   where both are on screen. */
document.getElementById("seed")?.remove();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
