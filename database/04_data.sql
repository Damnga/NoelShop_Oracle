-- =====================================================================
-- 04. Du lieu mau (moi bang >= 5 ban ghi)  (chay boi NOEL_SHOP)
-- =====================================================================
INSERT INTO categories (name) VALUES ('Cây thông');
INSERT INTO categories (name) VALUES ('Đèn trang trí');
INSERT INTO categories (name) VALUES ('Đồ treo cây');
INSERT INTO categories (name) VALUES ('Quà tặng');
INSERT INTO categories (name) VALUES ('Trang trí nhà cửa');
INSERT INTO categories (name) VALUES ('Phụ kiện hóa trang');

-- Helper: them san pham theo ten danh muc
DECLARE
  PROCEDURE p (cat VARCHAR2, nm VARCHAR2, pr NUMBER, old NUMBER, stk NUMBER, col VARCHAR2, d VARCHAR2, days NUMBER) IS
  BEGIN
    INSERT INTO products (category_id, name, description, price, old_price, stock, color, image_file, added_on)
    SELECT id, nm, d, pr, old, stk, col, NULL, SYSDATE - days FROM categories WHERE name = cat;
  END;
BEGIN
  p('Cây thông','Cây thông Noel 1m2',450000,520000,40,'#2D6A4F','Cây thông xanh 1m2, tán dày, đế kim loại chắc chắn.',90);
  p('Cây thông','Cây thông Noel 1m8',890000,1050000,25,'#1B4332','Cây thông 1m8, 600 nhánh, dễ lắp ráp.',90);
  p('Cây thông','Cây thông tuyết 2m1',1590000,0,10,'#B7C9C2','Cây phủ tuyết trắng 2m1, phù hợp sảnh và cửa hàng.',60);
  p('Đèn trang trí','Dây đèn LED 10m ánh ấm',119000,150000,80,'#D4A72C','Dây đèn LED 10m, 8 chế độ nhấp nháy, dùng điện.',80);
  p('Đèn trang trí','Dây đèn thả sao băng',159000,0,60,'#F4D35E','Đèn thả sao băng 3m, ánh sáng trắng ấm.',45);
  p('Đèn trang trí','Đèn lồng ông già Noel',219000,0,30,'#C1121F','Đèn lồng vải hình ông già Noel, cao 40cm.',5);
  p('Đồ treo cây','Bộ 24 quả châu đỏ vàng',99000,129000,100,'#C1121F','Bộ 24 quả châu nhựa chống vỡ, đường kính 6cm.',70);
  p('Đồ treo cây','Bộ 12 bông tuyết treo',69000,0,90,'#8ECAE6','Bông tuyết nhựa trong suốt, kèm dây treo.',40);
  p('Đồ treo cây','Ngôi sao đỉnh cây vàng',79000,0,50,'#D4A72C','Ngôi sao gắn đỉnh cây, có đèn LED.',3);
  p('Quà tặng','Hộp quà Noel size M',89000,0,70,'#9D0208','Hộp quà giấy cứng, nắp từ, kèm nơ.',60);
  p('Quà tặng','Tất treo quà Noel',49000,0,120,'#C1121F','Tất len treo lò sưởi, dài 45cm.',55);
  p('Quà tặng','Hộp nhạc quả cầu tuyết',259000,320000,20,'#457B9D','Quả cầu tuyết có nhạc, chạy pin.',30);
  p('Trang trí nhà cửa','Vòng nguyệt quế treo cửa',189000,0,35,'#2D6A4F','Vòng lá thông 40cm, trang trí nơ đỏ.',50);
  p('Trang trí nhà cửa','Thảm chùi chân Noel',129000,0,45,'#7F5539','Thảm cao su họa tiết tuần lộc, 40x60cm.',25);
  p('Trang trí nhà cửa','Rèm cửa sổ tuyết rơi',249000,299000,18,'#CAD2C5','Rèm voan in họa tiết bông tuyết, 1m4 x 2m.',4);
  p('Phụ kiện hóa trang','Mũ ông già Noel',59000,0,150,'#C1121F','Mũ nhung đỏ viền lông, freesize.',75);
  p('Phụ kiện hóa trang','Bộ đồ ông già Noel người lớn',349000,420000,22,'#9D0208','Bộ 5 món: áo, quần, mũ, đai, râu.',20);
  p('Phụ kiện hóa trang','Bờm sừng tuần lộc',39000,0,110,'#7F5539','Bờm sừng tuần lộc có chuông nhỏ.',2);
END;
/

INSERT INTO coupons VALUES ('NOEL2026', 10, 1);
INSERT INTO coupons VALUES ('GIANGSINH', 15, 1);
INSERT INTO coupons VALUES ('WELCOME5', 5, 1);
INSERT INTO coupons VALUES ('SINHVIEN', 8, 1);
INSERT INTO coupons VALUES ('BLACKFRIDAY', 20, 0);

