// Gera o PDF "Como aceder" que é entregue pela Hotmart (conteúdo do produto 9109377).
// Uso: node docs/hotmart/gerar-pdf-acesso.mjs
import { jsPDF } from "jspdf";
import { writeFileSync } from "node:fs";

const doc = new jsPDF({ unit: "mm", format: "a4" });
const M = 20, L = 170;
let y = 25;
const laranja = [249, 115, 22];
const txt = (s, tam = 11, cor = [30, 30, 30], estilo = "normal", esp = 6) => {
  doc.setFont("helvetica", estilo); doc.setFontSize(tam); doc.setTextColor(...cor);
  for (const linha of doc.splitTextToSize(s, L)) { doc.text(linha, M, y); y += esp; }
};

txt("Obra Certa", 14, laranja, "bold", 8);
txt("Orçamentos por Voz — como aceder", 20, [20, 20, 20], "bold", 10);
y += 2;
txt("Obrigado pela sua compra. O acesso é feito no navegador do telemóvel, sem instalar nada.", 12);
y += 4;
const passos = [
  ["1. Abra o endereço", "https://obracerta.pro/orcamentos/entrar"],
  ["2. Escreva o seu email", "Use o mesmo email com que fez a compra na Hotmart."],
  ["3. Introduza o código", "Enviamos-lhe por email um código de 6 dígitos. Escreva-o e toque em Confirmar."],
  ["4. Faça o primeiro orçamento", "Toque no microfone e diga o serviço e a medida, por exemplo: «estuque, 30 metros quadrados». Escolha o preço e envie o PDF ao cliente pelo WhatsApp."],
];
for (const [t, d] of passos) { txt(t, 13, [20, 20, 20], "bold", 7); txt(d, 11, [60, 60, 60]); y += 4; }
y += 2;
txt("Dicas", 13, laranja, "bold", 7);
for (const d of [
  "Guarde o endereço nos favoritos ou adicione-o ao ecrã inicial do telemóvel.",
  "Não recebeu o código? Veja a pasta de spam e toque em «Reenviar código».",
  "Pagou por Multibanco? O acesso é libertado quando o pagamento for confirmado, o que pode demorar algumas horas.",
  "Se a obra estiver barulhenta, pode escrever o serviço e a medida em vez de falar.",
]) { txt("• " + d, 11, [60, 60, 60]); y += 1; }
y += 4;
txt("Precisa de ajuda? Responda ao email de acesso ou contacte o suporte através da Hotmart.", 11, [60, 60, 60]);

const saida = new URL("./acesso-orcamentos-por-voz.pdf", import.meta.url);
writeFileSync(saida, Buffer.from(doc.output("arraybuffer")));
console.log("PDF gerado:", saida.pathname);
