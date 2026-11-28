# Spike Fase 0: voz para orçamento (descartável)

Aplicação pequena e **descartável** para medir, em telemóveis reais, se o módulo de orçamentos por voz é viável para pedreiros em Portugal. Mede quatro coisas:

1. A página consegue gravar áudio (iPhone Safari, Android Chrome, browsers de Instagram/Facebook)?
2. Qual o fornecedor de transcrição (STT) que acerta melhor e mais depressa em "serviço + medida", em português de Portugal e do Brasil?
3. Um LLM consegue transformar a transcrição em itens estruturados (serviço, quantidade, unidade)?
4. Um PDF com «€» e acentos pode ser partilhado como **ficheiro** (WhatsApp) a partir do telemóvel?

Os dados de teste ficam em `DATA_DIR` (áudio + JSON por gravação) e o `pontuar.mjs` calcula as percentagens.

## Correr localmente

```bash
cd spikes/fase0
npm install
TESTE_TOKEN=x node server.mjs      # http://localhost:3000
```

Sem chaves, os fornecedores aparecem como `sem chave`. Para testar a sério, exporte as chaves (ver `.env.example`) antes de arrancar. Localmente use `DATA_DIR=./data`. Nota: o microfone só funciona em HTTPS ou em `localhost`; para testar em telemóvel use o deploy abaixo.

Testes (sem rede): `node --test`

## Variáveis de ambiente

| Variável | Para quê |
|---|---|
| `TESTE_TOKEN` | Obrigatório. Todas as rotas `/api/*` exigem `?token=`. |
| `APIMART_API_KEY` | **Principal.** Uma só chave da API Mart serve a transcrição (`whisper-1`) e a extração com Claude (`claude-haiku-5-5`, endpoint Messages nativo). Opcional `APIMART_BASE_URL` (por omissão `https://api.apimart.ai`). |
| `ANTHROPIC_API_KEY` | Extração com Claude direto na Anthropic; só usado se `APIMART_API_KEY` estiver vazio. |
| `ELEVENLABS_API_KEY` | STT ElevenLabs Scribe. Opcional `ELEVENLABS_STT_MODEL` (por omissão `scribe_v2`). |
| `OPENAI_API_KEY` / `OPENAI_STT_MODEL` | STT OpenAI (por omissão `gpt-4o-mini-transcribe`). |
| `DEEPGRAM_API_KEY` | STT Deepgram `nova-3`. Opcional `DEEPGRAM_LANGUAGE`. |
| `WHISPER_URL` | Whisper próprio, ex.: `http://whisper:9000`. |
| `DATA_DIR` | Pasta de gravações/resultados (por omissão `/data`). |

Fornecedores sem chave são ignorados e aparecem como `{ok:false, erro:"sem chave"}`.

## Decisões sobre as APIs (verificadas na documentação oficial)

- **ElevenLabs**: `POST /v1/speech-to-text`, cabeçalho `xi-api-key`, campos `model_id`, `file`, `language_code`. Modelo `scribe_v2` (é o dos exemplos da doc; a página não lista um enum completo). Língua enviada: `por`.
- **OpenAI**: `POST /v1/audio/transcriptions`, `Authorization: Bearer`, campos `file`, `model`, `language=pt`, `response_format=json` (o `gpt-4o-mini-transcribe` só aceita `json`).
- **Deepgram**: `POST /v1/listen?model=nova-3&language=pt&smart_format=true`, `Authorization: Token`, corpo = áudio em bruto. **Língua**: a doc lista `pt`, `pt-BR` e `pt-PT` para o nova-3, mas `multi` só existe no `nova-3-medical`. Escolhi `pt` (genérico, cobre as duas variantes). Para comparar, defina `DEEPGRAM_LANGUAGE=pt-PT` ou `pt-BR`.
- **Whisper local**: `POST /asr?task=transcribe&language=pt&output=json`, campo multipart `audio_file`, resposta com `text` (imagem `onerahmet/openai-whisper-asr-webservice`).
- **Claude**: o SDK instalado (`@anthropic-ai/sdk` 1.14) tem `output_config: { effort, format: { type: "json_schema", schema } }` em `messages.create`, tal como pedido, sem nomes alternativos. O esquema usa `anyOf [..., null]` para os campos que aceitam `null`. Não foi feita nenhuma chamada real, por isso a aceitação deste esquema pela API fica por confirmar no primeiro teste.