-- Admin: mat khau mac dinh admin123 (doi sau khi trien khai)
DECLARE
  PROCEDURE a (u VARCHAR2, n VARCHAR2) IS
    s VARCHAR2(32) := LOWER(RAWTOHEX(SYS_GUID()));
  BEGIN
    INSERT INTO admins (username, salt, password_hash, full_name)
    VALUES (u, s, LOWER(RAWTOHEX(STANDARD_HASH(s || 'admin123', 'SHA256'))), n);
  END;
BEGIN
  a('admin',  'Quản trị viên');
  a('quynh',  'Nguyễn Thị Diễm Quỳnh');
  a('nga',    'Đàm Thị Nga');
  a('trong',  'Vương Ngọc Trọng');
  a('trung',  'Bùi Đức Trung');
END;
/

-- Don hang mau: di qua trigger nen ton kho + lich su tu cap nhat
DECLARE
  v_id NUMBER;
  PROCEDURE new_order (nm VARCHAR2, ph VARCHAR2, ad VARCHAR2, cp VARCHAR2, nt VARCHAR2, days NUMBER) IS
  BEGIN
    INSERT INTO orders (customer_name, phone, address, coupon_code, note, created_at)
    VALUES (nm, ph, ad, cp, nt, SYSTIMESTAMP - NUMTODSINTERVAL(days, 'DAY'))
    RETURNING id INTO v_id;
  END;
  PROCEDURE item (pname VARCHAR2, q NUMBER) IS
  BEGIN
    INSERT INTO order_items (order_id, product_id, product_name, unit_price, qty)
    SELECT v_id, id, name, price, q FROM products WHERE name = pname;
  END;
BEGIN
  new_order('Nguyễn Văn An','0912345678','12 Láng Hạ, Đống Đa, Hà Nội','NOEL2026',NULL,6);
  item('Cây thông Noel 1m8',2); item('Dây đèn LED 10m ánh ấm',1);
  sp_finalize_order(v_id);
  UPDATE orders SET status='CONFIRMED' WHERE id=v_id;
  UPDATE orders SET status='SHIPPING'  WHERE id=v_id;
  UPDATE orders SET status='DONE'      WHERE id=v_id;

  new_order('Trần Thị Bình','0987654321','45 Nguyễn Trãi, Thanh Xuân, Hà Nội','GIANGSINH','Gọi trước khi giao',5);
  item('Cây thông Noel 1m8',2); item('Dây đèn LED 10m ánh ấm',1);
  sp_finalize_order(v_id);
  UPDATE orders SET status='CONFIRMED' WHERE id=v_id;
  UPDATE orders SET status='SHIPPING'  WHERE id=v_id;
  UPDATE orders SET status='DONE'      WHERE id=v_id;

  new_order('Lê Hoàng Cường','0901112233','8 Trần Phú, Hà Đông, Hà Nội',NULL,NULL,3);
  item('Bộ 24 quả châu đỏ vàng',1); item('Mũ ông già Noel',2);
  sp_finalize_order(v_id);
  UPDATE orders SET status='CONFIRMED' WHERE id=v_id;
  UPDATE orders SET status='SHIPPING'  WHERE id=v_id;

  new_order('Phạm Thu Dung','0933445566','21 Kim Mã, Ba Đình, Hà Nội','WELCOME5','Giao giờ hành chính',2);
  item('Hộp nhạc quả cầu tuyết',1); item('Tất treo quà Noel',3);
  sp_finalize_order(v_id);
  UPDATE orders SET status='CONFIRMED' WHERE id=v_id;

  new_order('Đỗ Minh Em','0977889900','99 Cầu Giấy, Cầu Giấy, Hà Nội',NULL,NULL,1);
  item('Cây thông tuyết 2m1',1);
  sp_finalize_order(v_id);

  new_order('Vũ Thị Phương','0966778899','5 Giải Phóng, Hai Bà Trưng, Hà Nội','SINHVIEN','Khách hủy vì đổi ý',1);
  item('Bộ đồ ông già Noel người lớn',1); item('Bờm sừng tuần lộc',2);
  sp_finalize_order(v_id);
  UPDATE orders SET status='CANCELLED' WHERE id=v_id;
END;
/
COMMIT;

-- Kiem tra
SELECT 'categories' t, COUNT(*) n FROM categories UNION ALL
SELECT 'products', COUNT(*) FROM products UNION ALL
SELECT 'coupons', COUNT(*) FROM coupons UNION ALL
SELECT 'orders', COUNT(*) FROM orders UNION ALL
SELECT 'order_items', COUNT(*) FROM order_items UNION ALL
SELECT 'order_status_history', COUNT(*) FROM order_status_history UNION ALL
SELECT 'admins', COUNT(*) FROM admins;
