-- =====================================================================
-- 04. Du lieu mau (moi bang >= 5 ban ghi)  (chay boi NOEL_SHOP)
-- =====================================================================
-- Danh muc theo thiet ke trong bao cao (thu tu hien tren menu)
INSERT INTO categories (name) VALUES ('Cây thông');
INSERT INTO categories (name) VALUES ('Trang trí');
INSERT INTO categories (name) VALUES ('Đèn LED');
INSERT INTO categories (name) VALUES ('Quà tặng');
INSERT INTO categories (name) VALUES ('Trang phục');
INSERT INTO categories (name) VALUES ('Bánh kẹo');

-- 18 san pham (3 / danh muc). image_file = NULL -> giao dien hien o mau thay the,
-- quan tri co the tai anh len. Ton kho ban dau da cong them so luong cac don mau.
DECLARE
  PROCEDURE p (cat VARCHAR2, nm VARCHAR2, pr NUMBER, old NUMBER, stk NUMBER, col VARCHAR2, img VARCHAR2, d VARCHAR2) IS
  BEGIN
    INSERT INTO products (category_id, name, description, price, old_price, stock, color, image_file, added_on)
    SELECT id, nm, d, pr, old, stk, col, img, SYSDATE - 60 FROM categories WHERE name = cat;
  END;
BEGIN
  p('Cây thông','Cây thông Noel 1m2 xanh đậm',450000,0,40,'#2D6A4F',NULL,'Cây thông nhựa 1m2, tán dày, phù hợp bàn làm việc và góc nhỏ.');
  p('Cây thông','Cây thông Noel 1m8 phủ tuyết',890000,1190000,15,'#1B4332','p2.jpg','Cây thông nhựa cao cấp, lá dày, phủ tuyết nhân tạo. Chân sắt chắc chắn, lắp ráp trong 10 phút.');
  p('Cây thông','Cây thông Noel 2m1 sợi quang',1590000,1890000,8,'#10271F',NULL,'Cây thông 2m1 tích hợp sợi quang đổi màu, thích hợp phòng khách rộng.');
  p('Trang trí','Bộ 24 quả châu đỏ và vàng',129000,169000,100,'#C1121F','p5.jpg','Bộ 24 quả châu nhựa chống vỡ, đường kính 6cm, kèm dây treo.');
  p('Trang trí','Chuông vàng kèm nơ (bộ 6)',79000,99000,60,'#D4A72C','p6.jpg','Bộ 6 chuông vàng kèm nơ đỏ để treo cây thông hoặc cửa ra vào.');
  p('Trang trí','Vòng nguyệt quế treo cửa',189000,0,35,'#2D6A4F',NULL,'Vòng lá thông 40cm, trang trí nơ đỏ và quả thông.');
  p('Đèn LED','Dây đèn LED 10m nháy 8 chế độ',119000,0,100,'#D4A72C','p8.jpg','Dây đèn LED 10m, 8 chế độ nhấp nháy, ánh sáng vàng ấm.');
  p('Đèn LED','Đèn ông già Noel phát sáng',189000,0,20,'#9D0208','p9.jpg','Ông già Noel trang trí có đèn LED, dùng pin, cao 30cm.');
  p('Đèn LED','Rèm đèn LED thác nước 3x3m',329000,399000,30,'#F4D35E','p10.jpg','Rèm đèn thác nước 3x3m, 300 bóng LED, treo cửa sổ hoặc backdrop.');
  p('Quà tặng','Quả cầu tuyết pha lê',279000,0,18,'#457B9D',NULL,'Quả cầu tuyết pha lê có nhạc, chạy pin, quà tặng ý nghĩa.');
  p('Quà tặng','Gấu bông tuần lộc cao 35cm',219000,269000,35,'#7F5539','p11.jpg','Gấu bông tuần lộc mềm mại, cao 35cm.');
  p('Quà tặng','Hộp quà Giáng sinh (bộ 3 cỡ)',99000,0,70,'#9D0208',NULL,'Bộ 3 hộp quà giấy cứng nắp từ, kèm nơ.');
  p('Trang phục','Áo len họa tiết tuần lộc',299000,0,28,'#C1121F',NULL,'Áo len ấm họa tiết tuần lộc, freesize.');
  p('Trang phục','Bộ đồ ông già Noel người lớn',390000,450000,12,'#9D0208',NULL,'Bộ 5 món: áo, quần, mũ, đai và râu.');
  p('Trang phục','Mũ Noel nhung đỏ',35000,0,200,'#C1121F',NULL,'Mũ nhung đỏ viền lông, freesize.');
  p('Bánh kẹo','Gậy kẹo sọc đỏ trắng (túi 12)',59000,0,120,'#C1121F',NULL,'Túi 12 gậy kẹo bạc hà sọc đỏ trắng.');
  p('Bánh kẹo','Hộp bánh quy gừng (20 cái)',149000,0,45,'#B5651D',NULL,'Hộp 20 bánh quy gừng hình ông già Noel và cây thông.');
  p('Bánh kẹo','Kẹo socola ông già Noel (hộp 12)',89000,0,80,'#7F1D1D',NULL,'Hộp 12 viên kẹo socola bọc giấy bạc hình ông già Noel.');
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

