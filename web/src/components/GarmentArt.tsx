import type { ArtType } from "../lib/types";

/** Bigode da marca, centrado em (0,0), com ~56px de largura. */
export const MUSTACHE =
  "M0 2C-4-4-12-6-18-1C-22 2-26 1-28-3C-28 4-20 10-10 7C-5 6-2 4 0 4C2 4 5 6 10 7C20 10 28 4 28-3C26 1 22 2 18-1C12-6 4-4 0 2Z";

const INK = "#2E1A12";

interface Props {
  type: ArtType;
  main: string;
  detail: string;
  title?: string;
  className?: string;
}

/**
 * As peças são ilustrações vetoriais desenhadas no código, no estilo flat da
 * marca. Cada produto guarda só o tipo e duas cores, então o admin cria peças
 * novas sem precisar de foto.
 */
export function GarmentArt({ type, main, detail, title, className }: Props) {
  const stroke = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <svg viewBox="0 0 200 220" className={className} role="img" aria-label={title ?? "Ilustração da peça"}>
      {title ? <title>{title}</title> : null}
      {renderGarment(type, main, detail, stroke)}
    </svg>
  );
}

type Stroke = { stroke: string; strokeWidth: number; strokeLinejoin: "round"; strokeLinecap: "round" };

const TOP_BODY = "M62 30L84 20Q100 32 116 20L138 30L174 62L154 86L140 74L140 196L60 196L60 74L46 86L26 62Z";
const LONG_BODY = "M62 30L84 20Q100 32 116 20L138 30L160 70L176 178L154 182L140 100L140 196L60 196L60 100L46 182L24 178L40 70Z";

function renderGarment(type: ArtType, main: string, detail: string, s: Stroke) {
  switch (type) {
    case "tee":
      return (
        <g>
          <path d={TOP_BODY} fill={main} {...s} />
          <path d="M84 20Q100 34 116 20" fill="none" {...s} />
          <rect x="74" y="92" width="52" height="38" rx="6" fill={detail} />
          <path d={MUSTACHE} transform="translate(100 112) scale(0.8)" fill={main} />
        </g>
      );
    case "shirt":
      return (
        <g>
          <path d={LONG_BODY} fill={main} {...s} />
          <path d="M84 20L100 46L116 20" fill={detail} {...s} />
          <path d="M100 46L100 196" fill="none" {...s} />
          {[66, 92, 118, 144, 170].map((y) => (
            <circle key={y} cx="100" cy={y} r="3.2" fill={detail} />
          ))}
          <rect x="112" y="70" width="22" height="24" rx="3" fill="none" {...s} />
          <path d={MUSTACHE} transform="translate(123 84) scale(0.32)" fill={detail} />
          <path d="M44 172L58 170M156 170L170 172" fill="none" {...s} />
        </g>
      );
    case "overshirt":
      return (
        <g>
          <defs>
            <pattern id={`xadrez-${main.slice(1)}-${detail.slice(1)}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <rect width="24" height="24" fill={main} />
              <rect width="10" height="24" fill={detail} opacity="0.45" />
              <rect width="24" height="10" fill={detail} opacity="0.45" />
            </pattern>
          </defs>
          <path d={LONG_BODY} fill={`url(#xadrez-${main.slice(1)}-${detail.slice(1)})`} {...s} />
          <path d="M84 20L100 46L116 20" fill={main} {...s} />
          <path d="M100 46L100 196" fill="none" {...s} />
          <rect x="68" y="66" width="24" height="22" rx="3" fill={main} {...s} />
          <rect x="108" y="66" width="24" height="22" rx="3" fill={main} {...s} />
        </g>
      );
    case "hoodie":
      return (
        <g>
          <path d={LONG_BODY} fill={main} {...s} />
          <path d="M76 30Q100 -6 124 30Q112 54 100 54Q88 54 76 30Z" fill={detail} {...s} />
          <path d="M92 54L90 84M108 54L110 84" fill="none" {...s} />
          <path d="M70 136L130 136L138 176L62 176Z" fill={main} {...s} />
          <path d={MUSTACHE} transform="translate(100 110) scale(0.7)" fill={detail} />
        </g>
      );
    case "jacket":
      return (
        <g>
          <path d={LONG_BODY} fill={main} {...s} />
          <path d="M84 20L72 56L100 70L128 56L116 20Q100 30 84 20Z" fill={detail} {...s} />
          <path d="M100 70L100 196" fill="none" {...s} />
          <rect x="68" y="88" width="24" height="22" rx="3" fill="none" {...s} />
          <rect x="108" y="88" width="24" height="22" rx="3" fill="none" {...s} />
          <rect x="66" y="136" width="28" height="30" rx="3" fill="none" {...s} />
          <rect x="106" y="136" width="28" height="30" rx="3" fill="none" {...s} />
          <path d="M60 186L140 186" fill="none" {...s} />
          <rect x="24" y="170" width="22" height="10" fill={detail} transform="rotate(5 35 175)" />
          <rect x="154" y="170" width="22" height="10" fill={detail} transform="rotate(-5 165 175)" />
        </g>
      );
    case "pants":
      return (
        <g>
          <path d="M58 22L142 22L152 204L110 204L100 84L90 204L48 204Z" fill={main} {...s} />
          <rect x="58" y="22" width="84" height="16" fill={detail} {...s} />
          <path d="M78 40L82 120M122 40L118 120" fill="none" {...s} opacity="0.6" />
          <path d="M100 38L100 84" fill="none" {...s} />
          <path d="M50 192L88 192M112 192L150 192" fill="none" {...s} />
        </g>
      );
    case "cap":
      return (
        <g>
          <path d="M40 128Q40 52 104 52Q164 52 166 128Z" fill={main} {...s} />
          <path d="M104 52L104 128M72 60Q64 90 66 128M136 60Q146 90 144 128" fill="none" {...s} opacity="0.55" />
          <circle cx="104" cy="52" r="6" fill={detail} {...s} />
          <path d="M150 122Q196 122 194 140Q160 148 120 134Z" fill={main} {...s} />
          <path d="M40 128L166 128" fill="none" {...s} />
          <path d={MUSTACHE} transform="translate(98 100) scale(0.9)" fill={detail} />
        </g>
      );
    case "tote":
      return (
        <g>
          <path d="M70 70Q70 22 100 22Q130 22 130 70" fill="none" stroke={detail} strokeWidth="9" strokeLinecap="round" />
          <path d="M70 70Q70 22 100 22Q130 22 130 70" fill="none" {...s} strokeWidth={2} />
          <path d="M44 66L156 66L168 200L32 200Z" fill={main} {...s} />
          <path d="M44 88L156 88" fill="none" {...s} opacity="0.5" />
          <path d={MUSTACHE} transform="translate(100 140) scale(1.4)" fill={detail} />
          <text x="100" y="180" textAnchor="middle" fontFamily="Archivo, Arial Black, sans-serif" fontWeight="900" fontSize="14" fill={detail}>
            FERRUGEM
          </text>
        </g>
      );
  }
}

/** Fundo das miniaturas: o mesmo cinza quente das fotos de estúdio, para desenho e foto conviverem. */
const STUDIO = "#E6E3DE";
const STUDIO_DARK = "#D6D1C9";

export function backdropFor(main: string, detail: string): string {
  const light = [main, detail].some((c) => c.toUpperCase() === "#F5DDB2" || c.toUpperCase() === "#E8DCC4");
  return light ? STUDIO_DARK : STUDIO;
}
