package noel.model;

import java.util.List;

/** Bang tinh tien: tam tinh -> giam gia -> phi giao -> tong. */
public record Quote(List<CartLine> lines, String coupon, int couponPercent,
                    long subtotal, long discount, long shipFee, long total, long freeShipRemaining) {

    public static final long FREE_SHIP_FROM = 500_000;
    public static final long SHIP_FEE = 30_000;

    public static Quote of(List<CartLine> lines, String coupon, int percent) {
        long sub = lines.stream().mapToLong(CartLine::total).sum();
        long discount = sub * percent / 100;               // lam tron xuong
        long after = sub - discount;
        long ship = (lines.isEmpty() || after >= FREE_SHIP_FROM) ? 0 : SHIP_FEE;
        long remaining = (lines.isEmpty() || after >= FREE_SHIP_FROM) ? 0 : FREE_SHIP_FROM - after;
        return new Quote(lines, coupon, percent, sub, discount, ship, after + ship, remaining);
    }
}
