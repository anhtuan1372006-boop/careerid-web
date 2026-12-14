# CareerID — Lật trang tới cơ hội · Hồ sơ số & Tạo CV có minh chứng

**CareerID** là nền tảng **Hồ sơ số quá trình học tập – thực tập – dự án** kết hợp **trình tạo CV tiếng Việt cao cấp** (giao diện giấy kem – xanh mint – cam ấm, font **Inter** hiển thị chuẩn dấu tiếng Việt kể cả dấu ghép `ẫ, ỗ, ễ`), hoạt động đồng bộ cả **Trực tuyến (Supabase Cloud)** lẫn **Trên thiết bị (Demo/Offline)**.

## Điểm nổi bật

### 1. Studio thiết kế CV thương mại cao cấp & Xuất PDF Vector chữ chọn được
- **3 phong cách CV đẳng cấp cao + 7 mẫu chuyên ngành chuẩn A4 (`794×1123px`)**:
  - **`Doanh nghiệp (Executive Sidebar)`**: thanh bên màu đậm sang trọng, huy hiệu Monogram 2 vòng, thanh kỹ năng trực quan, dải số liệu tóm tắt từ dữ liệu thật và lưới học vấn nổi bật.
  - **`Sáng tạo (Editorial Portfolio)`**: banner kiến trúc nổi bật, trích dẫn định vị, thẻ kinh nghiệm & dự án bố cục 2 cột tạp chí.
  - **`Quốc tế ATS (Harvard · Big Tech)`**: đường kẻ kép sang trọng, typography tinh tế chuẩn đọc 100% ATS.
- **6 bảng màu thương mại cao cấp** (`Ngọc lục bảo`, `Navy Doanh nghiệp`, `Cam đất Studio`, `Tím Hoàng gia`, `Than chì Tối giản`, `Xanh mint`), **3 cặp phông chữ Việt hóa** (`Inter`, `Lora + Inter`, `Cổ điển`), **3 mật độ bố cục** (`Thoáng`, `Chuẩn`, `Gọn`) và **2 ngôn ngữ CV** (`Tiếng Việt`, `English`).
- **Tự động giữ thẩm mỹ kể cả khi CV ngắn gọn hoặc chưa có ảnh**: tự tạo huy hiệu Monogram 2 vòng cao cấp (bật/tắt tùy ý), tự căn mật độ thoáng cân đối, tự ẩn mục trống, không rò rỉ ảnh mẫu mặc định.
- **Tích hợp mã QR & Nhãn tin cậy ngay trên CV**: bật/tắt mã QR trỏ về hồ sơ số công khai (`/p/:slug`) và 4 mức độ tin cậy (`Tự khai`, `Có minh chứng`, `Đã xác nhận`, `Đối tác cấp`).
- **Xuất PDF Vector chữ chọn được & link bấm được + PNG 3x**:
  - **PDF Vector (Mặc định khuyên dùng)**: nhúng trực tiếp font tĩnh `Inter`/`Lora` tiếng Việt chuẩn, bôi đen/tìm kiếm chữ 100%, email/website/mã QR bấm được trực tiếp, phóng to 800% không vỡ nét.
  - **PNG 3x & PDF Ảnh 3x** + **In trực tiếp (`Ctrl+P`)**.
- **AI rà soát & nâng cấp toàn bộ CV (1 bấm) tuân thủ Luật Trí tuệ nhân tạo 134/2025/QH15**: chấm điểm CV minh bạch 100 điểm theo 5 tiêu chí, chỉ gợi ý viết lại câu chữ từ dữ liệu người dùng đã nhập (không tự bịa số liệu), luôn gắn nhãn `AI gợi ý`, cho duyệt từng mục trước khi áp dụng và bật/tắt hoàn toàn trong Tài khoản.

