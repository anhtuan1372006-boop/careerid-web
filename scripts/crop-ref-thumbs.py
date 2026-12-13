"""Cắt ảnh minh họa tĩnh trực tiếp từ bộ ảnh mẫu (design-reference) để giao diện khớp y ảnh.
Chạy: python3 scripts/crop-ref-thumbs.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
REF = ROOT / 'design-reference'
OUT = ROOT / 'src' / 'assets' / 'ref'
OUT.mkdir(parents=True, exist_ok=True)

CROPS = {
    # PC/02 – Thư viện mẫu CV
    'lib-hanh-trinh': ('PC/02-Thu-vien-mau-CV.png', (40, 290, 402, 762)),
    'lib-toi-gian': ('PC/02-Thu-vien-mau-CV.png', (416, 290, 778, 762)),
    'lib-sang-tao': ('PC/02-Thu-vien-mau-CV.png', (791, 290, 1153, 762)),
    'lib-phan-tich': ('PC/02-Thu-vien-mau-CV.png', (1168, 290, 1508, 762)),
    'lib-nghien-cuu': ('PC/02-Thu-vien-mau-CV.png', (40, 846, 725, 1024)),
    'lib-ky-thuat': ('PC/02-Thu-vien-mau-CV.png', (750, 846, 1462, 1024)),
    # PC/03 – Mẫu cùng phong cách
    'similar-toi-gian': ('PC/03-Chi-tiet-mau-Hanh-trinh.png', (678, 590, 944, 990)),
    'similar-sang-tao': ('PC/03-Chi-tiet-mau-Hanh-trinh.png', (950, 590, 1216, 990)),
    'similar-phan-tich': ('PC/03-Chi-tiet-mau-Hanh-trinh.png', (1222, 590, 1508, 990)),
    # PC/04 – Bắt đầu CV: lưới chọn mẫu
    'pick-hanh-trinh': ('PC/04-Bat-dau-tao-CV.png', (726, 274, 1083, 634)),
    'pick-toi-gian': ('PC/04-Bat-dau-tao-CV.png', (1110, 272, 1487, 634)),
    'pick-sang-tao': ('PC/04-Bat-dau-tao-CV.png', (726, 660, 1083, 1004)),
    'pick-phan-tich': ('PC/04-Bat-dau-tao-CV.png', (1110, 660, 1487, 1004)),
    # PC/13 – Bài hướng dẫn: Mẫu CV áp dụng
    'guide-hanh-trinh': ('PC/13-Bai-huong-dan.png', (1090, 229, 1498, 530)),
    'guide-phan-tich': ('PC/13-Bai-huong-dan.png', (1092, 597, 1498, 903)),
    # PC/15 – Bài blog: CV minh họa
    'blog-hanh-trinh': ('PC/15-Bai-viet-blog.png', (1015, 215, 1493, 575)),
    'blog-ky-thuat': ('PC/15-Bai-viet-blog.png', (1015, 592, 1493, 920)),
    # Điện thoại/01 – thẻ Mẫu CV
    'm-card-toi-gian': ('Dien-thoai/01-Trang-chu.png', (46, 1279, 446, 1646)),
    'm-card-sang-tao': ('Dien-thoai/01-Trang-chu.png', (469, 1279, 874, 1646)),
    # Điện thoại/02 – chọn mẫu trong trình sửa
    'm-pick-hanh-trinh': ('Dien-thoai/02-Chinh-sua-CV.png', (32, 1057, 330, 1446)),
    'm-pick-toi-gian': ('Dien-thoai/02-Chinh-sua-CV.png', (354, 1055, 641, 1446)),
    'm-pick-sang-tao': ('Dien-thoai/02-Chinh-sua-CV.png', (662, 1055, 965, 1446)),
    # PC/06 – Xem trước: Kiểu hiển thị
    'style-hanh-trinh': ('PC/06-Xem-truoc-va-tai-CV.png', (1042, 672, 1181, 858)),
    'style-hien-dai': ('PC/06-Xem-truoc-va-tai-CV.png', (1203, 671, 1338, 858)),
    'style-bien-tap': ('PC/06-Xem-truoc-va-tai-CV.png', (1361, 671, 1497, 858)),
}

if __name__ == '__main__':
    import sys
    only = set(sys.argv[1:])
    for name, (src, box) in CROPS.items():
        if only and name not in only:
            continue
        im = Image.open(REF / src).convert('RGB').crop(box)
        im.save(OUT / f'{name}.webp', 'WEBP', quality=94, method=6)
        print(name, im.size)



def build_forgot_scene():
    """PC/10 – cảnh phong bì + CV bên phải, khoét trong suốt vùng biểu mẫu bên trái."""
    from PIL import ImageDraw, ImageFilter

    im = Image.open(REF / 'PC/10-Quen-mat-khau.png').convert('RGBA')
    c = im.crop((380, 56, 1536, 1024))
    m = Image.new('L', c.size, 255)
    ImageDraw.Draw(m).rectangle((0, 0, 600 - 380, 765 - 56), fill=0)
    c.putalpha(m.filter(ImageFilter.GaussianBlur(10)))
    c.save(OUT / 'forgot-scene.webp', 'WEBP', quality=92, method=6)


def build_mobile_book():
    """Điện thoại/01 – cuốn sách mở ở đầu trang, khoét trong suốt phần chữ tiêu đề phía trên."""
    from PIL import ImageDraw, ImageFilter

    im = Image.open(REF / 'Dien-thoai/01-Trang-chu.png').convert('RGBA')
    c = im.crop((0, 228, 941, 1064))
    m = Image.new('L', c.size, 255)
    ImageDraw.Draw(m).polygon([(70, 0), (520, 0), (520, 60), (380, 60), (380, 46), (70, 46)], fill=0)
    c.putalpha(m.filter(ImageFilter.GaussianBlur(4)))
    c.save(OUT / 'm-book.webp', 'WEBP', quality=92, method=6)


if __name__ == '__main__':
    build_forgot_scene()
    build_mobile_book()
