# Ferrugem · bem cortado, mal-comportado

Loja de moda full stack de uma marca fictícia: catálogo com filtros, página de produto com tamanhos, sacola, login, checkout simulado e painel de administração com estoque por tamanho.

**React + TypeScript** no front, **Spring Boot 4 + PostgreSQL** na API, **Docker Compose** para subir tudo e **GitHub Actions** rodando 34 testes a cada push.

> Projeto de portfólio de Vinícius Balbino. Marca, produtos e pedidos são fictícios; nenhum pagamento é real.

![Coleção](docs/img/colecao.png)

![Página de produto com tamanhos e esgotado](docs/img/produto.png)

## O que dá para fazer

| Quem | O quê |
|---|---|
| Visitante | Ver a coleção, filtrar por categoria, tamanho e preço, ordenar, abrir a peça |
| Cliente | Criar conta, escolher tamanho, montar a sacola, finalizar o pedido e ver o histórico |
| Admin | Ajustar estoque por tamanho, tirar peça da loja, criar peça nova (com prévia do desenho) e ver todos os pedidos |

## Rodar com Docker

```bash
docker compose up --build
```

- Loja: http://localhost:8081
- API: http://localhost:8080/api/products
- Admin de demonstração: `admin@ferrugem.dev` / `ferrugem-admin` (definido por variável de ambiente no `docker-compose.yml`; troque fora da sua máquina)

## Rodar em modo desenvolvimento

```bash
docker compose up -d db                      # só o PostgreSQL
cd api && ADMIN_EMAIL=admin@ferrugem.dev ADMIN_PASSWORD=ferrugem-admin ./mvnw spring-boot:run
cd web && npm install && npm run dev         # http://localhost:5173 (o Vite repassa /api para a 8080)
```

## Arquitetura

```
web (React, Vite)  ──/api──▶  api (Spring Boot)  ──JPA──▶  PostgreSQL
  Nginx no Docker              JWT HS256, Flyway             tabelas: products, variants,
                               ProblemDetail                 users, cart_items, orders, order_items
```

```
api/src/main/java/dev/balbino/ferrugem/
  catalog/   produtos, tamanhos e filtros
  auth/      cadastro, login, JWT, regras de acesso
  cart/      sacola por usuário
  orders/    checkout transacional e histórico
  admin/     cadastro de peça e estoque (ROLE_ADMIN)
  common/    erros no formato RFC 9457
web/src/
  pages/     Coleção, Produto, Sacola, Entrar, Pedidos, Admin
  components/GarmentArt (peças desenhadas em SVG), ProductCard, Layout
  lib/       cliente da API, sessão, formatação
```

## Regras de negócio
1. Preço em centavos (inteiro), nunca `double`.
2. Estoque por tamanho; tamanho esgotado não entra na sacola.
3. Checkout numa transação: baixa estoque, copia o preço para o pedido e esvazia a sacola.
4. Duas compras simultâneas da última peça: uma passa, a outra recebe 409 (trava otimista com `@Version`).
5. O dono da sacola vem do token, nunca do corpo da requisição.

## Testes

```bash
cd api && ./mvnw verify   # 14 testes de integração (MockMvc + H2 em modo PostgreSQL + Flyway)
cd web && npm test        # 20 testes (Vitest + Testing Library)
```

## Documentos
- [PRD](docs/PRD.md): problema, escopo e critérios de pronto
- [Como explicar o projeto](docs/ENTREVISTA.md): decisões e perguntas de entrevista
- [Fotos geradas por IA](docs/FOTOS.md): prompts em grade 2×2 e `npm run fotos`, que corta as grades e liga as fotos no site (sem foto, o site usa os desenhos SVG)

## Próximos passos
Token em cookie `HttpOnly`, paginação, E2E com Playwright no CI, pagamento em sandbox e deploy público.

---
Feito com ajuda do Claude (Anthropic) como par de programação.