### 2. Hồ sơ số quá trình (8+ học kỳ linh hoạt)
- **Dòng thời gian học kỳ động** (`/hoc-ky`): tự chia học kỳ cho chương trình `3.5 / 4 / 4.5 / 5 / 6 năm`, hỗ trợ `2` hoặc `3` học kỳ/năm và nút `+ Thêm học kỳ`.
- **14 loại mục trải nghiệm & Minh chứng an toàn** (`/ho-so/them-muc`): tự động nén ảnh và loại bỏ siêu dữ liệu EXIF/GPS trên trình duyệt, tính mã băm SHA-256, phát hiện tệp trùng/rủi ro, lưu lịch sử phiên bản và cảnh báo khi sửa mục đã xác nhận.
- **Mời người hướng dẫn xác nhận** (`/xac-nhan/:token`): gửi liên kết xác nhận một lần cho giảng viên/mentor/quản lý; không ai (kể cả quản trị viên) tự gắn được nhãn `Đã xác nhận`.
- **Bản đồ kỹ năng** (`/ky-nang`) & **Tạo CV theo tin tuyển dụng (JD)** (`/theo-vi-tri`): tự chuẩn hóa kỹ năng, chấm điểm mức phù hợp, chỉ ra kỹ năng còn thiếu và tạo CV mới ngay từ các mục phù hợp nhất.
- **Liên kết chia sẻ có thu hồi & mã PIN** (`/chia-se`, `/p/:slug`): tạo nhiều liên kết theo từng nhà tuyển dụng, đặt hạn dùng, mã PIN, mã QR và có nút báo cáo sai phạm.
- **Hộp chứng nhận từ đối tác** (`/chung-nhan`), **Tra cứu chứng nhận công khai** (`/tra-cuu`) và **Cổng vận hành** (`/van-hanh` với xác thực 2 bước TOTP, cấp/thu hồi chứng nhận hàng loạt, xử lý báo cáo, nhật ký kiểm tra).
- **Nhập CV có sẵn** (`/nhap-cv`): đọc trực tiếp tệp PDF (có lớp chữ), DOCX hoặc văn bản dán trên trình duyệt để dựng lại CV đẹp chỉ trong 1 phút.
- **Quyền sở hữu dữ liệu đầy đủ** (`/tai-khoan`): quản lý đồng ý xử lý dữ liệu, xuất toàn bộ Hồ sơ số + CV + minh chứng thành tệp **ZIP** miễn phí bất kỳ lúc nào.

### 3. CV số hoàn chỉnh: Tệp Hồ sơ số
- **Tệp Hồ sơ số** (`/ho-so-so`): đóng gói toàn bộ hồ sơ (8+ học kỳ, mọi trải nghiệm, minh chứng gốc ảnh/PDF, bản đồ kỹ năng, các bản CV PDF, mã QR) vào **một tệp `.html` duy nhất**. Tệp mở được trên mọi máy tính và điện thoại, không cần mạng, không cần cài đặt.
- **Kiểm tra toàn vẹn**: tệp mang mã SHA-256 của toàn bộ dữ liệu và của từng minh chứng; nhà tuyển dụng bấm "Kiểm tra toàn vẹn" để biết tệp có bị sửa hay không.
- **Khóa mật khẩu AES-256-GCM** (Plus), chọn màu chủ đạo, in/lưu PDF, xem dữ liệu gốc. Tệp cũng dùng để **khôi phục** hồ sơ trở lại tài khoản.
- **CV số mẫu công khai** (`/cv-so-mau`): xem trực tiếp một tệp Hồ sơ số hoàn chỉnh (bản máy tính và điện thoại) và tải về.

### 4. Gói dịch vụ & thanh toán
| Gói | Giá | Nội dung chính |
| --- | --- | --- |
| Basic | 0 đ | Hồ sơ số không giới hạn mục, minh chứng 500 MB, Tệp Hồ sơ số, 2 phiên bản CV, 3 mẫu cơ bản + Trang trắng, 1 link chia sẻ, 3 lượt chấm JD/tháng, xuất ZIP |
| CareerID Plus | 99.000 đ/năm | Không giới hạn CV, toàn bộ mẫu, CV tiếng Anh, xuất Word (DOCX), AI cả CV, không giới hạn JD và link chia sẻ + thống kê lượt xem, khóa mật khẩu Tệp Hồ sơ số, 5 GB |
| Hỗ trợ CV 1-1 | 249.000 đ/lượt | Chuyên gia rà soát theo vị trí, kiểm duyệt chất lượng, bàn giao ≤ 3 ngày làm việc, hỏi lại 1 lần, hoàn 100% nếu quá hạn |
| Chương trình khoa | 7,9 triệu/lớp 30 SV | Plus cho cả lớp bằng mã lớp, báo cáo tổng hợp ẩn danh (ngưỡng 10 sinh viên) |

