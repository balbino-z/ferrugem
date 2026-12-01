# Fotos da Ferrugem: prompts para gerar com IA

Referência de estética: sites de streetwear brasileiro premium como a Take-Off. Peça recortada sobre fundo neutro, galeria com costas, detalhe, a peça vestida e uma foto em cenário urbano. Nada de fundo colorido nem cara de banco de imagem.

## Como economizar mensagens

Cada prompt pede **uma grade 2×2, ou seja, 4 fotos numa imagem só**. O script `npm run fotos` corta a grade e liga tudo no site.

| Ordem | Arquivo para salvar | O que rende | Necessário? |
|---|---|---|---|
| 1 | `catalogo-1.png` | Foto de frente de 4 peças | **Sim**: com 1 e 2, a vitrine inteira já tem foto |
| 2 | `catalogo-2.png` | Foto de frente das outras 4 | **Sim** |
| 3 | `campanha.png` | Foto principal da home e 3 do lookbook | Muito recomendado |
| 4 a 11 | `<nome-da-peça>.png` | Costas, detalhe, vestida e cenário de uma peça | Opcional, uma por mensagem, quando der |

Se o limite acabar no meio, tudo bem: onde não houver foto, o site mostra o desenho.

**Dicas para sair consistente:**
- Gere as 3 primeiras **na mesma conversa**. Se o gerador deixar, mande antes o "Bloco de estilo" sozinho e diga "use esse estilo em tudo que eu pedir".
- Peça **quadrado (1:1) e a maior resolução** disponível.
- Se a grade vier com quadros de tamanhos diferentes, responda uma vez só: "redo with four exactly equal square panels".
- Salve os arquivos em `C:\Users\balbi\git\ferrugem\web\fotos-brutas\`, com o nome exato da tabela.

---

## Bloco de estilo (vai no começo de todos os prompts)

```text
STYLE: premium Brazilian streetwear brand "FERRUGEM" — tailoring craftsmanship with a street attitude. Photorealistic e-commerce photography, shot on a medium-format camera, 85mm, crisp fabric texture, true-to-life color, subtle film grain. Soft, even studio light with a gentle shadow under the garment. Seamless light warm-grey background (#E6E3DE), identical in every panel. Brand details that appear on garments: a small woven black label with the word FERRUGEM in white capital letters, and a small embroidered handlebar mustache. No other logos, no watermarks, no text overlays.
LAYOUT: one square image divided into a 2x2 grid of four exactly equal square panels, separated by thin white gutters. Each panel is a separate photo; keep the same background, light and scale across panels.
```

---

## 1. `catalogo-1.png`: frente de 4 peças

```text
[cole o BLOCO DE ESTILO]
Each panel shows ONE garment on an invisible ghost mannequin, front view, centered, filling 80% of the panel, same camera height and scale:
TOP-LEFT: "Camisa Bigode Fino" — boxy oversized cream (#F2E6D0) cotton poplin button-up shirt, dropped shoulders, dark-brown corozo buttons, contrast coffee-brown topstitching, one chest pocket with a tiny coffee-brown embroidered handlebar mustache, small black FERRUGEM woven label at the hem side seam.
TOP-RIGHT: "Calça Alfaiataria Rebelde" — wide baggy tailored trousers in coffee-brown (#4B2A1D) wool-blend, double front pleats, sharp crease, side waist adjusters with metal buckles, slightly pooled hem over the floor, burnt-orange inner waistband tape peeking at the top.
BOTTOM-LEFT: "Jaqueta Oficina" — heavy rust-orange (#C4581F) washed canvas work jacket, boxy cropped fit, four patch pockets with triple stitching, copper rivets, coffee-brown corduroy collar, metal shank buttons, faint sun-faded wash on the seams.
BOTTOM-RIGHT: "Boné Bigodão" — washed brick-red (#A8241C) cotton twill six-panel cap, curved brim with visible stitching rows, cream 3D puff-embroidered handlebar mustache on the front, brown leather back strap with brass buckle; three-quarter view.
```

## 2. `catalogo-2.png`: frente das outras 4

```text
[cole o BLOCO DE ESTILO]
Each panel shows ONE garment on an invisible ghost mannequin (or standing product shot for the bag), front view, centered, filling 80% of the panel, same scale as a catalog:
TOP-LEFT: "Camiseta Mal-Comportada" — heavyweight 300gsm brick-red (#A8241C) boxy t-shirt, thick ribbed collar, slightly vintage wash, cream puff-print handlebar mustache centered on the chest, small black FERRUGEM woven label at the hem.
TOP-RIGHT: "Moletom Ferrugem" — heavyweight double-layer hoodie in faded rust-orange (#C4581F) fleece, cream-lined hood, kangaroo pocket, cream tonal embroidered mustache on the chest, slightly oversized fit, ribbed cuffs.
BOTTOM-LEFT: "Sobrecamisa Tijolo" — brushed cotton flannel overshirt in a brick-red and coffee-brown plaid, quilted coffee-brown lining visible at the open front, two flap chest pockets, metal snap buttons, boxy fit.
BOTTOM-RIGHT: "Sacola Alfaiate" — heavy raw natural canvas tote (#E8DCC4), coffee-brown leather handles fixed with copper rivets, brick-red printed handlebar mustache in the center, standing upright, slightly full.
```

## 3. `campanha.png`: home e lookbook

```text
[cole o BLOCO DE ESTILO, mas TROQUE a parte do fundo por: "Background: real urban locations, no studio."]
Editorial campaign, same two models across panels (a young Brazilian man and a young Brazilian woman, natural look, faces partly turned away or cropped at the eyes), warm late-afternoon light, 35mm film look:
TOP-LEFT (main campaign shot): both models full body in front of a weathered rust-colored corrugated metal workshop door; he wears the rust-orange canvas work jacket over the cream poplin shirt with the coffee-brown baggy pleated trousers; she wears the brick-red plaid flannel overshirt open over the brick-red boxy tee and the brick-red cap.
TOP-RIGHT: close-up of hands adjusting the brass buckle on the side of the coffee-brown pleated trousers, cream shirt tucked in.
BOTTOM-LEFT: the woman sitting on concrete steps in the faded rust-orange hoodie, canvas tote with leather handles beside her, São Paulo downtown building in the background.
BOTTOM-RIGHT: the man walking past a cream-painted brick wall, cap low, shirt sleeves rolled, motion blur on the background.
```

## 4 a 11. Galeria de cada peça (uma mensagem por peça)

Use este molde e troque só a linha **PEÇA** pela descrição de 1 ou 2 acima. Salve com o nome do arquivo indicado.

```text
[cole o BLOCO DE ESTILO]
PEÇA: [cole aqui a descrição completa da peça]
TOP-LEFT: the same garment, back view on the invisible ghost mannequin, same scale as a front catalog shot.
TOP-RIGHT: extreme close-up macro of the fabric and construction details (stitching, buttons/rivets, the small FERRUGEM woven label and the embroidered mustache), shallow depth of field.
BOTTOM-LEFT: the garment worn by a model, three-quarter body, studio, same grey background, face cropped at the nose, natural relaxed pose, styled with neutral basics.
BOTTOM-RIGHT: the same model wearing it outdoors in a gritty urban setting (concrete, rusty metal, industrial elevator or parking garage), warm natural light, editorial street-style framing.
```

| Arquivo | Peça |
|---|---|
| `jaqueta-oficina.png` | Jaqueta Oficina (comece por esta, é a peça mais forte) |
| `calca-alfaiataria-rebelde.png` | Calça Alfaiataria Rebelde |
| `camisa-bigode-fino.png` | Camisa Bigode Fino |
| `moletom-ferrugem.png` | Moletom Ferrugem |
| `sobrecamisa-tijolo.png` | Sobrecamisa Tijolo |
| `camiseta-mal-comportada.png` | Camiseta Mal-Comportada |
| `bone-bigodao.png` | Boné Bigodão (para a foto vestida, troque "three-quarter body" por "head and shoulders") |
| `sacola-alfaiate.png` | Sacola Alfaiate (para a foto vestida, troque por "carried on the shoulder by a model") |

---

## Depois de gerar

```bash
cd web
npm run fotos     # corta as grades e cria public/fotos/manifest.json
```

O site lê o `manifest.json`: a foto 1 vira o card da vitrine, a foto 4 (a peça vestida) aparece quando o mouse passa no card, e a página do produto mostra a galeria inteira.

**Honestidade:** as fotos são geradas por IA e as peças não existem. O rodapé do site e o README dizem isso.

## Qualidade

Cada quadro de uma grade 1024×1024 tem só ~485 px. Isso basta para os cards e a galeria, mas não para a foto do topo da home, que ocupa a tela inteira. Por isso a foto principal é gerada **sozinha**, horizontal (16:9), e salva como `hero.jpg`. O script usa essa foto inteira, sem cortar, até 2400 px. Nos quadros, ele amplia no máximo 1,6x, com filtro lanczos3 e uma nitidez leve.
