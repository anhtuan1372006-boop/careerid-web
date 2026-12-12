# VAI TRÒ
Bạn là kỹ sư front-end cấp cao kiêm chuyên gia "pixel-perfect". Nhiệm vụ: dựng HOÀN CHỈNH website CareerID (nền tảng tạo CV tiếng Việt, khẩu hiệu "Lật trang tới cơ hội.") GIỐNG Y HỆT 17 ảnh thiết kế đính kèm (cũng nằm trong thư mục ./design-reference). Website phải chạy thật với đầy đủ tính năng, rồi đẩy toàn bộ mã nguồn lên GitHub và chạy online bằng GitHub Pages.

# NGUYÊN TẮC VÀNG (bắt buộc)
1. Giống ảnh là ưu tiên số 1: bố cục, vị trí, kích thước, màu, font, bo góc, đổ bóng, khoảng cách, hình trang trí và chữ phải khớp ảnh. Khi phân vân, MỞ LẠI ẢNH để xem, không đoán.
2. Mọi chữ tiếng Việt phải đúng dấu và chép đúng từng chữ như trong ảnh (nhãn, nút, tiêu đề, placeholder).
3. Không bỏ bớt trang hay tính năng nào. Không dừng lại để hỏi những điều đã ghi trong prompt này. Gặp lỗi thì tự sửa và đi tiếp.
4. Bước đầu tiên: lưu nguyên văn prompt này vào docs/SPEC.md, và tạo docs/PROGRESS.md dạng checklist theo các giai đoạn ở mục 12. Cập nhật PROGRESS.md sau mỗi giai đoạn. Nếu cuộc trò chuyện bị ngắt, đọc lại 2 file này để làm tiếp.
5. Mỗi giai đoạn xong: chạy `npm run build`, sửa hết lỗi, rồi git commit với message rõ ràng.

# 1. ẢNH THAM CHIẾU → TRANG (ROUTE)
Kích thước ảnh PC: 1536×1024. Hãy coi 1 pixel ảnh = 1px CSS ở viewport rộng 1536px.

| Ảnh | Trang | Route |
|---|---|---|
| PC/01-Trang-chu.png | Trang chủ | / |
| PC/02-Thu-vien-mau-CV.png | Thư viện mẫu CV | /mau-cv |
| PC/03-Chi-tiet-mau-Hanh-trinh.png | Chi tiết mẫu | /mau-cv/:slug (vd /mau-cv/hanh-trinh) |
| PC/04-Bat-dau-tao-CV.png | Bắt đầu tạo CV, bước 1 | /tao-cv |
| PC/05-Trinh-chinh-sua-CV.png | Trình chỉnh sửa, bước 2 | /cv/:id/chinh-sua |
| PC/06-Xem-truoc-va-tai-CV.png | Xem trước và tải, bước 3 | /cv/:id/xem-truoc |
| PC/07-CV-cua-toi.png | CV của tôi | /cv-cua-toi |
| PC/08-Dang-nhap.png | Đăng nhập | /dang-nhap |
| PC/09-Tao-tai-khoan.png | Tạo tài khoản | /dang-ky |
| PC/10-Quen-mat-khau.png | Quên mật khẩu | /quen-mat-khau |
| (không có ảnh, thiết kế theo ảnh 10) | Đặt lại mật khẩu | /dat-lai-mat-khau?token=... |
| PC/11-Tai-khoan.png | Tài khoản | /tai-khoan (tab: ho-so, bao-mat) |
| PC/12-Huong-dan-viet-CV.png | Hướng dẫn viết CV | /huong-dan |
| PC/13-Bai-huong-dan.png | Bài hướng dẫn | /huong-dan/:slug (vd /huong-dan/viet-phan-kinh-nghiem) |
| PC/14-Blog-CareerID.png | Blog | /blog |
| PC/15-Bai-viet-blog.png | Bài viết blog | /blog/:slug (vd /blog/dua-du-an-vao-cv) |
| Dien-thoai/01-Trang-chu.png | Trang chủ trên điện thoại | / (màn hình ≤ 480px) |
| Dien-thoai/02-Chinh-sua-CV.png | Chỉnh sửa CV trên điện thoại | /cv/:id/chinh-sua (≤ 480px) |
| (không có ảnh) | 404 | * |

# 2. CÔNG NGHỆ VÀ CẤU TRÚC
- Vite + React 18 + TypeScript (strict) + Tailwind CSS + React Router (BrowserRouter, có basename).
- Zustand (có persist) quản lý trạng thái; react-hook-form + zod cho form; @dnd-kit để kéo thả sắp xếp; lucide-react cho icon nét mảnh như ảnh; framer-motion cho hiệu ứng lật trang; sonner cho thông báo (toast); react-i18next cho giao diện Việt/Anh; react-helmet-async cho tiêu đề trang; html-to-image + jsPDF để xuất PDF/PNG; react-easy-crop để cắt ảnh đại diện.
- Kiểm thử: Vitest (unit) và Playwright (e2e + so sánh hình ảnh, dùng pixelmatch + pngjs).
- Font (Google Fonts, có bộ ký tự vietnamese): "Be Vietnam Pro" (400/500/600/700/800) cho toàn bộ giao diện và tiêu đề; "Dancing Script" (600/700) cho dải băng chữ viết tay "Lật trang tới cơ hội.". Nếu font chữ viết tay khác giống ảnh hơn mà vẫn hỗ trợ tiếng Việt, được phép dùng.
- Cấu trúc gợi ý:
  src/
    assets/ (ảnh cắt từ thiết kế, import qua Vite)
    components/ (layout, ui, decorations, cv)
    cv-templates/ (mỗi mẫu một component + theme)
    pages/
    services/ (storage, auth, cv, export) — viết dạng "adapter" để sau này thay bằng Supabase
    store/
    content/ (guides, blog, sample-cvs)
    i18n/ (vi.json, en.json)
    lib/ (slugify, bỏ dấu tiếng Việt, ...)
  scripts/ (crop-assets.py, visual-compare.ts)
  design-reference/ (17 ảnh gốc, commit lên repo)
  docs/ (SPEC.md, PROGRESS.md)

