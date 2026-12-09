# III. YÊU CẦU NỘI DUNG (môn Oracle)

| STT | Nội dung | Đánh giá |
|-----|----------|----------|
| 1 | Giới thiệu đề tài, mô tả các thực thể, mối quan hệ các thực thể | 0.5 |
| 2 | Xây dựng được cơ sở dữ liệu bao gồm: tạo các bảng, khóa chính, liên kết giữa các bảng, tạo các ràng buộc, hiển thị lược đồ quan hệ, nhập dữ liệu cho cơ sở dữ liệu (tối thiểu mỗi bảng 5 bản ghi). **Lưu ý: Các bảng dữ liệu của đề tài được tạo trong 1 user mới, dữ liệu được lưu trong 1 tablespace mới hoàn toàn không phải tablespace có sẵn.** | 2.5 |
| 3 | Thiết kế một số truy vấn cơ sở dữ liệu SQL bao gồm: truy vấn cơ bản, truy vấn lồng nhau, nhóm truy vấn, các hàm thống kê... (tối thiểu 10 truy vấn) | 1 |
| 4 | Quản trị CSDL Oracle (xem chi tiết bên dưới) | 5 |
| 5 | Xây dựng các ứng dụng chạy đơn giản chạy trên web kết nối đến CSDL Oracle sử dụng các công nghệ như Oracle Form, Oracle Apex, Java, PHP, v.v.. Ví dụ: Xây dựng 1 website quản lý nhân sự cho phép hiển thị danh sách nhân viên, danh sách phòng ban, thêm, sửa, xoá được các thông tin cơ bản. | 1 |
| | **Tổng** | **10** |

## Chi tiết mục 4 – Quản trị CSDL Oracle (5 điểm)

- **Quản lý Instance:** minh hoạ các chế độ start, shutdown database, read only, restricted session, ...
- **Quản lý Tablespace & Datafile:**
  - Thêm, sửa, xoá tablespace
  - Di chuyển vị trí các datafile
  - Bật/tắt tự động mở rộng của 1 datafile
  - Truy vấn các thông tin liên quan đến tablespace và datafile
  - Khôi phục datafile bị mất
- **Quản trị người dùng, phân quyền, chức danh**
- **Minh hoạ import, export 1 schema**
