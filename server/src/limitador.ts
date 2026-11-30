// Limitador em memória por janela deslizante simples. Suficiente para uma instância única.
export class Limitador {
  private readonly marcas = new Map<string, number[]>();

  /** Regista uma tentativa e devolve true se ainda está dentro do limite. */
  tentar(chave: string, max: number, janelaMs: number, agora: number): boolean {
    const recentes = (this.marcas.get(chave) ?? []).filter((t) => agora - t < janelaMs);
    const permitido = recentes.length < max;
    if (permitido) recentes.push(agora);
    this.marcas.set(chave, recentes);
    if (this.marcas.size > 10_000) this.limpar(janelaMs, agora);
    return permitido;
  }

  private limpar(janelaMs: number, agora: number) {
    for (const [k, v] of this.marcas) {
      if (!v.some((t) => agora - t < janelaMs)) this.marcas.delete(k);
    }
  }
}