O catálogo (`catalogo.mjs`) é **provisório**: a lista real vem do cliente.

## Deploy na Hostinger (projeto NOVO)

> **ATENÇÃO:** crie sempre um projeto **novo**. **Nunca edite** os projetos existentes `devore` ou `n8n`. O Traefik que serve o HTTPS vive no projeto `n8n`; este projeto só se liga à rede dele.

1. hPanel → VPS → **Gerenciador Docker** → **Compose** → **Criar projeto novo**.
2. Nome do projeto: `orcamentos-teste`.
3. Fonte: o `docker-compose.yml` desta pasta (o compose usa `build: .`, por isso o Gerenciador tem de ter acesso a esta pasta, por exemplo via URL do repositório Git na branch `spike/fase-0` com o caminho `spikes/fase0`; se o Gerenciador só aceitar YAML colado, construa a imagem no servidor e troque `build: .` por `image: <nome-da-imagem>`).
4. Variáveis de ambiente: crie o `.env` a partir do `.env.example` e preencha `TESTE_TOKEN` e as chaves. Nunca faça commit do `.env`.
5. Arranque o projeto. O domínio é `https://orcamentos-teste.srv1841148.hstgr.cloud`. O certificado HTTPS é emitido automaticamente pelo Traefik existente no primeiro pedido (pode demorar alguns segundos).
6. Não há portas publicadas no host: o Traefik chega ao contentor pela rede `n8n_default`, e por isso não colide com a porta 3000 de outro projeto.

Whisper próprio (opcional, pesado: 3 GB de RAM): ative o perfil `whisper` (`docker compose --profile whisper up -d`, ou o equivalente no Gerenciador) e ponha `WHISPER_URL=http://whisper:9000` no `.env`. Sem o perfil, o serviço não arranca. A primeira chamada descarrega o modelo `small`.

## Checklist por telemóvel

Abra o endereço, introduza o token, escolha o falante (Portugal/Brasil), toque em «Carregar frases» e grave 10 a 40 frases. Copie o diagnóstico e cole-o no registo.

| Dispositivo / browser | Diagnóstico copiado | Grava? | MIME usado | STT responde? | PDF: «Partilhar ficheiro» | PDF: WhatsApp (texto) | Notas |
|---|---|---|---|---|---|---|---|
| iPhone, Safari | | | | | | | |
| Android, Chrome | | | | | | | |
| iPhone, browser do Instagram | | | | | | | |
| Android, browser do Instagram | | | | | | | |
| iPhone/Android, browser do Facebook | | | | | | | |

Nos browsers de apps, se aparecer o aviso, abra no Safari/Chrome: toque em ⋯ → Abrir no navegador, e registe o que aconteceu antes disso.

## Pontuação

As gravações e os resultados ficam em `DATA_DIR` (no volume `dados`). Copie a pasta (ou use `GET /api/resultados?token=...` e guarde o JSON) e corra:

```bash
node pontuar.mjs ./data          # pasta com os .json
node pontuar.mjs resultados.json # ou um ficheiro com a lista
```

Mostra, por fornecedor e por falante (pt/br): % de frases totalmente corretas, % de itens corretos, mediana e p90 do tempo de STT, mediana da extração e mediana da latência total. Regras: o item corresponde se a chave do serviço for igual, a quantidade estiver a ±1% e a unidade for igual, por qualquer ordem. Uma frase só está correta se não houver itens a mais. Se a quantidade esperada for `null`, exige-se `null` e a unidade é ignorada. Falhas de STT contam como erro; fornecedores `sem chave` são ignorados.

## Remover depois do teste

1. Gerenciador Docker → projeto `orcamentos-teste` → **Parar** e **Eliminar** (marque também a remoção do volume `dados` quando já tiver copiado os resultados).
2. Revogue/rode as chaves de API usadas e apague o `.env`.
3. Não toque nos projetos `n8n` e `devore`.

## Ficheiros

`server.mjs` (servidor), `stt/` (um ficheiro por fornecedor), `extrair.mjs` (Claude), `catalogo.mjs`, `frases.mjs` (40 frases), `pontuar.mjs`, `seguranca.mjs` (token e limite de pedidos), `public/` (interface), `test/` (testes), `Dockerfile`, `docker-compose.yml`.
