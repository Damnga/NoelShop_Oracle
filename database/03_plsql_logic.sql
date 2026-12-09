-- =====================================================================
-- 03. PL/SQL: trigger, procedure, view  (chay boi NOEL_SHOP)
-- Nghiep vu ton kho + vong doi don nam o DB de luon nhat quan.
-- =====================================================================

-- (1) Chi cho phep chuyen buoc hop le; ghi lich su khi don duoc tao / doi trang thai
CREATE OR REPLACE TRIGGER trg_orders_status_flow
BEFORE UPDATE OF status ON orders
FOR EACH ROW
WHEN (NEW.status <> OLD.status)
BEGIN
  IF NOT ( (:OLD.status = 'PENDING'   AND :NEW.status IN ('CONFIRMED','CANCELLED'))
        OR (:OLD.status = 'CONFIRMED' AND :NEW.status IN ('SHIPPING','CANCELLED'))
        OR (:OLD.status = 'SHIPPING'  AND :NEW.status IN ('DONE','CANCELLED')) ) THEN
    RAISE_APPLICATION_ERROR(-20001,
      'Khong the chuyen don tu ' || :OLD.status || ' sang ' || :NEW.status);
  END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_orders_history
AFTER INSERT OR UPDATE OF status ON orders
FOR EACH ROW
BEGIN
  IF INSERTING OR :NEW.status <> :OLD.status THEN
    INSERT INTO order_status_history (order_id, status) VALUES (:NEW.id, :NEW.status);
  END IF;
END;
/

-- (2) Dat hang: them dong hang -> tru kho (CHECK stock >= 0 se bao loi ORA-02290 neu het hang)
CREATE OR REPLACE TRIGGER trg_items_take_stock
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
  UPDATE products SET stock = stock - :NEW.qty WHERE id = :NEW.product_id;
END;
/

-- (3) Huy don -> cong hang tra lai kho
CREATE OR REPLACE TRIGGER trg_orders_restock
AFTER UPDATE OF status ON orders
FOR EACH ROW
WHEN (NEW.status = 'CANCELLED' AND OLD.status <> 'CANCELLED')
BEGIN
  FOR r IN (SELECT product_id, qty FROM order_items WHERE order_id = :NEW.id) LOOP
    UPDATE products SET stock = stock + r.qty WHERE id = r.product_id;
  END LOOP;
END;
/

-- (4) Tinh tien don: tam tinh, giam gia (lam tron xuong), phi giao (0 neu >= 500.000)
CREATE OR REPLACE PROCEDURE sp_finalize_order (p_order_id IN NUMBER) AS
  v_sub  NUMBER;
  v_pct  NUMBER := 0;
  v_disc NUMBER;
  v_ship NUMBER;
BEGIN
  SELECT NVL(SUM(unit_price * qty), 0) INTO v_sub FROM order_items WHERE order_id = p_order_id;
  BEGIN
    SELECT c.percent INTO v_pct
      FROM orders o JOIN coupons c ON c.code = o.coupon_code AND c.active = 1
     WHERE o.id = p_order_id;
  EXCEPTION WHEN NO_DATA_FOUND THEN v_pct := 0;
  END;
  v_disc := FLOOR(v_sub * v_pct / 100);
  v_ship := CASE WHEN v_sub - v_disc >= 500000 THEN 0 ELSE 30000 END;
  UPDATE orders
     SET subtotal = v_sub, discount = v_disc, ship_fee = v_ship,
         total = v_sub - v_disc + v_ship
   WHERE id = p_order_id;
END;
/

-- (5) View thong ke
CREATE OR REPLACE VIEW v_order_summary AS
SELECT o.id AS order_id, o.created_at, o.customer_name, o.phone, o.status,
       o.total, NVL(SUM(i.qty), 0) AS item_count
  FROM orders o LEFT JOIN order_items i ON i.order_id = o.id
 GROUP BY o.id, o.created_at, o.customer_name, o.phone, o.status, o.total;

CREATE OR REPLACE VIEW v_product_sold AS
SELECT p.id AS product_id, p.name, p.stock,
       NVL(SUM(CASE WHEN o.status <> 'CANCELLED' THEN i.qty END), 0) AS sold_qty
  FROM products p
  LEFT JOIN order_items i ON i.product_id = p.id
  LEFT JOIN orders o ON o.id = i.order_id
 GROUP BY p.id, p.name, p.stock;
