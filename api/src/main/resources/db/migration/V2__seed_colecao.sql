insert into products (slug, name, description, category, price_cents, art_type, color_main, color_detail) values
('camisa-bigode-fino', 'Camisa Bigode Fino', 'Camisa de botão em tricoline creme, com bigodes bordados em café no bolso. Corte reto, para usar por dentro ou por fora.', 'camisas', 18990, 'shirt', '#F5DDB2', '#4B2A1D'),
('calca-alfaiataria-rebelde', 'Calça Alfaiataria Rebelde', 'Pregas, barra italiana e cós com elástico escondido atrás. Parece de terno, veste como moletom.', 'calcas', 24990, 'pants', '#4B2A1D', '#E0752D'),
('jaqueta-oficina', 'Jaqueta Oficina', 'Sarja pesada laranja queimado, quatro bolsos e gola em veludo café. Feita para durar mais que a moda.', 'jaquetas', 38990, 'jacket', '#E0752D', '#4B2A1D'),
('bone-bigodao', 'Boné Bigodão', 'Seis gomos em sarja vermelha, bigode bordado em creme e fecho de metal.', 'acessorios', 11990, 'cap', '#A8241C', '#F5DDB2'),
('camiseta-mal-comportada', 'Camiseta Mal-Comportada', 'Algodão 30.1 penteado, estampa frontal "bem cortado, mal-comportado" em silk creme.', 'camisetas', 9990, 'tee', '#A8241C', '#F5DDB2'),
('moletom-ferrugem', 'Moletom Ferrugem', 'Moletom flanelado com capuz forrado e o logo da casa nas costas.', 'moletons', 27990, 'hoodie', '#E0752D', '#F5DDB2'),
('sobrecamisa-tijolo', 'Sobrecamisa Tijolo', 'Flanela xadrez tijolo e café, botões de pressão. Camisa no verão, casaco no inverno.', 'camisas', 22990, 'overshirt', '#A8241C', '#4B2A1D'),
('sacola-alfaiate', 'Sacola Alfaiate', 'Lona crua com alça de couro sintético café. Cabe o notebook e a marmita.', 'acessorios', 8990, 'tote', '#F5DDB2', '#A8241C');

insert into variants (product_id, size, stock, sort_order)
select p.id, s.size, s.stock, s.ord from products p
join (values
  ('camisa-bigode-fino','P',4,1),('camisa-bigode-fino','M',6,2),('camisa-bigode-fino','G',3,3),('camisa-bigode-fino','GG',0,4),
  ('calca-alfaiataria-rebelde','38',2,1),('calca-alfaiataria-rebelde','40',5,2),('calca-alfaiataria-rebelde','42',5,3),('calca-alfaiataria-rebelde','44',1,4),('calca-alfaiataria-rebelde','46',0,5),
  ('jaqueta-oficina','P',1,1),('jaqueta-oficina','M',2,2),('jaqueta-oficina','G',2,3),('jaqueta-oficina','GG',1,4),
  ('bone-bigodao','U',12,1),
  ('camiseta-mal-comportada','P',10,1),('camiseta-mal-comportada','M',14,2),('camiseta-mal-comportada','G',9,3),('camiseta-mal-comportada','GG',4,4),
  ('moletom-ferrugem','P',0,1),('moletom-ferrugem','M',3,2),('moletom-ferrugem','G',4,3),('moletom-ferrugem','GG',2,4),
  ('sobrecamisa-tijolo','P',3,1),('sobrecamisa-tijolo','M',0,2),('sobrecamisa-tijolo','G',3,3),('sobrecamisa-tijolo','GG',2,4),
  ('sacola-alfaiate','U',20,1)
) as s(slug, size, stock, ord) on s.slug = p.slug;
