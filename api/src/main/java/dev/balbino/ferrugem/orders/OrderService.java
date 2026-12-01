package dev.balbino.ferrugem.orders;

import dev.balbino.ferrugem.auth.UserRepository;
import dev.balbino.ferrugem.cart.CartItem;
import dev.balbino.ferrugem.cart.CartItemRepository;
import dev.balbino.ferrugem.common.BusinessException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private final OrderRepository orders;
    private final CartItemRepository cart;
    private final UserRepository users;

    public OrderService(OrderRepository orders, CartItemRepository cart, UserRepository users) {
        this.orders = orders;
        this.cart = cart;
        this.users = users;
    }

    /**
     * Fecha o carrinho em pedido numa transação só: baixa o estoque de cada
     * tamanho, copia os preços e esvazia o carrinho. Se qualquer passo falha
     * (estoque acabou, ou outra compra mudou a mesma variante e o @Version
     * acusa conflito), o banco desfaz tudo.
     */
    @Transactional
    public OrderView checkout(long userId) {
        List<CartItem> items = cart.findByUserWithProduct(userId);
        if (items.isEmpty()) {
            throw new BusinessException("O carrinho está vazio.");
        }
        Order order = new Order(users.getReferenceById(userId));
        for (CartItem item : items) {
            item.getVariant().decrease(item.getQuantity());
            order.addItem(new OrderItem(order, item.getVariant(), item.getQuantity()));
        }
        Order saved = orders.save(order);
        cart.deleteAll(items);
        return OrderView.of(saved, false);
    }

    @Transactional(readOnly = true)
    public List<OrderView> mine(long userId) {
        return orders.findByUserWithItems(userId).stream().map(o -> OrderView.of(o, false)).toList();
    }

    @Transactional(readOnly = true)
    public List<OrderView> all() {
        return orders.findAllWithItems().stream().map(o -> OrderView.of(o, true)).toList();
    }
}
