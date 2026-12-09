package noel.repo;

import noel.model.Order;
import noel.model.OrderStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class OrderRepo {
    private final JdbcTemplate jdbc;

    private static final String HEAD = """
            SELECT o.id, o.customer_name, o.phone, o.address, o.note, o.coupon_code, o.subtotal, o.discount,
                   o.ship_fee, o.total, o.status, o.created_at,
                   NVL((SELECT SUM(qty) FROM order_items WHERE order_id = o.id), 0) AS item_count
              FROM orders o
            """;

    private static final String ITEMS_SQL = """
            SELECT i.order_id, i.product_id, i.product_name, i.unit_price, i.qty, p.image_file, p.color
              FROM order_items i JOIN products p ON p.id = i.product_id""";

    private static final org.springframework.jdbc.core.RowMapper<Order.Item> ITEM_MAPPER = (rs, n) ->
            new Order.Item(rs.getLong("product_id"), rs.getString("product_name"), rs.getLong("unit_price"),
                    rs.getInt("qty"), noel.model.Product.imageUrl(rs.getString("image_file")), rs.getString("color"));

    public OrderRepo(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public long create(String name, String phone, String address, String note, String coupon) {
        var holder = new GeneratedKeyHolder();
        jdbc.update(con -> {
            var ps = con.prepareStatement(
                    "INSERT INTO orders (customer_name, phone, address, note, coupon_code) VALUES (?,?,?,?,?)",
                    new String[]{"ID"});
            ps.setString(1, name);
            ps.setString(2, phone);
            ps.setString(3, address);
            ps.setString(4, note);
            ps.setString(5, coupon);
            return ps;
        }, holder);
        return holder.getKey().longValue();
    }

    /** Them dong hang: trigger trg_items_take_stock se tru kho. */
    public void addItem(long orderId, long productId, String name, long price, int qty) {
        jdbc.update("INSERT INTO order_items (order_id, product_id, product_name, unit_price, qty) VALUES (?,?,?,?,?)",
                orderId, productId, name, price, qty);
    }

    /** Goi thu tuc PL/SQL tinh tien don. */
    public void finalizeOrder(long orderId) { jdbc.update("CALL sp_finalize_order(?)", orderId); }

    /** Doi trang thai; trigger kiem tra buoc hop le va cong lai kho khi huy. */
    public int setStatus(long id, OrderStatus from, OrderStatus to) {
        return jdbc.update("UPDATE orders SET status = ? WHERE id = ? AND status = ?", to.name(), id, from.name());
    }

    public Optional<Order> find(long id) {
        List<Order> list = jdbc.query(HEAD + " WHERE o.id = ?", (rs, n) -> map(rs, true), id);
        if (list.isEmpty()) return Optional.empty();
        return Optional.of(withDetails(list.get(0)));
    }

    /** Danh sach don cho trang quan tri (khong kem dong hang). */
    public List<Order> list(String status, String q) {
        StringBuilder sql = new StringBuilder(HEAD).append(" WHERE 1 = 1");
        List<Object> args = new ArrayList<>();
        if (status != null && !status.isBlank()) {
            sql.append(" AND o.status = ?");
            args.add(status);
        }
        if (q != null && !q.isBlank()) {
            sql.append(" AND (TO_CHAR(o.id) = ? OR LOWER(o.customer_name) LIKE ? OR o.phone LIKE ?)");
            args.add(q.trim());
            args.add("%" + q.trim().toLowerCase() + "%");
            args.add("%" + q.trim() + "%");
        }
        sql.append(" ORDER BY o.id DESC");
        List<Order> orders = jdbc.query(sql.toString(), (rs, n) -> map(rs, false), args.toArray());
        if (orders.isEmpty()) return orders;
        // Nap dong hang cua tat ca don trong 1 truy van de hien "SP dau tien va N san pham khac"
        Map<Long, List<Order.Item>> byOrder = new java.util.HashMap<>();
        jdbc.query(ITEMS_SQL + " ORDER BY i.id", rs -> {
            byOrder.computeIfAbsent(rs.getLong("order_id"), k -> new ArrayList<>()).add(ITEM_MAPPER.mapRow(rs, 0));
        });
        return orders.stream().map(o -> new Order(o.id(), o.customerName(), o.phone(), o.address(), o.note(),
                o.couponCode(), o.subtotal(), o.discount(), o.shipFee(), o.total(), o.status(), o.statusLabel(),
                o.nextAction(), o.cancellable(), o.createdAt(), o.itemCount(),
                byOrder.getOrDefault(o.id(), List.of()), List.of())).toList();
    }

    public Map<String, Long> countByStatus() {
        Map<String, Long> m = new java.util.LinkedHashMap<>();
        for (OrderStatus s : OrderStatus.values()) m.put(s.name(), 0L);
        jdbc.query("SELECT status, COUNT(*) n FROM orders GROUP BY status",
                rs -> { m.put(rs.getString(1), rs.getLong(2)); });
        return m;
    }

    public Map<String, Object> stats() {
        return jdbc.queryForMap("""
                SELECT NVL(SUM(CASE WHEN status = 'PENDING' THEN 1 END), 0) AS pending,
                       NVL(SUM(CASE WHEN TRUNC(created_at) = TRUNC(SYSDATE) THEN 1 END), 0) AS today,
                       NVL(SUM(CASE WHEN status = 'SHIPPING' THEN 1 END), 0) AS shipping,
                       NVL(SUM(CASE WHEN status <> 'CANCELLED' THEN total END), 0) AS revenue,
                       NVL(MAX(id), 0) AS latest
                  FROM orders""");
    }

    private Order withDetails(Order o) {
        List<Order.Item> items = jdbc.query(
                ITEMS_SQL + " WHERE i.order_id = ? ORDER BY i.id", ITEM_MAPPER, o.id());
        List<Order.Event> history = jdbc.query(
                "SELECT status, changed_at FROM order_status_history WHERE order_id = ? ORDER BY changed_at, id",
                (rs, n) -> {
                    OrderStatus s = OrderStatus.valueOf(rs.getString(1));
                    return new Order.Event(s.name(), s.label, rs.getTimestamp(2).toLocalDateTime());
                }, o.id());
        return new Order(o.id(), o.customerName(), o.phone(), o.address(), o.note(), o.couponCode(), o.subtotal(),
                o.discount(), o.shipFee(), o.total(), o.status(), o.statusLabel(), o.nextAction(), o.cancellable(),
                o.createdAt(), o.itemCount(), items, history);
    }

    private static Order map(java.sql.ResultSet rs, boolean detail) throws java.sql.SQLException {
        OrderStatus st = OrderStatus.valueOf(rs.getString("status"));
        return new Order(rs.getLong("id"), rs.getString("customer_name"), rs.getString("phone"),
                rs.getString("address"), rs.getString("note"), rs.getString("coupon_code"),
                rs.getLong("subtotal"), rs.getLong("discount"), rs.getLong("ship_fee"), rs.getLong("total"),
                st, st.label, st.nextAction, st.cancellable(),
                rs.getTimestamp("created_at").toLocalDateTime(), rs.getInt("item_count"), List.of(), List.of());
    }
}
