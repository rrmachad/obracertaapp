import type { EnviadorEmail } from "./compras/nucleo.js";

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

function moldura(titulo: string, corpo: string): string {
  return `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapar(titulo)}</title></head>
<body style="margin:0;padding:0;background:#faf8f5;font-family:Arial,Helvetica,sans-serif;color:#1f1f1f;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf8f5;"><tr><td align="center" style="padding:16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;padding:24px;">
<tr><td style="font-size:18px;font-weight:bold;color:#f97316;padding-bottom:12px;">Obra Certa</td></tr>
${corpo}
<tr><td style="font-size:13px;color:#555555;padding-top:24px;">Dúvidas? Responda a este email ou escreva para <a href="mailto:${EMAIL_APOIO}" style="color:#f97316;">${EMAIL_APOIO}</a>.</td></tr>
<tr><td style="font-size:12px;color:#777777;padding-top:12px;">Se não pediu este email, pode ignorá-lo.</td></tr>
</table></td></tr></table></body></html>`;
}

function blocoCodigo(codigo: string, link: string): string {
  return `<tr><td align="center" style="padding:16px 0;">
<div style="font-size:36px;letter-spacing:8px;font-weight:bold;font-family:'Courier New',monospace;background:#f4f4f4;border-radius:8px;padding:16px 8px;">${escapar(codigo)}</div>
<p style="font-size:13px;color:#555555;margin:8px 0 0;">Este código é válido durante 1 hora.</p></td></tr>
<tr><td align="center" style="padding:8px 0 16px;">
<a href="${escapar(link)}" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;font-weight:bold;font-size:18px;padding:14px 32px;border-radius:8px;">Entrar</a></td></tr>`;
}

export function modeloBoasVindas(d: { nome?: string; codigo: string; link: string; siteUrl: string }) {
  const saudacao = d.nome ? `Olá, ${escapar(d.nome)}!` : "Olá!";
  const assunto = "O seu acesso aos Orçamentos por voz está pronto";
  const html = moldura(
    assunto,
    `<tr><td style="font-size:20px;font-weight:bold;padding-bottom:8px;">${escapar(assunto)}</td></tr>
<tr><td style="font-size:15px;line-height:1.5;">${saudacao} Obrigado pela compra. Toque em <strong>Entrar</strong> ou introduza o código abaixo.</td></tr>
${blocoCodigo(d.codigo, d.link)}
<tr><td style="font-size:14px;line-height:1.5;">Para voltar a entrar mais tarde, abra <a href="${escapar(d.siteUrl)}/orcamentos/entrar" style="color:#f97316;">${escapar(d.siteUrl)}/orcamentos/entrar</a> e peça um novo código.</td></tr>`,
  );
  const texto = `${d.nome ? `Olá, ${d.nome}!` : "Olá!"} O seu acesso aos Orçamentos por voz está pronto.\nCódigo: ${d.codigo} (válido durante 1 hora)\nEntrar: ${d.link}\nPara voltar a entrar: ${d.siteUrl}/orcamentos/entrar\nDúvidas: ${EMAIL_APOIO}`;
  return { assunto, html, texto };
}

export function modeloCodigo(d: { codigo: string; link: string }) {
  const assunto = "O seu código de acesso";
  const html = moldura(
    assunto,
    `<tr><td style="font-size:20px;font-weight:bold;padding-bottom:8px;">${escapar(assunto)}</td></tr>
<tr><td style="font-size:15px;line-height:1.5;">Introduza este código nos Orçamentos por voz ou toque em <strong>Entrar</strong>.</td></tr>
${blocoCodigo(d.codigo, d.link)}`,
  );
  const texto = `O seu código de acesso: ${d.codigo} (válido durante 1 hora)\nEntrar: ${d.link}\nDúvidas: ${EMAIL_APOIO}`;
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
    const r = await f("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${o.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: de, to: [para], subject: m.assunto, html: m.html, text: m.texto, reply_to: EMAIL_APOIO }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) throw new Error(`Resend falhou (${r.status})`);
  }
  return {
    enviarBoasVindas: (d) => enviar(d.para, modeloBoasVindas({ ...d, siteUrl: o.siteUrl })),
    enviarCodigo: (d) => enviar(d.para, modeloCodigo(d)),
    enviarProdutoAdicionado: (d) => enviar(d.para, modeloProdutoAdicionado({ ...d, siteUrl: o.siteUrl })),
  };
}