# 3. HỆ THỐNG THIẾT KẾ (đã đo từ ảnh, dùng làm token Tailwind)
## Màu
- Nền header: #FEFAF6. Nền trang (giấy kem): #FBF3EC, đậm hơn #F6EBDD. Có thể thêm lớp nhiễu giấy rất nhẹ (opacity ~3%).
- Mint: dải nền đầu trang #A6F3E3 (sáng hơn về bên phải #C9F6EA); khung xem trước #C7FBEA / #D1F4E8; menu đang chọn #D2F6E9; pill mint #B4F2E2; nét gạch chân mint #88E9D6; đường kẻ mảnh trong CV #5FD3B8.
- Cam (màu nhấn chính): nút #EB530D (có thể dùng gradient rất nhẹ #F26A1B → #E4500E); chữ "ID" trong logo #EB4C09; nền cam nhạt #FDE6D6 / #FEF1E7; viền chọn #F55F0B; pill đào #FED3B7.
- Mực (tiêu đề, logo "Career"): #0E2121; tiêu đề lớn xanh rất đậm #032018 / #08362A. Chữ thường #2F3B39; chữ phụ #7B7F81.
- Lilac: mảng nền bên phải #DCCBF7; pill #E1C8F7; đường kẻ phân cách #C8A8F1; tím đậm (tên Minh Anh / Ngoc Han ở theme lilac) #351891 – #4B2BA0.
- Xanh dương (mẫu Phân tích): #1941A6; pill #C1DAF8; cột trái tối của mẫu Chuyên nghiệp #225153.
- Xanh lá (theme CV kiểu "Hiện đại" ở ảnh 06/08/10): #065408 / #0A640D.
- Ô ví dụ trong bài hướng dẫn: "Chưa phù hợp" nền #FEEDE9, chữ và icon đỏ #E5483B; "Phù hợp hơn" nền #EEF4E3, icon xanh lá #2E9B47.
- Link xanh ("Quên mật khẩu?", "Quay lại đăng nhập"): #1F3F8F.
- Input: viền #D8D4CE (1.5px), nền #FFFDF9, placeholder #8A8F8E.
## Chữ (ở viewport 1536px)
- Logo "CareerID": 34px, weight 800, chữ "Career" màu mực, "ID" màu cam.
- Menu: 19px, weight 500. Mục đang chọn có gạch chân cam dày 3px, bo tròn, nằm dưới chữ khoảng 10px, rộng hơn chữ một chút.
- H1 trang: 60–72px, weight 800, letter-spacing âm nhẹ (-1px), màu #032018.
- H2: 40–46px, weight 800. Tiêu đề thẻ: 22–26px, weight 700. Nội dung: 16–18px.
## Thành phần
- Header cao khoảng 56px, nền #FEFAF6. Logo bên trái (cách mép ~62px). 4 mục menu ở giữa, cách nhau ~70px: Trang chủ, Mẫu CV, Hướng dẫn, Blog. Bên phải: chữ "Đăng nhập" + nút cam "Tạo CV" (~130×38, bo 10px, chữ 20px trắng). Khi đã đăng nhập, thay "Đăng nhập" bằng avatar tròn 36px + tên "Nga Ho" + mũi tên xuống (xem ảnh 06, 11); bấm vào mở menu: CV của tôi, Tài khoản, Đăng xuất.
- Dải mint đầu trang (component HeroBand): nằm ngay dưới header, rộng toàn màn hình, mép dưới là đường cong lượn sóng (SVG path). Mảng lilac hình elip xoay nghiêng nằm ở mép phải. Có 3 độ cao theo ảnh: cao (ảnh 01, 02, 04, 06, 11), vừa (ảnh 13), mảnh (ảnh 03, 05, 07, 12, 14, 15). Đo đúng từng ảnh.
- Hình trang trí (Decorations): cành lá góc trên trái, máy ảnh film cổ, túi vải, bản đồ gấp, cành lá góc phải, dải băng giấy chữ viết tay "Lật trang tới cơ hội." kèm cành lá, ảnh polaroid, bưu thiếp Chợ Lớn, bản đồ có ghim đỏ và đường nét đứt, phong bì có dấu sáp, bút máy. Đặt position absolute đúng vị trí như từng ảnh, pointer-events: none, có alt rỗng.
- Nút chính: nền cam, chữ trắng weight 600–700, bo 10–12px, đổ bóng cam nhẹ, hover tối hơn 6%, active thu nhỏ 0.98, focus có viền ngoài cam.
- Nút viền: viền 1.5px cam hoặc mực, nền trong suốt.
- Pill/chip: bo 999px, padding 6×22px, chữ 18px.
- Thẻ (card): nền #FFFBF6, bo 20–24px, viền 1px #EFE6DC, bóng 0 10px 30px rgba(80,50,20,.08).
- Hiệu ứng "chồng giấy": các thẻ mẫu ở trang chủ có 1–2 tờ giấy lệch phía sau.
- Cuối trang: ảnh không cho thấy footer. Thêm một footer gọn bên dưới mọi nội dung (logo, khẩu hiệu, link Mẫu CV / Hướng dẫn / Blog / Điều khoản / Chính sách bảo mật, "© 2026 CareerID"), cùng phong cách, không làm thay đổi phần nhìn thấy trong khung 1536×1024.

# 4. ẢNH VÀ HÌNH TRANG TRÍ (lấy trực tiếp từ ảnh thiết kế)
Để giống ảnh nhất, CẮT các hình chụp và hình trang trí từ chính các ảnh thiết kế. Viết scripts/crop-assets.py (Python + Pillow) đọc bảng tọa độ trong scripts/assets.json, cắt và lưu vào src/assets/ ở dạng WebP (và PNG trong suốt cho hình trang trí).
- Tọa độ dưới đây là ƯỚC LƯỢNG (x1,y1,x2,y2 trên ảnh 1536×1024). Hãy mở ảnh kiểm tra, chỉnh cho đúng mép rồi mới cắt.
- Với hình trang trí cần nền trong suốt (máy ảnh, lá, túi vải, bút, phong bì, dải băng), dùng `rembg` (pip install rembg) để tách nền.
- Phóng to 2 lần (LANCZOS, làm nét nhẹ) để không bị mờ trên màn hình độ phân giải cao. Nếu có công cụ tạo ảnh (Nano Banana / Gemini Image), có thể tạo lại bản nét hơn dựa trên ảnh cắt làm tham chiếu, nhưng phải giữ đúng nội dung, góc nhìn và màu.
- Các ảnh ghép trang trí lớn của trang đăng nhập / đăng ký / quên mật khẩu được phép cắt nguyên mảng làm 1 ảnh nền.

Ảnh nhân vật:
- nga-ho-avatar: PC/06 (338,260,510,448)
- nga-ho-street (cầm máy ảnh, phố đèn lồng): PC/01 (770,170,1210,390)
- nga-ho-writing (ngồi viết): PC/01 (775,393,967,577)
- citywalk-map (bản đồ vẽ tay "CITY WALK CHỢ LỚN"): PC/01 (978,393,1222,577)
- cv-gallery-1, cv-gallery-2 (2 ảnh cuối CV Hành trình): PC/03 (115,780,355,927) và (360,778,636,927)
- project-citywalk (ảnh nhỏ dự án): PC/03 (403,675,502,763)
- minh-anh-avatar: PC/02 (425,307,518,420)
- ngoc-han-avatar (đội nón): PC/02 (802,305,900,430); ngoc-han-avatar-2: PC/08 (598,620,705,725)
- pham-tuan-avatar (đeo kính, áo polo xanh): PC/03 (1245,605,1328,702)
- thao-vu-avatar: PC/02 (62,880,192,1024)
- hoang-vo-avatar: PC/02 (797,875,917,1024); hoang-vo-avatar-2: PC/15 (1035,603,1113,673)
- Ảnh phụ trong thẻ mẫu: giỏ cam (PC/02 1070,465,1145,565), ruộng bậc thang (PC/02 795,690,1150,775), biểu đồ xanh (PC/02 1385,305,1490,395), sổ wireframe + bút (PC/02 620,700,770,778), giấy note (PC/02 560,875,735,1024), ghế gỗ (PC/02 1250,875,1495,1024)
Hình trang trí:
- leaves-top-left: PC/01 (0,55,255,175)
- camera: PC/01 (0,185,180,360); camera-2 (góc khác): PC/05 (0,690,210,905)
- tote-bag: PC/01 (0,355,150,640)
- map-folded: PC/01 (70,525,185,625)
- leaves-right: PC/01 (1395,445,1536,665)
- ribbon-slogan (dải băng + lá): PC/04 (0,55,410,215)
- polaroid-postcard: PC/03 (1170,150,1505,500)
- postcard-map-pin (bưu thiếp Chợ Lớn + bản đồ ghim): PC/06 (0,780,270,1024)
- line-art-building (nét vẽ tòa nhà màu mint): PC/03 (470,530,632,630)
- envelope-seal: PC/10 (585,660,985,960); pen: PC/10 (905,935,1175,1015)
- books-right: PC/07 (1440,830,1536,1000)
Ảnh lớn theo trang:
- login-collage: PC/08 (0,60,985,1024); register-collage: PC/09 (465,60,1536,1024); forgot-collage: PC/10 (390,60,1536,1024)
- guide-hero: PC/12 (760,115,1495,368)
- guide-card-1..4: PC/12 (38,393,398,668), (415,393,762,668), (777,393,1122,668), (1137,393,1497,668)
- guide-featured-1..3: PC/12 (38,840,318,1015), (530,840,820,1015), (1023,840,1330,1015)
- guide-example-photo: PC/13 (315,465,458,627); guide-postcard: PC/13 (258,770,470,1000)
- blog-featured: PC/14 (35,225,1032,688)
- blog-card-1..3: PC/14 (33,708,511,922), (527,708,1002,922), (1018,708,1503,922)
- blog-post-hero: PC/15 (60,258,970,565); blog-post-map: PC/15 (45,825,570,1015); blog-post-cv: PC/15 (575,825,970,1015)
- mobile-book (khung sách mở trên điện thoại): Dien-thoai/01 (0,240,941,1090) — chỉ lấy phần giấy/bìa sách làm nền, phần CV bên trong vẫn dựng bằng HTML.

