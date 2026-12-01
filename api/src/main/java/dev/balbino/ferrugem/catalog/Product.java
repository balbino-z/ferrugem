package dev.balbino.ferrugem.catalog;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false)
    private String category;

    /** Preço em centavos: dinheiro nunca em double. */
    @Column(name = "price_cents", nullable = false)
    private int priceCents;

    @Column(name = "art_type", nullable = false)
    private String artType;

    @Column(name = "color_main", nullable = false)
    private String colorMain;

    @Column(name = "color_detail", nullable = false)
    private String colorDetail;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private OffsetDateTime createdAt;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder asc")
    private List<Variant> variants = new ArrayList<>();

    protected Product() {
    }

    public Product(String slug, String name, String description, String category, int priceCents,
                   String artType, String colorMain, String colorDetail) {
        this.slug = slug;
        update(name, description, category, priceCents, artType, colorMain, colorDetail, true);
    }

    public void update(String name, String description, String category, int priceCents,
                       String artType, String colorMain, String colorDetail, boolean active) {
        this.name = name;
        this.description = description;
        this.category = category;
        this.priceCents = priceCents;
        this.artType = artType;
        this.colorMain = colorMain;
        this.colorDetail = colorDetail;
        this.active = active;
    }

    public Variant addVariant(String size, int stock) {
        Variant v = new Variant(this, size, stock, variants.size() + 1);
        variants.add(v);
        return v;
    }

    public int totalStock() {
        return variants.stream().mapToInt(Variant::getStock).sum();
    }

    public Long getId() { return id; }
    public String getSlug() { return slug; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public int getPriceCents() { return priceCents; }
    public String getArtType() { return artType; }
    public String getColorMain() { return colorMain; }
    public String getColorDetail() { return colorDetail; }
    public boolean isActive() { return active; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public List<Variant> getVariants() { return variants; }
}
