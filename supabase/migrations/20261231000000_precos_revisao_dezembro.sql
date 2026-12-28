-- Revisão dos preços de referência de 27/12/2026 (P-0093).
-- ⚠️  NÃO APLICADA. Correr no SQL Editor do projeto pkqizjqrvwwdpjhtkocd só com o ok do dono, DEPOIS de publicar o site.
--   3 preços mudam: pladur (parede), demolição de parede de tijolo, instalação de lavatório.
--   10 serviços deixam de mostrar preço; continuam na lista e os valores ficam guardados.
--   Janela: o preço fica 65 / 85 / 100 (decisão do dono, 28/12/2026); as 4 fontes e a data (30/11/2026) também; só a confiança passa a média. Rodapé: só muda o nome.
--   Os outros 34 serviços com preço não mudam.
-- Só toca em servicos_ref e precos_ref. Os orçamentos gravados têm cópia própria do preço e não mudam.
-- Pode correr-se mais de uma vez. Para voltar atrás: supabase/reverter/20261231000000_precos_revisao_dezembro.sql
-- Atenção: voltar a correr a 20261219000000 repõe a tabela v2 inteira.
begin;

create temp table _de (chave text, nome text, preco_min numeric, preco_justo numeric, preco_premium numeric, confianca text, mostrar_precos boolean, n_fontes integer, fontes text, data_referencia date) on commit drop;
create temp table _para (like _de) on commit drop;

