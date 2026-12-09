package noel.model;

public enum OrderStatus {
    PENDING("Chờ xác nhận", "Xác nhận đơn"),
    CONFIRMED("Đã xác nhận", "Bắt đầu giao hàng"),
    SHIPPING("Đang giao", "Đánh dấu đã giao"),
    DONE("Đã giao", null),
    CANCELLED("Đã hủy", null);

    public final String label;
    public final String nextAction;

    OrderStatus(String label, String nextAction) {
        this.label = label;
        this.nextAction = nextAction;
    }

    public OrderStatus next() {
        return switch (this) {
            case PENDING -> CONFIRMED;
            case CONFIRMED -> SHIPPING;
            case SHIPPING -> DONE;
            default -> null;
        };
    }

    public boolean cancellable() { return this == PENDING || this == CONFIRMED || this == SHIPPING; }
}
