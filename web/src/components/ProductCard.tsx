import { Link } from "react-router-dom";
import { formatPrice } from "../lib/format";
import type { Product } from "../lib/types";
import { GarmentArt } from "./GarmentArt";

/** Foto 1 = peça de frente; foto 4 = peça vestida, mostrada quando o mouse passa no card. */
export function ProductCard({ product, photos = [] }: { product: Product; photos?: string[] }) {
  // selo só quando a peça inteira está acabando, não quando um tamanho está
  const lowStock = !product.soldOut && product.variants.reduce((sum, v) => sum + v.stock, 0) <= 4;
  const front = photos[0];
  const worn = photos[3];
  return (
    <Link to={`/p/${product.slug}`} className="card" aria-label={`${product.name}, ${formatPrice(product.priceCents)}`}>
      <div className={`card-media ${worn ? "has-swap" : ""}`}>
        {front ? (
          <>
            <img src={front} alt="" loading="lazy" className="media-main" />
            {worn ? <img src={worn} alt="" loading="lazy" className="media-swap" /> : null}
          </>
        ) : (
          <GarmentArt type={product.artType} main={product.colorMain} detail={product.colorDetail} className="media-art" />
        )}
        {product.soldOut ? <span className="badge">Esgotado</span> : lowStock ? <span className="badge">Últimas peças</span> : null}
      </div>
      <div className="card-body">
        <h3>{product.name}</h3>
        <p className="price">{formatPrice(product.priceCents)}</p>
        <span className="card-cta" aria-hidden="true">{product.soldOut ? "Ver peça" : "Comprar"}</span>
      </div>
    </Link>
  );
}
