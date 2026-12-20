// Rastreio do módulo: só o script da CashFlow (que trata do pixel Meta e da CAPI).
// Decisão do dono (20/12/2026): carrega sempre, logo ao abrir, sem aviso de consentimento.
// O script está estático no <head> de orcamentos.html (serve todas as páginas de /orcamentos/*).
// Esta constante é a cópia de referência: um teste confirma que orcamentos.html a tem exatamente uma vez.
// O servidor NÃO envia a compra para a Meta: quem o faz é a CashFlow (webhook da Hotmart).
export const SCRIPT_RASTREIO = `<script src="https://cashflow.mentoriaprocesso.com/t/p.js?w=3e6fe249-0587-4ea4-ab53-eed00ab731cb&o=13391f0c-9bd3-47fe-8ab2-42bbfc7d57a1" data-offer="13391f0c-9bd3-47fe-8ab2-42bbfc7d57a1" data-nowprocket data-no-minify="1" data-no-optimize="1" data-cfasync="false" async></script>`;
