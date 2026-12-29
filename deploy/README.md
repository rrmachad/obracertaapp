# Deploy no VPS (projeto `obracerta`)

## Como funciona hoje

O projeto `obracerta` do VPS (Hostinger KVM 2, São Paulo) corre um contentor que, ao arrancar:

1. descarrega o ramo `main` do repositório através do `codeload`;
2. executa `npm ci`;
3. executa `npm run build` (gera `dist/` com duas entradas: `index.html` da app e `orcamentos.html` do módulo);
4. arranca o servidor estático.

Variáveis de ambiente necessárias no momento do build:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Servidor próprio (novo)

Em vez de `serve`, usa-se `deploy/servidor.mjs` (Node 22, sem dependências, `PORT` por omissão 3000). Ele:

- devolve `orcamentos.html` para `/orcamentos` e `/orcamentos/...`;
- devolve `index.html` para as restantes rotas da app (SPA);
- responde 404 a ficheiros em falta (por exemplo `/assets/x.js`), em vez de devolver `index.html`;
- comprime com brotli/gzip e define o cache (`/assets/*` imutável; HTML, `sw.js` e manifests sem cache).

No `command` do compose, substituir

```
exec npx --yes serve@14.2.4 -s dist -l 3000 --no-clipboard
```

por

```
exec node deploy/servidor.mjs
```

mantendo `PORT=3000`.

## Arranque sem queda (proposto, ainda NÃO ligado no hPanel)

Hoje, cada Reiniciar deixa o site e a API em 502 enquanto descarregam, instalam e montam. O `deploy/arranque.mjs` guarda as versões num volume: serve logo a última boa, monta a nova ao lado e só troca no fim. Se a montagem falhar ou a nova não responder, fica a anterior.

Em cada serviço, juntar o volume e trocar o `command` (sem mexer em `environment`, `networks` nem `labels`):

```yaml
  site:
    volumes:
      - obracerta_site:/dados
    command:
      - sh
      - -c
      - |
        [ -s /dados/arranque.mjs ] || wget -qO /dados/arranque.mjs https://raw.githubusercontent.com/rrmachad/obracertaapp/main/deploy/arranque.mjs
        exec node /dados/arranque.mjs site
  api:
    volumes:
      - obracerta_api:/dados
    # igual, com «api» na última linha
volumes:
  obracerta_site:
  obracerta_api:
```

- O primeiro arranque ainda tem a queda de sempre (o volume está vazio).
- Depois de cada Reiniciar, a versão nova só entra no fim da montagem. `https://obracerta.pro/versao.txt` diz o commit que está no ar; se não mudar, ver nos registos a linha «ATENÇÃO».
- Reverter: repor o `command` antigo. O volume pode ficar, não é usado.
- Teste: `node --test deploy/arranque.test.mjs`.

## Reverter

Voltar a colocar a linha antiga no `command` e reiniciar o projeto:

```
exec npx --yes serve@14.2.4 -s dist -l 3000 --no-clipboard
```

Com o `serve`, `/orcamentos` deixa de abrir o módulo (cai na app). A app em si não depende do servidor novo.

## Testes locais

```
npm run build
node --test deploy/servidor.test.mjs
PORT=3000 node deploy/servidor.mjs
```

## Serviço da API (Fase 3: compra e acesso)

Pasta `server/` (Node 22, TypeScript, só depende de `@supabase/supabase-js`). Recebe os webhooks de compra, cria a conta, concede o acesso e envia o email com o código de 6 dígitos.

Rotas (prefixo `/api/orcamentos`): `POST /compra/hotmart`, `POST /compra/generico` (desligada sem `GENERICO_SEGREDO`), `POST /acesso/codigo`, `POST /acesso/enviar-link` (email com o link de acesso, resposta neutra), `POST /acesso/link` (troca o token do link por uma sessão; abrir o link não gasta nada), `POST /voz/interpretar` (desligada sem as chaves de voz; corpo = áudio, `Authorization: Bearer <sessão>`), `GET /saude` (diz `voz: true/false`). `GET /compra/referencia` (`Authorization: Bearer <sessão>`): devolve a referência assinada da conta, para pôr no `sck` dos links de compra dentro da app; a 2.ª compra cai nessa conta mesmo com outro email no checkout. O segredo deriva de `SUPABASE_SECRET_KEY` (sem variável nova).

Testes locais (não tocam em nenhum serviço real):

```
cd server
npm install
npm run build
npm test
```

### Passos antes do primeiro arranque

