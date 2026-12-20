-- Nomes do catálogo sem notas internas (o nome aparece no editor e no PDF do cliente).
-- Idempotente: pode correr mais de uma vez. Só mexe no nome; preços e sinónimos ficam iguais.
begin;
update public.servicos_ref set nome = 'Colocação de rodapé' where chave = 'rodape';
update public.servicos_ref set nome = 'Reparação pontual de telhado' where chave = 'reparacao_telhado';
update public.servicos_ref set nome = 'Colocação de bancada de cozinha' where chave = 'bancada_colocacao';
update public.servicos_ref set nome = 'Instalação de termoacumulador (até 120 L)' where chave = 'termoacumulador_instalacao';
update public.servicos_ref set nome = 'Contentor de entulho' where chave = 'remocao_entulho';
commit;

-- Verificação: deve devolver 0 linhas.
select chave, nome from public.servicos_ref where nome ~ '(fontes|NÃO é|~)';
