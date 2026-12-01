package dev.balbino.ferrugem.orders;

import java.time.OffsetDateTime;
import java.util.List;

public record OrderView(Long id, String status, int totalCents, OffsetDateTime createdAt,
                        String customerEmail, List<Item> items) {

    public record Item(String productName, String size, int unitPriceCents, int quantity) {
    }

    public static OrderView of(Order o, boolean withCustomer) {
        List<Item> items = o.getItems().stream()
                .map(i -> new Item(i.getProductName(), i.getSize(), i.getUnitPriceCents(), i.getQuantity()))
                .toList();
        return new OrderView(o.getId(), o.getStatus().name(), o.getTotalCents(), o.getCreatedAt(),
                withCustomer ? o.getUser().getEmail() : null, items);
    }
}
