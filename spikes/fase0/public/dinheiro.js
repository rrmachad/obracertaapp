// Formata euros no estilo pt-PT: "1 234,50 €" com espaços NORMAIS (código 32).
// O Helvetica do jsPDF não desenha o espaço insecável (160) nem o fino insecável (8239),
// por isso nunca os devolvemos. Feito à mão (o Intl pt-PT não agrupa milhares abaixo de 10 000).
const ESPACOS_ESTRANHOS = new RegExp(`[${String.fromCharCode(160)}${String.fromCharCode(8239)}]`, "g");

export function formatarEuros(valor) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return "0,00 €";
  const neg = n < 0;
  const [inteiro, dec] = Math.abs(n).toFixed(2).split(".");
  const agrupado = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const s = `${neg ? "-" : ""}${agrupado},${dec} €`;
  return s.replace(ESPACOS_ESTRANHOS, " ");
}
