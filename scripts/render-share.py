"""Render a logo-first share image, including a safe centre crop for WhatsApp."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parents[1]
BG=(9,16,22);LIME=(196,244,92);WHITE=(243,247,248);MUTED=(166,186,197)
im=Image.new('RGB',(1200,630),BG);d=ImageDraw.Draw(im)
# Established QuickTV play icon; keep every identifying element in the central square.
d.rounded_rectangle((517,92,683,258),radius=43,fill=LIME)
d.polygon([(579,135),(579,215),(638,175)],fill=(16,23,12))
def label(value,y,size,color,bold=False):
 face='arialbd.ttf' if bold else 'arial.ttf'
 font=ImageFont.truetype(str(Path('C:/Windows/Fonts')/face),size)
 d.text((600,y),value,font=font,fill=color,anchor='mt')
label('QuickTV',292,78,WHITE,True)
label('P A K A G E',389,29,LIME,True)
d.line((467,451,733,451),fill=(54,76,47),width=2)
label('4K & 8K TV Packages',474,25,MUTED)
label('United Kingdom',517,21,MUTED)
im.save(ROOT/'dist/assets/quicktv-share-v2.png',optimize=True)
print('Rendered 1200 x 630 logo-first share image')
