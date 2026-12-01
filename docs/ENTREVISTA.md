# Como explicar a Ferrugem numa entrevista

> Leia em voz alta até conseguir contar sem olhar. Se alguma parte não fizer sentido, abra o arquivo citado e leia o código: você precisa saber explicar cada linha que está no seu GitHub.
>
> **Sobre IA:** o projeto foi feito com ajuda do Claude (Anthropic). Se perguntarem, diga a verdade: "usei IA como par de programação; as decisões, a revisão e a explicação são minhas". Isso só vale se for verdade, então estude este guia.

## O pitch de 30 segundos

"A Ferrugem é uma loja de roupa full stack que eu criei do zero, com uma marca fictícia. O front é em React com TypeScript, e a API em Spring Boot com PostgreSQL. Tem catálogo com filtros, carrinho, login com JWT, painel de administração com estoque por tamanho e um checkout simulado. A parte que eu mais gosto de explicar é o estoque: se duas pessoas tentam comprar a última peça ao mesmo tempo, só uma consegue, e o banco não fica inconsistente. Tem 34 testes automatizados, Docker Compose e CI no GitHub Actions."

## O caminho de uma compra, ponta a ponta

1. **Coleção** (`web/src/pages/Colecao.tsx`): os filtros ficam na URL (`?categoria=camisas&ate=20000`). O React lê a URL, chama `GET /api/products` e desenha os cards.
2. **API do catálogo** (`api/.../catalog/CatalogService.java`): busca os produtos ativos com os tamanhos numa consulta só (`join fetch`, sem N+1), filtra e ordena. Devolve um `ProductView` (record), nunca a entidade JPA.
3. **Login** (`auth/AuthService.java`): a senha é comparada com o hash BCrypt. Se bater, a API assina um JWT com HS256 contendo o id do usuário (`sub`) e o papel (`roles`).
4. **Sacola** (`cart/CartService.java`): o id do usuário vem **do token**, nunca do corpo da requisição. Assim ninguém mexe no carrinho de outra pessoa. A API recusa (409) quantidade maior que o estoque.
5. **Checkout** (`orders/OrderService.java`): numa transação só, baixa o estoque de cada tamanho, copia nome e preço para o pedido e esvazia o carrinho. Se algo falha, o banco desfaz tudo.
6. **Admin** (`admin/AdminProductController.java`): rotas `/api/admin/**` exigem `ROLE_ADMIN`, configurado em `SecurityConfig.java`.

## Decisões que vale a pena defender

| Decisão | Por quê |
|---|---|
| Preço em centavos (`int`) | `double` erra em dinheiro (0,1 + 0,2 ≠ 0,3). Só o front transforma em "R$ 189,90" |
| Estoque por tamanho (tabela `variants`) | A camisa M pode acabar e a G não |
| `@Version` na variante | Trava otimista: duas compras simultâneas da última peça não passam as duas |
| Preço copiado no `order_items` | O histórico do pedido não muda se o preço do produto mudar depois |
| Flyway | O banco é versionado como o código. `ddl-auto=validate` garante que entidade e tabela batem |
| JWT sem sessão | A API não guarda estado; escala horizontalmente. Contraponto: logout real exigiria lista de bloqueio |
| Admin criado por variável de ambiente | Nenhuma senha fica commitada no repositório |
| ProblemDetail (RFC 9457) | Todo erro tem o mesmo formato; o front mostra `detail` direto |
| Peças em SVG | Sem fotos para hospedar; o admin cria uma peça nova só escolhendo desenho e cores |
| Filtro em memória | Com dezenas de produtos é mais simples. Com milhares, eu desceria para o banco com Specification e paginação |

## As 3 perguntas que mais vão aparecer

**1. "Como você garante que não vende a mesma peça duas vezes?"**
A variante tem uma coluna `version` (`@Version`). Quando duas transações leem estoque 1 e tentam gravar 0, a segunda encontra a versão já alterada e o Hibernate lança `ObjectOptimisticLockingFailureException`. Eu transformo isso num 409 com uma mensagem clara, e a transação inteira volta atrás. Tem teste disso: `CheckoutApiTest.quandoOutroClienteLevaAUltimaPecaOPedidoFalhaSemGravarNada`.

**2. "Como funciona a autenticação?"**
No login, a API confere a senha com BCrypt e devolve um JWT assinado com HMAC-SHA256, válido por 2 horas. O front guarda o token e manda no cabeçalho `Authorization: Bearer`. O Spring Security valida a assinatura em toda requisição e converte a claim `roles` em `ROLE_ADMIN` ou `ROLE_CUSTOMER`. A mensagem de erro é a mesma para e-mail inexistente e senha errada, para não revelar quem tem conta.

**3. "O que você melhoraria?"**
Respostas honestas: (a) guardar o token num cookie `HttpOnly` em vez do `localStorage`, para reduzir o risco de XSS; (b) paginação no catálogo; (c) testes E2E com Playwright no CI; (d) pagamento real com um gateway em modo sandbox; (e) observabilidade (logs estruturados e métricas do Actuator num Grafana).

## Perguntas de aquecimento
- *Por que record para DTO?* Imutável, sem boilerplate, e separa o que sai na API do que está no banco.
- *Por que `open-in-view=false`?* Para não fazer consulta escondida durante a serialização do JSON; tudo o que a resposta precisa é carregado no serviço.
- *Por que H2 nos testes?* Roda em memória, rápido, no modo PostgreSQL e com as mesmas migrações do Flyway. Melhoria: Testcontainers com PostgreSQL de verdade.