1. Aplicar a migration `supabase/migrations/20261130000000_orcamentos_compra_acesso.sql` (SQL Editor do Supabase ou CLI). Cria `entitlements`, `purchase_events`, `checkout_products`, `has_entitlement` e as duas funções só para o servidor.
2. Supabase, Authentication, Email: o comprimento do código OTP tem de ser **6** (`mailer_otp_length: 6`). Confirmar também que a validade do OTP é de 3600 s (o email diz "válido durante 1 hora").
3. Supabase, Authentication, URL Configuration: acrescentar `https://obracerta.pro/orcamentos/` (e `https://www.obracerta.pro/orcamentos/`) aos Redirect URLs, senão o botão "Entrar" do email não redireciona.
4. Resend: domínio `obracerta.pro` verificado (SPF/DKIM) para enviar de `Obra Certa <noreply@obracerta.pro>`.
5. Mapear o produto da Hotmart (ver checklist abaixo).

### Variáveis de ambiente do serviço

Os valores vêm do bloco "Ambiente" do hPanel, referenciados com `${VAR}` no compose.

**Uma variável nova tem de entrar nos dois sítios:** no «Ambiente» e na lista `environment` do serviço certo no compose (guardado em JSON no hPanel). Só no «Ambiente», não chega ao servidor.

| Variável | Notas |
| --- | --- |
| `SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_SECRET_KEY` | chave secreta (service role / `sb_secret_...`); nunca no front-end |
| `RESEND_API_KEY` | chave de envio do Resend |
| `HOTMART_HOTTOK` | token do webhook (Hotmart, Ferramentas, Webhook) |
| `HOTMART_CLIENT_ID`, `HOTMART_CLIENT_SECRET`, `HOTMART_BASIC` | credenciais de produção (Hotmart, Ferramentas, Credenciais de desenvolvedor) |
| `HOTMART_SANDBOX` | `1` para usar `sandbox.hotmart.com` (credenciais de sandbox); omitir em produção |
| `HOTMART_API_BASE` | opcional, substitui o host da API de vendas |
| `GENERICO_SEGREDO` | opcional; sem ele a rota `/compra/generico` responde 404 |
| `ELEVENLABS_API_KEY` + `APIMART_API_KEY` | opcionais; sem as duas a voz fica desligada (rota 404, o app esconde o microfone) |
| `ELEVENLABS_STT_MODEL`, `APIMART_BASE_URL`, `VOZ_MODELO_EXTRACAO` | opcionais: `scribe_v1`, `https://api.apimart.ai`, `claude-haiku-5-5` |
| `DIARIO_OFERTA` | `1` mostra a oferta do Diário dentro da app; qualquer outro valor desliga. Ver em `/api/orcamentos/saude` (`diario`) |
| `SITE_URL` | opcional, por omissão `https://obracerta.pro` |
| `PORT` | opcional, por omissão 3001 |

O serviço falha ao arrancar, listando os nomes em falta (nunca os valores), se faltar alguma obrigatória.

### Serviço no compose do `obracerta`

Segundo serviço ao lado do site. Mesmo padrão de descarga do `codeload`; ajustar o URL do repositório e o ramo como no serviço existente.

```yaml
  api:
    image: node:22-alpine
    restart: unless-stopped
    mem_limit: 512m
    working_dir: /app
    environment:
      - NODE_ENV=production
      - PORT=3001
      - SITE_URL=${SITE_URL}
      - SUPABASE_URL=${SUPABASE_URL}
      - SUPABASE_SECRET_KEY=${SUPABASE_SECRET_KEY}
      - RESEND_API_KEY=${RESEND_API_KEY}
      - HOTMART_HOTTOK=${HOTMART_HOTTOK}
      - HOTMART_CLIENT_ID=${HOTMART_CLIENT_ID}
      - HOTMART_CLIENT_SECRET=${HOTMART_CLIENT_SECRET}
      - HOTMART_BASIC=${HOTMART_BASIC}
      - HOTMART_SANDBOX=${HOTMART_SANDBOX}
      - GENERICO_SEGREDO=${GENERICO_SEGREDO}
      - ELEVENLABS_API_KEY=${ELEVENLABS_API_KEY}
      - APIMART_API_KEY=${APIMART_API_KEY}
      - DIARIO_OFERTA=${DIARIO_OFERTA}
    command:
      - sh
      - -c
      - |
        set -e
        wget -qO- https://codeload.github.com/rrmachad/obracertaapp/tar.gz/refs/heads/main | tar -xz --strip-components=1
        cd server
        npm ci --include=dev
        npm run build
        exec node dist/src/index.js
    networks:
      - n8n_default
    labels:
      - traefik.enable=true
      - traefik.docker.network=n8n_default
      - traefik.http.routers.obracerta-api.rule=(Host(`obracerta.pro`) || Host(`www.obracerta.pro`) || Host(`obracerta.srv1841148.hstgr.cloud`)) && PathPrefix(`/api`)
      - traefik.http.routers.obracerta-api.priority=100
      - traefik.http.routers.obracerta-api.entrypoints=web,websecure
      - traefik.http.routers.obracerta-api.tls=true
      - traefik.http.routers.obracerta-api.tls.certresolver=mytlschallenge
      - traefik.http.routers.obracerta-api.service=obracerta-api
      - traefik.http.services.obracerta-api.loadbalancer.server.port=3001
```

