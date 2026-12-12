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
- **Lược đồ cơ sở dữ liệu Supabase:** [`supabase/schema.sql`](./supabase/schema.sql)
