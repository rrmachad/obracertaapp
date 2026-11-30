import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./i18n/i18n";
import { registerSW } from "virtual:pwa-register";

// Antes o vite-plugin-pwa injetava /registerSW.js no index.html; agora o registo é explícito.
registerSW({ immediate: true });

createRoot(document.getElementById("root")!).render(<App />);
