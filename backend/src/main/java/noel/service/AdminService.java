package noel.service;

import noel.model.Order;
import noel.model.OrderStatus;
import noel.model.Product;
import noel.repo.OrderRepo;
import noel.repo.ProductRepo;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.UncategorizedSQLException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Service
public class AdminService {
    private final OrderRepo orders;
    private final ProductRepo products;
    private final Path uploadDir;

    public AdminService(OrderRepo orders, ProductRepo products, @Value("${noel.upload-dir}") String dir) {
        this.orders = orders;
        this.products = products;
        this.uploadDir = Path.of(dir).toAbsolutePath().normalize();
    }

    public Path uploadDir() { return uploadDir; }

    // ---------- Don hang ----------
    @Transactional
    public Order advance(long id) {
        Order o = orders.find(id).orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không có đơn này."));
        OrderStatus next = o.status().next();
        if (next == null) throw new BusinessException("Đơn đã kết thúc, không thể chuyển bước.");
        change(o, next);
        return orders.find(id).orElseThrow();
    }

    @Transactional
    public Order cancel(long id) {
        Order o = orders.find(id).orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không có đơn này."));
        if (!o.status().cancellable()) throw new BusinessException("Đơn đã giao hoặc đã hủy, không thể hủy.");
        change(o, OrderStatus.CANCELLED);
        return orders.find(id).orElseThrow();
    }

    private void change(Order o, OrderStatus to) {
        try {
            if (orders.setStatus(o.id(), o.status(), to) == 0) {
                throw new BusinessException(HttpStatus.CONFLICT, "Đơn vừa được cập nhật, vui lòng tải lại.");
            }
        } catch (UncategorizedSQLException e) {      // trigger trg_orders_status_flow (ORA-20001)
            throw new BusinessException(HttpStatus.CONFLICT, "Bước chuyển trạng thái không hợp lệ.");
        }
    }

    // ---------- San pham ----------
    @Transactional
    public long saveProduct(Long id, String name, String category, String description, long price, long oldPrice,
                            int stock, boolean visible, String color, MultipartFile image) {
        name = name == null ? "" : name.trim();
        category = category == null ? "" : category.trim();
        if (name.isEmpty() || name.length() > 120) throw new BusinessException("Tên bắt buộc, tối đa 120 ký tự.");
        if (category.isEmpty()) throw new BusinessException("Danh mục là bắt buộc.");
        if (price <= 0) throw new BusinessException("Giá bán phải lớn hơn 0.");
        if (oldPrice != 0 && oldPrice <= price) throw new BusinessException("Giá gốc phải lớn hơn giá bán (hoặc để trống).");
        if (stock < 0) throw new BusinessException("Tồn kho phải từ 0 trở lên.");
        String file = storeImage(image);
        if (id == null && file == null) throw new BusinessException("Cần chọn ảnh khi thêm sản phẩm mới.");
        long catId = products.findOrCreateCategory(category);
        String desc = description == null ? null : description.trim();
        if (id == null) {
            return products.insert(catId, name, desc, price, oldPrice, stock,
                    color == null || !color.matches("#[0-9a-fA-F]{6}") ? "#12382B" : color, file, visible);
        }
        products.find(id).orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không có sản phẩm này."));
        products.update(id, catId, name, desc, price, oldPrice, stock, file, visible);
        return id;
    }

    public Product toggle(long id) {
        Product p = products.find(id).orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không có sản phẩm này."));
        products.setVisible(id, !p.visible());
        return products.find(id).orElseThrow();
    }

    public void setStock(long id, int stock) {
        if (stock < 0) throw new BusinessException("Tồn kho phải từ 0 trở lên.");
        if (products.setStock(id, stock) == 0) throw new BusinessException(HttpStatus.NOT_FOUND, "Không có sản phẩm này.");
    }

    /** Chi nhan JPG / PNG / WebP that (kiem tra byte dau), toi da 5MB. */
    private String storeImage(MultipartFile f) {
        if (f == null || f.isEmpty()) return null;
        if (f.getSize() > 5 * 1024 * 1024) throw new BusinessException("Ảnh tối đa 5 MB.");
        try {
            byte[] b = f.getBytes();
            String ext;
            if (b.length > 12 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) ext = "jpg";
            else if (b.length > 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') ext = "png";
            else if (b.length > 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F' && b[8] == 'W' && b[9] == 'E') ext = "webp";
            else throw new BusinessException("Chỉ nhận ảnh JPG, PNG hoặc WebP.");
            Files.createDirectories(uploadDir);
            String name = UUID.randomUUID() + "." + ext;
            Files.write(uploadDir.resolve(name), b);
            return name;
        } catch (IOException e) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "Không lưu được ảnh.");
        }
    }
}
