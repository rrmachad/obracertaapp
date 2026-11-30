// Cliente real da API da Hotmart.
// OAuth: https://developers.hotmart.com/docs/en/start/app-auth/
//   POST https://api-sec-vlc.hotmart.com/security/oauth/token?grant_type=client_credentials&client_id=..&client_secret=..
//   Authorization: Basic <basic>  (o mesmo URL serve produção e sandbox; a credencial é que difere)
// Vendas: https://developers.hotmart.com/docs/en/v1/sales/sales-history/
//   GET /payments/api/v1/sales/history?transaction=HP...   (sandbox: host https://sandbox.hotmart.com)
//   Resposta: { items: [{ purchase: { transaction, status, ... } }], page_info }
//   Sem os filtros transaction/transaction_status a API só devolve APPROVED e COMPLETE; com transaction devolve qualquer estado.
import type { HotmartApi } from "./hotmart.js";

export const HOTMART_OAUTH_URL = "https://api-sec-vlc.hotmart.com/security/oauth/token";
export const HOTMART_API_PRODUCAO = "https://developers.hotmart.com";
export const HOTMART_API_SANDBOX = "https://sandbox.hotmart.com";
export const HOTMART_CAMINHO_VENDAS = "/payments/api/v1/sales/history";

export interface OpcoesHotmartApi {
  clientId: string;
  clientSecret: string;
  basic: string;
  sandbox?: boolean;
  apiBase?: string;
  fetchImpl?: typeof fetch;
  agora?: () => number;
}

export function criarHotmartApi(o: OpcoesHotmartApi): HotmartApi {
  const f = o.fetchImpl ?? fetch;
  const agora = o.agora ?? Date.now;
  const base = (o.apiBase ?? (o.sandbox ? HOTMART_API_SANDBOX : HOTMART_API_PRODUCAO)).replace(/\/+$/, "");
  let token: { valor: string; expiraEm: number } | null = null;

  async function obterToken(forcar = false): Promise<string> {
    if (!forcar && token && token.expiraEm > agora()) return token.valor;
    const url = new URL(HOTMART_OAUTH_URL);
    url.searchParams.set("grant_type", "client_credentials");
    url.searchParams.set("client_id", o.clientId);
    url.searchParams.set("client_secret", o.clientSecret);
    const r = await f(url, {
      method: "POST",
      headers: { Authorization: `Basic ${o.basic}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) throw new Error(`Hotmart OAuth falhou (${r.status})`);
    const j = (await r.json()) as { access_token?: string; expires_in?: number };
    if (!j.access_token) throw new Error("Hotmart OAuth sem access_token");
    const seg = typeof j.expires_in === "number" ? j.expires_in : 3600;
    token = { valor: j.access_token, expiraEm: agora() + Math.max(seg - 60, 30) * 1000 };
    return token.valor;
  }

  async function consultar(transaction: string, tok: string): Promise<Response> {
    const url = new URL(base + HOTMART_CAMINHO_VENDAS);
    url.searchParams.set("transaction", transaction);
    return f(url, {
      headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
  }

  return {
    async obterEstadoTransacao(transaction) {
      let r = await consultar(transaction, await obterToken());
      if (r.status === 401) r = await consultar(transaction, await obterToken(true));
      if (!r.ok) throw new Error(`Hotmart vendas falhou (${r.status})`);
      const j = (await r.json()) as { items?: { purchase?: { transaction?: string; status?: string } }[] };
      const item = (j.items ?? []).find((i) => i.purchase?.transaction === transaction);
      return item?.purchase?.status ?? null;
    },
  };
}
