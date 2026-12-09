package noel.repo;

import noel.model.Product;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class ProductRepo {
    private final JdbcTemplate jdbc;

    private static final String BASE = """
            SELECT p.id, p.category_id, c.name AS category, p.name, p.description, p.price, p.old_price,
                   p.stock, p.color, p.image_file, p.visible, p.added_on,
                   NVL((SELECT SUM(i.qty) FROM order_items i JOIN orders o ON o.id = i.order_id
                         WHERE i.product_id = p.id AND o.status <> 'CANCELLED'), 0) AS sold
              FROM products p JOIN categories c ON c.id = p.category_id
            """;

    private static final RowMapper<Product> MAPPER = (rs, n) -> new Product(
            rs.getLong("id"), rs.getLong("category_id"), rs.getString("category"),
            rs.getString("name"), rs.getString("description"),
            rs.getLong("price"), rs.getLong("old_price"), rs.getInt("stock"),
            rs.getString("color"), rs.getString("image_file"), rs.getInt("visible") == 1,
            rs.getTimestamp("added_on").toLocalDateTime().toLocalDate(), rs.getLong("sold"));

    public ProductRepo(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** Tim san pham dang ban: tu khoa, danh muc, sap xep. */
    public List<Product> search(String q, String category, String sort) {
        StringBuilder sql = new StringBuilder(BASE).append(" WHERE p.visible = 1");
        List<Object> args = new ArrayList<>();
        if (q != null && !q.isBlank()) {
            sql.append(" AND (LOWER(p.name) LIKE ? OR LOWER(p.description) LIKE ?)");
            String like = "%" + q.trim().toLowerCase() + "%";
            args.add(like);
            args.add(like);
        }
        if (category != null && !category.isBlank()) {
            sql.append(" AND c.name = ?");
            args.add(category);
        }
        sql.append(" ORDER BY ").append(switch (sort == null ? "" : sort) {
            case "price-asc" -> "p.price ASC, p.id";
            case "price-desc" -> "p.price DESC, p.id";
            case "sale" -> "(CASE WHEN p.old_price > p.price THEN (p.old_price - p.price) / p.old_price ELSE 0 END) DESC, p.id";
            case "new" -> "p.id DESC";
            default -> "p.id";
        });
        return jdbc.query(sql.toString(), MAPPER, args.toArray());
    }

    public List<Product> findAll() { return jdbc.query(BASE + " ORDER BY p.id", MAPPER); }

    public Optional<Product> find(long id) {
        return jdbc.query(BASE + " WHERE p.id = ?", MAPPER, id).stream().findFirst();
    }

    /** Danh muc co it nhat 1 san pham dang ban. */
    public List<String> visibleCategories() {
        return jdbc.queryForList("""
                SELECT c.name FROM categories c
                 WHERE EXISTS (SELECT 1 FROM products p WHERE p.category_id = c.id AND p.visible = 1)
                 ORDER BY c.id""", String.class);
    }

    public List<String> allCategories() {
        return jdbc.queryForList("SELECT name FROM categories ORDER BY id", String.class);
    }

    public long findOrCreateCategory(String name) {
        List<Long> ids = jdbc.queryForList("SELECT id FROM categories WHERE LOWER(name) = LOWER(?)", Long.class, name);
        if (!ids.isEmpty()) return ids.get(0);
        jdbc.update("INSERT INTO categories (name) VALUES (?)", name);
        return jdbc.queryForObject("SELECT id FROM categories WHERE name = ?", Long.class, name);
    }

    public long insert(long categoryId, String name, String description, long price, long oldPrice,
                       int stock, String color, String imageFile, boolean visible) {
        var holder = new org.springframework.jdbc.support.GeneratedKeyHolder();
        jdbc.update(con -> {
            var ps = con.prepareStatement("""
                    INSERT INTO products (category_id, name, description, price, old_price, stock, color, image_file, visible)
                    VALUES (?,?,?,?,?,?,?,?,?)""", new String[]{"ID"});
            ps.setLong(1, categoryId);
            ps.setString(2, name);
            ps.setString(3, description);
            ps.setLong(4, price);
            ps.setLong(5, oldPrice);
            ps.setInt(6, stock);
            ps.setString(7, color);
            ps.setString(8, imageFile);
            ps.setInt(9, visible ? 1 : 0);
            return ps;
        }, holder);
        return holder.getKey().longValue();
    }

    public void update(long id, long categoryId, String name, String description, long price, long oldPrice,
                       int stock, String imageFile, boolean visible) {
        jdbc.update("""
                UPDATE products SET category_id=?, name=?, description=?, price=?, old_price=?, stock=?,
                       image_file=NVL(?, image_file), visible=? WHERE id=?""",
                categoryId, name, description, price, oldPrice, stock, imageFile, visible ? 1 : 0, id);
    }

    public int setVisible(long id, boolean visible) {
        return jdbc.update("UPDATE products SET visible = ? WHERE id = ?", visible ? 1 : 0, id);
    }

    public int setStock(long id, int stock) {
        return jdbc.update("UPDATE products SET stock = ? WHERE id = ?", stock, id);
    }

    public Map<String, Object> ping() { return jdbc.queryForMap("SELECT 1 AS ok FROM dual"); }
}
