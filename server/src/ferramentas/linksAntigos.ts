// Lista quem tem acesso ativo e nunca entrou na app; com --enviar, manda-lhes o email modeloCompraAntiga
// («Já pode entrar na Obra Certa com um toque»), com o link de acesso.
//
// NÃO corre sozinho: quem decide enviar é o dono. Corre-se dentro do contentor obracerta-api
// (as variáveis de ambiente já lá estão; nada é impresso além de contagens e emails):
//   node dist/src/ferramentas/linksAntigos.js              só lista (emails mascarados)
//   node dist/src/ferramentas/linksAntigos.js --mostrar    lista com os emails completos
//   node dist/src/ferramentas/linksAntigos.js --enviar --so=a@x.pt,b@y.pt
//       envia o link só a estas pessoas, e só se ainda estiverem na lista (1 email por pessoa).
//       --enviar sem --so é recusado: o envio é sempre a uma lista aprovada pelo dono.
import { createClient } from "@supabase/supabase-js";
import { CHAVES_ENTRADA } from "../acesso.js";
import { lerConfig } from "../config.js";
import { criarEnviadorCompraAntiga } from "../email.js";
import { criarLinkAcesso } from "../linkAcesso.js";
import { mascararEmail } from "../seguranca.js";
import { criarRepositorioSupabase } from "../supabaseAdmin.js";

export interface Pendente {
  userId: string;
  email: string;
}

/** Fica só com os pendentes cujo email está em `so` (sem distinguir maiúsculas); diz quem de `so` ficou de fora. */
export function filtrarAprovados(pendentes: Pendente[], so: string[]): { enviar: Pendente[]; foraDaLista: string[] } {
  const pedidos = new Set(so.map((e) => e.trim().toLowerCase()).filter(Boolean));
  const enviar = pendentes.filter((p) => pedidos.has(p.email.trim().toLowerCase()));
  const achados = new Set(enviar.map((p) => p.email.trim().toLowerCase()));
  return { enviar, foraDaLista: [...pedidos].filter((e) => !achados.has(e)) };
}

/** Contas com direito ativo e sem nenhuma entrada (last_sign_in_at vazio). */
export async function listarPendentes(
  lerDireitos: () => Promise<{ user_id: string; email: string }[]>,
  ultimaEntrada: (userId: string) => Promise<string | null | undefined>,
): Promise<Pendente[]> {
  const porUtilizador = new Map<string, string>();
  for (const d of await lerDireitos()) if (!porUtilizador.has(d.user_id)) porUtilizador.set(d.user_id, d.email);
  const pendentes: Pendente[] = [];
  for (const [userId, email] of porUtilizador) {
    if (!(await ultimaEntrada(userId))) pendentes.push({ userId, email });
  }
  return pendentes;
}

async function principal() {
  const args = new Set(process.argv.slice(2).filter((a) => !a.startsWith("--so=")));
  const soArg = process.argv.slice(2).find((a) => a.startsWith("--so="));
  const so = soArg ? soArg.slice("--so=".length).split(",") : undefined;
  const config = lerConfig(process.env);
  const sb = createClient(config.supabaseUrl, config.supabaseSecretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const pendentes = await listarPendentes(
    async () => {
      const { data, error } = await sb
        .from("entitlements")
        .select("user_id, email")
        .in("product_key", [...CHAVES_ENTRADA])
        .eq("status", "active");
      if (error) throw new Error(`ler direitos: ${error.message}`);
      return (data ?? []) as { user_id: string; email: string }[];
    },
    async (userId) => {
      const { data, error } = await sb.auth.admin.getUserById(userId);
      if (error) throw new Error(`ler conta: ${error.message}`);
      return data.user?.last_sign_in_at;
    },
  );

  console.log(`Com acesso ativo e sem nenhuma entrada: ${pendentes.length}`);
  for (const p of pendentes) console.log(`- ${args.has("--mostrar") ? p.email : mascararEmail(p.email)}`);

  if (!args.has("--enviar")) {
    console.log("Nada enviado. Para enviar, corra de novo com --enviar --so=<emails aprovados, separados por vírgula>.");
    return;
  }
  if (!so) {
    console.log("Recusado: --enviar precisa de --so=<emails aprovados>. Nada enviado.");
    process.exitCode = 1;
    return;
  }
  const { enviar, foraDaLista } = filtrarAprovados(pendentes, so);
  for (const e of foraDaLista) console.log(`não enviado (já entrou ou sem acesso ativo): ${e}`);

  const repo = criarRepositorioSupabase(config.supabaseUrl, config.supabaseSecretKey, config.siteUrl, sb);
  const email = criarEnviadorCompraAntiga({ apiKey: config.resendApiKey, siteUrl: config.siteUrl });
  let enviados = 0;
  for (const p of enviar) {
    try {
      const linkToken = await criarLinkAcesso(repo, p.userId, p.email, new Date());
      const id = await email.enviar({ para: p.email, linkToken });
      enviados++;
      console.log(`enviado ${p.email} id=${id ?? "?"}`);
    } catch (err) {
      console.log(`falhou ${p.email}: ${err instanceof Error ? err.message : "erro"}`);
    }
    await new Promise((r) => setTimeout(r, 1200)); // abaixo do limite do Resend
  }
  console.log(`Enviados: ${enviados} de ${enviar.length}`);
}

// Só corre quando chamado diretamente (os testes importam listarPendentes).
if (process.argv[1] && /linksAntigos\.js$/.test(process.argv[1])) {
  principal().catch((err) => {
    console.error(err instanceof Error ? err.message : "erro");
    process.exit(1);
  });
}