Notas:

- O `server/package-lock.json` tem de estar no repositório para o `npm ci` (gerado por `npm install` dentro de `server/`).
- `X-Forwarded-For`: o limitador usa a última entrada (a que o Traefik acrescenta). Se puser um CDN/proxy à frente, rever `ipDoPedido` em `server/src/app.ts`.
- O limitador de pedidos de código é em memória: reiniciar o serviço limpa os contadores.
- Reverter: remover o serviço `api` do compose; o site continua a funcionar (só `/entrar` deixa de enviar códigos).

### Checklist Hotmart

1. Hotmart, Ferramentas, Webhook (configuração de eventos): URL `https://obracerta.pro/api/orcamentos/compra/hotmart`, versão **2.0.0**.
2. Eventos a ativar: Compra aprovada (`PURCHASE_APPROVED`), Compra completa (`PURCHASE_COMPLETE`), Compra cancelada (`PURCHASE_CANCELED`), Compra expirada (`PURCHASE_EXPIRED`), Reembolso (`PURCHASE_REFUNDED`), Chargeback (`PURCHASE_CHARGEBACK`), Boleto impresso (`PURCHASE_BILLET_PRINTED`, usado para pagamentos pendentes) e Compra atrasada (`PURCHASE_DELAYED`). Os restantes eventos são ignorados com resposta 200. Confirmar na Hotmart qual evento é emitido quando o cliente gera a referência Multibanco; se for outro, acrescentar o nome em `EVENTOS_HOTMART` (`server/src/compras/adaptadores/hotmart.ts`).
3. O **hottok** aparece na mesma página; guardar em `HOTMART_HOTTOK`.
4. Ferramentas, Credenciais de desenvolvedor: criar credencial de **produção** e copiar `client_id`, `client_secret` e `Basic` para as variáveis acima. Para testes com a sandbox, criar uma credencial de sandbox e usar `HOTMART_SANDBOX=1`.
5. Cada evento é confirmado na API de vendas da Hotmart antes de conceder ou revogar acesso (os webhooks não são assinados). Se a API ainda não mostrar o estado, o serviço responde 503 e a Hotmart repete o envio.
6. Mapear o produto (id mostrado na página do produto na Hotmart) no SQL Editor do Supabase:

```sql
insert into public.checkout_products (platform, external_product_id, product_key)
values ('hotmart', '1234567', 'orcamento_voz')
on conflict (platform, external_product_id) do update set product_key = excluded.product_key;
```

Sem este mapeamento, a compra fica registada em `purchase_events` com `error = 'produto não mapeado'` e ninguém recebe acesso. Depois de inserir o mapeamento, reenviar o evento a partir da Hotmart (o registo não fica marcado como processado).

7. Ver eventos com erro: `select platform, event_id, type, error, received_at from public.purchase_events where processed_at is null order by received_at desc;`
   As linhas com `platform = 'interno'` são registos da própria API (`boas-vindas:<id da conta>`), não eventos da Hotmart: por processar significa que o email de boas-vindas começou e não ficou confirmado.

### Testar a rota genérica

A assinatura é `t=<unix>,v1=<hmac-sha256 hex de "<t>.<corpo>" com GENERICO_SEGREDO>`; pedidos com mais de 300 s de diferença são rejeitados.

```bash
SEGREDO='o-seu-segredo'
CORPO='{"plataforma":"n8n","event_id":"teste-1","pedido":"P-1","tipo":"teste","email":"teste@exemplo.pt","produtos":[{"id":"1"}],"data":"2026-11-30T10:00:00Z"}'
T=$(date +%s)
SIG=$(printf '%s.%s' "$T" "$CORPO" | openssl dgst -sha256 -hmac "$SEGREDO" -hex | sed 's/^.* //')
curl -i -X POST https://obracerta.pro/api/orcamentos/compra/generico \
  -H "Content-Type: application/json" \
  -H "X-Assinatura: t=$T,v1=$SIG" \
  --data "$CORPO"
```

`tipo: "teste"` só regista o evento, não concede acesso. Para uma compra real use `"aprovado"` com um `produtos[].id` que exista em `checkout_products` (plataforma igual ao campo `plataforma`).
