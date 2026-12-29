/**
 * Uma fila por chave: os trabalhos da mesma chave correm um de cada vez, pela ordem de chegada; chaves diferentes não
 * esperam umas pelas outras. Em memória: chega, porque só há um processo da API (ver deploy/arranque.mjs).
 */
export class FilaPorChave {
  private readonly ultimos = new Map<string, Promise<unknown>>();

  async correr<T>(chave: string, trabalho: () => Promise<T>): Promise<T> {
    const anterior = this.ultimos.get(chave) ?? Promise.resolve();
    // Um trabalho que falha não prende os seguintes.
    const este = anterior.then(trabalho, trabalho);
    this.ultimos.set(chave, este);
    try {
      return await este;
    } finally {
      if (this.ultimos.get(chave) === este) this.ultimos.delete(chave);
    }
  }

  get tamanho(): number {
    return this.ultimos.size;
  }
}
