package noel.model;

import java.time.LocalDate;

/** Mot san pham. oldPrice = 0 nghia la khong giam gia. */
public record Product(long id, long categoryId, String category, String name, String description,
                      long price, long oldPrice, int stock, String color, String imageFile,
                      boolean visible, LocalDate addedOn, long sold) {

    /** Anh mau nam trong /img, anh tai len (ten UUID) nam trong /uploads. */
    public static String imageUrl(String file) {
        if (file == null || file.isBlank()) return null;
        return (file.matches("[0-9a-f-]{36}\\.(jpg|png|webp)") ? "/uploads/" : "/img/") + file;
    }

    public int discountPercent() {
        return oldPrice > price ? (int) Math.round((oldPrice - price) * 100.0 / oldPrice) : 0;
    }

    public boolean isNew() {
        return addedOn != null && !addedOn.isBefore(LocalDate.now().minusDays(30));
    }
}