QUAN TRỌNG: Mọi CV (kể cả ảnh thu nhỏ trong thư viện, trang chủ, CV của tôi...) phải là component React THẬT, render từ dữ liệu, thu nhỏ bằng CSS transform: scale(). Không dùng ảnh chụp CV. Ảnh cắt chỉ dùng cho ảnh nhân vật, ảnh minh họa và hình trang trí.

# 5. BỘ MÁY MẪU CV
## Kiểu dữ liệu (TypeScript)
CV = {
  id, ownerId (null nếu là khách), title, templateId, colorTheme: 'mint'|'lilac'|'cream',
  displayStyle: 'hanh-trinh'|'hien-dai'|'bien-tap', language: 'vi'|'en', status: 'draft'|'done',
  targetRole, createdAt, updatedAt,
  data: {
    personal: { fullName, jobTitle, email, website, location, phone?, summary, avatar? (dataURL) },
    experiences: [{ id, position, company, startYear, endYear|null, current, bullets: string[] }],
    education:   [{ id, degree, school, startYear, endYear, bullets: string[] }],
    skills:      [{ id, name, icon? }],
    projects:    [{ id, name, description, image?, role?, result? }],
    certificates:[{ id, name, issuer, year }],
    hobbies:     [{ id, name, icon }],
    gallery:     [image?, image?]
  }
}
## Mẫu (templateId → tên hiển thị → nhân vật mẫu → màu chủ đạo)
1. hanh-trinh → "Hành trình" → Nga Ho, Travel Experience Designer → mint + cam, có đường timeline chấm cam, nét vẽ tòa nhà mint, 2 ảnh hành trình, chip kỹ năng có icon (ảnh 03).
2. toi-gian → "Tối giản" → Minh Anh Tran, Product Designer → lilac/tím.
3. sang-tao → "Sáng tạo" (trang chủ gọi là "Ấn tượng") → Ngoc Han Le, Marketing Specialist → xanh lá thiên nhiên (thư viện) / lilac (trang chủ).
4. phan-tich → "Phân tích" (trang chủ gọi là "Chuyên nghiệp") → Pham Tuan, Data Analyst → xanh dương, có biểu đồ cột; biến thể trang chủ có cột trái tối #225153 chứa KỸ NĂNG với thanh tiến độ.
5. nghien-cuu → "Nghiên cứu" (mô tả: "Tập trung vào insight người dùng") → Thao Vu, UX Researcher → cam/vàng, ảnh giấy note.
6. ky-thuat → "Kỹ thuật" (mô tả: "Rõ ràng cho ngành thiết kế sản phẩm") → Hoang Vo, Industrial Designer → xanh lá, ảnh phác thảo ghế gỗ.
7. trang-trang → mẫu trống cho lựa chọn "Bắt đầu từ trang trắng".
(Tên và mô tả của mẫu 5, 6 không thấy trong ảnh nên được đặt thêm; thẻ của chúng ở ảnh 02 bị cắt ngang nên đặt chữ ở vị trí giống 4 thẻ trên.)
- Màu: mỗi mẫu có 3 theme Xanh mint / Tím lilac / Kem giấy (ảnh 03), đổi được ở trang chi tiết và trong trình chỉnh sửa.
- Kiểu hiển thị (ảnh 06): "Hành trình" (bố cục như ảnh 06), "Hiện đại" (gọn, tiêu đề xanh dương, như thumbnail thứ 2 ở ảnh 06), "Biên tập" (font có chân kiểu tạp chí, màu kem, như thumbnail thứ 3).
- Ngôn ngữ CV: vi → KINH NGHIỆM / HỌC VẤN / KỸ NĂNG / DỰ ÁN NỔI BẬT / CHỨNG CHỈ / SỞ THÍCH (bố cục ảnh 06 dùng "KINH NGHIỆM LÀM VIỆC", "DỰ ÁN TIÊU BIỂU"); en → EXPERIENCE / EDUCATION / SKILLS / FEATURED PROJECT / CERTIFICATES / HOBBIES (như thẻ "Nga Ho – CV tiếng Anh" ở ảnh 07).
- Khổ CV: A4 210×297mm. Render ở 794×1123px rồi scale theo vị trí. Nội dung dài thì tự sang trang 2.
## Dữ liệu mẫu
Tạo src/content/sample-cvs.ts. MỖI thumbnail CV trong ảnh là một bộ dữ liệu riêng: chép đúng chữ đọc được trong ảnh đó (công ty, năm, gạch đầu dòng, kỹ năng...). Dữ liệu gốc của từng nhân vật (lấy theo ảnh 02/03):
- Nga Ho: nga.ho@example.com · www.example.com/nga-ho · Hồ Chí Minh, Việt Nam. Tóm tắt: "Thiết kế và vận hành trải nghiệm du lịch đô thị giàu bản sắc, kết nối văn hóa – con người – không gian, tạo những hành trình tự khám phá gần gũi và truyền cảm hứng." Harbor Atlas · 2022–2025 · Travel Experience Designer: "Thiết kế 9 tuyến tham quan tự túc, phù hợp nhiều nhóm du khách." / "Đồng hành xây dựng đề xuất lộ trình, hoạt động trải nghiệm và nội dung hướng dẫn." / "Phối hợp cùng đối tác địa phương để phát triển nội dung, điểm dừng chân và hoạt động trải nghiệm." / "Theo dõi phản hồi người dùng và cải thiện lộ trình, nâng cao mức độ hài lòng qua từng mùa." Học vấn: Cử nhân Du lịch và Lữ hành · Đại học Khoa học Xã hội và Nhân văn · 2018–2022. Kỹ năng: Thiết kế hành trình, Nghiên cứu trải nghiệm, Giao tiếp đa phương, Viết nội dung du lịch, Quản lý dự án, Tiếng Anh. Dự án: City Walk Chợ Lớn ("Thiết kế tuyến đi bộ khám phá khu Chợ Lớn với ẩm thực, di sản và đời sống bản địa."), Sài Gòn Bến Nước ("Chuỗi lộ trình khám phá TP.HCM qua những bến sông lịch sử."). Chứng chỉ: Thiết kế trải nghiệm du lịch · Coursera · 2023. Sở thích: Nhiếp ảnh, Khám phá di sản, Du lịch bền vững.
- Minh Anh Tran: Product Designer · minhanh.tran@example.com · www.example.com/minh-anh · Hà Nội, Việt Nam. LumaTech 2023–2025 Product Designer ("Thiết kế trải nghiệm sản phẩm cho ứng dụng học tập (1,2 triệu người dùng)." / "Phối hợp với PM và Dev để triển khai tính năng, theo dõi và tối ưu qua dữ liệu sử dụng."); OpenStudy 2021–2023 UI/UX Designer ("Thiết kế giao diện và hệ thống thiết kế (design system)." / "Tham gia nghiên cứu người dùng và kiểm thử khả dụng."). Kỹ năng: UX Research, UI Design, Design System, Figma, Product Thinking. Học vấn: Cử nhân Thiết kế Đồ họa · Đại học Mỹ thuật Công nghiệp · 2017–2021.
- Ngoc Han Le: Marketing Specialist · ngochan.le@example.com · www.example.com/ngoc-han · Đà Nẵng, Việt Nam. GreenFields 2022–2025 Marketing Specialist ("Lên kế hoạch và triển khai chiến dịch marketing đa kênh cho dòng sản phẩm nông sản bền vững." / "Tăng 42% lượng khách hàng mới trong 12 tháng."); SunMarket 2020–2022 Marketing Executive ("Quản lý nội dung trên website và mạng xã hội." / "Phối hợp tổ chức sự kiện, hoạt động cộng đồng."). Kỹ năng: Content Marketing, Digital Ads, Campaign Planning, Analytics, Teamwork. Học vấn: Cử nhân Quản trị Kinh doanh · Đại học Kinh tế Đà Nẵng · 2016–2020.
- Pham Tuan: Data Analyst · pham.tuan@example.com · www.example.com/pham-tuan · Hồ Chí Minh, Việt Nam. FinData 2023–2025 Data Analyst ("Phân tích dữ liệu kinh doanh, xây dựng dashboard trên Power BI phục vụ 5 phòng ban." / "Đề xuất giải pháp tối ưu, giúp tăng 18% hiệu quả chuyển đổi."); BizInsight 2021–2023 Junior Data Analyst ("Xử lý, làm sạch và trực quan hóa dữ liệu." / "Hỗ trợ đội ngũ phân tích báo cáo định kỳ."). Kỹ năng: SQL, Python (Pandas), Power BI, Excel, Data Analytics. Học vấn: Cử nhân Khoa học Dữ liệu · Đại học Bách khoa TP.HCM · 2017–2021.
- Thao Vu: UX Researcher · thao.vu@example.com · www.example.com/thao-vu · Hà Nội, Việt Nam. VibeApp 2022–2025. Học vấn: Cử nhân Tâm lý học · Đại học Khoa học Xã hội và Nhân văn · 2020–2024. Thực tập sinh Nghiên cứu người dùng · Nova Product · 06/2023 – 08/2023.
- Hoang Vo: Industrial Designer · hoang.vo@example.com · www.example.com/hoang-vo · Đà Nẵng, Việt Nam. Studio Form 2021–2025 Industrial Designer ("Thiết kế và phát triển sản phẩm từ ý tưởng đến nguyên mẫu." / "Phối hợp với đội kỹ thuật để tối ưu sản xuất." / "Tham gia 3 dự án ra mắt sản phẩm thực tế."). Kỹ năng: Thiết kế sản phẩm, Dựng hình 3D (SolidWorks), Làm mẫu (prototype), Làm việc nhóm. Dự án: Ghế gỗ Linea (Vai trò: Thiết kế sản phẩm, dựng 3D, prototype. Kết quả: Sản phẩm được sản xuất thử nghiệm và trưng bày tại showroom.). Học vấn: Cử nhân Thiết kế Công nghiệp · ĐH Kiến trúc TP.HCM · 2017–2021.

