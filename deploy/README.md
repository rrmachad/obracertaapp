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
