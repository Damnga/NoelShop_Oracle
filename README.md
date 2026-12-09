# Noel Shop (Java + Oracle)

Website bán đồ Giáng sinh – Bài tập lớn **Công nghệ Java** và môn **Quản trị CSDL Oracle**, Nhóm 10.

| Thư mục | Nội dung |
|---|---|
| `database/` | Script tạo tablespace, user, bảng, dữ liệu, trigger, 17 truy vấn (mục 1–3 yêu cầu Oracle) |
| `admin/` | Script quản trị Oracle (mục 4) kèm log chạy thật |
| `backend/` | Spring Boot 3 + JDBC + Oracle (REST API) |
| `frontend/` | HTML/CSS/JS thuần (cửa hàng + trang quản trị), được đóng gói cùng backend |
| `docs/` | Yêu cầu môn học, kế hoạch, phân công |

## Chạy ứng dụng
1. Cài JDK 17 và Maven.
2. Tạo DB: chạy `database/01..04` (xem `database/README.md`).
3. `cp .env.example .env`, điền `DB_HOST`, `DB_PASSWORD` (user `NOEL_SHOP`).
4. `backend/run-local.sh` (Git Bash/Linux) hoặc `backend/run-local.ps1` (PowerShell).
5. Mở http://localhost:8080 (cửa hàng) và http://localhost:8080/admin/login.html (quản trị).

Tài khoản quản trị mẫu: `admin` / `admin123` (đổi sau khi triển khai). Mã giảm giá: `NOEL2026` (10%), `GIANGSINH` (15%).

Kiểm thử: `mvn test` (quy tắc tính tiền, vòng đời đơn).

## Chức năng
- Khách: xem/lọc/tìm/sắp xếp, chi tiết, giỏ hàng, mã giảm giá, phí giao, đặt hàng COD, tra cứu và tự huỷ đơn.
- Quản trị: đăng nhập, danh sách đơn có lọc và cảnh báo đơn mới (poll 15 giây), xử lý đơn từng bước, huỷ đơn (trả kho), in phiếu giao, thêm/sửa/ẩn sản phẩm, tải ảnh, chỉnh tồn kho.

> Không commit mật khẩu / thông tin kết nối. Dùng `.env` (đã bị `.gitignore`).
