# Database (Mục 1–3)

Thứ tự chạy (host = máy chạy Oracle, PDB = `FREEPDB1`):

| File | Chạy bằng | Nội dung |
|---|---|---|
| `01_create_tablespace_user.sql` | `sys as sysdba` – `@01_... <mật_khẩu>` | Tablespace `NOEL_DATA`, `NOEL_TEMP`, user `NOEL_SHOP` |
| `00_drop_all.sql` | `NOEL_SHOP` | (tuỳ chọn) xoá sạch để làm lại |
| `02_tables.sql` | `NOEL_SHOP` | 7 bảng + PK/FK/CHECK/UNIQUE/index |
| `03_plsql_logic.sql` | `NOEL_SHOP` | 4 trigger, thủ tục `sp_finalize_order`, 2 view |
| `04_data.sql` | `NOEL_SHOP` | Dữ liệu mẫu (6 danh mục, 18 sản phẩm, 5 mã giảm giá, 5 admin, 6 đơn) |
| `05_queries.sql` | `NOEL_SHOP` | 17 truy vấn (cơ bản, JOIN, lồng nhau, nhóm, thống kê, hàm phân tích) |

## Thực thể và quan hệ
```
CATEGORIES 1──* PRODUCTS 1──* ORDER_ITEMS *──1 ORDERS 1──* ORDER_STATUS_HISTORY
                                                  *──0..1 COUPONS
ADMINS (độc lập)
```
- `ORDER_ITEMS` lưu lại tên và giá lúc đặt nên đổi giá không làm đổi đơn cũ.
- Sản phẩm không bị xoá, chỉ ẩn (`visible = 0`).

## Nghiệp vụ nằm trong DB
- `trg_items_take_stock`: thêm dòng hàng → trừ kho. `CHECK (stock >= 0)` chặn bán quá số hàng.
- `trg_orders_restock`: huỷ đơn → cộng hàng lại.
- `trg_orders_status_flow`: chỉ cho đi đúng bước PENDING → CONFIRMED → SHIPPING → DONE (huỷ được trước khi giao xong).
- `trg_orders_history`: tự ghi lịch sử trạng thái.
- `sp_finalize_order(id)`: tính tạm tính, giảm giá (làm tròn xuống), phí giao (miễn phí từ 500.000₫), tổng; `CHECK` đảm bảo `total = subtotal - discount + ship_fee`.

Sơ đồ quan hệ: dùng SQL Developer → *View → Data Modeler → Browser* hoặc DBeaver *ER Diagram* trên schema `NOEL_SHOP`.
