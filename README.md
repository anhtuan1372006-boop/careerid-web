# CareerID — Lật trang tới cơ hội.

**CareerID** là nền tảng tạo CV tiếng Việt trực tuyến với giao diện giấy kem – xanh mint – cam ấm đặc trưng, cho phép người dùng chọn mẫu CV, chỉnh sửa trực tiếp với xem trước thời gian thực và tải xuống tệp PDF/PNG sắc nét.

## Tính năng nổi bật

- **6 mẫu CV + 1 mẫu trang trắng** (`Hành trình`, `Tối giản`, `Sáng tạo / Ấn tượng`, `Phân tích / Chuyên nghiệp`, `Nghiên cứu`, `Kỹ thuật`, `Trang trắng`), tất cả đều render bằng component React chuẩn khổ A4 (`794×1123px`).
- **3 bảng màu** (`Xanh mint`, `Tím lilac`, `Kem giấy`), **3 kiểu hiển thị** (`Hành trình`, `Hiện đại`, `Biên tập`) và **2 ngôn ngữ CV** (`Tiếng Việt`, `English`).
- **Trình chỉnh sửa CV trực tiếp**: tự lưu sau 800ms, Undo/Redo (`Ctrl+Z` / `Ctrl+Y`), kéo thả sắp xếp mục (`@dnd-kit`), tải lên & cắt ảnh đại diện vuông (`react-easy-crop`), kiểm tra hợp lệ từng trường.
- **Xem trước & xuất tệp thật**: hỗ trợ chuyển trang, thu phóng `50%–200%`, xuất **PDF** (A4 / Letter, hỗ trợ nhiều trang, giữ chuẩn dấu tiếng Việt) và **PNG** độ nét cao.
- **Tài khoản & bảo mật**: đăng ký, đăng nhập (băm mật khẩu PBKDF2 + salt qua Web Crypto, tự khóa 30 giây khi sai 5 lần liên tiếp), quên mật khẩu & đặt lại qua **Hộp thư demo**, quản lý CV của tôi (đổi tên, nhân bản, đánh dấu bản nháp, xóa), tự động chuyển CV tạo khi là khách vào tài khoản sau khi đăng nhập.
- **Thư viện hướng dẫn viết CV & Blog**: 7 bài hướng dẫn chi tiết (kèm ví dụ Chưa phù hợp / Phù hợp hơn và mục lục dính theo vị trí cuộn) cùng 6 bài blog có lọc theo chuyên mục và tìm kiếm tiếng Việt không phân biệt dấu.
- **Đa ngôn ngữ giao diện (VI / EN)** và **Responsive** hoàn chỉnh từ 360px đến 1536px+.

## Tài khoản demo

Dùng tài khoản có sẵn ngay khi mở web (kèm 4 CV mẫu):

- **Email:** `nga.ho@example.com`
- **Mật khẩu:** `Demo@123`

> **Lưu ý về dữ liệu:** Ở chế độ mặc định, toàn bộ tài khoản, CV và ảnh tải lên được lưu cục bộ ngay trong trình duyệt (`localStorage` + `IndexedDB`) nên không cần máy chủ backend để chạy thử.

## Ảnh thiết kế tham chiếu

Toàn bộ 17 ảnh thiết kế gốc (15 màn hình PC `1536×1024` và 2 màn hình điện thoại) nằm trong thư mục [`design-reference/`](./design-reference).

## Hướng dẫn chạy cục bộ

```bash
npm install --legacy-peer-deps
npm run dev
```

Các lệnh hữu ích khác:

```bash
npm run build        # Kiểm tra TypeScript + build sản phẩm (tự tạo dist/404.html)
npm run lint         # Kiểm tra ESLint
npm run test         # Chạy Vitest unit tests
npm run test:e2e     # Chạy Playwright E2E tests
npm run qa:visual    # Chụp và so sánh 17 trang với ảnh thiết kế gốc (xuất qa/report.md)
```

## Liên kết trực tuyến

- **Website online (GitHub Pages):** https://anhtuan1372006-boop.github.io/careerid-web/
- **Mã nguồn GitHub:** https://github.com/anhtuan1372006-boop/careerid-web

## Triển khai GitHub Pages

- Bản build hoàn chỉnh (kèm `404.html` cho SPA routing và `.nojekyll`) đã được triển khai trực tiếp lên nhánh `gh-pages` và phục vụ tại `https://anhtuan1372006-boop.github.io/careerid-web/`.
- Mẫu GitHub Actions workflow tự động build khi push lên `main` nằm tại [`docs/github-pages-deploy.yml`](./docs/github-pages-deploy.yml). Nếu muốn bật tự động deploy bằng Actions sau này, chạy `gh auth refresh -s workflow`, chép file vào `.github/workflows/deploy.yml`, push lên `main` và chuyển Settings → Pages → Source sang **GitHub Actions**.
