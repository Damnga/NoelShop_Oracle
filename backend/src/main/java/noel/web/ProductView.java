package noel.web;

import noel.model.Product;

/** Dang san pham tra ve cho giao dien (them phan tram giam, nhan "Moi", duong dan anh). */
public record ProductView(long id, String category, String name, String description, long price, long oldPrice,
                          int discountPercent, int stock, String color, String imageUrl, boolean visible,
                          boolean isNew, long sold) {
    public static ProductView of(Product p) {
        String img = p.imageFile() == null ? null
                : (p.imageFile().matches("[0-9a-f-]{36}\\.(jpg|png|webp)") ? "/uploads/" + p.imageFile() : "/img/" + p.imageFile());
        return new ProductView(p.id(), p.category(), p.name(), p.description(), p.price(), p.oldPrice(),
                p.discountPercent(), p.stock(), p.color(), img, p.visible(), p.isNew(), p.sold());
    }
}
