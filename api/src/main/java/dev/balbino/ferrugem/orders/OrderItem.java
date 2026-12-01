package dev.balbino.ferrugem.orders;

import dev.balbino.ferrugem.catalog.Variant;
import jakarta.persistence.*;

/** Guarda nome, tamanho e preço do momento da compra: o histórico não muda se o produto mudar. */
@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id")
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "variant_id")
    private Variant variant;

    @Column(name = "product_name", nullable = false)
    private String productName;

    @Column(nullable = false)
    private String size;

    @Column(name = "unit_price_cents", nullable = false)
    private int unitPriceCents;

    @Column(nullable = false)
    private int quantity;

    protected OrderItem() {
    }

    public OrderItem(Order order, Variant variant, int quantity) {
        this.order = order;
        this.variant = variant;
        this.productName = variant.getProduct().getName();
        this.size = variant.getSize();
        this.unitPriceCents = variant.getProduct().getPriceCents();
        this.quantity = quantity;
    }

    public Long getId() { return id; }
    public String getProductName() { return productName; }
    public String getSize() { return size; }
    public int getUnitPriceCents() { return unitPriceCents; }
    public int getQuantity() { return quantity; }
}