# 6. ĐẶC TẢ TỪNG TRANG (dựng đúng ảnh; chỗ nào chưa ghi thì xem ảnh)
## 6.1 Trang chủ (PC/01)
- Header: chưa đăng nhập, mục "Trang chủ" đang chọn.
- Dải mint cao. Tiêu đề "Lật trang tới cơ hội." căn giữa, khoảng 72px, weight 800.
- Trang trí: lá góc trên trái, máy ảnh, túi vải, bản đồ gấp bên trái; lá bên phải; mảng lilac lớn bên phải.
- Ở giữa là CUỐN SÁCH MỞ (khoảng x 200–1265, y 155–650) dựng bằng HTML/CSS: mép bìa cứng màu cam, 2 trang giấy kem, bóng ở gáy giữa, dải ruy băng đánh dấu màu cam thò ra ở đáy giữa. Trang trái là CV Hành trình của Nga Ho (avatar bo góc, tên "NGA HO", chức danh cam, liên hệ có icon, tóm tắt, KINH NGHIỆM với timeline chấm cam, EDUCATION, nét vẽ tòa nhà mint ở góc). Trang phải là 3 ảnh: ảnh lớn phía trên, 2 ảnh nhỏ bên dưới.
- Tính năng "lật trang": cứ 6 giây (hoặc khi bấm vào mép sách) trang lật bằng hiệu ứng 3D sang CV mẫu kế tiếp (Nga Ho → Minh Anh Tran → Ngoc Han Le, lặp lại). Tôn trọng prefers-reduced-motion.
- Nút lớn "Tạo CV  >" bên phải (khoảng x 1290–1500, y 285–348, bo 12px, chữ 30px) → /tao-cv.
- Mục "Mẫu CV" (khoảng 44px, gạch chân nét cọ mint) + 4 cột, mỗi cột có pill nhãn phía trên: "Hành trình" (mint), "Tối giản" (đào), "Ấn tượng" (lilac), "Chuyên nghiệp" (xanh dương). Mỗi thẻ là CV thu nhỏ có hiệu ứng chồng giấy. Bấm vào → /mau-cv/:slug.
## 6.2 Thư viện mẫu CV (PC/02)
- Menu "Mẫu CV" đang chọn. Tiêu đề "Thư viện mẫu CV". Ô tìm kiếm bo tròn, nền trắng, icon kính lúp, placeholder "Tìm mẫu CV" (rộng ~770px, cao ~42px).
- Tab lọc: "Tất cả" (pill cam, chữ trắng), "Sinh viên", "Chuyên nghiệp", "Sáng tạo". Gán nhóm: Sinh viên = toi-gian, nghien-cuu; Chuyên nghiệp = toi-gian, phan-tich, ky-thuat; Sáng tạo = hanh-trinh, sang-tao.
- Lưới 4 cột thẻ (CV thu nhỏ ~355×485, bo 8px, đổ bóng). Bên dưới mỗi thẻ: tên đậm + mô tả xám + nút cam "Xem mẫu". Hàng 1: Hành trình – "Dành cho lĩnh vực du lịch, trải nghiệm"; Tối giản – "Phong cách hiện đại, dễ đọc"; Sáng tạo – "Nổi bật cá tính và ý tưởng"; Phân tích – "Gọn gàng, chuyên nghiệp". Hàng 2 là 2 thẻ ngang rộng: Thao Vu, Hoang Vo.
- Tìm kiếm lọc ngay khi gõ, không phân biệt dấu (gõ "toi gian" vẫn ra "Tối giản"), tìm theo tên mẫu, mô tả, ngành nghề. Không có kết quả thì hiện trạng thái trống thân thiện. Tab lọc và từ khóa lưu trên URL (?q=&nhom=).
## 6.3 Chi tiết mẫu (PC/03)
- Breadcrumb: icon nhà > Mẫu CV / Hành trình (bấm được).
- Bên trái: CV lớn đặt trong khung bìa sổ màu cam (mép cam ở cạnh trái và trên). CV Hành trình đầy đủ: KINH NGHIỆM, HỌC VẤN, KỸ NĂNG (chip có icon), DỰ ÁN NỔI BẬT, 2 ảnh cuối.
- Bên phải: icon sách mở + "Mẫu CV Hành trình" (~46px); dòng phụ "Mẫu hai cột, phù hợp hồ sơ có dự án."; "Chọn màu sắc"; 3 ô màu ~120×78 có sóng nhỏ bên trong: "Xanh mint", "Tím lilac", "Kem giấy". Ô đang chọn có viền cam 2px và dấu tick tròn cam ở góc trên phải. Đổi màu thì CV bên trái đổi theo ngay.
- Nút "Dùng mẫu này →" → tạo CV mới với mẫu và màu đang chọn → /cv/:id/chinh-sua.
- Trang trí: polaroid + bưu thiếp City Walk góc trên phải; máy ảnh, lá, bản đồ góc dưới trái.
- Đường kẻ lilac, rồi "Mẫu cùng phong cách" với 3 thẻ (3 mẫu khác, mỗi thẻ có ảnh minh họa ở đáy). Bấm vào → trang chi tiết mẫu đó.
- Nội dung trang thay đổi theo :slug (6 mẫu). Slug không tồn tại → 404.
## 6.4 Bắt đầu tạo CV (PC/04)
- Dải mint cao có dải băng chữ viết tay góc trái. Tiêu đề "Bắt đầu CV của bạn". Thanh bước: [1 Chọn mẫu] (đang ở: pill viền cam, số trong vòng tròn cam, chữ cam) —— (2) Điền thông tin —— (3) Xem trước (vòng tròn viền xám).
- Thẻ trái (nền kem, bo 20px): "Vị trí ứng tuyển" + ô tìm có icon, placeholder "Ví dụ: Chuyên viên marketing", có gợi ý tự động khoảng 30 vị trí phổ biến. Chọn vị trí thì tự đề xuất mẫu phù hợp. "Ngôn ngữ CV" là ô chọn "Tiếng Việt" / "English".
- 2 lựa chọn radio: (a) thẻ đang chọn: nền đào nhạt, viền cam, radio cam, ảnh thu nhỏ mẫu, "Dùng mẫu Hành trình", "Phù hợp với lĩnh vực du lịch, trải nghiệm, dịch vụ và các vị trí sáng tạo nội dung." (tên và mô tả đổi theo mẫu chọn bên phải); (b) icon tờ giấy trắng, "Bắt đầu từ trang trắng", "Tạo CV theo ý tưởng riêng của bạn với bố cục linh hoạt."
- Nút cam rộng hết thẻ "Tiếp tục >" → tạo CV (gắn vị trí ứng tuyển, ngôn ngữ, mẫu) → /cv/:id/chinh-sua. Có ?mau=slug thì chọn sẵn mẫu đó.
- Bên phải: "Đổi mẫu" + icon làm mới (bấm để xáo thứ tự / hiện 4 mẫu khác); lưới 2×2 CV thu nhỏ; mẫu đang chọn có viền cam 3px.
- Trang trí dưới thẻ trái: bản đồ có ghim, bưu thiếp Chợ Lớn, lá.
## 6.5 Trình chỉnh sửa (PC/05)
- Thanh trên: icon sách + tên CV "CV Hành trình" (~40px; bấm để đổi tên) + pill mint "✓ Đã lưu". Bên phải: nút viền "👁 Xem trước" và nút cam "⬇ Tải CV".
- Cột trái (menu mục): Thông tin cá nhân, Kinh nghiệm, Học vấn, Kỹ năng, Dự án, Mẫu CV. Mục đang mở: nền mint #D2F6E9, vạch cam 4px bên trái, icon cam.
- Cột giữa (thẻ form): tiêu đề mục (~38px) + mô tả, vd "Thêm, chỉnh sửa hoặc sắp xếp các kinh nghiệm làm việc của bạn."
  - Kinh nghiệm: Vị trí *, Nơi làm việc *, Thời gian * (chọn năm – năm, ô "Đang làm việc"; khi tick thì năm kết thúc hiển thị "Hiện tại"/"Present"), Mô tả công việc * (mỗi dòng là một gạch đầu dòng chấm cam; Enter tạo dòng mới). Nút "+ Thêm kinh nghiệm" (viền cam), nhóm nút ↑ ↓, nút thùng rác (hỏi xác nhận). Có nhiều mục thì mỗi mục là một thẻ thu gọn được và kéo thả để sắp xếp.
  - Thông tin cá nhân: ảnh đại diện (tải lên + cắt vuông, giới hạn 5MB), Họ và tên *, Chức danh *, Email, Website, Địa chỉ, Số điện thoại, Giới thiệu ngắn, 2 ảnh hành trình (gallery).
  - Học vấn: Bằng cấp/Chuyên ngành *, Trường *, Thời gian, Mô tả.
  - Kỹ năng: thêm chip (Enter), xóa, kéo thả; bên dưới thêm 2 nhóm "Chứng chỉ" (tên, đơn vị cấp, năm) và "Sở thích" (tên + chọn icon).
  - Dự án: Tên dự án *, Mô tả, Vai trò, Kết quả, Ảnh.
  - Mẫu CV: đổi mẫu, màu (3 theme), ngôn ngữ CV.
  - Kiểm tra trường bắt buộc, báo lỗi đỏ ngay dưới ô.
