-- =====================================================================
-- 05. 15 truy van SQL (co ban, long nhau, nhom, ham thong ke)  (NOEL_SHOP)
-- =====================================================================
SET LINESIZE 200 PAGESIZE 100
COL name FORMAT A32
COL customer_name FORMAT A22

PROMPT === Q1. [Co ban] San pham dang ban, gia giam dan
SELECT id, name, price FROM products WHERE visible = 1 ORDER BY price DESC;

PROMPT === Q2. [Co ban] San pham dang giam gia va phan tram giam
SELECT name, old_price, price, ROUND((old_price - price) / old_price * 100) AS giam_pct
  FROM products WHERE old_price > 0 ORDER BY giam_pct DESC;

PROMPT === Q3. [Co ban] Tim san pham theo tu khoa (khong phan biet hoa thuong)
SELECT id, name FROM products WHERE LOWER(name) LIKE '%noel%' OR LOWER(description) LIKE '%noel%';

PROMPT === Q4. [JOIN] San pham kem ten danh muc
SELECT c.name AS danh_muc, p.name, p.price, p.stock
  FROM products p JOIN categories c ON c.id = p.category_id ORDER BY c.name, p.name;

PROMPT === Q5. [Nhom] So san pham, gia TB, gia thap/cao nhat theo danh muc
SELECT c.name AS danh_muc, COUNT(*) so_sp, ROUND(AVG(p.price)) gia_tb, MIN(p.price) thap_nhat, MAX(p.price) cao_nhat
  FROM products p JOIN categories c ON c.id = p.category_id GROUP BY c.name ORDER BY so_sp DESC;

PROMPT === Q6. [Nhom + HAVING] Danh muc co tong ton kho > 150
SELECT c.name AS danh_muc, SUM(p.stock) tong_ton
  FROM products p JOIN categories c ON c.id = p.category_id GROUP BY c.name HAVING SUM(p.stock) > 150;

PROMPT === Q7. [Long nhau] San pham co gia cao hon gia trung binh
SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products) ORDER BY price DESC;

PROMPT === Q8. [Long nhau - NOT EXISTS] San pham chua tung duoc dat
SELECT p.id, p.name FROM products p
 WHERE NOT EXISTS (SELECT 1 FROM order_items i WHERE i.product_id = p.id);

PROMPT === Q9. [Long nhau - IN] Khach da tung dat mon trong danh muc 'Cay thong'
SELECT DISTINCT customer_name, phone FROM orders
 WHERE id IN (SELECT i.order_id FROM order_items i JOIN products p ON p.id = i.product_id
                JOIN categories c ON c.id = p.category_id WHERE c.name = 'Cây thông');

PROMPT === Q10. [Thong ke] So don va doanh thu theo trang thai (khong tinh don huy trong tong)
SELECT status, COUNT(*) so_don, SUM(total) tong_tien FROM orders GROUP BY status ORDER BY so_don DESC;

PROMPT === Q11. [Thong ke] Tong doanh thu, don trung binh, don lon nhat (tru don huy)
SELECT COUNT(*) so_don, SUM(total) doanh_thu, ROUND(AVG(total)) don_tb, MAX(total) don_max, MIN(total) don_min
  FROM orders WHERE status <> 'CANCELLED';

PROMPT === Q12. [Top N] 5 san pham ban chay nhat
SELECT name, sold_qty FROM v_product_sold ORDER BY sold_qty DESC FETCH FIRST 5 ROWS ONLY;

PROMPT === Q13. [Nhom] Tong chi tieu moi khach (theo so dien thoai)
SELECT phone, MAX(customer_name) khach, COUNT(*) so_don, SUM(total) tong_chi
  FROM orders WHERE status <> 'CANCELLED' GROUP BY phone ORDER BY tong_chi DESC;

PROMPT === Q14. [Ham phan tich] Xep hang san pham theo gia trong tung danh muc
SELECT c.name AS danh_muc, p.name, p.price,
       RANK() OVER (PARTITION BY c.name ORDER BY p.price DESC) AS hang
  FROM products p JOIN categories c ON c.id = p.category_id;

PROMPT === Q15. [JOIN nhieu bang] Chi tiet don hang kem lich su trang thai moi nhat
SELECT o.id, o.customer_name, o.status, o.total, h.changed_at AS cap_nhat_cuoi
  FROM orders o JOIN order_status_history h ON h.order_id = o.id
 WHERE h.changed_at = (SELECT MAX(changed_at) FROM order_status_history WHERE order_id = o.id)
 ORDER BY o.id;

PROMPT === Q16. [Canh bao] San pham sap het hang (ton <= 25)
SELECT name, stock FROM products WHERE stock <= 25 ORDER BY stock;

PROMPT === Q17. [Hieu qua ma giam gia] So don va tong giam theo ma
SELECT NVL(coupon_code, '(khong dung)') ma, COUNT(*) so_don, SUM(discount) tong_giam FROM orders GROUP BY coupon_code;
