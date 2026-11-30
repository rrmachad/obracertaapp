import { t } from "../../i18n/t";

// Orçamento em PDF (A4) de exemplo. Dados fictícios: 540,00 + 300,00 + 490,00 = 1 330,00; IVA 23% = 305,90; total 1 635,90 (justos da tabela v2).
const LINHAS = [1, 2, 3];

const PdfExemplo = () => (
  <figure className="relative mx-auto max-w-[22rem] rotate-[-1.2deg]">
    <div
      aria-hidden="true"
      className="absolute inset-0 translate-x-2 translate-y-2 rounded-sm bg-[#111315]/25"
    />
    <div
      aria-hidden="true"
      className="relative aspect-[1/1.414] overflow-hidden rounded-sm border border-neutral-300 bg-white p-4 text-[#111315] shadow-xl"
    >
      <div className="absolute inset-x-0 top-0 h-2 bg-[#f97316]" />
      <div className="mt-1.5 flex items-start justify-between gap-2">
        <div>
          <p className="text-[13px] font-black leading-tight">
            {t("vendas.pdf.empresa")}
          </p>
          <p className="text-[10px] font-semibold text-neutral-500">
            {t("vendas.pdf.nif")}
          </p>
        </div>
        <div className="text-right">
          <p className="inline-block bg-[#111315] px-2 py-0.5 text-[11px] font-black tracking-[0.12em] text-white">
            {t("vendas.pdf.titulo")}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-neutral-500">
            {t("vendas.pdf.numero")}
          </p>
        </div>
      </div>

      <div className="mt-3 rounded border border-neutral-200 bg-[#faf8f5] px-2.5 py-1.5">
        <p className="text-[11px] font-black">{t("vendas.pdf.cliente")}</p>
        <p className="text-[10px] text-neutral-600">{t("vendas.pdf.obra")}</p>
      </div>

      <table className="mt-3 w-full border-collapse text-[10.5px]">
        <thead>
          <tr className="border-b-2 border-[#111315] text-left text-[9px] font-black uppercase tracking-wide">
            <th className="py-1 font-black">{t("vendas.pdf.colServico")}</th>
            <th className="py-1 text-right font-black">
              {t("vendas.pdf.colQtd")}
            </th>
            <th className="py-1 text-right font-black">
              {t("vendas.pdf.colPreco")}
            </th>
            <th className="py-1 text-right font-black">
              {t("vendas.pdf.colValor")}
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {LINHAS.map((n) => (
            <tr key={n} className="border-b border-neutral-200">
              <td className="py-1.5 font-bold">{t(`vendas.pdf.l${n}`)}</td>
              <td className="py-1.5 text-right">{t(`vendas.pdf.l${n}q`)}</td>
              <td className="py-1.5 text-right">{t(`vendas.pdf.l${n}p`)}</td>
              <td className="py-1.5 text-right font-bold">
                {t(`vendas.pdf.l${n}v`)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="ml-auto mt-3 w-[62%] space-y-0.5 text-[10.5px] tabular-nums">
        <div className="flex justify-between">
          <dt className="text-neutral-600">{t("vendas.pdf.subtotal")}</dt>
          <dd className="font-bold">{t("vendas.pdf.vSubtotal")}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-neutral-600">{t("vendas.pdf.iva")}</dt>
          <dd className="font-bold">{t("vendas.pdf.vIva")}</dd>
        </div>
        <div className="mt-1 flex items-baseline justify-between bg-[#facc15] px-2 py-1">
          <dt className="text-[11px] font-black uppercase">
            {t("vendas.pdf.total")}
          </dt>
          <dd className="text-[15px] font-black">{t("vendas.pdf.vTotal")}</dd>
        </div>
      </dl>

      <div className="absolute inset-x-4 bottom-4 space-y-0.5 border-t border-neutral-300 pt-2 text-[9.5px] font-semibold text-neutral-600">
        <p>{t("vendas.pdf.nota1")}</p>
        <p>{t("vendas.pdf.nota2")}</p>
      </div>
    </div>
    <figcaption className="sr-only">
      {t("vendas.pdf.titulo")} {t("vendas.pdf.numero")},{" "}
      {t("vendas.pdf.empresa")}, {t("vendas.pdf.cliente")}:{" "}
      {t("vendas.pdf.total")} {t("vendas.pdf.vTotal")}.{" "}
      {t("vendas.demo.legenda")}
    </figcaption>
  </figure>
);

export default PdfExemplo;
