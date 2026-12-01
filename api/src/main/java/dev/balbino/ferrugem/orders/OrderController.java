package dev.balbino.ferrugem.orders;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class OrderController {

    private final OrderService orders;

    public OrderController(OrderService orders) {
        this.orders = orders;
    }

    /** Pagamento simulado: o pedido já nasce confirmado. */
    @PostMapping("/api/orders")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderView checkout(@AuthenticationPrincipal Jwt jwt) {
        return orders.checkout(Long.parseLong(jwt.getSubject()));
    }

    @GetMapping("/api/orders")
    public List<OrderView> mine(@AuthenticationPrincipal Jwt jwt) {
        return orders.mine(Long.parseLong(jwt.getSubject()));
    }

    @GetMapping("/api/admin/orders")
    public List<OrderView> all() {
        return orders.all();
    }
}
