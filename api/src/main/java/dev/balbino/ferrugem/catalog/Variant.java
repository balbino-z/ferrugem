package dev.balbino.ferrugem.catalog;

import dev.balbino.ferrugem.common.BusinessException;
import jakarta.persistence.*;

/** Um tamanho de um produto, com estoque próprio. */
@Entity
@Table(name = "variants")
public class Variant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(nullable = false)
    private String size;

    @Column(nullable = false)
    private int stock;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    /** Trava otimista: duas compras simultâneas da última peça não passam as duas. */
    @Version
    private long version;

    protected Variant() {
    }

    Variant(Product product, String size, int stock, int sortOrder) {
        this.product = product;
        this.size = size;
        this.stock = stock;
        this.sortOrder = sortOrder;
    }

    public void decrease(int quantity) {
        if (quantity > stock) {
            throw new BusinessException("Estoque insuficiente para " + product.getName() + " (" + size + ").");
        }
        stock -= quantity;
    }

    public void setStock(int stock) {
        if (stock < 0) {
            throw new BusinessException("Estoque não pode ser negativo.");
        }
        this.stock = stock;
    }

    public Long getId() { return id; }
    public Product getProduct() { return product; }
    public String getSize() { return size; }
    public int getStock() { return stock; }
    public int getSortOrder() { return sortOrder; }
}
