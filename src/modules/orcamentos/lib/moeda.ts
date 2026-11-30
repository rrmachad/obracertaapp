const formatador = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" });

export function formatarEuro(valor: number): string {
  return formatador.format(valor);
}

// Arredonda para 2 casas, meio afastado do zero. Usa notação exponencial para evitar
// erros de vírgula flutuante (1.005 * 100 = 100.49999...).
export function arredondarCentimos(valor: number): number {
  if (!Number.isFinite(valor)) return valor;
  const sinal = valor < 0 ? -1 : 1;
  const arredondado = Number(Math.round(Number(`${Math.abs(valor)}e2`)) + "e-2");
  return sinal * arredondado || 0;
}
