"""Capa 1080x1920 a partir de um frame do vídeo final + título grande.
Uso: python3 thumb.py VIDEO.mp4 SEGUNDO "LINHA 1" "LINHA 2" SAIDA.jpg [cx cy]
- SEGUNDO: frame com a imagem mais clara do mistério (sem balões de fala).
- cx cy (opcional): ponto a destacar com círculo vermelho + seta.
Texto em maiúsculas, curto (linha 1 até ~14 letras, linha 2 até ~9)."""
import sys, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont
vid, sec, l1, l2, out = sys.argv[1:6]
tmp = tempfile.mktemp(suffix='.png')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', sec, '-i', vid, '-frames:v', '1', tmp], check=True)
im = Image.open(tmp).convert('RGB'); d = ImageDraw.Draw(im)
F = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
def fit(txt, size, maxw=960):
    while True:
        f = ImageFont.truetype(F, size); b = d.textbbox((0, 0), txt, font=f)
        if b[2] - b[0] <= maxw or size < 40: return f, b
        size -= 6
def block(y, txt, size, bg):
    f, b = fit(txt, size); w, h = b[2] - b[0], b[3] - b[1]; x = (1080 - w) // 2; pad = 34
    d.rounded_rectangle([x - pad, y - pad + b[1] - 10, x + w + pad, y + h + pad + b[1]], radius=28, fill=bg, outline='#16141c', width=10)
    d.text((x, y), txt, font=f, fill='#16141c')
if len(sys.argv) >= 8:
    cx, cy = int(sys.argv[6]), int(sys.argv[7])
    for w, c in [(26, '#16141c'), (16, '#e8322b')]: d.ellipse([cx - 120, cy - 120, cx + 120, cy + 120], outline=c, width=w)
    if cy < 1250:
        d.line([(540, 1390), (cx, cy + 145)], fill='#16141c', width=34); d.line([(540, 1390), (cx, cy + 145)], fill='#e8322b', width=20)
        d.polygon([(cx - 40, cy + 160), (cx + 40, cy + 160), (cx, cy + 115)], fill='#e8322b', outline='#16141c')
block(1420, l1, 118, '#ffffff')
block(1600, l2, 170, '#f2c14e')
im.save(out, quality=90); print('ok', out)
