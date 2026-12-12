# CareerID — Tiến độ triển khai (PROGRESS)

- [x] **GĐ0**: Đọc kỹ cả 17 ảnh thiết kế, lưu `docs/SPEC.md` + `docs/PROGRESS.md`, khởi tạo dự án Vite + React 18 + TS + Tailwind, cài thư viện, cấu hình token + Google Fonts, git init + commit.
- [x] **GĐ1**: Viết `scripts/assets.json` + `scripts/crop-assets.py`, cắt & tách nền toàn bộ ảnh vào `src/assets/`; dựng `Header`, `HeroBand`, `Decorations`, `Footer`, các component UI dùng chung.
- [x] **GĐ2**: Dựng bộ máy mẫu CV (6 mẫu + mẫu trống, 3 colorTheme, 3 displayStyle, 2 ngôn ngữ `vi`/`en`, khổ A4, phân trang) + `src/content/sample-cvs.ts` khớp từng thumbnail trong ảnh.
- [ ] **GĐ3**: Dựng giao diện 15 trang PC + `/dat-lai-mat-khau` + `404` khớp bố cục, vị trí, kích thước, màu, chữ theo từng ảnh tham chiếu.
- [ ] **GĐ4**: Gắn đầy đủ chức năng: `AuthService` (PBKDF2 + salt, khóa 30s khi sai 5 lần, demo account, hộp thư demo quên mật khẩu), `CvService` + `StorageService` (localStorage + IndexedDB), tạo/sửa/auto-save 800ms + undo/redo + dnd-kit + react-easy-crop, xuất PDF/PNG (html-to-image + jsPDF), CV của tôi, Tài khoản (hồ sơ + bảo mật), tìm kiếm không dấu & URL query, i18n (`vi`/`en`).
- [ ] **GĐ5**: Viết nội dung tiếng Việt đầy đủ cho 7 bài hướng dẫn (`src/content/guides.ts`) và 6+ bài blog (`src/content/blog.ts`).
- [ ] **GĐ6**: Responsive đa màn hình (1536+, 1024–1535, 768–1023, ≤767px) và tinh chỉnh 2 màn hình điện thoại (`Dien-thoai/01-Trang-chu.png`, `Dien-thoai/02-Chinh-sua-CV.png`).
- [ ] **GĐ7**: QA hình ảnh (`scripts/visual-compare.ts` + `npm run qa:visual`, tối thiểu 2 vòng tinh chỉnh), Vitest unit tests, Playwright E2E tests, kiểm tra trình duyệt trực tiếp & sửa hết lỗi lint/test/build.
- [ ] **GĐ8**: Hoàn thiện `.gitignore`, `README.md`, `.github/workflows/deploy.yml`, đẩy lên GitHub (`careerid-web`), bật GitHub Pages, xác nhận chạy online (kể cả F5 route con và đăng nhập demo).