insert into _de (chave, nome, preco_min, preco_justo, preco_premium, confianca, mostrar_precos, n_fontes, fontes, data_referencia) values
  ('gesso_cartonado_parede_simples', 'Parede / divisória de pladur simples (só montagem)', 9.5, 11, 15, 'media', true, 6, 'https://casaslsf.com/pladur-preco | https://quina.pt/preco-pladur-m2-instalado/ | https://www.homify.pt/livros_de_ideias/9930482/paredes-em-pladur-em-portugal-custos-instalacao-vantagens-e-tudo-o-que-precisa-de-saber', date '2026-11-30'),
  ('demolicao_parede_tijolo', 'Demolição de parede de tijolo (não estrutural)', 15.5, 20, 33, 'media', true, 5, 'https://www.quantobra.pt/precos-construcao/demolicoes | https://prummo.app/pt/guias/quanto-custa-um-pedreiro | https://www.obrasemcasaporto.com/tabela-preccedilos.html', date '2026-11-30'),
  ('instalacao_lavatorio', 'Instalação de lavatório', 42, 60, 93, 'media', true, 6, 'https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria | https://prontosolucoes.pt/quanto-custa-um-canalizador-no-porto/ | https://www.idealista.pt/news/decoracao/conselhos/2026/04/16/73803-obras-em-casa-trocar-as-loicas-sanitarias-por-menos-de-1-000-euros', date '2026-11-30'),
  ('substituicao_janela', 'Montagem / substituição de janela', 65, 85, 100, 'alta', true, 4, 'https://www.habitissimo.pt/orcamentos/janela-de-abrir | https://www.idealista.pt/news/imobiliario/habitacao/2025/01/02/67023-remodelar-a-casa-como-trocar-portas-e-janelas-com-7-500-euros | https://www.geradordeprecos.info/obra_nova/Vaos/Caixilharias/De_aluminio/Caixilharia_exterior_de_aluminio.html', date '2026-11-30'),
  ('rodape_mdf', 'Colocação de rodapé de MDF / laminado', 2.5, 3, 3.5, 'media', true, 3, 'https://www.geradordeprecos.info/obra_nova/Revestimentos/Pavimentos/De_madeira/Rodape_de_madeira.html | https://www.leroymerlin.pt/servicos/servicos-para-pavimentos-laminados-ou-vinilicos/instalacao-de-m2-de-pavimento-flutuante-vinilico.html | https://www.olx.pt/d/anuncio/instalao-de-pavimento-flutuante-vinyl-spc-IDJpjix.html', date '2026-11-30'),
  ('estuque_projetado', 'Estuque / gesso projetado', 8, 10, 14.5, 'media', true, 3, 'https://www.habitissimo.pt/orcamentos/estucar-paredes-e-tetos | https://bluepeak.pt/blog/quanto-custa-contratar-um-estucador-para-paredes-e-tetos/ | https://geradordeprecos.info/reabilitacao/Revestimentos/Conglomerados_tradicionais/Aplicacao_de_gesso/Gesso_projectado.html', date '2026-11-30'),
  ('reboco_exterior', 'Reboco exterior / fachada', 12, 13.5, 15, 'media', true, 3, 'https://forumdacasa.com/discussion/83737/levantamento-de-muros-ja-existentes/ | https://www.obrasemcasaporto.com/tabela-preccedilos.html | https://www.geradordeprecos.info/obra_nova/Revestimentos/Conglomerados_tradicionais/Rebocos/Reboco_liso_sobre_paramento_exterior.html', date '2026-11-30'),
  ('base_duche', 'Instalação de base de duche', 74, 81, 125, 'media', true, 4, 'https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria | https://www.zaask.pt/quanto-custa/montar-uma-casa-de-banho-ikea | https://www.olx.pt/d/anuncio/servios-de-canalizaes-IDHyyMN.html', date '2026-11-30'),
  ('ponto_luz', 'Ponto de luz', 24, 35, 43, 'media', true, 4, 'https://fixhomeservicios.com/quanto-custa-eletricista/ | https://eletricistalisboa24h.pt/precos-eletricista/ | https://www.habitissimo.pt/orcamentos/instalar-tomada-eletrica', date '2026-11-30'),
  ('troca_mecanismo_tomada', 'Troca de tomada ou interruptor (só o mecanismo)', 6, 10, 11, 'media', true, 4, 'https://geradordeprecos.info/obra_nova/Instalacoes/Electricas/Mecanismos/Base_de_tomada_de_corrente_encastrada_0_0_2_0_1_0_0_0_0_0_2_0_0.html | https://www.habitissimo.pt/orcamentos/instalar-tomada-eletrica | https://atualservices.pt/mao-de-obra-eletricista-preco/', date '2026-11-30'),
  ('pintura_porta', 'Pintura de porta interior (2 faces)', 40, 60, 115, 'media', true, 4, 'https://www.homify.pt/livros_de_ideias/9949531/casas-de-portugal-quanto-custa-pintar-um-t2-em-portugal | https://www.zaask.pt/quanto-custa/pintura-de-interiores | https://portaldoprofissional.pt/guias-precos/pintor', date '2026-11-30'),
  ('soalho_afagar_envernizar', 'Afagamento e envernizamento de soalho', 16, 17.5, 28, 'media', true, 7, 'https://cume.pt/categorias/pavimentos/ | https://pavimentoflutuante.pt/afagar-chao-preco-m2 | https://www.zaask.pt/quanto-custa/afagamento-envernizamento-de-chao', date '2026-11-30'),
  ('reparacao_telhado', 'Reparação pontual de telhado', 120, 150, 380, 'media', true, 4, 'https://www.habitissimo.pt/orcamentos/reparar-telhado | https://www.grupobdp.pt/reparacao-de-telhados-precos-guia-completo-de-custos-e-orcamentos-para-2026/ | https://prummo.app/pt/guias/quanto-custa-telhado', date '2026-11-30'),
  ('instalacao_bide', 'Instalação de bidé', 27, 31, 42, 'media', true, 3, 'https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria | http://www.geradordeprecos.info/obra_nova/Equipamentos_fixos_e_sinalizacao/Aparelhos_sanitarios/Bides/Bide__ROCA_.html | https://www.olx.pt/d/anuncio/servios-de-canalizaes-IDHyyMN.html', date '2026-11-30'),
  ('cozinha_montagem', 'Montagem de cozinha (por metro linear)', 51, 65, 69, 'media', true, 3, 'https://www.zaask.pt/quanto-custa/montar-cozinhas-ikea | https://www.clasf.pt/q/montagem-cozinhas/ | http://www.geradordeprecos.info/obra_nova/Equipamentos_fixos_e_sinalizacao/Cozinhas_galerias/Moveis/Mobiliario_completo_de_cozinha.html', date '2026-11-30');

