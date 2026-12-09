# Kế hoạch dự án Noel Shop (Java + Oracle) – Nhóm 10

## 1. Mục tiêu
Làm lại Noel Shop (bản cũ: Java thuần, lưu file txt) thành bản mới: **Backend + Frontend chạy trên Oracle**,
đồng thời đáp ứng đủ 5 mục của môn Oracle (xem `yeu_cau_mon_oracle.md`).

Điểm môn Oracle: mục 1 (0.5) + mục 2 (2.5) + mục 3 (1) + **mục 4 (5)** + mục 5 (1).
=> Phần quản trị Oracle (mục 4) chiếm nửa số điểm, app web chỉ 1 điểm. Đừng dồn hết sức vào app.

## 2. Công nghệ đề xuất
| Thành phần | Chọn | Lý do |
|---|---|---|
| Backend | Java 17 + Spring Boot 3 (Maven), Spring JDBC/JPA, driver `ojdbc11` | Dễ kết nối Oracle, REST nhanh |
| Frontend | HTML/CSS/JS thuần gọi REST API (đặt trong `static/` của Spring Boot) | Tận dụng lại giao diện Noel cũ, ít rắc rối hơn React |
| DB | Oracle Free, service `FREEPDB1` tại <DB_HOST>:1521 | Đã có sẵn |
| Quản lý code | Git + GitHub, mỗi người 1 nhánh | |

(Nếu muốn FE tách riêng bằng React/Vite thì vẫn làm được, nhưng tốn công hơn mà điểm mục 5 chỉ 1đ.)

## 3. Thiết kế DB (mục 1, 2)
- Tablespace mới: `NOEL_DATA` (datafile riêng), `NOEL_TEMP` nếu cần
- User mới: `NOEL_SHOP` (default tablespace = `NOEL_DATA`, có quota). **App chỉ dùng user này, không dùng `sys`.**
- Bảng (mỗi bảng >= 5 bản ghi):
  - `CATEGORIES` (id, name)
  - `PRODUCTS` (id, category_id, name, price, old_price, stock, image_file, description, visible, added_on)
  - `COUPONS` (code, percent, active)  – NOEL2026 10%, GIANGSINH 15%
  - `ORDERS` (id từ 1001, customer_name, phone, address, note, coupon_code, discount, ship_fee, total, status, created_at)
  - `ORDER_ITEMS` (order_id, product_id, product_name, unit_price, qty)  – chụp lại tên/giá lúc đặt
  - `ORDER_STATUS_HISTORY` (id, order_id, status, changed_at)
  - `ADMINS` (username, password_hash)
- Ràng buộc: PK, FK, CHECK (price > 0, stock >= 0, status IN (...)), UNIQUE, sequence/identity.
- Giữ nguyên nghiệp vụ cũ: tính tiền (giảm giá -> phí ship 0 nếu >= 500.000 else 30.000), trừ kho khi đặt, hủy thì cộng lại, 5 trạng thái, ẩn thay vì xóa sản phẩm.
- Nên đưa logic "đặt hàng + trừ kho" vào transaction (có thể thêm 1 procedure/trigger PL/SQL để ăn điểm).

## 4. Các giai đoạn
**Giai đoạn 0 – Chuẩn bị (0.5 ngày)**
1. Kiểm tra kết nối `FREEPDB1` (sqlplus/SQL Developer/DBeaver), xem Oracle chạy Docker hay cài trực tiếp (ảnh hưởng cách làm shutdown/datafile ở mục 4).
2. Tạo repo Git, khung Spring Boot, thống nhất quy ước nhánh.
3. Kiểm tra mã nguồn Java thuần cũ (hiện chưa có trong thư mục `oracle_java`, chỉ có file báo cáo) để tái sử dụng ảnh, CSS, 18 sản phẩm mẫu.

**Giai đoạn 1 – Database (1–2 ngày)** – nền tảng cho mọi người
Tạo tablespace, user, bảng, ràng buộc, dữ liệu mẫu, sơ đồ quan hệ (ERD). Chốt script `01_create_*.sql`, `02_tables.sql`, `03_data.sql`. Backend và FE chỉ bắt đầu nối DB sau bước này.

