import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CodigoAcesso, EstadoAcesso, Repositorio } from "./compras/nucleo.js";
import type { EventoCompra } from "./compras/tipos.js";

export const ESCOPO_ORCAMENTOS = "orcamentos";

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
      const { error } = await sb.from("entitlements").upsert(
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
      );
      if (error) falhou("conceder acesso", error);
    },

    async revogarAcessos(plataforma, pedido, estado: EstadoAcesso) {
      const { data, error } = await sb
        .from("entitlements")
        .update({ status: estado, revoked_at: new Date().toISOString() })
        .eq("source_platform", plataforma)
        .eq("source_order_id", pedido)
        .eq("status", "active")
        .select("id");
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

    async temOutroAcessoAtivo(userId, plataforma, pedido) {
      const { data, error } = await sb
        .from("entitlements")
        .select("source_platform, source_order_id")
        .eq("user_id", userId)
        .eq("status", "active");
      if (error) falhou("verificar outros acessos", error);
      return (data ?? []).some((a) => !(a.source_platform === plataforma && a.source_order_id === pedido));
    },

    async gerarCodigoAcesso(email): Promise<CodigoAcesso> {
      const { data, error } = await sb.auth.admin.generateLink({
        type: "magiclink",
        email,
        options: { redirectTo: `${siteUrl}/orcamentos/` },
      });
      if (error || !data?.properties) falhou("gerar código", error);
      return { codigo: data.properties.email_otp, link: data.properties.action_link };
    },
  };
}
