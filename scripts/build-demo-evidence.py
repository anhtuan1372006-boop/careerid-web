"""Tạo bộ minh chứng MẪU MINH HỌA cho hồ sơ demo Nga Ho (không phải giấy tờ thật).

Chạy: python3 scripts/build-demo-evidence.py
Kết quả: src/assets/demo-evidence/*.jpg, *.pdf
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'src' / 'assets' / 'demo-evidence'
FONTS = ROOT / 'public' / 'fonts'
OUT.mkdir(parents=True, exist_ok=True)

INK = (6, 46, 36)
ORANGE = (236, 85, 15)
MINT = (168, 243, 227)
PAPER = (253, 246, 238)


def font(name, size):
    return ImageFont.truetype(str(FONTS / name), size)


def centered(d, y, text, f, fill, W):
    w = d.textlength(text, font=f)
    d.text(((W - w) / 2, y), text, font=f, fill=fill)


def watermark(img, text='BẢN MẪU MINH HỌA · CareerID'):
    W, H = img.size
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = font('Inter-Bold.ttf', int(W * 0.035))
    for i, y in enumerate(range(-H, H * 2, int(H * 0.36))):
        tile = Image.new('RGBA', (W * 2, int(W * 0.11)), (0, 0, 0, 0))
        td = ImageDraw.Draw(tile)
        td.text((20 + (i % 2) * 200, int(W * 0.03)), ('      ' + text) * 3, font=f, fill=(6, 46, 36, 20))
        tile = tile.rotate(18, expand=True)
        layer.alpha_composite(tile, (-W // 2, y))
    return Image.alpha_composite(img.convert('RGBA'), layer).convert('RGB')


def certificate():
    W, H = 1600, 1131
    img = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(img)
    d.ellipse([-260, H - 210, W + 260, H + 330], fill=(210, 246, 233))
    d.rectangle([28, 28, W - 28, H - 28], outline=INK, width=6)
    d.rectangle([46, 46, W - 46, H - 46], outline=ORANGE, width=2)
    # góc trang trí
    for (x, y, sx, sy) in [(46, 46, 1, 1), (W - 46, 46, -1, 1), (46, H - 46, 1, -1), (W - 46, H - 46, -1, -1)]:
        d.polygon([(x, y), (x + sx * 120, y), (x, y + sy * 120)], fill=MINT)
    centered(d, 120, 'BAN TỔ CHỨC CUỘC THI Ý TƯỞNG DU LỊCH BỀN VỮNG 2023', font('Inter-SemiBold.ttf', 30), INK, W)
    centered(d, 200, 'GIẤY CHỨNG NHẬN', font('Inter-Bold.ttf', 92), ORANGE, W)
    centered(d, 330, 'Chứng nhận sinh viên', font('Inter-Regular.ttf', 34), INK, W)
    centered(d, 390, 'NGA HO', font('Inter-Bold.ttf', 80), INK, W)
    centered(d, 500, 'Ngành Quản trị Du lịch và Lữ hành · Khóa K2022', font('Inter-Regular.ttf', 30), (47, 59, 57), W)
    centered(d, 580, 'đã đạt', font('Inter-Regular.ttf', 32), INK, W)
    centered(d, 630, 'GIẢI NHẤT', font('Inter-Bold.ttf', 64), (10, 100, 13), W)
    centered(d, 725, 'với dự án “Phố Cổ chậm lại: tuyến đi bộ trải nghiệm văn hóa giảm rác thải nhựa”', font('Inter-SemiBold.ttf', 30), INK, W)
    d.text((170, 860), 'TP. Hồ Chí Minh, ngày 12 tháng 4 năm 2023', font=font('Inter-Regular.ttf', 28), fill=INK)
    d.text((1020, 840), 'TM. Ban tổ chức', font=font('Inter-SemiBold.ttf', 28), fill=INK)
    d.text((1020, 900), '(Bản mẫu, không có chữ ký)', font=font('Inter-Regular.ttf', 24), fill=(123, 127, 129))
    d.text((170, 910), 'Mã chứng nhận: DLBV-2023-0417', font=font('Inter-Regular.ttf', 24), fill=(123, 127, 129))
    img = watermark(img)
    img.save(OUT / 'giay-chung-nhan-giai-nhat.jpg', quality=84, optimize=True)


def webp_to_jpg(src, dst, max_edge=1400):
    im = Image.open(ROOT / 'src' / 'assets' / src).convert('RGB')
    s = min(1, max_edge / max(im.size))
    if s < 1:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(OUT / dst, quality=84, optimize=True)


def internship_letter():
    pdfmetrics.registerFont(TTFont('Inter', str(FONTS / 'Inter-Regular.ttf')))
    pdfmetrics.registerFont(TTFont('Inter-Bold', str(FONTS / 'Inter-Bold.ttf')))
    path = OUT / 'xac-nhan-thuc-tap-harbor-atlas.pdf'
    c = canvas.Canvas(str(path), pagesize=A4)
    c.setTitle('Giấy xác nhận thực tập (bản mẫu minh họa)')
    W, H = A4
    c.setFillColor(HexColor('#A8F3E3'))
    c.rect(0, H - 70, W, 70, fill=1, stroke=0)
    c.setFillColor(HexColor('#062E24'))
    c.setFont('Inter-Bold', 18)
    c.drawString(50, H - 44, 'HARBOR ATLAS')
    c.setFont('Inter', 9.5)
    c.drawString(50, H - 60, 'Studio thiết kế trải nghiệm du lịch (doanh nghiệp giả định trong hồ sơ mẫu)')
    c.setFont('Inter-Bold', 20)
    c.drawCentredString(W / 2, H - 140, 'GIẤY XÁC NHẬN THỰC TẬP')
    c.setFont('Inter', 11)
    c.drawCentredString(W / 2, H - 160, 'Số: HA-TT/2025-031')
    lines = [
        'Harbor Atlas xác nhận:',
        'Sinh viên: Nga Ho · MSSV 2256140089',
        'Ngành: Quản trị Du lịch và Lữ hành, Khóa K2022',
        'Vị trí thực tập: Travel Experience Designer Intern',
        'Thời gian: từ 02/09/2024 đến 30/05/2025',
        '',
        'Nội dung công việc chính:',
        '• Phối hợp với 14 đối tác địa phương phát triển 9 tuyến tham quan tự túc.',
        '• Chuẩn hóa tài liệu hướng dẫn song ngữ Việt – Anh cho du khách quốc tế.',
        '• Thu thập phản hồi, đề xuất cải tiến điểm dừng và biển chỉ dẫn.',
        '',
        'Kết quả ghi nhận:',
        '• Tỷ lệ hoàn tất lộ trình tăng 28%.',
        '• Điểm đánh giá trung bình của du khách quốc tế tăng từ 4,4 lên 4,9 sao.',
        '',
        'Đánh giá chung: Hoàn thành tốt nhiệm vụ, chủ động, phối hợp nhóm hiệu quả.',
    ]
    y = H - 210
    for ln in lines:
        bold = ln.endswith(':') and not ln.startswith('•')
        c.setFont('Inter-Bold' if bold else 'Inter', 11.5)
        c.drawString(60, y, ln)
        y -= 20
    c.setFont('Inter', 11)
    c.drawString(330, y - 20, 'TP. Hồ Chí Minh, ngày 30 tháng 5 năm 2025')
    c.setFont('Inter-Bold', 11.5)
    c.drawString(370, y - 42, 'Quản lý Sản phẩm')
    c.setFont('Inter', 11)
    c.drawString(375, y - 62, 'Lê Hoàng Nam')
    c.setFillColor(HexColor('#7B7F81'))
    c.setFont('Inter', 9)
    c.drawString(60, 50, 'BẢN MẪU MINH HỌA do CareerID tạo cho hồ sơ demo. Không phải giấy tờ thật, không có giá trị pháp lý.')
    c.saveState()
    c.translate(W / 2, H / 2)
    c.rotate(30)
    c.setFillColor(HexColor('#062E24'))
    c.setFillAlpha(0.06)
    c.setFont('Inter-Bold', 54)
    c.drawCentredString(0, 0, 'BẢN MẪU MINH HỌA')
    c.restoreState()
    c.showPage()
    c.save()


if __name__ == '__main__':
    certificate()
    webp_to_jpg('nga-ho-street.webp', 'khao-sat-pho-co.jpg')
    webp_to_jpg('citywalk-map.webp', 'ban-do-city-walk-cho-lon.jpg')
    webp_to_jpg('cholon-bw.webp', 'thuc-dia-cho-lon.jpg')
    internship_letter()
    for p in sorted(OUT.iterdir()):
        print(p.name, p.stat().st_size)
