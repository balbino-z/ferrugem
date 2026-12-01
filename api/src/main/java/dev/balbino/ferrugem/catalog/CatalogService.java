package dev.balbino.ferrugem.catalog;

import dev.balbino.ferrugem.common.NotFoundException;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogService {

    private final ProductRepository products;

    public CatalogService(ProductRepository products) {
        this.products = products;
    }

    /**
     * Filtra em memória: a coleção tem dezenas de peças, então uma consulta só
     * com join fetch é mais simples que montar SQL dinâmico. Com milhares de
     * produtos, o filtro desceria para o banco (Specification + paginação).
     */
    @Transactional(readOnly = true)
    public List<ProductView> list(String category, String size, Integer maxPriceCents, String sort) {
        Comparator<Product> order = switch (sort == null ? "" : sort) {
            case "preco-asc" -> Comparator.comparingInt(Product::getPriceCents);
            case "preco-desc" -> Comparator.comparingInt(Product::getPriceCents).reversed();
            default -> Comparator.comparing(Product::getId);
        };
        return products.findAllActiveWithVariants().stream()
                .filter(p -> isBlank(category) || p.getCategory().equals(category))
                .filter(p -> maxPriceCents == null || p.getPriceCents() <= maxPriceCents)
                .filter(p -> isBlank(size) || p.getVariants().stream()
                        .anyMatch(v -> v.getSize().equalsIgnoreCase(size) && v.getStock() > 0))
                .sorted(order)
                .map(ProductView::of)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductView bySlug(String slug) {
        return products.findBySlugWithVariants(slug)
                .filter(Product::isActive)
                .map(ProductView::of)
                .orElseThrow(() -> new NotFoundException("Produto não encontrado."));
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}
