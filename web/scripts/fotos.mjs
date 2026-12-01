// Corta as grades 2x2 geradas por IA em fotos individuais e monta o manifest.
// Uso: coloque os PNG/JPG em web/fotos-brutas/ com os nomes de docs/FOTOS.md e rode `npm run fotos`.
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { extname, join, basename } from "node:path";
import sharp from "sharp";

const RAW = "fotos-brutas";
const OUT = join("public", "fotos");
const SIZE = 1000; // lado final de cada foto (px)
const INSET = 0.015; // corta 1,5% de cada lado do quadro para sumir com a linha branca entre os quadros

// Ordem dos quadros: superior esquerdo, superior direito, inferior esquerdo, inferior direito
const CATALOGO = {
  "catalogo-1": ["camisa-bigode-fino", "calca-alfaiataria-rebelde", "jaqueta-oficina", "bone-bigodao"],
  "catalogo-2": ["camiseta-mal-comportada", "moletom-ferrugem", "sobrecamisa-tijolo", "sacola-alfaiate"],
};
const SLUGS = Object.values(CATALOGO).flat();

// Quando o gerador escreve o nome da peça no alto do quadro, cortamos essa faixa (fração da altura).
const LABEL_TOP = { "catalogo-1": 0.15 };

/** Faixas (início, fim) de colunas ou linhas quase brancas: as margens e a linha entre os quadros. */
function whiteRuns(values, limit = 246) {
  const runs = [];
  let start = -1;
  values.forEach((v, i) => {
    if (v > limit && start < 0) start = i;
    if ((v <= limit || i === values.length - 1) && start >= 0) {
      runs.push([start, v > limit ? i : i - 1]);
      start = -1;
    }
  });
  return runs;
}

/** Os dois intervalos de conteúdo entre as faixas brancas; se não der para achar, divide ao meio. */
function spans(values, size) {
  const runs = whiteRuns(values).filter(([a, b]) => b - a >= 3);
  const edges = [0, ...runs.flatMap(([a, b]) => [a, b + 1]), size];
  const parts = [];
  for (let i = 0; i < edges.length; i += 2) if (edges[i + 1] - edges[i] > size * 0.25) parts.push([edges[i], edges[i + 1]]);
  if (parts.length === 2) return parts;
  const half = Math.floor(size / 2);
  const d = Math.round(half * INSET);
  return [[d, half - d], [half + d, size - d]];
}

async function cells(file) {
  const { data, info } = await sharp(file).greyscale().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const cols = Array.from({ length: W }, (_, x) => { let s = 0; for (let y = 0; y < H; y++) s += data[y * W + x]; return s / H; });
  const rows = Array.from({ length: H }, (_, y) => { let s = 0; for (let x = 0; x < W; x++) s += data[y * W + x]; return s / W; });
  const [xs, ys] = [spans(cols, W), spans(rows, H)];
  const pad = 3; // alguns pixels para dentro, para não sobrar fio branco
  return [0, 1, 2, 3].map((i) => {
    const [x0, x1] = xs[i % 2];
    const [y0, y1] = ys[Math.floor(i / 2)];
    return { left: x0 + pad, top: y0 + pad, width: x1 - x0 - pad * 2, height: y1 - y0 - pad * 2 };
  });
}

