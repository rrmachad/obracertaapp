import { t } from "../../i18n/t";
import { EcraWhatsapp } from "./Ecras";

// Conversa de WhatsApp: a mesma maqueta do hero, num cartão sem moldura de telemóvel.
const WhatsappExemplo = () => (
  <div className="mx-auto max-w-[22rem]">
    <div
      aria-hidden="true"
      className="h-[19rem] overflow-hidden rounded-2xl border-2 border-[#111315] shadow-[6px_6px_0_#111315]"
    >
      <EcraWhatsapp notch={false} />
    </div>
    <p className="sr-only">
      {t("vendas.ecra.ficheiro")}: {t("vendas.ecra.mensagem")}
    </p>
  </div>
);

export default WhatsappExemplo;
