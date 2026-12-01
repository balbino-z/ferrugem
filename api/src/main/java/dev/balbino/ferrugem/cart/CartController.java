package dev.balbino.ferrugem.cart;

import dev.balbino.ferrugem.cart.CartService.Cart;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

/** O dono do carrinho vem sempre do token, nunca de um parâmetro: ninguém mexe no carrinho alheio. */
@RestController
@RequestMapping("/api/cart")
public class CartController {

    public record AddRequest(@NotNull Long variantId, @Min(1) @Max(10) int quantity) {
    }

    public record UpdateRequest(@Min(1) @Max(10) int quantity) {
    }

    private final CartService cart;

    public CartController(CartService cart) {
        this.cart = cart;
    }

    @GetMapping
    public Cart get(@AuthenticationPrincipal Jwt jwt) {
        return cart.get(userId(jwt));
    }

    @PostMapping("/items")
    public Cart add(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody AddRequest req) {
        return cart.add(userId(jwt), req.variantId(), req.quantity());
    }

    @PatchMapping("/items/{id}")
    public Cart update(@AuthenticationPrincipal Jwt jwt, @PathVariable long id, @Valid @RequestBody UpdateRequest req) {
        return cart.update(userId(jwt), id, req.quantity());
    }

    @DeleteMapping("/items/{id}")
    public Cart remove(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        return cart.remove(userId(jwt), id);
    }

    static long userId(Jwt jwt) {
        return Long.parseLong(jwt.getSubject());
    }
}
