package dev.balbino.ferrugem.catalog;

import java.util.List;

/** O que a API devolve sobre um produto. A entidade nunca sai direto para o JSON. */
public record ProductView(Long id, String slug, String name, String description, String category,
                          int priceCents, String artType, String colorMain, String colorDetail,
                          boolean active, boolean soldOut, List<VariantView> variants) {

    public record VariantView(Long id, String size, int stock, boolean available) {
        static VariantView of(Variant v) {
            return new VariantView(v.getId(), v.getSize(), v.getStock(), v.getStock() > 0);
        }
    }

    public static ProductView of(Product p) {
        List<VariantView> vs = p.getVariants().stream().map(VariantView::of).toList();
        return new ProductView(p.getId(), p.getSlug(), p.getName(), p.getDescription(), p.getCategory(),
                p.getPriceCents(), p.getArtType(), p.getColorMain(), p.getColorDetail(), p.isActive(),
                p.totalStock() == 0, vs);
    }
}
