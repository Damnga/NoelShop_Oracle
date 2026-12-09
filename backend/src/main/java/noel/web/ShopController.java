package noel.web;

import jakarta.servlet.http.HttpSession;
import noel.model.Order;
import noel.model.Quote;
import noel.repo.ProductRepo;
import noel.service.BusinessException;
import noel.service.ShopService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ShopController {
    private final ProductRepo products;
    private final ShopService shop;

    public ShopController(ProductRepo products, ShopService shop) {
        this.products = products;
        this.shop = shop;
    }

    // ---- San pham ----
    @GetMapping("/categories")
    List<String> categories() { return products.visibleCategories(); }

    @GetMapping("/products")
    List<ProductView> products(@RequestParam(required = false) String q, @RequestParam(required = false) String cat,
                               @RequestParam(required = false) String sort) {
        return products.search(q, cat, sort).stream().map(ProductView::of).toList();
    }

    @GetMapping("/products/{id}")
    Map<String, Object> product(@PathVariable long id) {
        var p = products.find(id).filter(noel.model.Product::visible)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không tìm thấy sản phẩm."));
        List<ProductView> related = products.search(null, p.category(), null).stream()
                .filter(x -> x.id() != id).limit(4).map(ProductView::of).toList();
        return Map.of("product", ProductView.of(p), "related", related);
    }

    // ---- Gio hang ----
    @GetMapping("/cart")
    Quote cart(HttpSession s) { return shop.quote(s); }

    @PostMapping("/cart/items")
    Quote add(HttpSession s, @RequestBody Map<String, Object> b) {
        shop.addToCart(s, num(b.get("productId")), (int) num(b.getOrDefault("qty", 1)));
        return shop.quote(s);
    }

    @PutMapping("/cart/items/{id}")
    Quote setQty(HttpSession s, @PathVariable long id, @RequestBody Map<String, Object> b) {
        shop.setQty(s, id, (int) num(b.get("qty")));
        return shop.quote(s);
    }

    @DeleteMapping("/cart/items/{id}")
    Quote remove(HttpSession s, @PathVariable long id) {
        shop.setQty(s, id, 0);
        return shop.quote(s);
    }

    @PostMapping("/cart/coupon")
    Quote coupon(HttpSession s, @RequestBody Map<String, String> b) {
        shop.applyCoupon(s, b.get("code"));
        return shop.quote(s);
    }

    // ---- Dat hang / tra cuu ----
    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    Order place(HttpSession s, @RequestBody Map<String, String> b) {
        return shop.placeOrder(s, b.get("name"), b.get("phone"), b.get("address"), b.get("note"));
    }

    @GetMapping("/orders/{id}")
    Order lookup(HttpSession s, @PathVariable long id, @RequestParam(required = false) String phone) {
        return shop.lookup(s, id, phone);
    }

    @PostMapping("/orders/{id}/cancel")
    Order cancel(HttpSession s, @PathVariable long id, @RequestBody(required = false) Map<String, String> b) {
        return shop.cancelByCustomer(s, id, b == null ? null : b.get("phone"));
    }

    private static long num(Object o) {
        try {
            return o == null ? 0 : Long.parseLong(String.valueOf(o).trim());
        } catch (NumberFormatException e) {
            throw new BusinessException("Giá trị số không hợp lệ.");
        }
    }
}
