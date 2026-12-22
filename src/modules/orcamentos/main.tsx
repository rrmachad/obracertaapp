import { createRoot } from "react-dom/client";
import App from "./App";
import { ouvirInstalacao } from "./lib/instalar";
import "./orcamentos.css";

// O Chrome só dá o pedido de instalação uma vez e cedo: guarda-se antes de a app arrancar.
ouvirInstalacao();

createRoot(document.getElementById("root")!).render(<App />);