- Dưới form: "Mẫu CV khác" với 4 thumbnail; mẫu đang dùng có viền cam + dấu tick. Bấm để đổi mẫu ngay, dữ liệu giữ nguyên.
- Cột phải: khung nền mint bo góc chứa trang A4 trắng có bóng, XEM TRƯỚC TRỰC TIẾP (gõ đến đâu đổi đến đó).
- Tự lưu: sau 800ms không gõ thì lưu; trong lúc chờ hiện "Đang lưu…", xong hiện "✓ Đã lưu". Có Ctrl+Z / Ctrl+Y (undo/redo) cho nội dung.
- Khách chưa đăng nhập vẫn tạo và sửa được (lưu trong trình duyệt). Khi đăng nhập hoặc đăng ký, CV của khách tự chuyển vào tài khoản.
## 6.6 Xem trước và tải (PC/06)
- Header đã đăng nhập (avatar + "Nga Ho"), menu "Mẫu CV" đang chọn. Tiêu đề "Xem trước và tải CV" có dải băng chữ viết tay.
- Trái: link "← Quay lại chỉnh sửa" (mũi tên cam).
- Giữa: khung mint bo góc chứa trang CV. Thanh công cụ dưới: [‹ 1 / 1 ›] (chuyển trang, đếm số trang thật) | [🔍− 100% ▾ 🔍+] (50–200%).
- Phải: thẻ "Nga Ho – CV Hành trình"; "Định dạng tệp" [PDF ▾] (PDF, PNG); "Khổ giấy" [A4 ▾] (A4, Letter); nút cam "⬇ Tải PDF" (chữ đổi theo định dạng). Phần "Kiểu hiển thị": 3 thumbnail Hành trình (đang chọn: viền cam, nhãn cam, miếng băng dính vàng ở góc) / Hiện đại / Biên tập. Bấm để đổi bố cục ngay và lưu vào CV.
- Xuất file: html-to-image (pixelRatio 3) → jsPDF đúng khổ, nhiều trang nếu cần; font tiếng Việt không lỗi; tên file bỏ dấu, vd "Nga-Ho-CV-Hanh-trinh.pdf". Có trạng thái "Đang tạo tệp…".
- Trang trí: bưu thiếp + bản đồ ghim góc dưới trái.
## 6.7 CV của tôi (PC/07) — cần đăng nhập
- Cột trái: avatar + "Nga Ho ▾", menu "CV của tôi" (đang chọn: nền đào, chữ và icon cam), "Tài khoản".
- Tiêu đề "CV của tôi" có icon sách; nút cam "+ Tạo CV mới" bên phải.
- Lưới 4 thẻ: CV thu nhỏ + tên + hành động. CV sửa gần nhất luôn hiện nút cam "✎ Chỉnh sửa"; các thẻ khác hiện nút này khi rê chuột. CV nháp có pill lilac "Bản nháp". Nút "···" mở menu: Đổi tên, Nhân bản, Tải PDF, Đánh dấu bản nháp / Đánh dấu hoàn tất, Xóa (hỏi xác nhận). Sắp xếp theo lần sửa gần nhất.
- Chưa có CV: trạng thái trống có hình minh họa + nút "Tạo CV mới".
- Dải nền lilac phía dưới: icon + "Mẫu bạn có thể thử" + 3 thẻ mẫu ngang chưa dùng.
- Tài khoản demo có sẵn 4 CV như ảnh: "Nga Ho – Hành trình", "Nga Ho – CV tiếng Anh", "Nga Ho – Hành trình bản nháp" (Bản nháp), "Nga Ho – Bản tối giản".
## 6.8 Đăng nhập (PC/08)
- Bên trái là ảnh ghép lớn (Nga Ho trước Chợ Lớn + các CV đặt nghiêng + bưu thiếp + bút) trên nền mint/lilac; dải băng góc trái.
- Thẻ bên phải (khoảng x 1018–1515, y 225–935, bo 24px): "Đăng nhập" (~52px); Email [✉ Nhập email của bạn]; Mật khẩu [🔒 Nhập mật khẩu 👁] (bấm con mắt để hiện/ẩn); "Quên mật khẩu?" căn phải; nút cam rộng hết "Đăng nhập" (cao ~70px); nút viền "Tạo tài khoản" → /dang-ky.
- Kiểm tra email hợp lệ, báo sai mật khẩu, quay về trang ?next= sau khi đăng nhập. Sai 5 lần liên tiếp thì khóa 30 giây.
## 6.9 Tạo tài khoản (PC/09)
- Trái: icon sách + "Tạo tài khoản"; "Bắt đầu xây dựng CV chuyên nghiệp, sẵn sàng cho những cơ hội mới."; thẻ form: Họ và tên * (placeholder "Nguyễn Hoàng Anh"), Email * (placeholder "nga.ho@example.com"), Mật khẩu * (có con mắt; ít nhất 8 ký tự; có thanh độ mạnh mật khẩu nhỏ); nút cam "Tạo tài khoản"; "Bạn đã có tài khoản? Đăng nhập" (chữ cam gạch chân).
- Phải: ảnh ghép lớn (cô gái đọc CV bên bàn gỗ), mép trái lượn sóng.
- Đăng ký xong thì tự đăng nhập, chuyển CV của khách vào tài khoản, rồi về /cv-cua-toi.
## 6.10 Quên mật khẩu (PC/10) và Đặt lại mật khẩu
- Trái: dải băng; "Quên mật khẩu?" (~56px); "Nhập email để nhận liên kết đặt lại mật khẩu."; ô [✉ Nhập email của bạn]; nút cam "Gửi liên kết"; link "Quay lại đăng nhập".
- Phải: ảnh ghép (CV nghiêng, phong bì dấu sáp, bưu thiếp, bút).
- Bản chạy trong trình duyệt chưa có máy chủ gửi email, nên làm "Hộp thư demo": sau khi gửi, hiện toast "Đã gửi liên kết" và một hộp thoại giả lập email chứa link /dat-lai-mat-khau?token=... (token ngẫu nhiên, hết hạn sau 30 phút). Trang đặt lại có bố cục giống ảnh 10: "Đặt lại mật khẩu", Mật khẩu mới, Nhập lại mật khẩu, nút "Cập nhật mật khẩu". Khi bật Supabase (Phần E) thì gửi email thật.
## 6.11 Tài khoản (PC/11) — cần đăng nhập
- Tiêu đề "Tài khoản"; 2 tab dưới tiêu đề: "CV của tôi" (→ /cv-cua-toi), "Tài khoản" (đang chọn: chữ cam + gạch chân cam).
- Thẻ trái: "Hồ sơ cá nhân" (đang chọn: viền cam, nền đào), "Bảo mật".
- Thẻ giữa: "Hồ sơ cá nhân", "Quản lý thông tin cơ bản của bạn trên CareerID.", Họ và tên, Email, Ngôn ngữ giao diện (Tiếng Việt / English, đổi là toàn bộ giao diện đổi ngôn ngữ ngay), nút "Lưu thay đổi" (toast "Đã lưu thay đổi"; báo lỗi nếu email đã có người dùng). Thêm đổi ảnh đại diện.
- Tab Bảo mật (không có ảnh, làm cùng phong cách): Đổi mật khẩu (hiện tại / mới / nhập lại), Đăng xuất, Xóa tài khoản (hộp thoại xác nhận, phải gõ "XÓA").
- Thẻ phải: "CV gần đây", "Những phiên bản CV mới nhất bạn đã chỉnh sửa.", 2 CV gần nhất, nút viền cam rộng hết "Xem CV của tôi >".
## 6.12 Hướng dẫn viết CV (PC/12)
- Banner bo 24px nền mint có viền cam mảnh: icon sách + "Hướng dẫn viết CV" (~64px, gạch chân nét cọ cam); ô tìm "Bạn muốn tìm hướng dẫn gì?" có nút tròn cam mũi tên; bên phải là ảnh Nga Ho ở quán cà phê.
- 4 thẻ (ảnh trên, nền mint dưới): "Viết phần kinh nghiệm", "Trình bày dự án", "CV cho người mới", "Soát lỗi trước khi gửi"; mỗi thẻ có link cam gạch chân "Xem hướng dẫn →".
- Vạch cam + "Bài hướng dẫn nổi bật" + link "Xem tất cả hướng dẫn →"; 3 thẻ ngang: "Checklist hoàn thiện CV chuyên nghiệp", "Chọn định dạng CV phù hợp với ngành nghề", "Cách mô tả dự án thực tế trong CV".
- Tìm kiếm không phân biệt dấu, lọc ngay theo tiêu đề và nội dung. "Xem tất cả" hiện danh sách đầy đủ bên dưới.
- Viết NỘI DUNG THẬT, hữu ích, bằng tiếng Việt cho cả 7 bài (mỗi bài 600–900 từ, có ví dụ "Chưa phù hợp / Phù hợp hơn"), lưu trong src/content/guides.
## 6.13 Bài hướng dẫn (PC/13)
- Dải băng; breadcrumb "🏠 Hướng dẫn / Kinh nghiệm"; tiêu đề "Cách viết phần kinh nghiệm" (~56px).
- Mục lục trái (dính khi cuộn): "Nội dung"; các mục; mục đang đọc có vạch cam, nền đào, chữ cam (tự đổi theo vị trí cuộn).
- Nội dung: số thứ tự trong vòng tròn mint + tiêu đề mục; đoạn văn; hộp ví dụ có ảnh + "Ví dụ: ..."; ô đỏ "✕ Chưa phù hợp" → mũi tên cam → ô xanh "✓ Phù hợp hơn". Chép đúng mọi chữ trong ảnh cho bài "viet-phan-kinh-nghiem".
- Cột phải: "Mẫu CV áp dụng", "Tham khảo mẫu CV chuyên nghiệp và dùng ngay để tạo CV của bạn.", 2 CV (Nga Ho, Pham Tuan), mỗi CV có nút cam "Dùng mẫu CV →" (→ /tao-cv?mau=...).
## 6.14 Blog (PC/14)
- "Blog CareerID" (~64px, gạch chân cam) + "Kinh nghiệm viết CV, ứng tuyển và phát triển nghề nghiệp."; chip lọc bên phải: [Tất cả] (cam), [📄 Viết CV], [✈ Ứng tuyển], [💼 Chuyện nghề] (nền mint nhạt); lưu trên URL (?chuyen-muc=).
- Bài nổi bật: ảnh lớn bên trái, khung mint bên phải: tag "Viết CV", tiêu đề "Đưa dự án vào CV thế nào?", đoạn mô tả, tác giả (avatar, "NGA HO", "Travel Experience Designer"), nút cam "Đọc bài viết →".
- 3 thẻ: "Ứng tuyển" – "CV cho công việc đầu tiên"; "Viết CV" – "Chọn cách trình bày CV"; "Chuyện nghề" – "Chuẩn bị trước khi ứng tuyển" (chép đúng mô tả trong ảnh), mũi tên cam bên phải.
- Viết nội dung thật cho ít nhất 6 bài (3 bài trong ảnh + 3 bài thêm), phân trang/"Xem thêm" nếu nhiều.
## 6.15 Bài viết blog (PC/15)
- "← Blog"; tiêu đề "Đưa dự án vào CV thế nào?" (gạch chân cam); đoạn mở đầu; ảnh lớn; vạch cam + "Dự án: City Walk Chợ Lớn" + đoạn văn; 2 thẻ mẹo: "Nêu vai trò của bạn" (icon người, nền đào) và "Cho thấy kết quả" (icon cột); 2 ảnh dưới: bản đồ tuyến, cận cảnh CV. Chép đúng chữ trong ảnh.
- Cột phải (khung mint, dính khi cuộn): vạch cam + "CV minh họa", "Tham khảo 2 cách trình bày dự án trong CV với vị trí khác nhau.", 2 CV (Nga Ho, Hoang Vo), nút cam "Xem mẫu CV →".
- Cuối bài: "Bài viết liên quan" (3 thẻ cùng kiểu trang Blog).
## 6.16 Điện thoại — Trang chủ (Dien-thoai/01)
- Header: logo, 4 mục menu (cuộn ngang được nếu thiếu chỗ), nút "Tạo CV"; ẩn "Đăng nhập" (đưa vào menu avatar/hamburger).
- Tiêu đề "Lật trang / tới cơ hội." căn trái, 2 dòng, rất lớn. Sách mở chứa CV Nga Ho (tên xanh lá, tiêu đề mục dạng pill xanh nhạt có icon: "Kinh nghiệm làm việc", "Kỹ năng", "Học vấn"), dải băng chữ viết tay vắt qua.
- Carousel vuốt ngang với 3 chấm (chấm đang chọn xanh lá).
- Nút cam rộng hết "✎ Tạo CV miễn phí →".
- "Mẫu CV" + "Xem tất cả →" (cam); danh sách thẻ trượt ngang có nút tròn mint ">".
## 6.17 Điện thoại — Chỉnh sửa CV (Dien-thoai/02)
- Dải băng; nút quay lại vuông bo góc + "Chỉnh sửa CV" + "✓ Đã lưu" (xanh lá).
- Nút chuyển 2 tab: [✎ Nội dung] (nền mint khi chọn) / [👁 Xem trước].
- Thẻ accordion "Kinh nghiệm" (icon cặp trong vòng tròn mint, mũi tên thu gọn, thùng rác): Vị trí *, Nơi làm việc * và Thời gian * cùng một hàng, Mô tả công việc (chấm xanh lá).
- Thẻ "+ Thêm kinh nghiệm" (dấu + trong vòng tròn mint).
- "Mẫu CV" + "Xem tất cả →"; 3 thumbnail trượt ngang (mẫu đang dùng có viền xanh lá + tick).
- Nút cam "👁 Xem trước CV" dính ở đáy màn hình.