- Trang: `/goi-dich-vu`, `/thanh-toan`, `/goi-cua-toi`, `/ho-tro-cv`, `/chuong-trinh-khoa`. Mã giảm giá: `NAMNHAT` (năm nhất, 3 tháng Plus miễn phí), `CLB20`, `DAISU30`, `HOTROCV10`.
- **Thanh toán VietQR** (chuẩn EMVCo/NAPAS 247, tạo ngay trên trình duyệt): khách quét mã, quản trị đối soát sao kê trong Cổng vận hành rồi bấm "Đã nhận tiền" để kích hoạt gói. Hết hạn Plus **không khóa dữ liệu**.
- **Cổng vận hành** (`/van-hanh`, vai trò trong bảng `staff`, bắt buộc 2FA): `admin` đối soát đơn, hoàn tiền, nhập tài khoản nhận tiền, tạo Chương trình khoa; `expert` nhận đơn Hỗ trợ CV và viết nhận xét; `moderator` duyệt chất lượng trước khi gửi học viên; `partner` xem báo cáo lớp.
- Ở chế độ thử trên thiết bị, thanh toán và chuyên gia được **mô phỏng** (có ghi rõ trên giao diện); mã lớp thử: `NAU-CNTT-K64`.

### Bật thanh toán thật trên Supabase
1. Supabase → SQL Editor: chạy [`supabase/billing.sql`](./supabase/billing.sql) (sau `schema.sql`, chạy lại nhiều lần vẫn an toàn).
2. Thêm tài khoản quản trị: `insert into public.staff(user_id, role, organization) values ('<user_id>', 'admin', 'CareerID');` (tương tự với `expert`, `moderator`, `partner`).
3. Đăng nhập Cổng vận hành bằng tài khoản đó, bật 2FA, nhập ngân hàng / số tài khoản / tên chủ tài khoản ở mục "Tài khoản nhận tiền (VietQR)".
   Có thể đặt sẵn qua biến môi trường lúc build: `VITE_PAY_BANK_BIN`, `VITE_PAY_ACCOUNT_NO`, `VITE_PAY_BANK_NAME`, `VITE_PAY_ACCOUNT_NAME`.

## Tài khoản dùng thử & Chế độ kết nối

- **Chế độ Trực tuyến (Supabase Cloud)**: kết nối sẵn tới dự án Supabase (`zqgoqpzmtrhgrclcsbev`), hỗ trợ đăng ký/đăng nhập email, đồng bộ Hồ sơ số & CV, chia sẻ `/p/:slug`, xác nhận `/xac-nhan/:token`, chứng nhận đối tác và Cổng vận hành.
- **Chế độ Demo trên thiết bị (1 bấm tại `/dang-nhap`)**:
  - **Email:** `nga.ho@example.com`
  - **Mật khẩu:** `Demo@123` (kèm sẵn 8 học kỳ Hồ sơ số và 4 CV mẫu)

## Cài đặt & chạy cục bộ

```bash
npm install --legacy-peer-deps
npm run dev
```

Các lệnh kiểm thử và build:

```bash
npm run build        # Kiểm tra TypeScript + build sản phẩm (tự tạo dist/404.html & dist/.nojekyll)
npm run build:pages  # Build bản triển khai GitHub Pages (/careerid-web/)
npm run lint         # Kiểm tra ESLint
npm run test         # Chạy Vitest unit tests
npm run test:e2e     # Chạy Playwright E2E tests
```

## Liên kết trực tuyến

- **Website trực tuyến (GitHub Pages):** https://anhtuan1372006-boop.github.io/careerid-web/
- **Mã nguồn GitHub:** https://github.com/anhtuan1372006-boop/careerid-web
- **Lược đồ cơ sở dữ liệu Supabase:** [`supabase/schema.sql`](./supabase/schema.sql), gói & thanh toán: [`supabase/billing.sql`](./supabase/billing.sql)