insert into _para (chave, nome, preco_min, preco_justo, preco_premium, confianca, mostrar_precos, n_fontes, fontes, data_referencia) values
  ('gesso_cartonado_parede_simples', 'Parede / divisória de pladur simples (só montagem)', 9.5, 13, 16.5, 'media', true, 6, 'https://casaslsf.com/pladur-preco | https://quina.pt/preco-pladur-m2-instalado/ | https://www.homify.pt/livros_de_ideias/9930482/paredes-em-pladur-em-portugal-custos-instalacao-vantagens-e-tudo-o-que-precisa-de-saber | https://www.rivocalc.com/pt-pt/construcao/custo-pladur-parede | https://www.olx.pt/d/anuncio/pladur-10-o-m2-IDJ5TYf.html | https://www.habitissimo.pt/orcamentos/gesso-cartonado', date '2026-12-27'),
  ('demolicao_parede_tijolo', 'Demolição de parede de tijolo (não estrutural)', 17.5, 24, 34, 'media', true, 4, 'https://www.quantobra.pt/precos-construcao/demolicoes | https://prummo.app/pt/guias/quanto-custa-um-pedreiro | https://www.obrasemcasaporto.com/tabela-preccedilos.html | https://www.habitissimo.pt/orcamentos/demolicao-de-parede', date '2026-12-27'),
  ('instalacao_lavatorio', 'Instalação de lavatório', 53, 84, 120, 'media', true, 9, 'https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria | https://prontosolucoes.pt/quanto-custa-um-canalizador-no-porto/ | https://www.idealista.pt/news/decoracao/conselhos/2026/04/16/73803-obras-em-casa-trocar-as-loicas-sanitarias-por-menos-de-1-000-euros | https://www.cantinhodoemprego.pt/canalizador-quanto-ganha-pedir-orcamento-lisboa-porto/ | https://prummo.app/pt/guias/quanto-custa-um-canalizador | https://www.fixando.pt/instalacao-de-lavatorio-e-torneira/preco | https://www.senhorfaztudo.pt/p/tabrla-de-precos.html | https://www.marketservice.pt/blog/instalacao-de-lavatorio-canalizacoes-portugal | https://www.esculpirart.pt/pages/servico-de-instalacao', date '2026-12-27'),
  ('substituicao_janela', 'Montagem / substituição de janela', 65, 85, 100, 'media', true, 4, 'https://www.habitissimo.pt/orcamentos/janela-de-abrir | https://www.idealista.pt/news/imobiliario/habitacao/2025/01/02/67023-remodelar-a-casa-como-trocar-portas-e-janelas-com-7-500-euros | https://www.geradordeprecos.info/obra_nova/Vaos/Caixilharias/De_aluminio/Caixilharia_exterior_de_aluminio.html', date '2026-11-30'),
  ('rodape_mdf', 'Rodapé colocado com o flutuante', 2.5, 3, 3.5, 'media', true, 3, 'https://www.geradordeprecos.info/obra_nova/Revestimentos/Pavimentos/De_madeira/Rodape_de_madeira.html | https://www.leroymerlin.pt/servicos/servicos-para-pavimentos-laminados-ou-vinilicos/instalacao-de-m2-de-pavimento-flutuante-vinilico.html | https://www.olx.pt/d/anuncio/instalao-de-pavimento-flutuante-vinyl-spc-IDJpjix.html', date '2026-11-30'),
  ('estuque_projetado', 'Estuque / gesso projetado', 8, 10, 14.5, 'media', false, 3, 'https://www.habitissimo.pt/orcamentos/estucar-paredes-e-tetos | https://bluepeak.pt/blog/quanto-custa-contratar-um-estucador-para-paredes-e-tetos/ | https://geradordeprecos.info/reabilitacao/Revestimentos/Conglomerados_tradicionais/Aplicacao_de_gesso/Gesso_projectado.html', date '2026-11-30'),
  ('reboco_exterior', 'Reboco exterior / fachada', 12, 13.5, 15, 'media', false, 3, 'https://forumdacasa.com/discussion/83737/levantamento-de-muros-ja-existentes/ | https://www.obrasemcasaporto.com/tabela-preccedilos.html | https://www.geradordeprecos.info/obra_nova/Revestimentos/Conglomerados_tradicionais/Rebocos/Reboco_liso_sobre_paramento_exterior.html', date '2026-11-30'),
  ('base_duche', 'Instalação de base de duche', 74, 81, 125, 'media', false, 4, 'https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria | https://www.zaask.pt/quanto-custa/montar-uma-casa-de-banho-ikea | https://www.olx.pt/d/anuncio/servios-de-canalizaes-IDHyyMN.html', date '2026-11-30'),
  ('ponto_luz', 'Ponto de luz', 24, 35, 43, 'media', false, 4, 'https://fixhomeservicios.com/quanto-custa-eletricista/ | https://eletricistalisboa24h.pt/precos-eletricista/ | https://www.habitissimo.pt/orcamentos/instalar-tomada-eletrica', date '2026-11-30'),
  ('troca_mecanismo_tomada', 'Troca de tomada ou interruptor (só o mecanismo)', 6, 10, 11, 'media', false, 4, 'https://geradordeprecos.info/obra_nova/Instalacoes/Electricas/Mecanismos/Base_de_tomada_de_corrente_encastrada_0_0_2_0_1_0_0_0_0_0_2_0_0.html | https://www.habitissimo.pt/orcamentos/instalar-tomada-eletrica | https://atualservices.pt/mao-de-obra-eletricista-preco/', date '2026-11-30'),
  ('pintura_porta', 'Pintura de porta interior (2 faces)', 40, 60, 115, 'media', false, 4, 'https://www.homify.pt/livros_de_ideias/9949531/casas-de-portugal-quanto-custa-pintar-um-t2-em-portugal | https://www.zaask.pt/quanto-custa/pintura-de-interiores | https://portaldoprofissional.pt/guias-precos/pintor', date '2026-11-30'),
  ('soalho_afagar_envernizar', 'Afagamento e envernizamento de soalho', 16, 17.5, 28, 'media', false, 7, 'https://cume.pt/categorias/pavimentos/ | https://pavimentoflutuante.pt/afagar-chao-preco-m2 | https://www.zaask.pt/quanto-custa/afagamento-envernizamento-de-chao', date '2026-11-30'),
  ('reparacao_telhado', 'Reparação pontual de telhado', 120, 150, 380, 'media', false, 4, 'https://www.habitissimo.pt/orcamentos/reparar-telhado | https://www.grupobdp.pt/reparacao-de-telhados-precos-guia-completo-de-custos-e-orcamentos-para-2026/ | https://prummo.app/pt/guias/quanto-custa-telhado', date '2026-11-30'),
  ('instalacao_bide', 'Instalação de bidé', 27, 31, 42, 'media', false, 3, 'https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria | http://www.geradordeprecos.info/obra_nova/Equipamentos_fixos_e_sinalizacao/Aparelhos_sanitarios/Bides/Bide__ROCA_.html | https://www.olx.pt/d/anuncio/servios-de-canalizaes-IDHyyMN.html', date '2026-11-30'),
  ('cozinha_montagem', 'Montagem de cozinha (por metro linear)', 51, 65, 69, 'media', false, 3, 'https://www.zaask.pt/quanto-custa/montar-cozinhas-ikea | https://www.clasf.pt/q/montagem-cozinhas/ | http://www.geradordeprecos.info/obra_nova/Equipamentos_fixos_e_sinalizacao/Cozinhas_galerias/Moveis/Mobiliario_completo_de_cozinha.html', date '2026-11-30');

