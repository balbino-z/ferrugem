package dev.balbino.ferrugem.cart;

import dev.balbino.ferrugem.auth.AppUser;
import dev.balbino.ferrugem.auth.UserRepository;
import dev.balbino.ferrugem.catalog.Product;
import dev.balbino.ferrugem.catalog.Variant;
import dev.balbino.ferrugem.catalog.VariantRepository;
import dev.balbino.ferrugem.common.BusinessException;
import dev.balbino.ferrugem.common.NotFoundException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CartService {

    public record Line(Long id, Long variantId, String slug, String name, String size, int quantity,
                       int stock, int unitPriceCents, int subtotalCents, String artType,
                       String colorMain, String colorDetail) {
        static Line of(CartItem c) {
            Variant v = c.getVariant();
            Product p = v.getProduct();
            return new Line(c.getId(), v.getId(), p.getSlug(), p.getName(), v.getSize(), c.getQuantity(),
                    v.getStock(), p.getPriceCents(), p.getPriceCents() * c.getQuantity(), p.getArtType(),
                    p.getColorMain(), p.getColorDetail());
        }
    }

    public record Cart(List<Line> items, int itemCount, int totalCents) {
        static Cart of(List<CartItem> items) {
            List<Line> lines = items.stream().map(Line::of).toList();
            return new Cart(lines, lines.stream().mapToInt(Line::quantity).sum(),
                    lines.stream().mapToInt(Line::subtotalCents).sum());
        }
    }

    private final CartItemRepository items;
    private final VariantRepository variants;
    private final UserRepository users;

    public CartService(CartItemRepository items, VariantRepository variants, UserRepository users) {
        this.items = items;
        this.variants = variants;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public Cart get(long userId) {
        return Cart.of(items.findByUserWithProduct(userId));
    }

    /** Adicionar o mesmo tamanho de novo soma a quantidade, respeitando o estoque. */
    @Transactional
    public Cart add(long userId, long variantId, int quantity) {
        Variant variant = variants.findById(variantId)
                .filter(v -> v.getProduct().isActive())
                .orElseThrow(() -> new NotFoundException("Tamanho não encontrado."));
        CartItem item = items.findByUserIdAndVariantId(userId, variantId).orElse(null);
        int total = quantity + (item == null ? 0 : item.getQuantity());
        checkStock(variant, total);
        if (item == null) {
            AppUser user = users.getReferenceById(userId);
            items.save(new CartItem(user, variant, total));
        } else {
            item.setQuantity(total);
        }
        return get(userId);
    }

    @Transactional
    public Cart update(long userId, long itemId, int quantity) {
        CartItem item = items.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new NotFoundException("Item não está no carrinho."));
        checkStock(item.getVariant(), quantity);
        item.setQuantity(quantity);
        return get(userId);
    }

    @Transactional
    public Cart remove(long userId, long itemId) {
        items.findByIdAndUserId(itemId, userId).ifPresent(items::delete);
        return get(userId);
    }

    private static void checkStock(Variant variant, int wanted) {
        if (wanted > variant.getStock()) {
            throw new BusinessException(variant.getStock() == 0
                    ? "Este tamanho esgotou."
                    : "Só temos " + variant.getStock() + " peça(s) neste tamanho.");
        }
    }
}
