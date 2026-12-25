// Leitura e validação das variáveis de ambiente. Nunca imprime valores, só nomes.
export interface Config {
  porta: number;
  siteUrl: string;
  supabaseUrl: string;
  supabaseSecretKey: string;
  resendApiKey: string;
  hotmartHottok: string;
  hotmartClientId: string;
  hotmartClientSecret: string;
  hotmartBasic: string;
  hotmartSandbox: boolean;
  hotmartApiBase?: string;
  genericoSegredo?: string;
  /** Oferta do Diário dentro da app (DIARIO_OFERTA=1). Desligada por omissão. */
  ofertaDiario: boolean;
  /** Voz: só ativa com as duas chaves. */
  voz?: {
    elevenlabsApiKey: string;
    elevenlabsModelo: string;
    apimartApiKey: string;
    apimartBase: string;
    modeloExtracao: string;
  };
}

const OBRIGATORIAS = [
  "SUPABASE_URL",
  "SUPABASE_SECRET_KEY",
  "RESEND_API_KEY",
  "HOTMART_HOTTOK",
  "HOTMART_CLIENT_ID",
  "HOTMART_CLIENT_SECRET",
  "HOTMART_BASIC",
] as const;

export function lerConfig(env: Record<string, string | undefined>): Config {
  const em = (nome: string) => (env[nome] ?? "").trim();
  const faltam = OBRIGATORIAS.filter((n) => !em(n));
  if (faltam.length) {
    throw new Error(`Variáveis de ambiente em falta: ${faltam.join(", ")}`);
  }
  const porta = Number(em("PORT") || 3001);
  if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
    throw new Error("PORT inválida");
  }
  return {
    porta,
    siteUrl: (em("SITE_URL") || "https://obracerta.pro").replace(/\/+$/, ""),
    supabaseUrl: em("SUPABASE_URL"),
    supabaseSecretKey: em("SUPABASE_SECRET_KEY"),
    resendApiKey: em("RESEND_API_KEY"),
    hotmartHottok: em("HOTMART_HOTTOK"),
    hotmartClientId: em("HOTMART_CLIENT_ID"),
    hotmartClientSecret: em("HOTMART_CLIENT_SECRET"),
    hotmartBasic: em("HOTMART_BASIC"),
    hotmartSandbox: em("HOTMART_SANDBOX") === "1",
    hotmartApiBase: em("HOTMART_API_BASE") || undefined,
    genericoSegredo: em("GENERICO_SEGREDO") || undefined,
    ofertaDiario: em("DIARIO_OFERTA") === "1",
    voz:
      em("ELEVENLABS_API_KEY") && em("APIMART_API_KEY")
        ? {
            elevenlabsApiKey: em("ELEVENLABS_API_KEY"),
            elevenlabsModelo: em("ELEVENLABS_STT_MODEL") || "scribe_v1",
            apimartApiKey: em("APIMART_API_KEY"),
            apimartBase: (em("APIMART_BASE_URL") || "https://api.apimart.ai").replace(/\/+$/, ""),
            modeloExtracao: em("VOZ_MODELO_EXTRACAO") || "claude-haiku-5-5",
          }
        : undefined,
  };
}
