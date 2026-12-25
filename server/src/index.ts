import http from "node:http";
import { lerConfig } from "./config.js";
import { criarManipulador } from "./app.js";
import { criarRepositorioSupabase } from "./supabaseAdmin.js";
import { criarEnviadorResend } from "./email.js";
import { criarHotmartApi } from "./compras/adaptadores/hotmartApi.js";
import { Limitador } from "./limitador.js";
import { segredoDeReferencia } from "./compras/referencia.js";
import { createClient } from "@supabase/supabase-js";
import { criarAcessoSupabase, criarExtratorApiMart, criarTranscritorElevenLabs } from "./vozFornecedores.js";

let config;
try {
  config = lerConfig(process.env);
} catch (err) {
  console.error(err instanceof Error ? err.message : "configuração inválida");
  process.exit(1);
}

const log = (linha: string) => console.log(`${new Date().toISOString()} ${linha}`);
const repo = criarRepositorioSupabase(config.supabaseUrl, config.supabaseSecretKey, config.siteUrl);
const email = criarEnviadorResend({ apiKey: config.resendApiKey, siteUrl: config.siteUrl });
const agoraMs = () => Date.now();
const segredoReferencia = segredoDeReferencia(config.supabaseSecretKey);
const sbAuth = createClient(config.supabaseUrl, config.supabaseSecretKey, { auth: { persistSession: false, autoRefreshToken: false } });
const utilizadorDoToken = async (token: string) => {
  const { data, error } = await sbAuth.auth.getUser(token);
  return error || !data.user ? null : data.user.id;
};

const acessoVoz = config.voz ? criarAcessoSupabase(config.supabaseUrl, config.supabaseSecretKey) : null;
const voz =
  config.voz && acessoVoz
    ? {
        utilizadorComAcesso: acessoVoz.utilizadorComAcesso,
        catalogo: acessoVoz.catalogo,
        transcrever: criarTranscritorElevenLabs(config.voz),
        extrair: criarExtratorApiMart(config.voz),
        limitador: new Limitador(),
        agora: agoraMs,
        log,
      }
    : undefined;

const manipular = criarManipulador({
  acesso: { repo, email, limitador: new Limitador(), agora: agoraMs, log },
  nucleo: { repo, email, agora: () => new Date(), log, segredoReferencia },
  referencia: { utilizadorDoToken, segredo: segredoReferencia },
  hottok: config.hotmartHottok,
  hotmartApi: criarHotmartApi({
    clientId: config.hotmartClientId,
    clientSecret: config.hotmartClientSecret,
    basic: config.hotmartBasic,
    sandbox: config.hotmartSandbox,
    apiBase: config.hotmartApiBase,
  }),
  genericoSegredo: config.genericoSegredo,
  ofertaDiario: config.ofertaDiario,
  voz,
  agora: agoraMs,
  log,
});

const servidor = http.createServer((req, res) => {
  void manipular(req, res);
});
servidor.requestTimeout = 60_000;
servidor.listen(config.porta, () => {
  log(`api a ouvir na porta ${config.porta}${config.genericoSegredo ? "" : " (rota genérica desativada)"}${voz ? "" : " (voz desativada: faltam ELEVENLABS_API_KEY/APIMART_API_KEY)"}`);
});

for (const sinal of ["SIGTERM", "SIGINT"] as const) {
  process.on(sinal, () => servidor.close(() => process.exit(0)));
}
