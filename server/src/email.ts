import type { EnviadorEmail } from "./compras/nucleo.js";
import { urlLinkAcesso } from "./linkAcesso.js";

/** Contacto de apoio: aparece nos emails e é o endereço de resposta. */
export const EMAIL_APOIO = "apoio.obracerta@gmail.com";

export function escapar(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function moldura(titulo: string, corpo: string, rodape = true): string {
  return `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapar(titulo)}</title></head>
<body style="margin:0;padding:0;background:#faf8f5;font-family:Arial,Helvetica,sans-serif;color:#1f1f1f;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf8f5;"><tr><td align="center" style="padding:16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;padding:24px;">
<tr><td style="font-size:18px;font-weight:bold;color:#f97316;padding-bottom:12px;">Obra Certa</td></tr>
${corpo}
${
  rodape
    ? `<tr><td style="font-size:13px;color:#555555;padding-top:24px;">Dúvidas? Responda a este email ou escreva para <a href="mailto:${EMAIL_APOIO}" style="color:#f97316;">${EMAIL_APOIO}</a>.</td></tr>
<tr><td style="font-size:12px;color:#777777;padding-top:12px;">Se não pediu este email, pode ignorá-lo.</td></tr>`
    : ""
}
</table></td></tr></table></body></html>`;
}

/**
 * Página de entrada já no passo do código, com o email preenchido. Só abre a página: não faz login
 * nem leva token nenhum, por isso os verificadores de links dos filtros de email não gastam o código.
 */
export function urlEntrarComCodigo(siteUrl: string, email: string): string {
  return `${siteUrl}/orcamentos/entrar?email=${encodeURIComponent(email)}&codigo=1`;
}

/** Botão principal: o link de acesso duradouro (abrir só mostra a página; a entrada é no toque em «Entrar»). */
function blocoLink(urlLink: string | null, urlEntrar: string): string {
  // Sem link (falhou a criação): o botão principal volta a ser o da página do código.
  if (!urlLink)
    return `<tr><td align="center" style="padding:16px 0 8px;">
<a href="${escapar(urlEntrar)}" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;font-weight:bold;font-size:18px;padding:14px 32px;border-radius:8px;">Introduzir o código</a></td></tr>`;
  return `<tr><td align="center" style="padding:16px 0 8px;">
<a href="${escapar(urlLink)}" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;font-weight:bold;font-size:18px;padding:14px 32px;border-radius:8px;">Entrar na app</a>
<p style="font-size:13px;color:#555555;margin:8px 0 0;">Este botão serve durante 30 dias e pode usá-lo várias vezes.</p></td></tr>`;
}

/** O código fica como alternativa, por baixo do botão. */
function blocoCodigo(codigo: string, urlEntrar: string): string {
  return `<tr><td align="center" style="padding:16px 0;border-top:1px solid #eeeeee;">
<p style="font-size:14px;color:#555555;margin:0 0 8px;">Prefere o código? É este:</p>
<div style="font-size:32px;letter-spacing:8px;font-weight:bold;font-family:'Courier New',monospace;background:#f4f4f4;border-radius:8px;padding:12px 8px;">${escapar(codigo)}</div>
<p style="font-size:13px;color:#555555;margin:8px 0 0;">O código é válido durante 1 hora. Se pedir outro, use só o mais recente.<br>
<a href="${escapar(urlEntrar)}" style="color:#f97316;">Introduzir o código</a></p></td></tr>`;
}

/** Primeiros passos e «ecrã principal»: vão no email de boas-vindas, depois do código. */
const PASSOS = [
  "Toque em <strong>Novo orçamento</strong>.",
  "Toque em <strong>Falar o trabalho</strong> e diga, por exemplo: «pintar 40 metros de parede a 8 euros o metro, para o senhor António».",
  "Confira os preços e toque em <strong>Gerar PDF</strong>: o orçamento segue para o WhatsApp do cliente.",
];
const PASSOS_TEXTO = [
  "Toque em «Novo orçamento».",
  "Toque em «Falar o trabalho» e diga, por exemplo: «pintar 40 metros de parede a 8 euros o metro, para o senhor António».",
  "Confira os preços e toque em «Gerar PDF»: o orçamento segue para o WhatsApp do cliente.",
];
const ECRA_IPHONE = "No iPhone (Safari): toque no botão Partilhar (o quadrado com a seta para cima) e depois em «Adicionar ao ecrã principal».";
const NOTA_IPHONE = "Se puser a app no ecrã principal do iPhone, entre lá com a sua senha ou com um código.";
const ECRA_ANDROID = "No Android (Chrome): toque nos três pontos ⋮ no canto e depois em «Adicionar ao ecrã principal» ou «Instalar app».";

function blocoComoUsar(siteUrl: string): string {
  const app = `${siteUrl}/orcamentos/`;
  return `<tr><td style="font-size:16px;font-weight:bold;padding-top:8px;">O primeiro orçamento em 3 passos</td></tr>
<tr><td style="font-size:14px;line-height:1.5;"><ol style="margin:8px 0 0;padding-left:20px;">${PASSOS.map((p) => `<li style="margin-bottom:6px;">${p}</li>`).join("")}</ol></td></tr>
<tr><td style="font-size:16px;font-weight:bold;padding-top:16px;">Ponha a app no ecrã principal</td></tr>
<tr><td style="font-size:14px;line-height:1.5;">Abra <a href="${escapar(app)}" style="color:#f97316;">${escapar(app)}</a> no telemóvel e:
<ul style="margin:8px 0 0;padding-left:20px;"><li style="margin-bottom:6px;">${escapar(ECRA_IPHONE)}</li><li>${escapar(ECRA_ANDROID)}</li></ul>
Fica com um ícone como as outras apps, sem instalar nada da loja.</td></tr>
<tr><td style="font-size:14px;line-height:1.5;padding-top:8px;">${escapar(NOTA_IPHONE)}</td></tr>`;
}

export function modeloBoasVindas(d: { para: string; nome?: string; codigo: string; linkToken?: string; siteUrl: string }) {
  const urlEntrar = urlEntrarComCodigo(d.siteUrl, d.para);
  const urlLink = d.linkToken ? urlLinkAcesso(d.siteUrl, d.linkToken) : null;
  const saudacao = d.nome ? `Olá, ${escapar(d.nome)}!` : "Olá!";
  const assunto = "O seu acesso aos Orçamentos por voz está pronto";
  const html = moldura(
    assunto,
    `<tr><td style="font-size:20px;font-weight:bold;padding-bottom:8px;">${escapar(assunto)}</td></tr>
<tr><td style="font-size:15px;line-height:1.5;">${saudacao} Obrigado pela compra. Toque em <strong>${urlLink ? "Entrar na app" : "Introduzir o código"}</strong> para começar.</td></tr>
${blocoLink(urlLink, urlEntrar)}
${blocoCodigo(d.codigo, urlEntrar)}
<tr><td style="font-size:14px;line-height:1.5;">Para voltar a entrar mais tarde, use o mesmo botão ou abra <a href="${escapar(d.siteUrl)}/orcamentos/entrar" style="color:#f97316;">${escapar(d.siteUrl)}/orcamentos/entrar</a>. Lá pode criar uma senha ou pedir um link novo.</td></tr>
${blocoComoUsar(d.siteUrl)}`,
  );
  const texto = [
    `${d.nome ? `Olá, ${d.nome}!` : "Olá!"} O seu acesso aos Orçamentos por voz está pronto.`,
    ...(urlLink ? [`Entrar na app (serve durante 30 dias): ${urlLink}`] : []),
    `${urlLink ? "Ou use o código" : "Código:"} ${d.codigo} (válido durante 1 hora) em: ${urlEntrar}`,
    `Para voltar a entrar: ${d.siteUrl}/orcamentos/entrar`,
    "",
    "O primeiro orçamento em 3 passos:",
    ...PASSOS_TEXTO.map((p, i) => `${i + 1}. ${p}`),
    "",
    `Ponha a app no ecrã principal (abra ${d.siteUrl}/orcamentos/ no telemóvel):`,
    `- ${ECRA_IPHONE}`,
    `- ${ECRA_ANDROID}`,
    NOTA_IPHONE,
    "",
    `Dúvidas: ${EMAIL_APOIO}`,
  ].join("\n");
  return { assunto, html, texto };
}

export function modeloCodigo(d: { para: string; codigo: string; linkToken?: string; siteUrl: string }) {
  const urlEntrar = urlEntrarComCodigo(d.siteUrl, d.para);
  const urlLink = d.linkToken ? urlLinkAcesso(d.siteUrl, d.linkToken) : null;
  const assunto = "O seu código de acesso";
  const html = moldura(
    assunto,
    `<tr><td style="font-size:20px;font-weight:bold;padding-bottom:8px;">${escapar(assunto)}</td></tr>
<tr><td align="center" style="padding:8px 0;">
<div style="font-size:36px;letter-spacing:8px;font-weight:bold;font-family:'Courier New',monospace;background:#f4f4f4;border-radius:8px;padding:16px 8px;">${escapar(d.codigo)}</div>
<p style="font-size:13px;color:#555555;margin:8px 0 0;">Escreva este código no ecrã «Entrar». É válido durante 1 hora; se pedir outro, use só o mais recente.<br>
<a href="${escapar(urlEntrar)}" style="color:#f97316;">Introduzir o código</a></p></td></tr>
${
  urlLink
    ? `<tr><td style="font-size:15px;line-height:1.5;padding-top:8px;border-top:1px solid #eeeeee;">Mais simples: toque no botão. Entra sem código.</td></tr>
${blocoLink(urlLink, urlEntrar)}`
    : ""
}`,
  );
  const texto = [
    `O seu código de acesso: ${d.codigo} (válido durante 1 hora; se pedir outro, use só o mais recente)`,
    `Introduza o código em: ${urlEntrar}`,
    ...(urlLink ? [`Ou entre sem código (serve durante 30 dias): ${urlLink}`] : []),
    `Dúvidas: ${EMAIL_APOIO}`,
  ].join("\n");
  return { assunto, html, texto };
}

export function modeloLink(d: { linkToken: string; siteUrl: string }) {
  const urlLink = urlLinkAcesso(d.siteUrl, d.linkToken);
  const assunto = "O seu link de acesso";
  const html = moldura(
    assunto,
    `<tr><td style="font-size:20px;font-weight:bold;padding-bottom:8px;">${escapar(assunto)}</td></tr>
<tr><td style="font-size:15px;line-height:1.5;">Toque no botão para entrar nos Orçamentos por voz.</td></tr>
${blocoLink(urlLink, urlLink)}
<tr><td style="font-size:14px;line-height:1.5;">Depois de entrar, pode criar uma senha para entrar mais rápido noutro telemóvel.</td></tr>`,
  );
  const texto = [
    `Entrar nos Orçamentos por voz (serve durante 30 dias): ${urlLink}`,
    "Depois de entrar, pode criar uma senha para entrar mais rápido noutro telemóvel.",
    `Dúvidas: ${EMAIL_APOIO}`,
  ].join("\n");
  return { assunto, html, texto };
}

/**
 * Email único para quem já comprou e nunca entrou (ferramentas/linksAntigos). Texto aprovado pelo dono
 * a 21/12/2026: não leva «Se não pediu este email», porque a pessoa não pediu nada, comprou.
 */
export function modeloCompraAntiga(d: { linkToken: string; siteUrl: string }) {
  const urlLink = urlLinkAcesso(d.siteUrl, d.linkToken);
  const assunto = "Já pode entrar na Obra Certa com um toque";
  const intro = "Obrigado pela sua compra. Melhorámos a entrada na app: agora já não precisa de código. Basta tocar no botão.";
  const validade =
    "O botão serve durante 30 dias e pode usá-lo várias vezes. Depois de entrar, pode criar uma senha para entrar mais rápido noutro telemóvel.";
  const html = moldura(
    assunto,
    `<tr><td style="font-size:15px;line-height:1.5;">Olá,</td></tr>
<tr><td style="font-size:15px;line-height:1.5;padding-top:8px;">${escapar(intro)}</td></tr>
<tr><td align="center" style="padding:16px 0 8px;">
<a href="${escapar(urlLink)}" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;font-weight:bold;font-size:18px;padding:14px 32px;border-radius:8px;">Entrar na app</a></td></tr>
<tr><td style="font-size:14px;line-height:1.5;color:#555555;">${escapar(validade)}</td></tr>
<tr><td style="font-size:13px;color:#555555;padding-top:24px;">Dúvidas? Responda a este e-mail ou escreva para <a href="mailto:${EMAIL_APOIO}" style="color:#f97316;">${EMAIL_APOIO}</a>.</td></tr>
<tr><td style="font-size:14px;padding-top:16px;">Equipa Obra Certa</td></tr>`,
    false,
  );
  const texto = [
    "Olá,",
    "",
    intro,
    "",
    `Entrar na app: ${urlLink}`,
    "",
    validade,
    "",
    `Dúvidas? Responda a este e-mail ou escreva para ${EMAIL_APOIO}.`,
    "",
    "Equipa Obra Certa",
  ].join("\n");
  return { assunto, html, texto };
}

/** Nome público de cada produto (chave de checkout_products). */
export const NOMES_PRODUTO: Record<string, string> = {
  orcamento_voz: "Orçamentos por voz",
  diario_obra: "Diário de Obra",
  diario_obra_lite: "Diário Essencial",
};

export function modeloProdutoAdicionado(d: { nome?: string; produtos: string[]; siteUrl: string }) {
  const nomes = d.produtos.map((k) => NOMES_PRODUTO[k] ?? k);
  const lista = nomes.join(" e ");
  const saudacao = d.nome ? `Olá, ${escapar(d.nome)}!` : "Olá!";
  const assunto = `${lista}: já está na sua conta`;
  const entrar = `${d.siteUrl}/orcamentos/`;
  const html = moldura(
    assunto,
    `<tr><td style="font-size:20px;font-weight:bold;padding-bottom:8px;">${escapar(assunto)}</td></tr>
<tr><td style="font-size:15px;line-height:1.5;">${saudacao} Obrigado pela compra. Juntámos <strong>${escapar(lista)}</strong> à conta que já tem no Obra Certa, com este email. Não precisa de código novo: entre como de costume.</td></tr>
<tr><td align="center" style="padding:16px 0;">
<a href="${escapar(entrar)}" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;font-weight:bold;font-size:18px;padding:14px 32px;border-radius:8px;">Abrir o Obra Certa</a></td></tr>
<tr><td style="font-size:14px;line-height:1.5;">Se a sessão tiver terminado, abra <a href="${escapar(d.siteUrl)}/orcamentos/entrar" style="color:#f97316;">${escapar(d.siteUrl)}/orcamentos/entrar</a> e peça um código.</td></tr>`,
  );
  const texto = `${d.nome ? `Olá, ${d.nome}!` : "Olá!"} Juntámos ${lista} à sua conta no Obra Certa. Não precisa de código novo.\nAbrir: ${entrar}\nSe a sessão tiver terminado: ${d.siteUrl}/orcamentos/entrar\nDúvidas: ${EMAIL_APOIO}`;
  return { assunto, html, texto };
}

export interface OpcoesResend {
  apiKey: string;
  siteUrl: string;
  de?: string;
  fetchImpl?: typeof fetch;
}

export function criarEnviadorResend(o: OpcoesResend): EnviadorEmail {
  const f = o.fetchImpl ?? fetch;
  const de = o.de ?? "Obra Certa <noreply@obracerta.pro>";
  async function enviar(para: string, m: { assunto: string; html: string; texto: string }) {
    await enviarPorResend(f, o.apiKey, de, para, m);
  }
  return {
    enviarBoasVindas: (d) => enviar(d.para, modeloBoasVindas({ ...d, siteUrl: o.siteUrl })),
    enviarCodigo: (d) => enviar(d.para, modeloCodigo({ ...d, siteUrl: o.siteUrl })),
    enviarLink: (d) => enviar(d.para, modeloLink({ ...d, siteUrl: o.siteUrl })),
    enviarProdutoAdicionado: (d) => enviar(d.para, modeloProdutoAdicionado({ ...d, siteUrl: o.siteUrl })),
  };
}

/** Só para ferramentas/linksAntigos: envia o modeloCompraAntiga. */
export function criarEnviadorCompraAntiga(o: OpcoesResend) {
  const f = o.fetchImpl ?? fetch;
  const de = o.de ?? "Obra Certa <noreply@obracerta.pro>";
  return {
    /** Devolve o id do Resend (para o registo de quem recebeu). */
    enviar: (d: { para: string; linkToken: string }) =>
      enviarPorResend(f, o.apiKey, de, d.para, modeloCompraAntiga({ linkToken: d.linkToken, siteUrl: o.siteUrl })),
  };
}

async function enviarPorResend(
  f: typeof fetch,
  apiKey: string,
  de: string,
  para: string,
  m: { assunto: string; html: string; texto: string },
): Promise<string | undefined> {
  const r = await f("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: de, to: [para], subject: m.assunto, html: m.html, text: m.texto, reply_to: EMAIL_APOIO }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`Resend falhou (${r.status})`);
  const corpo = (await r.json().catch(() => ({}))) as { id?: unknown };
  return typeof corpo.id === "string" ? corpo.id : undefined;
}
