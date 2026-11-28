// Frases de teste para ler em voz alta. "esperado" = o que a extração deve devolver.
// Regra de pontuação: se a quantidade esperada é null, a unidade é ignorada.
const i = (servico_chave, quantidade, unidade) => ({ servico_chave, quantidade, unidade });

export const FRASES = [
  // Um serviço, número por extenso
  { id: "f01", texto: "Reboco, quarenta metros.", esperado: [i("reboco", 40, "m2")] },
  { id: "f02", texto: "Pintura interior, sessenta metros quadrados.", esperado: [i("pintura_interior", 60, "m2")] },
  { id: "f03", texto: "Azulejo na casa de banho, vinte e cinco metros.", esperado: [i("azulejo", 25, "m2")] },
  { id: "f04", texto: "Estuque na sala, cinquenta e dois metros quadrados.", esperado: [i("estuque", 52, "m2")] },
  { id: "f05", texto: "Pavimento cerâmico, trinta e oito metros.", esperado: [i("pavimento_ceramico", 38, "m2")] },
  { id: "f06", texto: "Demolição de paredes, quinze metros quadrados.", esperado: [i("demolicao", 15, "m2")] },
  // Dígitos
  { id: "f07", texto: "Reboco, 40 metros.", esperado: [i("reboco", 40, "m2")] },
  { id: "f08", texto: "Pladur, 18 metros quadrados.", esperado: [i("pladur", 18, "m2")] },
  { id: "f09", texto: "Pintura exterior, 120 metros quadrados.", esperado: [i("pintura_exterior", 120, "m2")] },
  { id: "f10", texto: "Rodapé, 22 metros lineares.", esperado: [i("rodape", 22, "m")] },
  // Decimais
  { id: "f11", texto: "Azulejo, doze e meio metros quadrados.", esperado: [i("azulejo", 12.5, "m2")] },
  { id: "f12", texto: "Betão, três vírgula cinco metros cúbicos.", esperado: [i("betao", 3.5, "m3")] },
  { id: "f13", texto: "Impermeabilização da varanda, oito vírgula vinte e cinco metros.", esperado: [i("impermeabilizacao", 8.25, "m2")] },
  { id: "f14", texto: "Tubagem de água, quatro metros e meio lineares.", esperado: [i("tubagem_agua", 4.5, "m")] },
  // Unidades diferentes
  { id: "f15", texto: "Doze pontos elétricos.", esperado: [i("ponto_eletrico", 12, "un")] },
  { id: "f16", texto: "Três janelas de alumínio.", esperado: [i("caixilharia", 3, "un")] },
  { id: "f17", texto: "Cinco portas interiores.", esperado: [i("porta_interior", 5, "un")] },
  { id: "f18", texto: "Remoção de entulho, seis metros cúbicos.", esperado: [i("remocao_entulho", 6, "m3")] },
  { id: "f19", texto: "Limpeza final de obra, uma verba global.", esperado: [i("limpeza_final", 1, "vg")] },
  { id: "f20", texto: "Dois dias de trabalho de pedreiro.", esperado: [i("dia_trabalho", 2, "dia")] },
  // Vários serviços
  { id: "f21", texto: "Estuque, trinta metros, e pintura interior, trinta metros.", esperado: [i("estuque", 30, "m2"), i("pintura_interior", 30, "m2")] },
  { id: "f22", texto: "Demolição de vinte metros quadrados e remoção de entulho, quatro metros cúbicos.", esperado: [i("demolicao", 20, "m2"), i("remocao_entulho", 4, "m3")] },
  { id: "f23", texto: "Pladur quarenta metros, teto falso vinte e cinco metros e dez pontos elétricos.", esperado: [i("pladur", 40, "m2"), i("teto_falso", 25, "m2"), i("ponto_eletrico", 10, "un")] },
  { id: "f24", texto: "Azulejo, dezoito metros quadrados, e pavimento cerâmico, seis metros quadrados.", esperado: [i("azulejo", 18, "m2"), i("pavimento_ceramico", 6, "m2")] },
  { id: "f25", texto: "Reboco exterior de oitenta metros e capoto de oitenta metros quadrados.", esperado: [i("reboco", 80, "m2"), i("capoto", 80, "m2")] },
  { id: "f26", texto: "Tubagem de água, doze metros, esgoto, oito metros, e duas sanitas.", esperado: [i("tubagem_agua", 12, "m"), i("canalizacao_esgoto", 8, "m"), i("loica_sanitaria", 2, "un")] },
  // Vocabulário brasileiro
  { id: "f27", texto: "Drywall no banheiro, vinte metros.", esperado: [i("pladur", 20, "m2")] },
  { id: "f28", texto: "Emboço da parede, trinta e cinco metros quadrados.", esperado: [i("reboco", 35, "m2")] },
  { id: "f29", texto: "Concreto, dois metros cúbicos.", esperado: [i("betao", 2, "m3")] },
  { id: "f30", texto: "Piso porcelanato na cozinha, quarenta e cinco metros.", esperado: [i("pavimento_ceramico", 45, "m2")] },
  { id: "f31", texto: "Forro de gesso na sala, vinte e dois metros quadrados.", esperado: [i("teto_falso", 22, "m2")] },
  { id: "f32", texto: "Encanamento do banheiro, dez metros, e uma pia.", esperado: [i("tubagem_agua", 10, "m"), i("loica_sanitaria", 1, "un")] },
  { id: "f33", texto: "Quebra de parede, doze metros quadrados, e retirada de entulho, três metros cúbicos.", esperado: [i("demolicao", 12, "m2"), i("remocao_entulho", 3, "m3")] },
  // Sem quantidade
  { id: "f34", texto: "Pintura interior da sala, ainda não sei os metros.", esperado: [i("pintura_interior", null, null)] },
  { id: "f35", texto: "Mais a limpeza final.", esperado: [i("limpeza_final", null, null)] },
  // Fora do catálogo
  { id: "f36", texto: "Instalar dois elevadores.", esperado: [i(null, 2, "un")] },
  { id: "f37", texto: "Piscina de betão, uma unidade, e pavimento exterior, cinquenta metros.", esperado: [i(null, 1, "un"), i("pavimento_ceramico", 50, "m2")] },
  // Informal / enchimento
  { id: "f38", texto: "Olha, é para pintar a sala, uns trinta e cinco metros quadrados.", esperado: [i("pintura_interior", 35, "m2")] },
  { id: "f39", texto: "Pronto, então põe aí estuque, aí uns quarenta metros, mais ou menos.", esperado: [i("estuque", 40, "m2")] },
  { id: "f40", texto: "Bom dia, é assim, bancada da cozinha, três metros, e o rodapé, é uns vinte metros.", esperado: [i("bancada_cozinha", 3, "m"), i("rodape", 20, "m")] },
];