-- Segurança: se algum destes 15 serviços não existir, ou tiver valores que não são nem os de partida
-- nem os de chegada, para aqui e não muda nada.
do $$
declare certos integer; estranhos text;
begin
  select count(*) into certos
    from _de d join public.servicos_ref s using (chave)
    join public.precos_ref p on p.servico_id = s.id and p.regiao = 'PT';
  if certos <> 15 then
    raise exception 'Esperava 15 serviços com preço e encontrei %. Nada foi alterado.', certos;
  end if;
  select string_agg(s.chave, ', ') into estranhos
    from _de d join public.servicos_ref s using (chave)
    join public.precos_ref p on p.servico_id = s.id and p.regiao = 'PT'
   where not exists (
     select 1 from (select * from _de union all select * from _para) v
      where v.chave = s.chave
        and (v.nome, v.preco_min, v.preco_justo, v.preco_premium, v.mostrar_precos)
          = (s.nome, p.preco_min, p.preco_justo, p.preco_premium, p.mostrar_precos));
  if estranhos is not null then
    raise exception 'Valores inesperados em: %. Nada foi alterado.', estranhos;
  end if;
end $$;

update public.servicos_ref s set nome = v.nome
  from _para v where v.chave = s.chave and s.nome is distinct from v.nome;

update public.precos_ref p set
  preco_min = v.preco_min, preco_justo = v.preco_justo, preco_premium = v.preco_premium,
  confianca = v.confianca, mostrar_precos = v.mostrar_precos,
  n_fontes = v.n_fontes, fontes = v.fontes, data_referencia = v.data_referencia
  from _para v join public.servicos_ref s on s.chave = v.chave
 where p.servico_id = s.id and p.regiao = 'PT';

commit;

-- Verificação: deve devolver 39 serviços com preço.
select count(*) as servicos_com_preco from public.precos_ref where mostrar_precos;
