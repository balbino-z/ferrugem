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

async function cells(file) {
  const img = sharp(file);
  const { width, height } = await img.metadata();
  const w = Math.floor(width / 2);
  const h = Math.floor(height / 2);
  const dx = Math.round(w * INSET);
  const dy = Math.round(h * INSET);
  return [0, 1, 2, 3].map((i) => ({
    left: (i % 2) * w + dx,
    top: Math.floor(i / 2) * h + dy,
    width: w - dx * 2,
    height: h - dy * 2,
  }));
}

async function save(file, region, target, square = true) {
  mkdirSync(join(target, ".."), { recursive: true });
  let pipe = sharp(file).extract(region);
  pipe = square ? pipe.resize(SIZE, SIZE, { fit: "cover" }) : pipe.resize({ width: SIZE * 1.4, withoutEnlargement: true });
  await pipe.webp({ quality: 84 }).toFile(target);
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

  const manifest = { produtos: {}, campanha: [] };
  const done = [];

  for (const f of files) {
    const name = basename(f, extname(f)).toLowerCase();
    const path = join(RAW, f);
    const regions = await cells(path);

    if (CATALOGO[name]) {
      // foto 1 de cada produto: a peça de frente
      for (const [i, slug] of CATALOGO[name].entries()) {
        await save(path, regions[i], join(OUT, slug, "1.webp"));
        (manifest.produtos[slug] ??= [])[0] = `/fotos/${slug}/1.webp`;
      }
      done.push(`${f}: 4 fotos de frente`);
    } else if (name === "campanha") {
      for (const i of [0, 1, 2, 3]) {
        await save(path, regions[i], join(OUT, "campanha", `${i + 1}.webp`), false);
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
