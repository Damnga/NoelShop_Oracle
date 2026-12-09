# Quản trị Oracle (Mục 4)

Chạy trên server có container `oracle-db`: `docker exec -it oracle-db sqlplus / as sysdba`
(hoặc dùng `runsql` tương tự). Mỗi script có log chạy thật trong `output/`.

| Yêu cầu | File | Đã chạy thật? |
|---|---|---|
| 4.1 Instance: start/shutdown/read only/restricted | `01_instance.sql` | Phần A (xem trạng thái) an toàn. Phần B (PDB riêng) và C (CDB) **chưa chạy** vì DB đang dùng chung. |
| 4.2 Thêm/sửa/xoá tablespace, di chuyển datafile, autoextend, truy vấn thông tin | `02_tablespace_datafile.sql` | Có (`output/02_*.log`) |
| 4.2 Khôi phục datafile bị mất | `03_recovery_datafile.sql` | Có (`output/03_*.log`) |
| 4.3 User, phân quyền, profile (chức danh), role | `04_users_roles_profiles.sql` | Có (`output/04_*.log`) |
| 4.4 Export / import 1 schema (Data Pump) | `05_export_import.sh` | Có (`output/05_*.log`): export 7 bảng rồi import sang `NOEL_SHOP_COPY`, đối chiếu 18/18 sản phẩm, 6/6 đơn |

## Lưu ý riêng của Oracle Free trong Docker
- Tablespace mặc định là **BIGFILE** (không `ADD DATAFILE` được, lỗi ORA-32771) → dùng `CREATE SMALLFILE TABLESPACE`.
- **Không hỗ trợ** `ALTER DATABASE MOVE DATAFILE` online (ORA-00439) → di chuyển datafile bằng cách OFFLINE tablespace, `mv`, `RENAME DATAFILE`, ONLINE.
- DB ở chế độ **NOARCHIVELOG** → khôi phục datafile bằng bản sao lúc tablespace OFFLINE NORMAL. Bật ARCHIVELOG nếu muốn dùng RMAN `RESTORE/RECOVER` đầy đủ.
- Server chỉ ~2GB RAM nên Data Pump chạy chậm; không chạy 2 job cùng lúc.