async function save(file, region, target, { square = true, labelTop = 0 } = {}) {
  mkdirSync(join(target, ".."), { recursive: true });
  let r = region;
  let buffer;
  if (labelTop > 0) {
    // tira a faixa do texto e completa com a cor do fundo do próprio quadro, para continuar quadrado
    const cut = Math.round(r.height * labelTop);
    r = { ...r, top: r.top + cut, height: r.height - cut };
    const { data } = await sharp(file).extract({ left: r.left + 4, top: r.top + r.height - 8, width: 4, height: 4 }).raw().toBuffer({ resolveWithObject: true });
    const background = { r: data[0], g: data[1], b: data[2] };
    const extra = r.width - r.height;
    buffer = await sharp(file).extract(r).extend({ top: Math.floor(extra / 2), bottom: Math.ceil(extra / 2), background }).toBuffer();
  } else {
    buffer = await sharp(file).extract(r).toBuffer();
  }
  // Cada quadro de uma grade 1024 tem ~485 px. Ampliar demais só cria borrão: no máximo 1,6x,
  // com filtro lanczos3 e uma nitidez leve para recuperar a textura do tecido.
  const meta = await sharp(buffer).metadata();
  const side = Math.min(SIZE, Math.round(Math.min(meta.width, meta.height) * 1.6));
  let pipe = sharp(buffer);
  pipe = square
    ? pipe.resize(side, side, { fit: "cover", kernel: "lanczos3" })
    : pipe.resize({ width: Math.min(Math.round(meta.width * 1.6), 1400), kernel: "lanczos3" });
  await pipe.sharpen({ sigma: 0.7, m1: 0.6, m2: 2 }).webp({ quality: 92, smartSubsample: true, effort: 5 }).toFile(target);
}

/** Foto de campanha avulsa (não é grade): vai inteira, em alta, para o topo da home. */
async function saveHero(file, target) {
  mkdirSync(join(target, ".."), { recursive: true });
  await sharp(file)
    .resize({ width: 2400, withoutEnlargement: true, kernel: "lanczos3" })
    .sharpen({ sigma: 0.5 })
    .webp({ quality: 90, smartSubsample: true, effort: 5 })
    .toFile(target);
}

async function main() {
  if (!existsSync(RAW)) {
    console.error(`Crie a pasta web/${RAW} e coloque as imagens geradas nela.`);
    process.exit(1);
  }
  const files = readdirSync(RAW).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
  if (!files.length) {
    console.error(`Nenhuma imagem em web/${RAW}.`);
    process.exit(1);
  }
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });

  const manifest = { produtos: {}, campanha: [], hero: null };
  const done = [];

  for (const f of files) {
    const name = basename(f, extname(f)).toLowerCase();
    const path = join(RAW, f);
    if (name === "hero") {
      await saveHero(path, join(OUT, "campanha", "hero.webp"));
      manifest.hero = "/fotos/campanha/hero.webp";
      done.push(`${f}: foto principal da home em alta`);
      continue;
    }
    const regions = await cells(path);

    if (CATALOGO[name]) {
      // foto 1 de cada produto: a peça de frente
      for (const [i, slug] of CATALOGO[name].entries()) {
        await save(path, regions[i], join(OUT, slug, "1.webp"), { labelTop: LABEL_TOP[name] ?? 0 });
        (manifest.produtos[slug] ??= [])[0] = `/fotos/${slug}/1.webp`;
      }
      done.push(`${f}: 4 fotos de frente`);
    } else if (name === "campanha") {
      for (const i of [0, 1, 2, 3]) {
        await save(path, regions[i], join(OUT, "campanha", `${i + 1}.webp`), { square: false });
        manifest.campanha.push(`/fotos/campanha/${i + 1}.webp`);
      }
      done.push(`${f}: 4 fotos de campanha`);
    } else if (SLUGS.includes(name)) {
      // fotos 2 a 5: costas, detalhe, no corpo, cenário
      for (const i of [0, 1, 2, 3]) {
        await save(path, regions[i], join(OUT, name, `${i + 2}.webp`));
        (manifest.produtos[name] ??= [])[i + 1] = `/fotos/${name}/${i + 2}.webp`;
      }
      done.push(`${f}: 4 fotos extras de ${name}`);
    } else {
      console.warn(`Ignorado (nome não reconhecido): ${f}`);
    }
  }

  for (const slug of Object.keys(manifest.produtos)) {
    manifest.produtos[slug] = manifest.produtos[slug].filter(Boolean);
  }
  writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(done.join("\n"));
  console.log(`\nManifest com ${Object.keys(manifest.produtos).length} produtos e ${manifest.campanha.length} fotos de campanha.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