**Giai đoạn 2 – Song song (3–5 ngày)**
- BE: API sản phẩm, giỏ hàng, đặt hàng, tra cứu/hủy đơn, API admin (đăng nhập, đơn, sản phẩm, tồn kho)
- FE: trang chủ, chi tiết, giỏ, checkout, tra cứu, trang admin (dùng dữ liệu giả/mock trước, ghép API sau)
- DB/Admin: viết 10+ truy vấn, làm toàn bộ mục 4

**Giai đoạn 3 – Ghép + test (2 ngày)** – chạy luồng đủ 3 kịch bản trong báo cáo cũ, sửa lỗi.

**Giai đoạn 4 – Báo cáo + demo (2 ngày)** – cập nhật báo cáo, chụp ảnh minh hoạ, tập demo.

## 5. Phân công 4 người
| Người | Vai trò | Việc chính | Mục điểm |
|---|---|---|---|
| 1 | **DB lead** | Phân tích thực thể, ERD, tablespace + user mới, tạo bảng/ràng buộc, dữ liệu mẫu, >= 10 truy vấn (cơ bản, lồng nhau, GROUP BY, hàm thống kê), PL/SQL tuỳ chọn. Xong thì hỗ trợ người 4 | 1, 2, 3 |
| 2 | **Backend** | Spring Boot, kết nối Oracle, entity/repository, service tính tiền + đặt hàng (transaction), REST API khách + admin, đăng nhập admin, upload ảnh | 5 |
| 3 | **Frontend** | Giao diện khách + admin, gọi API, responsive, giỏ hàng, polling đơn mới. Viết phần giới thiệu/mô tả thực thể cho báo cáo | 5, 1 |
| 4 | **Oracle admin** | Mục 4: start/shutdown/read only/restricted session; thêm/sửa/xoá tablespace, move datafile, autoextend, truy vấn `DBA_TABLESPACES`/`DBA_DATA_FILES`, khôi phục datafile mất; user, role, profile, phân quyền; expdp/impdp schema `NOEL_SHOP`. Chụp màn hình + log từng bước | 4 |

Mục 4 nặng nhất nên người 1 chia sẻ: người 1 lấy "người dùng, phân quyền, chức danh" + "import/export", người 4 lấy "instance" + "tablespace/datafile".
Có thể đổi vai trò theo sở trường, nhưng mỗi người nên có script/ảnh minh hoạ để trả lời được khi thầy hỏi.

## 6. Lưu ý quan trọng
- **Mục 4 làm trên cùng 1 server** (shutdown, read only, xoá datafile) sẽ ngắt kết nối của cả nhóm và của app. Thống nhất giờ làm, hoặc dựng thêm 1 DB riêng để thử các thao tác nguy hiểm, và **backup trước** khi thử "mất datafile".
- Các thao tác mục 4 cần quyền OS trên server (SSH root, đã có) hoặc `sqlplus / as sysdba` trong máy chủ.
- Cổng 1521 đang mở ra Internet và đăng nhập bằng `sys`: nên đổi mật khẩu sau khi nộp bài, và không commit `server_info.md` lên Git (thêm vào `.gitignore`). App dùng user `NOEL_SHOP`, đọc mật khẩu từ biến môi trường.
- Server chỉ 1 vCPU/1GB RAM: chạy app Java trên máy từng người (kết nối từ xa tới DB), chưa cần deploy lên server; nếu cần deploy cuối kỳ thì cài JDK 17 trên server.
- Chạy sớm một bản "walking skeleton" (1 API đọc sản phẩm từ Oracle + 1 trang hiển thị) để phát hiện lỗi kết nối/driver trước khi chia nhỏ việc.

## 7. Việc làm ngay
1. Kiểm tra kết nối Oracle và môi trường server (Docker hay cài trực tiếp).
2. Tạo tablespace `NOEL_DATA` + user `NOEL_SHOP`.
3. Khởi tạo project Spring Boot + repo Git.
