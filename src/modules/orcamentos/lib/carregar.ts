/**
 * Importação dinâmica com novas tentativas: numa rede fraca (obra, 3G) o pedaço da página pode falhar
 * à primeira. Depois de uma publicação nova, o pedaço antigo deixa de existir; aí só recarregar resolve
 * (o LimiteErro trata disso).
 */
export function comNovaTentativa<T>(importar: () => Promise<T>, tentativas = 3, esperaMs = 800): () => Promise<T> {
  return async () => {
    let ultimo: unknown;
    for (let i = 0; i < tentativas; i++) {
      try {
        return await importar();
      } catch (e) {
        ultimo = e;
        if (i < tentativas - 1) await new Promise((r) => setTimeout(r, esperaMs * (i + 1)));
      }
    }
    throw ultimo;
  };
}
