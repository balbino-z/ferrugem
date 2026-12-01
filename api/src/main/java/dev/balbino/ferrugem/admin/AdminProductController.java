package dev.balbino.ferrugem.admin;

import dev.balbino.ferrugem.catalog.Product;
import dev.balbino.ferrugem.catalog.ProductRepository;
import dev.balbino.ferrugem.catalog.ProductView;
import dev.balbino.ferrugem.catalog.Variant;
import dev.balbino.ferrugem.catalog.VariantRepository;
import dev.balbino.ferrugem.common.BusinessException;
import dev.balbino.ferrugem.common.NotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.text.Normalizer;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

/** Tudo aqui exige ROLE_ADMIN (regra em SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminProductController {

    private static final String CATEGORY = "camisas|calcas|jaquetas|camisetas|moletons|acessorios";
    private static final String ART = "shirt|pants|jacket|cap|tee|hoodie|overshirt|tote";
    private static final String HEX = "#[0-9A-Fa-f]{6}";

    public record SizeStock(@NotBlank @Size(max = 10) String size, @Min(0) @Max(9999) int stock) {
    }

    public record ProductRequest(@NotBlank @Size(max = 120) String name,
                                 @NotBlank @Size(max = 1000) String description,
                                 @NotBlank @Pattern(regexp = CATEGORY) String category,
                                 @Min(100) @Max(10_000_00) int priceCents,
                                 @NotBlank @Pattern(regexp = ART) String artType,
                                 @NotBlank @Pattern(regexp = HEX) String colorMain,
                                 @NotBlank @Pattern(regexp = HEX) String colorDetail,
                                 boolean active,
                                 @Size(max = 10) List<@Valid SizeStock> sizes) {
    }

    public record StockRequest(@Min(0) @Max(9999) int stock) {
    }

    private final ProductRepository products;
    private final VariantRepository variants;

    public AdminProductController(ProductRepository products, VariantRepository variants) {
        this.products = products;
        this.variants = variants;
    }

    @GetMapping("/products")
    @Transactional(readOnly = true)
    public List<ProductView> list() {
        return products.findAllWithVariants().stream()
                .sorted((a, b) -> a.getId().compareTo(b.getId()))
                .map(ProductView::of).toList();
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ProductView create(@Valid @RequestBody ProductRequest req) {
        String slug = slugify(req.name());
        if (products.existsBySlug(slug)) {
            throw new BusinessException("Já existe um produto com esse nome.");
        }
        if (req.sizes() == null || req.sizes().isEmpty()) {
            throw new BusinessException("Informe pelo menos um tamanho.");
        }
        Product p = new Product(slug, req.name(), req.description(), req.category(), req.priceCents(),
                req.artType(), req.colorMain(), req.colorDetail());
        p.update(req.name(), req.description(), req.category(), req.priceCents(), req.artType(),
                req.colorMain(), req.colorDetail(), req.active());
        req.sizes().forEach(s -> p.addVariant(s.size().toUpperCase(), s.stock()));
        return ProductView.of(products.save(p));
    }

    @PutMapping("/products/{id}")
    @Transactional
    public ProductView update(@PathVariable long id, @Valid @RequestBody ProductRequest req) {
        Product p = products.findById(id).orElseThrow(() -> new NotFoundException("Produto não encontrado."));
        p.update(req.name(), req.description(), req.category(), req.priceCents(), req.artType(),
                req.colorMain(), req.colorDetail(), req.active());
        return ProductView.of(p);
    }

    @PatchMapping("/variants/{id}/stock")
    @Transactional
    public ProductView setStock(@PathVariable long id, @Valid @RequestBody StockRequest req) {
        Variant v = variants.findById(id).orElseThrow(() -> new NotFoundException("Tamanho não encontrado."));
        v.setStock(req.stock());
        return ProductView.of(v.getProduct());
    }

    static String slugify(String name) {
        String ascii = Normalizer.normalize(name, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return ascii.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
    }
}
