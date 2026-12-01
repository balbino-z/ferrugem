# PRD: Ferrugem, loja de moda full stack

> Projeto de portfólio de Vinícius Balbino. Marca fictícia, produtos fictícios, **sem pagamento real**.

## Problema
Recrutadores de vagas full stack júnior querem ver, num projeto só, interface bem feita, API com regras de negócio, autenticação, banco relacional, testes e entrega automatizada. Os projetos atuais mostram partes disso separadas.

## Proposta
A Ferrugem é uma marca de streetwear com pegada de alfaiataria ("Bem cortado, mal-comportado"). O site permite:

| Quem | Faz o quê |
|---|---|
| Visitante | Vê a coleção, filtra por categoria, tamanho e preço, ordena e abre a página do produto |
| Cliente | Cria conta, entra, escolhe tamanho, monta o carrinho, finaliza o pedido (simulado) e vê seus pedidos |
| Administrador | Cadastra e edita produtos, ajusta estoque por tamanho e vê todos os pedidos |

## Regras de negócio
1. Preço guardado em **centavos** (inteiro), nunca em ponto flutuante.
2. Estoque é **por tamanho** (variante). Tamanho sem estoque aparece como esgotado e não entra no carrinho.
3. O carrinho não pode ter quantidade maior que o estoque disponível.
4. Finalizar o pedido baixa o estoque **na mesma transação**. Se outra compra levou a última peça, o pedido falha com 409 e nada é gravado (trava otimista com `@Version`).
5. O preço do item é copiado para o pedido no momento da compra (o histórico não muda se o preço mudar depois).
6. Rotas `/api/admin/**` só para o papel `ADMIN`.

## Fora do escopo
Pagamento real, frete, e-mail, cupom, upload de fotos (as peças são ilustrações em SVG geradas pelo front, no estilo flat da marca).

## Critérios de pronto
- [ ] API Spring Boot com Flyway, PostgreSQL, JWT e testes de integração
- [ ] Front React + TypeScript responsivo, navegável por teclado, com testes unitários
- [ ] `docker compose up` sobe banco, API e site
- [ ] CI no GitHub Actions rodando os testes do back e do front
- [ ] README com prints, arquitetura e como rodar
- [ ] `docs/ENTREVISTA.md`: como explicar cada parte + perguntas de entrevista

## Stack
Java 17 · Spring Boot 4 · Spring Security (JWT HS256) · Spring Data JPA · Flyway · PostgreSQL 16 · React 18 · TypeScript · Vite · React Router · Vitest · Docker Compose · GitHub Actions
