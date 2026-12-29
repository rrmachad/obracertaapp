import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CodigoAcesso, EstadoAcesso, LinkGuardado, Repositorio, SessaoCriada } from "./compras/nucleo.js";
import type { EventoCompra } from "./compras/tipos.js";

export const ESCOPO_ORCAMENTOS = "orcamentos";

/** Registo interno em purchase_events (a chave única da tabela garante um por conta). Não vem de nenhuma plataforma. */
const PLATAFORMA_INTERNA = "interno";
const idBoasVindas = (userId: string) => `boas-vindas:${userId}`;

function falhou(contexto: string, erro: { message: string } | null): never {
  throw new Error(`${contexto}: ${erro?.message ?? "erro desconhecido"}`);
}

/** Repositório real. Só corre no servidor, com a chave secreta (service role). */
export function criarRepositorioSupabase(
  url: string,
  chaveSecreta: string,
  siteUrl: string,
  cliente?: SupabaseClient,
): Repositorio {
  const sb: SupabaseClient =
    cliente ?? createClient(url, chaveSecreta, { auth: { persistSession: false, autoRefreshToken: false } });

  async function idPorEmail(email: string): Promise<string | null> {
    const { data, error } = await sb.rpc("orcamentos_user_id_por_email", { p_email: email });
    if (error) falhou("procurar utilizador", error);
    return (data as string | null) ?? null;
  }

  return {
    async registarEvento(e: EventoCompra) {
      const { data, error } = await sb
        .from("purchase_events")
        .upsert(
          { platform: e.plataforma, event_id: e.event_id, type: e.tipo, payload: e.bruto ?? e },
          { onConflict: "platform,event_id", ignoreDuplicates: true },
        )
        .select("id");
      if (error) falhou("registar evento", error);
      if (data && data.length > 0) return { jaExistia: false, processado: false };
      const { data: ex, error: err2 } = await sb
        .from("purchase_events")
        .select("processed_at")
        .eq("platform", e.plataforma)
        .eq("event_id", e.event_id)
        .maybeSingle();
      if (err2) falhou("ler evento", err2);
      return { jaExistia: true, processado: !!ex?.processed_at };
    },

    async marcarProcessado(plataforma, eventId) {
      const { error } = await sb
        .from("purchase_events")
        .update({ processed_at: new Date().toISOString(), error: null })
        .eq("platform", plataforma)
        .eq("event_id", eventId);
      if (error) falhou("marcar processado", error);
    },

    async marcarErro(plataforma, eventId, erro) {
      const { error } = await sb
        .from("purchase_events")
        .update({ error: erro })
        .eq("platform", plataforma)
        .eq("event_id", eventId);
      if (error) falhou("marcar erro", error);
    },

    async chaveDoProduto(plataforma, idExterno) {
      const { data, error } = await sb
        .from("checkout_products")
        .select("product_key")
        .eq("platform", plataforma)
        .eq("external_product_id", idExterno)
        .maybeSingle();
      if (error) falhou("mapear produto", error);
      return (data?.product_key as string | undefined) ?? null;
    },

    utilizadorIdPorEmail: idPorEmail,

    async criarContaDeCompra({ email, nome, telefone }) {
      const { data, error } = await sb.auth.admin.createUser({
        email,
        email_confirm: true,
        app_metadata: { escopo: ESCOPO_ORCAMENTOS },
        user_metadata: { nome },
      });
      let userId = data?.user?.id ?? null;
      if (error || !userId) {
        // Corrida entre dois eventos do mesmo comprador: a conta pode já existir.
        userId = await idPorEmail(email);
        if (!userId) falhou("criar utilizador", error);
        return userId;
      }
      const { error: e2 } = await sb.rpc("orcamentos_preparar_conta", {
        p_user_id: userId,
        p_nome: nome,
        p_email: email,
        p_telefone: telefone ?? null,
      });
      if (e2) falhou("preparar conta", e2);
      return userId;
    },

    async concederAcesso({ userId, email, productKey, plataforma, pedido }) {
      const { data, error } = await sb.from("entitlements").upsert(
        {
          user_id: userId,
          email,
          product_key: productKey,
          status: "active",
          source_platform: plataforma,
          source_order_id: pedido,
        },
        // Pedido já registado fica como está: um "aprovado" repetido depois de um reembolso não reativa o acesso.
        { onConflict: "source_platform,source_order_id,product_key", ignoreDuplicates: true },
      ).select("id");
      if (error) falhou("conceder acesso", error);
      return (data?.length ?? 0) > 0;
    },

    async revogarAcessos(plataforma, pedido, estado: EstadoAcesso, chaves?: string[]) {
      let q = sb
        .from("entitlements")
        .update({ status: estado, revoked_at: new Date().toISOString() })
        .eq("source_platform", plataforma)
        .eq("source_order_id", pedido)
        .eq("status", "active");
      if (chaves && chaves.length > 0) q = q.in("product_key", chaves);
      const { data, error } = await q.select("id");
      if (error) falhou("revogar acesso", error);
      return data?.length ?? 0;
    },

    async temAcessoAtivo(email, productKey) {
      const { data, error } = await sb
        .from("entitlements")
        .select("id")
        .eq("email", email)
        .eq("product_key", productKey)
        .eq("status", "active")
        .limit(1);
      if (error) falhou("verificar acesso", error);
      return (data?.length ?? 0) > 0;
    },

    async emailDoUtilizador(userId) {
      const { data, error } = await sb.auth.admin.getUserById(userId);
      if (error) {
        if (/not found|user_not_found/i.test(error.message)) return null;
        falhou("ler utilizador", error);
      }
      return data?.user?.email?.toLowerCase() ?? null;
    },

    async temOutroAcessoAtivo(userId, plataforma, pedido, chaves) {
      const { data, error } = await sb
        .from("entitlements")
        .select("source_platform, source_order_id, product_key")
        .eq("user_id", userId)
        .eq("status", "active");
      if (error) falhou("verificar outros acessos", error);
      return (data ?? []).some(
        (a) => !(a.source_platform === plataforma && a.source_order_id === pedido && chaves.includes(a.product_key as string)),
      );
    },

    async contaEmUso(userId) {
      const { data, error } = await sb.auth.admin.getUserById(userId);
      if (error) falhou("ler utilizador", error);
      if (data?.user?.last_sign_in_at) return true;
      const { data: links, error: e2 } = await sb.from("acesso_links").select("id").eq("user_id", userId).limit(1);
      if (e2) falhou("procurar link de acesso", e2);
      return (links?.length ?? 0) > 0;
    },

    async lerBoasVindas(userId) {
      const { data, error } = await sb
        .from("purchase_events")
        .select("processed_at")
        .eq("platform", PLATAFORMA_INTERNA)
        .eq("event_id", idBoasVindas(userId))
        .maybeSingle();
      if (error) falhou("ler boas-vindas", error);
      return data ? !!data.processed_at : null;
    },

    async registarBoasVindas(userId, enviadas) {
      const { error } = await sb.from("purchase_events").upsert(
        {
          platform: PLATAFORMA_INTERNA,
          event_id: idBoasVindas(userId),
          type: "boas_vindas",
          payload: {},
          processed_at: enviadas ? new Date().toISOString() : null,
        },
        { onConflict: "platform,event_id" },
      );
      if (error) falhou("registar boas-vindas", error);
    },

    async gerarCodigoAcesso(email): Promise<CodigoAcesso> {
      const { data, error } = await sb.auth.admin.generateLink({
        type: "magiclink",
        email,
        options: { redirectTo: `${siteUrl}/orcamentos/` },
      });
      if (error || !data?.properties) falhou("gerar código", error);
      // Só o código: o action_link gasta o mesmo token e não pode ir no email (ver CodigoAcesso).
      return { codigo: data.properties.email_otp };
    },

    async guardarLinkAcesso({ userId, email, tokenHash, expiraEm, limiteEm }) {
      const { error } = await sb.from("acesso_links").insert({
        user_id: userId,
        email,
        token_hash: tokenHash,
        expira_em: expiraEm.toISOString(),
        limite_em: limiteEm.toISOString(),
      });
      if (error) falhou("guardar link de acesso", error);
    },

    async lerLinkAcesso(tokenHash): Promise<LinkGuardado | null> {
      const { data, error } = await sb
        .from("acesso_links")
        .select("user_id, email, expira_em, limite_em")
        .eq("token_hash", tokenHash)
        .maybeSingle();
      if (error) falhou("ler link de acesso", error);
      if (!data) return null;
      return {
        userId: data.user_id as string,
        email: data.email as string,
        expiraEm: new Date(data.expira_em as string),
        limiteEm: new Date(data.limite_em as string),
      };
    },

    async renovarLinkAcesso(tokenHash, expiraEm, usadoEm) {
      const { error } = await sb
        .from("acesso_links")
        .update({ expira_em: expiraEm.toISOString(), usado_em: usadoEm.toISOString() })
        .eq("token_hash", tokenHash);
      if (error) falhou("renovar link de acesso", error);
    },

    async criarSessao(email): Promise<SessaoCriada> {
      // O link mágico é gerado e trocado aqui mesmo; nunca sai do servidor.
      const { data, error } = await sb.auth.admin.generateLink({ type: "magiclink", email });
      if (error || !data?.properties?.hashed_token) falhou("gerar sessão", error);
      // Cliente próprio, sem guardar sessão: não mistura a sessão do utilizador com a do servidor.
      const solto = createClient(url, chaveSecreta, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: v, error: e2 } = await solto.auth.verifyOtp({ token_hash: data.properties.hashed_token, type: "magiclink" });
      if (e2 || !v?.session) falhou("criar sessão", e2);
      return { access_token: v.session.access_token, refresh_token: v.session.refresh_token };
    },
  };
}
