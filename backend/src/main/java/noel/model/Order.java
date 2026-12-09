package noel.model;

import java.time.LocalDateTime;
import java.util.List;

public record Order(long id, String customerName, String phone, String address, String note,
                    String couponCode, long subtotal, long discount, long shipFee, long total,
                    OrderStatus status, String statusLabel, String nextAction, boolean cancellable,
                    LocalDateTime createdAt, int itemCount, List<Item> items, List<Event> history) {

    public record Item(long productId, String name, long price, int qty, String imageUrl, String color) {
        public long total() { return price * qty; }
    }

    public record Event(String status, String statusLabel, LocalDateTime at) { }
}
