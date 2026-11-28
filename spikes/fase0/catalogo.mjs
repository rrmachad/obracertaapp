// PROVISÓRIO — a lista real vem do cliente.
// Catálogo provisório de serviços típicos de remodelação em Portugal.
// Cada entrada: { chave, nome (pt-PT), unidade_padrao, sinonimos[] } com vocabulário PT e BR.

export const CATALOGO = [
  { chave: "demolicao", nome: "Demolição", unidade_padrao: "m2", sinonimos: ["demolição", "demolir", "quebra", "quebrar parede", "derrube", "picagem", "picar"] },
  { chave: "remocao_entulho", nome: "Remoção de entulho", unidade_padrao: "m3", sinonimos: ["entulho", "retirada de entulho", "remover entulho", "caçamba", "contentor de entulho", "vazadouro"] },
  { chave: "reboco", nome: "Reboco", unidade_padrao: "m2", sinonimos: ["reboco", "rebocar", "emboço", "emboçar", "massa grossa", "revestimento de parede em argamassa"] },
  { chave: "estuque", nome: "Estuque", unidade_padrao: "m2", sinonimos: ["estuque", "estucar", "gesso projetado", "gesso projectado", "massa fina", "reboco fino", "gesso liso"] },
  { chave: "pladur", nome: "Parede em pladur", unidade_padrao: "m2", sinonimos: ["pladur", "drywall", "gesso cartonado", "parede de gesso", "divisória de gesso", "placa de gesso"] },
  { chave: "teto_falso", nome: "Teto falso", unidade_padrao: "m2", sinonimos: ["teto falso", "tetos falsos", "forro", "forro de gesso", "rebaixamento de teto", "forro de pladur", "falso teto"] },
  { chave: "capoto", nome: "Capoto (ETICS)", unidade_padrao: "m2", sinonimos: ["capoto", "ETICS", "isolamento pelo exterior", "isolamento térmico exterior", "reboco armado com isopor"] },
  { chave: "betao", nome: "Betão", unidade_padrao: "m3", sinonimos: ["betão", "concreto", "betonagem", "concretagem", "laje de betão", "sapata"] },
  { chave: "alvenaria", nome: "Alvenaria / paredes de tijolo", unidade_padrao: "m2", sinonimos: ["alvenaria", "parede de tijolo", "levantar parede", "erguer parede", "tijolo", "bloco", "tabique"] },
  { chave: "azulejo", nome: "Assentamento de azulejo", unidade_padrao: "m2", sinonimos: ["azulejo", "azulejar", "revestimento cerâmico", "cerâmica de parede", "ladrilho de parede", "revestimento de parede casa de banho"] },
  { chave: "pavimento_ceramico", nome: "Pavimento cerâmico", unidade_padrao: "m2", sinonimos: ["pavimento cerâmico", "piso cerâmico", "ladrilho", "mosaico", "porcelanato", "piso", "pavimento", "chão cerâmico"] },
  { chave: "pavimento_flutuante", nome: "Pavimento flutuante", unidade_padrao: "m2", sinonimos: ["pavimento flutuante", "piso flutuante", "soalho", "parquet", "laminado", "piso laminado", "piso vinílico"] },
  { chave: "betonilha", nome: "Betonilha / regularização de piso", unidade_padrao: "m2", sinonimos: ["betonilha", "regularização de piso", "contrapiso", "massa de regularização", "nivelamento de piso"] },
  { chave: "rodape", nome: "Rodapé", unidade_padrao: "m", sinonimos: ["rodapé", "rodapés", "rodapé de madeira", "rodapé cerâmico", "soleira"] },
  { chave: "pintura_interior", nome: "Pintura interior", unidade_padrao: "m2", sinonimos: ["pintura interior", "pintar a sala", "pintar o quarto", "pintar paredes", "pintura de paredes", "tinta", "pintura"] },
  { chave: "pintura_exterior", nome: "Pintura exterior", unidade_padrao: "m2", sinonimos: ["pintura exterior", "pintar a fachada", "pintura de fachada", "pintura da fachada", "pintar por fora"] },
  { chave: "impermeabilizacao", nome: "Impermeabilização", unidade_padrao: "m2", sinonimos: ["impermeabilização", "impermeabilizar", "tela asfáltica", "manta asfáltica", "membrana", "vedação de terraço", "impermeabilização de varanda"] },
  { chave: "isolamento_termico", nome: "Isolamento térmico", unidade_padrao: "m2", sinonimos: ["isolamento térmico", "isolamento", "lã de rocha", "XPS", "poliestireno", "isolamento acústico", "manta térmica"] },
  { chave: "telhado", nome: "Telhado / cobertura", unidade_padrao: "m2", sinonimos: ["telhado", "cobertura", "telhas", "refazer telhado", "troca de telhas", "telhado novo"] },
  { chave: "tubagem_agua", nome: "Tubagem de água", unidade_padrao: "m", sinonimos: ["tubagem", "tubagem de água", "encanamento", "tubos de água", "rede de água", "tubo multicamada", "tubo PEX", "canos"] },
  { chave: "canalizacao_esgoto", nome: "Canalização de esgoto", unidade_padrao: "m", sinonimos: ["canalização", "esgoto", "tubagem de esgoto", "rede de esgotos", "tubo de queda", "esgotos", "PVC de esgoto"] },
  { chave: "ponto_eletrico", nome: "Ponto elétrico", unidade_padrao: "un", sinonimos: ["ponto elétrico", "ponto de luz", "tomada", "tomadas", "interruptor", "pontos de eletricidade", "ponto de tomada", "instalação elétrica"] },
  { chave: "quadro_eletrico", nome: "Quadro elétrico", unidade_padrao: "un", sinonimos: ["quadro elétrico", "quadro de eletricidade", "quadro de disjuntores", "painel elétrico", "caixa de disjuntores"] },
  { chave: "caixilharia", nome: "Caixilharia / janela", unidade_padrao: "un", sinonimos: ["caixilharia", "janela", "janelas", "caixilho", "janelas de alumínio", "janelas de PVC", "esquadria", "vidros duplos"] },
  { chave: "porta_interior", nome: "Porta interior", unidade_padrao: "un", sinonimos: ["porta interior", "portas", "porta", "porta de madeira", "porta de correr", "porta de interior", "aduelas"] },
  { chave: "bancada_cozinha", nome: "Bancada de cozinha", unidade_padrao: "m", sinonimos: ["bancada", "bancada de cozinha", "bancada de pedra", "tampo de cozinha", "granito", "quartzo", "pia de cozinha", "balcão"] },
  { chave: "loica_sanitaria", nome: "Louça sanitária", unidade_padrao: "un", sinonimos: ["louça sanitária", "sanita", "bacia sanitária", "vaso sanitário", "lavatório", "pia do banheiro", "bidé", "base de duche", "base de chuveiro", "poliban", "banheira"] },
  { chave: "limpeza_final", nome: "Limpeza final de obra", unidade_padrao: "vg", sinonimos: ["limpeza final", "limpeza de obra", "limpeza pós-obra", "limpeza geral", "limpar no fim"] },
  { chave: "dia_trabalho", nome: "Dia de trabalho (oficial)", unidade_padrao: "dia", sinonimos: ["dia de trabalho", "diária", "jorna", "dias de trabalho", "dia de pedreiro", "dia de servente"] },
  { chave: "hora_trabalho", nome: "Hora de trabalho", unidade_padrao: "h", sinonimos: ["hora de trabalho", "horas de trabalho", "hora de mão de obra", "horas extra", "valor hora"] },
];

export const CHAVES = CATALOGO.map((c) => c.chave);
export const UNIDADES = ["m2", "m", "m3", "un", "h", "dia", "vg"];
