package noel.model;

public record CartLine(long productId, String name, String imageFile, String color, long price, int qty, int stock) {
    public long total() { return price * qty; }
}