# 7. CHỨC NĂNG VÀ DỮ LIỆU
- Lớp services dùng interface (AuthService, CvService, StorageService). Bản mặc định chạy hoàn toàn trong trình duyệt (localStorage + IndexedDB cho ảnh) để web chạy ngay, không cần máy chủ. Mật khẩu băm bằng PBKDF2 (Web Crypto) có salt, không bao giờ lưu mật khẩu thô. Phiên đăng nhập có hạn 7 ngày, có "Đăng xuất".
- Tài khoản demo tạo sẵn khi chạy lần đầu: email nga.ho@example.com, mật khẩu Demo@123 (chỉ để thử, ghi trong README), kèm 4 CV như ảnh 07.
- Route cần đăng nhập: /cv-cua-toi, /tai-khoan → chuyển về /dang-nhap?next=...
- Đa ngôn ngữ giao diện vi/en (mặc định vi), mọi chuỗi giao diện nằm trong i18n. Bài hướng dẫn/blog chỉ cần tiếng Việt.
- Tiêu đề trang (vd "Thư viện mẫu CV – CareerID"), meta description, Open Graph, favicon hình cuốn sách mở cam/xanh (SVG).
- Trang 404 cùng phong cách, có nút về Trang chủ.
- Toast cho mọi thao tác lưu/xóa/lỗi. Skeleton khi tải. Hộp thoại xác nhận khi xóa.
- Truy cập được bằng bàn phím, có label cho ô nhập, focus ring cam, alt cho ảnh nội dung, độ tương phản đạt AA với chữ thường.
- Hiệu năng: tách code theo route, ảnh WebP + loading="lazy", Lighthouse ≥ 90 cho Performance / Accessibility / Best Practices / SEO trên máy tính.

