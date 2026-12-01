package dev.balbino.ferrugem.cart;

import dev.balbino.ferrugem.auth.AppUser;
import dev.balbino.ferrugem.catalog.Variant;
import jakarta.persistence.*;

@Entity
@Table(name = "cart_items")
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "variant_id")
    private Variant variant;

    @Column(nullable = false)
    private int quantity;

    protected CartItem() {
    }

    public CartItem(AppUser user, Variant variant, int quantity) {
        this.user = user;
        this.variant = variant;
        this.quantity = quantity;
    }

    public Long getId() { return id; }
    public AppUser getUser() { return user; }
    public Variant getVariant() { return variant; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
}
