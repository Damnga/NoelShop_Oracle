package noel.web;

import jakarta.servlet.http.HttpSession;
import noel.config.WebConfig;
import noel.model.Order;
import noel.repo.AdminRepo;
import noel.repo.OrderRepo;
import noel.repo.ProductRepo;
import noel.service.AdminService;
import noel.service.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminRepo admins;
    private final OrderRepo orders;
    private final ProductRepo products;
    private final AdminService admin;

    public AdminController(AdminRepo admins, OrderRepo orders, ProductRepo products, AdminService admin) {
        this.admins = admins;
        this.orders = orders;
        this.products = products;
        this.admin = admin;
    }

    // ---- Dang nhap ----
    @PostMapping("/login")
    Map<String, String> login(jakarta.servlet.http.HttpServletRequest req, @RequestBody Map<String, String> b) {
        String name = admins.login(b.get("username"), b.get("password"));
        if (name == null) throw new BusinessException(HttpStatus.UNAUTHORIZED, "Sai tên đăng nhập hoặc mật khẩu.");
        HttpSession s = req.getSession();
        req.changeSessionId();                                    // chong session fixation
        s.setAttribute(WebConfig.ADMIN, name);
        return Map.of("fullName", name);
    }

    @PostMapping("/logout")
    Map<String, Boolean> logout(HttpSession s) {
        s.removeAttribute(WebConfig.ADMIN);
        return Map.of("ok", true);
    }

    @GetMapping("/me")
    Map<String, Object> me(HttpSession s) { return Map.of("fullName", String.valueOf(s.getAttribute(WebConfig.ADMIN))); }

    // ---- Don hang ----
    @GetMapping("/stats")
    Map<String, Object> stats() { return orders.stats(); }

    @GetMapping("/orders")
    Map<String, Object> orders(@RequestParam(required = false) String status, @RequestParam(required = false) String q) {
        return Map.of("orders", orders.list(status, q), "counts", orders.countByStatus());
    }

    @GetMapping("/orders/{id}")
    Order order(@PathVariable long id) {
        return orders.find(id).orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không có đơn này."));
    }

    @PostMapping("/orders/{id}/advance")
    Order advance(@PathVariable long id) { return admin.advance(id); }

    @PostMapping("/orders/{id}/cancel")
    Order cancel(@PathVariable long id) { return admin.cancel(id); }

    // ---- San pham ----
    @GetMapping("/products")
    Map<String, Object> products() {
        return Map.of("products", products.findAll().stream().map(ProductView::of).toList(),
                "categories", products.allCategories());
    }

    @GetMapping("/products/{id}")
    ProductView product(@PathVariable long id) {
        return products.find(id).map(ProductView::of)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không có sản phẩm này."));
    }

    @PostMapping(value = "/products", consumes = "multipart/form-data")
    Map<String, Long> create(@RequestParam String name, @RequestParam String category,
                             @RequestParam(required = false) String description, @RequestParam String price,
                             @RequestParam(required = false) String oldPrice, @RequestParam String stock,
                             @RequestParam(defaultValue = "false") boolean visible,
                             @RequestParam(required = false) MultipartFile image) {
        return Map.of("id", admin.saveProduct(null, name, category, description, money(price), money(oldPrice),
                (int) money(stock), visible, null, image));
    }

    @PutMapping(value = "/products/{id}", consumes = "multipart/form-data")
    Map<String, Long> update(@PathVariable long id, @RequestParam String name, @RequestParam String category,
                             @RequestParam(required = false) String description, @RequestParam String price,
                             @RequestParam(required = false) String oldPrice, @RequestParam String stock,
                             @RequestParam(defaultValue = "false") boolean visible,
                             @RequestParam(required = false) MultipartFile image) {
        return Map.of("id", admin.saveProduct(id, name, category, description, money(price), money(oldPrice),
                (int) money(stock), visible, null, image));
    }

    @PostMapping("/products/{id}/toggle")
    ProductView toggle(@PathVariable long id) { return ProductView.of(admin.toggle(id)); }

    @PutMapping("/products/{id}/stock")
    Map<String, Boolean> stock(@PathVariable long id, @RequestBody Map<String, Object> b) {
        admin.setStock(id, (int) money(String.valueOf(b.get("stock"))));
        return Map.of("ok", true);
    }

    /** Chap nhan "150.000" hoac "150000"; rong -> 0. */
    private static long money(String s) {
        if (s == null || s.isBlank()) return 0;
        try {
            return Long.parseLong(s.trim().replaceAll("[.,\\s]", ""));
        } catch (NumberFormatException e) {
            throw new BusinessException("Giá trị số không hợp lệ.");
        }
    }
}
