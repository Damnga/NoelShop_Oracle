package noel.service;

import jakarta.servlet.http.HttpSession;
import noel.model.*;
import noel.repo.CouponRepo;
import noel.repo.OrderRepo;
import noel.repo.ProductRepo;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class ShopService {
    private static final String CART = "cart";
    private static final String MY_ORDERS = "myOrders";
    private static final Pattern PHONE = Pattern.compile("^0\\d{9,10}$");

    private final ProductRepo products;
    private final CouponRepo coupons;
    private final OrderRepo orders;

    public ShopService(ProductRepo products, CouponRepo coupons, OrderRepo orders) {
        this.products = products;
        this.coupons = coupons;
        this.orders = orders;
    }

    // ---------- Gio hang ----------
    public Cart cart(HttpSession s) {
        Cart c = (Cart) s.getAttribute(CART);
        if (c == null) {
            c = new Cart();
            s.setAttribute(CART, c);
        }
        return c;
    }

    public Quote quote(HttpSession s) {
        Cart cart = cart(s);
        List<CartLine> lines = new ArrayList<>();
        for (var it = cart.items.entrySet().iterator(); it.hasNext(); ) {
            var e = it.next();
            Optional<Product> p = products.find(e.getKey()).filter(Product::visible);
            if (p.isEmpty()) { it.remove(); continue; }          // san pham bi an -> bo khoi gio
            Product pr = p.get();
            int qty = Math.min(e.getValue(), Math.max(pr.stock(), 0));
            if (qty <= 0) qty = Math.min(e.getValue(), 1);        // het hang: giu 1 de bao loi khi dat
            lines.add(new CartLine(pr.id(), pr.name(), Product.imageUrl(pr.imageFile()), pr.color(), pr.price(), qty, pr.stock()));
        }
        int percent = coupons.activePercent(cart.coupon).orElse(0);
        if (percent == 0) cart.coupon = null;
        return Quote.of(lines, cart.coupon, percent);
    }

    public void addToCart(HttpSession s, long productId, int qty) {
        Product p = products.find(productId).filter(Product::visible)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Sản phẩm không tồn tại hoặc đã ngừng bán."));
        if (p.stock() <= 0) throw new BusinessException("Sản phẩm đã hết hàng.");
        Cart cart = cart(s);
        int next = Math.min(cart.items.getOrDefault(productId, 0) + Math.max(qty, 1), p.stock());
        cart.items.put(productId, next);
    }

    public void setQty(HttpSession s, long productId, int qty) {
        Cart cart = cart(s);
        if (qty <= 0) { cart.items.remove(productId); return; }
        Product p = products.find(productId).filter(Product::visible)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Sản phẩm không còn bán."));
        cart.items.put(productId, Math.min(qty, Math.max(p.stock(), 1)));
    }

    public void applyCoupon(HttpSession s, String code) {
        if (code == null || code.isBlank()) { cart(s).coupon = null; return; }
        if (coupons.activePercent(code).isEmpty()) throw new BusinessException("Mã giảm giá không hợp lệ.");
        cart(s).coupon = code.trim().toUpperCase();
    }

    // ---------- Dat hang ----------
    @Transactional
    public Order placeOrder(HttpSession s, String name, String phone, String address, String note) {
        name = name == null ? "" : name.trim();
        address = address == null ? "" : address.trim();
        phone = normalizePhone(phone);
        if (name.isEmpty()) throw new BusinessException("Vui lòng nhập họ tên.");
        if (!PHONE.matcher(phone).matches()) throw new BusinessException("Số điện thoại phải có 10 hoặc 11 chữ số và bắt đầu bằng 0.");
        if (address.length() < 10) throw new BusinessException("Địa chỉ cần ít nhất 10 ký tự (số nhà, đường, phường, quận, tỉnh).");

        Quote q = quote(s);
        if (q.lines().isEmpty()) throw new BusinessException("Giỏ hàng đang trống.");
        for (CartLine l : q.lines()) {
            if (l.qty() > l.stock()) {
                throw new BusinessException(HttpStatus.CONFLICT,
                        "\"" + l.name() + "\" chỉ còn " + Math.max(l.stock(), 0) + " sản phẩm. Hãy giảm số lượng rồi đặt lại.");
            }
        }
        try {
            long id = orders.create(name, phone, address, blankToNull(note), q.coupon());
            for (CartLine l : q.lines()) orders.addItem(id, l.productId(), l.name(), l.price(), l.qty());
            orders.finalizeOrder(id);          // PL/SQL: tinh tien; trigger da tru kho
            cart(s).items.clear();
            cart(s).coupon = null;
            mine(s).add(id);
            return orders.find(id).orElseThrow();
        } catch (DataIntegrityViolationException e) {
            // CHECK (stock >= 0) bi vi pham: co nguoi vua mua mon cuoi
            throw new BusinessException(HttpStatus.CONFLICT, "Có sản phẩm vừa hết hàng. Hãy kiểm tra lại giỏ hàng.");
        }
    }

    // ---------- Tra cuu / huy don ----------
    public Order lookup(HttpSession s, long id, String phone) {
        Order o = orders.find(id).orElse(null);
        boolean mineOrder = mine(s).contains(id);
        if (o == null || !(mineOrder || o.phone().equals(normalizePhone(phone)))) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng.");
        }
        return o;
    }

    @Transactional
    public Order cancelByCustomer(HttpSession s, long id, String phone) {
        Order o = lookup(s, id, phone);
        if (o.status() != OrderStatus.PENDING) throw new BusinessException("Chỉ hủy được đơn đang ở trạng thái Chờ xác nhận.");
        if (orders.setStatus(id, OrderStatus.PENDING, OrderStatus.CANCELLED) == 0) {
            throw new BusinessException(HttpStatus.CONFLICT, "Đơn vừa được cập nhật, vui lòng tải lại.");
        }
        return orders.find(id).orElseThrow();
    }

    @SuppressWarnings("unchecked")
    private Set<Long> mine(HttpSession s) {
        Set<Long> set = (Set<Long>) s.getAttribute(MY_ORDERS);
        if (set == null) {
            set = new HashSet<>();
            s.setAttribute(MY_ORDERS, set);
        }
        return set;
    }

    public static String normalizePhone(String p) { return p == null ? "" : p.replaceAll("[\\s.\\-]", ""); }

    private static String blankToNull(String s) { return s == null || s.isBlank() ? null : s.trim(); }
}