# 8. RESPONSIVE
- ≥ 1536px: giống hệt ảnh PC (giới hạn khung nội dung ~1536px, căn giữa, phần nền và dải mint vẫn kéo dài hết màn hình).
- 1024–1535px: thu nhỏ theo tỉ lệ, giữ nguyên bố cục.
- 768–1023px: lưới 4 cột → 2 cột; editor còn 2 cột (menu mục thành thanh ngang, preview vào tab).
- ≤ 767px: theo 2 ảnh điện thoại; các trang khác không có ảnh điện thoại thì xếp 1 cột cùng phong cách (thẻ, nút rộng hết, ẩn bớt hình trang trí lớn).
- Không có thanh cuộn ngang ở bất kỳ độ rộng nào từ 360px trở lên.

# 9. CHỖ CÁC ẢNH MÂU THUẪN NHAU (đã quyết định sẵn, cứ làm theo)
- Ảnh 07 có header hiện "Đăng nhập" dù đã đăng nhập: dùng header đã đăng nhập (avatar) như ảnh 06/11.
- Ảnh 07, 08, 09, 10 gạch chân "Trang chủ": giữ đúng như ảnh. Ảnh 04, 05, 11 không mục nào được gạch chân: giữ đúng. Ảnh điện thoại 02 gạch chân "Hướng dẫn": trên điện thoại ở trang chỉnh sửa không gạch chân mục nào.
- Tên mẫu ở trang chủ ("Ấn tượng", "Chuyên nghiệp") khác thư viện ("Sáng tạo", "Phân tích"): giữ đúng chữ ở từng trang. Đây là cùng mẫu, khác nhãn.
- Minh Anh Tran là nam trong ảnh ghép trang 08/10: vì đó là ảnh ghép cắt nguyên mảng nên giữ nguyên. Trong CV thật dùng ảnh nữ (ảnh 02).
- Cùng một nhân vật có công ty khác nhau ở các ảnh: thumbnail ở trang nào chép theo ảnh trang đó (mục 5).
- Trên điện thoại, chấm đầu dòng và dấu tick màu xanh lá; trên máy tính màu cam. Giữ đúng theo từng ảnh.

