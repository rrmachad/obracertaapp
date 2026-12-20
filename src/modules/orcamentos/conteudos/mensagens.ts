// Gerado por scripts/gerar_conteudos_orcamentos.py. Não editar à mão.
export interface MensagemBonus {
  n: number;
  grupo: string;
  titulo: string;
  quando: string;
  atencao: string;
  texto: string;
  porque: string;
  sugestoes: string[];
}

export const MENSAGENS: MensagemBonus[] = [
  {
    "n": 1,
    "grupo": "Antes do orçamento",
    "titulo": "Primeira resposta a um pedido (OLX, Zaask, Habitissimo, Facebook)",
    "quando": "nos primeiros minutos depois de chegar um pedido de orçamento por plataforma ou por mensagem. É o vilão do método ao contrário: quem responde primeiro fica com a obra.",
    "atencao": "",
    "texto": "Boa tarde, [Nome]. Sou [o seu nome] e vi o seu pedido para [serviço].\nPara lhe dar um preço certo, preciso de duas coisas: as medidas aproximadas e duas ou três fotografias do sítio.\nCom isso, mando-lhe o orçamento ainda hoje.",
    "porque": "responde logo, pede só o que é preciso e promete um prazo que o profissional consegue cumprir com a app. Em plataformas onde vários profissionais recebem o mesmo pedido, a primeira resposta útil é a que fica.",
    "sugestoes": []
  },
  {
    "n": 2,
    "grupo": "Antes do orçamento",
    "titulo": "Confirmar a visita",
    "quando": "logo depois de marcar a visita para ver o trabalho. Reduz as visitas em que ninguém aparece e mostra organização antes de haver orçamento.",
    "atencao": "",
    "texto": "Bom dia, [Sr./Sra. Apelido]. Fica confirmada a visita para ver o trabalho: [data], às [hora], em [local].\nSe puder, tenha à mão as medidas que já saiba ou fotografias do sítio. Ajuda a sair de lá com o orçamento feito.\nAté lá. [o seu nome]",
    "porque": "",
    "sugestoes": []
  },
  {
    "n": 3,
    "grupo": "Antes do orçamento",
    "titulo": "Preço sem visita («quanto custa pintar uma sala?»)",
    "quando": "pedido vago por mensagem, em serviços com os três preços na app. Dá um intervalo honesto e puxa para as medidas ou para a visita.",
    "atencao": "",
    "texto": "Olá, [Nome]. Depende muito do estado do sítio e da área, mas para ter uma ideia: a mão de obra de [serviço] em Portugal anda entre [mínimo] e [premium] por [unidade], sem IVA nem material.\nSe me mandar as medidas e duas ou três fotografias, envio-lhe hoje um orçamento certo. Ou, se preferir, passo aí para ver.",
    "porque": "responde logo, não dá um preço fechado às cegas e transforma uma pergunta solta num pedido de orçamento.",
    "sugestoes": []
  },
  {
    "n": 4,
    "grupo": "Enviar o orçamento",
    "titulo": "Enviar o orçamento na hora, depois da visita",
    "quando": "ainda na obra, ou à saída. É a mensagem do método: o orçamento chega antes de o cliente ter tempo de pedir a outro.",
    "atencao": "",
    "texto": "[Sr./Sra. Apelido], obrigado por me ter recebido. Segue o orçamento para [serviço], como falámos.\nTotal: [valor total], [IVA]. Material: [incluído / por sua conta].\nO orçamento é válido até [validade]. Se quiser mudar alguma coisa, diga-me e eu ajusto.\n[o seu nome]",
    "porque": "repete o que foi combinado (o cliente sente que foi ouvido), diz logo o que está e não está incluído e põe uma data, o que dá uma razão real para decidir.",
    "sugestoes": []
  },
  {
    "n": 5,
    "grupo": "Enviar o orçamento",
    "titulo": "Enviar o orçamento sem visita",
    "quando": "quando o cliente mandou fotografias ou medidas por mensagem.",
    "atencao": "",
    "texto": "Boa tarde, [Nome]. Com as fotografias e as medidas que me mandou, segue o orçamento para [serviço]: [valor total], [IVA].\nFiz as contas com base no que vi. Se ao chegar à obra houver alguma surpresa (o sítio em pior estado, uma medida diferente), aviso antes de avançar, nunca depois.\nVálido até [validade]. Quer que passe aí rapidamente para confirmar as medidas?\n[o seu nome]",
    "porque": "protege o profissional de um preço fechado às cegas e passa confiança («aviso antes, nunca depois»), que responde ao receio de quem contrata uma obra de ter surpresas na conta. ``",
    "sugestoes": []
  },
  {
    "n": 6,
    "grupo": "Quando o cliente não responde ou hesita",
    "titulo": "Lembrete 1 (2 a 3 dias depois)",
    "quando": "o cliente viu e não respondeu. Em vez de perguntar «então?», oferece uma coisa útil.",
    "atencao": "",
    "texto": "Olá, [Nome]. Sobre o orçamento para [serviço]: se for mais fácil, posso separar o trabalho em duas fases, para não ter de avançar com tudo de uma vez.\nDiga-me se quer que lhe mande essa versão, ou se tem alguma dúvida.",
    "porque": "o silêncio quase nunca é um «não»; costuma ser dúvida ou orçamento apertado. Oferecer fases responde às duas sem baixar o preço e dá ao cliente uma razão para responder.",
    "sugestoes": []
  },
  {
    "n": 7,
    "grupo": "Quando o cliente não responde ou hesita",
    "titulo": "Lembrete 2 (7 dias depois, ou perto da validade)",
    "quando": "segundo e último toque. Usa a validade e a agenda, que são verdadeiras.",
    "atencao": "",
    "texto": "[Nome], o orçamento para [serviço] é válido até [validade].\nEstou a organizar a agenda das próximas semanas e consigo guardar-lhe [data] se avançar até lá. Se entretanto decidiu de outra forma, não há problema nenhum: diga-me só, para eu libertar a data.",
    "porque": "a urgência é real e o «diga-me só» faz o cliente responder mesmo quando a resposta é não, o que poupa semanas de espera.",
    "sugestoes": []
  },
  {
    "n": 8,
    "grupo": "Quando o cliente não responde ou hesita",
    "titulo": "«Vou pensar» ou «tenho de falar lá em casa»",
    "quando": "o cliente não diz que não, mas adia. Ajuda a decisão a acontecer, sem pressionar.",
    "atencao": "",
    "texto": "Claro, [Nome], é uma decisão para tomar com calma.\nPara ajudar na conversa lá em casa: quer que lhe mande um resumo em três linhas do que fica feito, quanto custa e quanto tempo demora?\nE se houver alguma parte que não esteja clara, pergunte-me já. Prefiro responder já a deixar uma dúvida por esclarecer.",
    "porque": "quem decide não é só quem recebeu o orçamento. O resumo curto vai parar à mão de quem decide e leva os argumentos do profissional, em vez de ficar só o número.",
    "sugestoes": []
  },
  {
    "n": 9,
    "grupo": "«Está caro»",
    "titulo": "Variante A: defender o preço com a referência de mercado",
    "quando": "o cliente diz que está caro, o serviço tem os três preços na app e o seu preço está entre o [mínimo] e o [premium]. A app só mostra esta mensagem nesse caso.",
    "atencao": "os preços da tabela são **só mão de obra, sem IVA e sem material**. A mensagem compara sempre a sua mão de obra sem IVA.",
    "texto": "Percebo, [Nome], e ainda bem que me diz.\nPara ter uma ideia: na referência de mercado para Portugal, a mão de obra de [serviço] anda entre [mínimo] e [premium] por [unidade], sem IVA. O meu preço de mão de obra é [preço de mão de obra] por [unidade], também sem IVA. Está dentro desse intervalo.\nÉ o preço para fazer o trabalho bem feito e sem surpresas a meio. Se quiser, vemos juntos se há alguma parte que possa ficar para depois.",
    "porque": "o cliente deixa de comparar o seu preço com um palpite e passa a compará-lo com o mercado. O número não vem do profissional, vem de fora, e isso tira a discussão do campo pessoal. Termina com uma saída que não baixa o preço.",
    "sugestoes": []
  },
  {
    "n": 10,
    "grupo": "«Está caro»",
    "titulo": "Variante B: mexer no trabalho, não no preço",
    "quando": "o cliente gosta de si mas o orçamento não cabe. Mantém o preço por unidade e reduz o que se faz agora.",
    "atencao": "",
    "texto": "[Nome], o preço por [unidade] não consigo baixar sem cortar na qualidade, e não é isso que quero entregar.\nPosso fazer assim: tiramos [item retirado] desta fase e o total fica em [novo total], [IVA]. Faz-se depois, quando lhe der mais jeito.\nQuer que lhe mande o orçamento ajustado?",
    "porque": "dá ao cliente o que ele quer (pagar menos agora) sem que o profissional trabalhe mais barato. Quem baixa o preço por unidade uma vez, baixa sempre.",
    "sugestoes": []
  },
  {
    "n": 11,
    "grupo": "«Está caro»",
    "titulo": "Variante C: «o outro é mais barato»",
    "quando": "«tenho aqui outro mais barato» ou «faz-me um preço». Não discute o valor do outro: põe o cliente a comparar o que está incluído.",
    "atencao": "",
    "texto": "É natural pedir mais do que um orçamento, [Nome].\nAntes de decidir, vale a pena confirmar se os dois incluem o mesmo: [o que costuma variar neste serviço], a deslocação, a limpeza no fim, o IVA e o prazo. É aí que costumam estar as diferenças.\nSe o outro incluir exatamente o mesmo por menos, diga-me e eu vejo o que consigo fazer.",
    "porque": "o orçamento mais barato muitas vezes deixa coisas de fora. O cliente descobre isso sozinho, e a última frase mostra abertura sem ceder logo.",
    "sugestoes": [
      "Pintura e estuque: a preparação da parede e o número de demãos.",
      "Alvenaria e reboco: a remoção do entulho e a preparação da base.",
      "Revestimentos: o assentamento, as juntas e os cortes.",
      "Canalização: a ligação às tubagens existentes e o teste de fugas.",
      "Eletricidade: a passagem de cabo e o material elétrico."
    ]
  },
  {
    "n": 12,
    "grupo": "Fechar e proteger o pagamento",
    "titulo": "Pedir o sinal",
    "quando": "o cliente aceitou. Fecha a data com um motivo concreto.",
    "atencao": "",
    "texto": "Ótimo, [Nome], obrigado pela confiança.\nPara [motivo do sinal], peço um sinal de [valor do sinal].\nPode ser por [forma de pagamento: MB WAY / IBAN]. Assim que receber, envio-lhe a confirmação com a data de início, [data].\n[o seu nome]",
    "porque": "o sinal tem um motivo que o cliente percebe e o próximo passo fica dito. O valor e as condições são do profissional: a mensagem não sugere percentagem.",
    "sugestoes": []
  },
  {
    "n": 13,
    "grupo": "Fechar e proteger o pagamento",
    "titulo": "Confirmar por escrito o que foi aprovado",
    "quando": "logo depois do «sim» ou do sinal. Deixa por escrito o que está e o que não está incluído.",
    "atencao": "",
    "texto": "[Nome], fica então combinado:\nTrabalho: [serviço], conforme o orçamento que lhe enviei.\nValor: [valor total], [IVA]. Material: [incluído / por sua conta].\nInício: [data].\nO que não estiver no orçamento combinamos à parte, antes de fazer. Pode confirmar com um «ok»?",
    "porque": "um «ok» no WhatsApp fica registado. É a forma mais simples de evitar o «mas eu pensava que…» no fim da obra.",
    "sugestoes": []
  },
  {
    "n": 14,
    "grupo": "Fechar e proteger o pagamento",
    "titulo": "Trabalho extra pedido a meio da obra",
    "quando": "o cliente pede «já agora faça também…». Fixa o preço antes de fazer.",
    "atencao": "",
    "texto": "[Nome], posso fazer [trabalho extra], sim.\nNão estava no orçamento inicial: fica em [valor do extra], [IVA]. Se me confirmar por aqui, faço logo a seguir ao que estou a fazer.",
    "porque": "o extra combinado por mensagem, com valor, antes de fazer, é o extra que se recebe. O extra feito «de boa vontade» é o que fica por pagar.",
    "sugestoes": []
  },
  {
    "n": 15,
    "grupo": "Fechar e proteger o pagamento",
    "titulo": "Fim da obra: pagamento e recomendação",
    "quando": "no dia em que acaba. Pede o pagamento final e, na mesma mensagem, a recomendação, enquanto o cliente está satisfeito.",
    "atencao": "",
    "texto": "[Nome], o trabalho está terminado. Obrigado por me ter escolhido.\nFica em falta [valor em falta], que pode transferir por [forma de pagamento: MB WAY / IBAN]. Envio-lhe a fatura a seguir.\nSe ficou contente, uma coisa ajudava-me muito: deixar uma avaliação aqui, [link da avaliação], ou passar o meu contacto a quem precise de obras. [opcional: É assim que chega a maior parte dos meus clientes.]\n[o seu nome]",
    "porque": "o pedido de recomendação chega no momento de maior satisfação. A frase opcional só se usa se for verdade para o profissional.",
    "sugestoes": []
  },
  {
    "n": 16,
    "grupo": "Depois da obra",
    "titulo": "Reativar um cliente antigo",
    "quando": "6 meses a 1 ano depois de um trabalho, ou na altura do ano em que esse cliente costuma precisar (antes do inverno, antes do verão). Clientes antigos já confiam em si: é a obra mais fácil de fechar.",
    "atencao": "",
    "texto": "Bom dia, [Nome]. Fala [o seu nome], fiz-lhe [trabalho anterior] há algum tempo.\nEstá tudo bem com o trabalho? Se notar alguma coisa, diga-me.\nE se estiver a pensar noutra obra em casa, faço-lhe o orçamento na hora. [opcional: Tenho datas livres nas próximas semanas.]",
    "porque": "abre com cuidado pelo trabalho já feito (não com uma venda) e só depois oferece. A última frase usa a vantagem do produto: o orçamento na hora.",
    "sugestoes": []
  }
];
