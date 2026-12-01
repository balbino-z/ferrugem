import { Link } from "react-router-dom";
import { formatPrice } from "../lib/format";
import type { Product } from "../lib/types";
import { backdropFor, GarmentArt } from "./GarmentArt";

export function ProductCard({ product }: { product: Product }) {
  const sizes = product.variants.filter((v) => v.available).map((v) => v.size);
  return (
    <Link to={`/p/${product.slug}`} className="card" aria-label={`${product.name}, ${formatPrice(product.priceCents)}`}>
      <div className="card-art" style={{ background: backdropFor(product.colorMain, product.colorDetail) }}>
        <GarmentArt type={product.artType} main={product.colorMain} detail={product.colorDetail} />
        {product.soldOut ? <span className="tag tag-soldout">Esgotado</span> : null}
      </div>
      <div className="card-body">
        <h3>{product.name}</h3>
        <p className="price">{formatPrice(product.priceCents)}</p>
        <p className="sizes">{product.soldOut ? "Volta em breve" : sizes.join(" · ")}</p>
      </div>
    </Link>
  );
}
