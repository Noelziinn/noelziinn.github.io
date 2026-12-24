# Backend do contador de visitas

Cloudflare Worker + D1: registra cada acesso ao portfólio, mostra o total no hero e oferece um painel privado em `/admin` com a lista de visitas.

## Já implantado (conta do NoelZiinn)

- **Worker:** `noelziinn-visitas` → `https://noelziinn-visitas.atanaellp13.workers.dev`
- **Painel privado:** `https://noelziinn-visitas.atanaellp13.workers.dev/admin`
- **Banco D1:** `portfolio-visits` (`f9c0dfbd-39d6-412a-a553-1ecc90e74048`)
- **Senha do painel:** secret `ADMIN_KEY` do Worker (não está neste repositório)
- **Token de API usado no deploy:** `portfolio-visitas-wrangler` (guardado no Cloudflare, não neste repositório)

O campo `data-api` em `index.html` já aponta para a URL do Worker. Para atualizar o código do Worker após editar `api/worker.js`:

```bash
cd api
npx wrangler deploy
```

## O que é registrado

| Campo | Origem |
|---|---|
| Data/hora | servidor (`Date.now()`), exibida em BRT |
| IP mascarado | `177.92.***.***` (ou primeiros grupos do IPv6) |
| Hash do IP | SHA-256 com salt, para diferenciar visitantes sem guardar o IP cru |
| País | header `CF-IPCountry` |
| Navegador / SO / aparelho | `User-Agent` |
| Origem | `Referer` (domínio + caminho; link do próprio site vira "Direto") |
| ID do visitante | UUID aleatório gerado no `localStorage`, usado para deduplicar recarregamentos (30 min) |

Não são coletados nome, e-mail, localização precisa nem cookies de rastreamento. Bots e previews de link são ignorados. Os registros são apagados após **180 dias**.

## Setup (uma vez)

Pré-requisito: conta Cloudflare (plano free, sem cartão) e Node.js 18+.

### 1. Login e banco D1

```bash
cd api
npx wrangler login
npx wrangler d1 create portfolio-visits
```

O comando devolve um `database_id`. Cole ele em `api/wrangler.toml` no campo `database_id`.

### 2. Criar a tabela

```bash
npx wrangler d1 execute portfolio-visits --remote --file=schema.sql
```

### 3. Definir a senha do painel

```bash
npx wrangler secret put ADMIN_KEY
```

Use uma senha forte. Ela **nunca** entra no repositório.

Opcional: `npx wrangler secret put IP_SALT` (se não definido, o próprio `ADMIN_KEY` é usado como salt do hash de IP).

### 4. Publicar o Worker

```bash
npx wrangler deploy
```

Anote a URL gerada, algo como `https://noelziinn-visitas.<seu-subdomínio>.workers.dev`.

### 5. Ligar ao portfólio

Em `index.html`, preencha o atributo `data-api` do elemento `[data-visit-counter]`:

```html
<div class="hero-stat-visits" data-visit-counter data-api="https://noelziinn-visitas.SEU-SUBDOMINIO.workers.dev">
```

Depois dê push no GitHub. O CORS do Worker já aceita `https://noelziinn.github.io` e `localhost`.

### 6. Acessar o painel

Abra `https://noelziinn-visitas.<seu-subdomínio>.workers.dev/admin` e entre com a `ADMIN_KEY`. Lá dá para filtrar por busca/país/data, paginar, atualizar automaticamente e exportar CSV. A sessão expira em 12 horas.

## Rotas

| Rota | Uso |
|---|---|
| `POST /api/visit` | chamada por `script.js` ao abrir o site |
| `GET /api/stats` | `{ total, online, last24h }` |
| `GET /admin` | painel privado (HTML) |
| `POST /api/admin/login` | valida senha e define cookie de sessão |
| `POST /api/admin/logout` | encerra sessão |
| `GET /api/admin/visits` | lista paginada/filtrada (autenticado) |
| `GET /api/admin/export` | CSV da lista filtrada (autenticado) |

## Testar localmente

Com o D1 configurado no `wrangler.toml`:

```bash
npx wrangler d1 execute portfolio-visits --local --file=schema.sql
npx wrangler secret put ADMIN_KEY   # pede o valor, usa --local se quiser isolar
npx wrangler dev
```

Em `index.html`, use `data-api="http://localhost:8787"` para testar, e depois volta para a URL do Worker.