# 10. KIỂM TRA CHẤT LƯỢNG (bắt buộc làm trước khi báo xong)
- scripts/visual-compare.ts (Playwright): với mỗi route trong bảng mục 1, mở ở viewport 1536×1024 (deviceScaleFactor 1, đúng trạng thái đăng nhập/chưa đăng nhập như ảnh, dùng dữ liệu demo, tắt animation), chụp màn hình, so với ảnh gốc bằng pixelmatch. Xuất qa/side-by-side/<tên>.png (ảnh gốc | web | diff) và qa/report.md ghi % khác biệt. Ảnh điện thoại: viewport rộng 430px, chụp toàn trang, co về đúng chiều rộng ảnh gốc rồi so.
- Thêm script npm "qa:visual". Chạy, MỞ từng ảnh side-by-side để tự xem, sửa các khác biệt về bố cục → kích thước → màu → font → trang trí → chữ. Lặp tối thiểu 2 vòng cho mỗi trang. Mục tiêu: tiêu đề, thẻ, nút lệch không quá 8px so với ảnh. (% pixel không thể về 0 vì ảnh gốc là ảnh vẽ có hoa văn; hãy ưu tiên khớp bố cục, màu và chữ.)
- Playwright e2e cho luồng chính: đăng ký → tạo CV → sửa (tự lưu) → xem trước → tải PDF (bắt sự kiện download) → CV của tôi → đổi tên/nhân bản/xóa → đăng xuất → đăng nhập lại; quên mật khẩu → đặt lại → đăng nhập bằng mật khẩu mới.
- Vitest cho: bỏ dấu tiếng Việt, tìm kiếm, băm mật khẩu, CRUD CV, chuyển CV khách vào tài khoản.
- `npm run lint`, `npm run test`, `npm run build` đều phải qua, không còn lỗi đỏ trong console trình duyệt.
- Dùng trình duyệt của Antigravity mở web, bấm thử mọi nút/link ở mọi trang. Không được còn link chết.

# 11. ĐẨY LÊN GITHUB VÀ CHẠY ONLINE (GitHub Pages)
1. .gitignore chuẩn cho Node (node_modules, dist, .env*, qa/ tạm). README.md bằng tiếng Việt: giới thiệu, ảnh chụp màn hình, tính năng, cách chạy (`npm install`, `npm run dev`), tài khoản demo, cách deploy, lưu ý dữ liệu đang lưu trong trình duyệt.
2. vite.config.ts: base = '/careerid-web/' khi build cho GitHub Pages (đọc biến môi trường; do repo `careerid` đã tồn tại nên dùng `careerid-web`), '/' khi chạy local. Router dùng basename = import.meta.env.BASE_URL. Ảnh import qua Vite để đường dẫn đúng. Sau build, chép dist/index.html thành dist/404.html để F5 ở trang con không bị 404.
3. Tạo .github/workflows/deploy.yml: khi push lên main thì chạy npm ci → npm run build → actions/upload-pages-artifact → actions/deploy-pages.
4. Chạy trong terminal:
   git init -b main
   git add -A
   git commit -m "CareerID: website tạo CV hoàn chỉnh"
   gh repo create careerid-web --public --source=. --remote=origin --push
   gh api -X POST "repos/{owner}/careerid-web/pages" -f build_type=workflow
5. Chờ GitHub Actions chạy xong (`gh run watch`), mở https://{owner}.github.io/careerid-web/ bằng trình duyệt, thử F5 ở /mau-cv và /blog/dua-du-an-vao-cv, đăng nhập bằng tài khoản demo.
6. Nếu chưa đăng nhập GitHub CLI thì dừng lại và nhắn tôi chạy `gh auth login`. Không tự nhập mật khẩu hay token.

# 12. CÁCH LÀM VIỆC (các giai đoạn)
GĐ0: Đọc kỹ cả 17 ảnh, lưu docs/SPEC.md + docs/PROGRESS.md, khởi tạo dự án, cài thư viện, cấu hình Tailwind token + font.
GĐ1: Cắt ảnh (mục 4) → src/assets; dựng Header, HeroBand, Decorations, Footer, các component UI.
GĐ2: Bộ máy mẫu CV (6 mẫu + mẫu trống, 3 theme, 3 kiểu hiển thị, 2 ngôn ngữ) + dữ liệu mẫu.
GĐ3: Dựng giao diện tĩnh 15 trang PC giống ảnh.
GĐ4: Gắn chức năng: auth, lưu trữ, tạo/sửa/tự lưu, xem trước/xuất PDF, CV của tôi, tài khoản, tìm kiếm/lọc, i18n.
GĐ5: Nội dung thật cho hướng dẫn và blog.
GĐ6: Responsive + 2 trang điện thoại.
GĐ7: QA hình ảnh (mục 10) + e2e + sửa lỗi.
GĐ8: GitHub + GitHub Pages (mục 11).
