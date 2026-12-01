package dev.balbino.ferrugem.catalog;

import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
public class CatalogController {

    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping
    public List<ProductView> list(@RequestParam(required = false) String category,
                                  @RequestParam(required = false) String size,
                                  @RequestParam(required = false) Integer maxPriceCents,
                                  @RequestParam(required = false) String sort) {
        return catalog.list(category, size, maxPriceCents, sort);
    }

    @GetMapping("/{slug}")
    public ProductView bySlug(@PathVariable String slug) {
        return catalog.bySlug(slug);
    }
}
