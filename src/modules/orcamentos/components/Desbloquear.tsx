import { useEffect, useState } from "react";
import { t } from "../i18n/t";
import { emailDaConta, linkCompraExtra, PRECO_EXTRA, type ChaveExtra } from "../lib/extras";
import { formatarEuro } from "../lib/moeda";

interface Props {
  chave: ChaveExtra;
  pendente: boolean;
  aoComecar: () => void;
  className?: string;
}

/** Botão «Desbloquear · preço»: abre o checkout do extra (noutro separador) com o email da conta preenchido. */
const Desbloquear = ({ chave, pendente, aoComecar, className = "" }: Props) => {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    let ativo = true;
    emailDaConta().then((e) => ativo && setEmail(e), () => {});
    return () => {
      ativo = false;
    };
  }, []);
  const href = linkCompraExtra(chave, email);
  if (!href) return null;
  return (
    <div className={className}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={aoComecar}
        data-testid={`desbloquear-${chave}`}
        className="inline-flex items-center justify-center rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground"
      >
        {t("orc.extras.desbloquear", { preco: formatarEuro(PRECO_EXTRA[chave]) })}
      </a>
      {pendente && (
        <p className="mt-1 text-xs text-muted-foreground" role="status" data-testid={`aguardar-${chave}`}>
          {t("orc.extras.aguardar")}
        </p>
      )}
    </div>
  );
};

export default Desbloquear;