-- 5 don hang mau nhu trong bao cao (moi don: 1 cay thong 1m8 + 2 bo qua chau + 1 day den, ma NOEL2026)
-- Di qua trigger nen ton kho + lich su trang thai tu cap nhat.
DECLARE
  v_id NUMBER;
  PROCEDURE new_order (nm VARCHAR2, ph VARCHAR2, ad VARCHAR2, nt VARCHAR2, mins NUMBER) IS
  BEGIN
    INSERT INTO orders (customer_name, phone, address, coupon_code, note, created_at)
    VALUES (nm, ph, ad, 'NOEL2026', nt, SYSTIMESTAMP - NUMTODSINTERVAL(mins, 'MINUTE'))
    RETURNING id INTO v_id;
    INSERT INTO order_items (order_id, product_id, product_name, unit_price, qty)
      SELECT v_id, id, name, price, 1 FROM products WHERE name = 'Cây thông Noel 1m8 phủ tuyết';
    INSERT INTO order_items (order_id, product_id, product_name, unit_price, qty)
      SELECT v_id, id, name, price, 2 FROM products WHERE name = 'Bộ 24 quả châu đỏ và vàng';
    INSERT INTO order_items (order_id, product_id, product_name, unit_price, qty)
      SELECT v_id, id, name, price, 1 FROM products WHERE name = 'Dây đèn LED 10m nháy 8 chế độ';
    sp_finalize_order(v_id);   -- tam tinh 1.267.000, giam 126.700, mien phi giao, tong 1.140.300
  END;
BEGIN
  new_order('Nguyễn Minh Anh','0901234567','12 Láng Hạ, phường Láng Hạ, quận Đống Đa, Hà Nội',NULL,50);
  UPDATE orders SET status='CONFIRMED' WHERE id=v_id;
  UPDATE orders SET status='SHIPPING'  WHERE id=v_id;
  UPDATE orders SET status='DONE'      WHERE id=v_id;

  new_order('Trần Quốc Bảo','0912345678','45 Hàng Bài, phường Hàng Bài, quận Hoàn Kiếm, Hà Nội',NULL,40);
  UPDATE orders SET status='CONFIRMED' WHERE id=v_id;
  UPDATE orders SET status='SHIPPING'  WHERE id=v_id;

  new_order('Lê Thu Hà','0987654321','88 Trần Phú, phường Hải Châu 1, quận Hải Châu, Đà Nẵng','Gói quà giúp mình nhé',30);
  UPDATE orders SET status='CONFIRMED' WHERE id=v_id;

  new_order('Phạm Đức Long','0933111222','21 Nguyễn Huệ, phường Bến Nghé, quận 1, TP Hồ Chí Minh',NULL,20);

  new_order('Võ Ngọc Mai','0868222333','15 Lê Lợi, phường Thạch Thang, quận Hải Châu, Đà Nẵng',NULL,10);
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
