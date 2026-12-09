package noel.model;

import java.time.LocalDate;

/** Mot san pham. oldPrice = 0 nghia la khong giam gia. */
public record Product(long id, long categoryId, String category, String name, String description,
                      long price, long oldPrice, int stock, String color, String imageFile,
                      boolean visible, LocalDate addedOn, long sold) {

    public int discountPercent() {
        return oldPrice > price ? (int) Math.round((oldPrice - price) * 100.0 / oldPrice) : 0;
    }

    public boolean isNew() {
        return addedOn != null && !addedOn.isBefore(LocalDate.now().minusDays(30));
    }
}
