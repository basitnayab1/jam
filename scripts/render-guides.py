"""Render original, silent QuickTV Pakage motion graphics. Pillow + FFmpeg."""
import json
import math
import shutil
import subprocess
import textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist/assets/videos'
OUT.mkdir(parents=True, exist_ok=True)
W, H, FPS = 1280, 720, 12
BG, PANEL, LINE, WHITE, MUTED, LIME = '#0a1016', '#142029', '#34434d', '#f3f6f8', '#bdc9d1', '#c4f45c'
FONT = Path('C:/Windows/Fonts/segoeui.ttf')
BOLD = Path('C:/Windows/Fonts/segoeuib.ttf')

def font(size, bold=False):
    return ImageFont.truetype(str(BOLD if bold else FONT), size)

FONTS = {(size, bold): font(size, bold) for size in [18, 20, 22, 25, 26, 28, 32, 38, 42, 48, 56, 64, 82] for bold in [False, True]}

def text(d, xy, value, size=26, fill=WHITE, bold=False):
    d.text(xy, value, font=FONTS[(size, bold)], fill=fill)

def lines(d, xy, value, size=26, width=50, fill=MUTED, bold=False):
    for i, line in enumerate(textwrap.wrap(value, width=width)):
        text(d, (xy[0], xy[1]+i*(size+12)), line, size, fill, bold)

SCENES = {
 'choose-your-package': [
  ('YOUR NIGHT IN, SORTED', 'Find your fit.', 'Four TV packages. One clear choice.', ['4K packages from £16', 'Durations from 1 to 12 months', 'Order directly on WhatsApp']),
  ('COMPARE THE 4K OPTIONS', 'A plan for your plans.', 'Choose the duration that works for you.', []),
  ('EXPLORE THE 8K OPTION', 'A closer look at 8K.', '12 months. One £80 package payment.', ['Confirm your display and playback device', 'Check available content and connection', 'Actual output depends on your setup']),
  ('ASK, THEN ORDER', 'Let\'s get you sorted.', 'WhatsApp +44 7754 271228', ['Choose a package', 'Confirm your device and content', 'Agree payment and terms before paying'])
 ],
 'before-you-order': [
  ('YOUR SETUP CHECKLIST', 'Start with your device.', 'The exact model makes a difference.', ['Find your TV or streaming device model', 'Check its supported output resolution', 'Share the details before ordering']),
  ('CHECK YOUR CONNECTION', 'Make room for a good picture.', 'Your network is part of your setup.', ['Ask about connection requirements', 'Consider Wi-Fi signal and shared bandwidth', 'Confirm the right setup for your package']),
  ('KNOW WHAT IS INCLUDED', 'A few good questions.', 'Get the details before you decide.', ['Request the current content list', 'Ask about apps and allowed connections', 'Confirm compatibility and picture quality']),
  ('CONFIRM BEFORE PAYMENT', 'A conversation comes first.', 'WhatsApp +44 7754 271228', ['Confirm availability and setup', 'Check the price and service terms', 'Keep passwords and card details private'])
 ]
}

def frame(slug, second):
    im = Image.new('RGB', (W,H), BG)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((54,42,94,82), radius=10, fill=LIME)
    d.polygon([(69,52),(69,72),(84,62)], fill=BG)
    text(d,(108,40),'QuickTV Pakage',28,WHITE,True)
    text(d,(1005,48),'QUICK GUIDE',18,MUTED)
    d.line((54,106,1226,106), fill=LINE, width=1)
    idx = min(3,int(second//6))
    local = second-idx*6
    label,title,subtitle,items=SCENES[slug][idx]
    # Small entrance movement; all factual text is readable for most of each scene.
    shift = int(18*(1-min(1,local/.4))**2)
    text(d,(66,140+shift),label,20,LIME,True)
    text(d,(64,181+shift),title,56,WHITE,True)
    text(d,(67,262+shift),subtitle,28,MUTED)
    if slug=='choose-your-package' and idx==1:
        for i,(duration,price,equiv) in enumerate([('1 MONTH','£16','A short stay'),('6 MONTHS','£45','£7.50 / month equivalent'),('12 MONTHS','£60','£5 / month equivalent')]):
            left=66+i*390
            active=i==min(2,int(local/2))
            d.rounded_rectangle((left,338,left+367,568),radius=16,fill=PANEL,outline=LIME if active else LINE,width=2)
            text(d,(left+25,362),duration,20,LIME,True)
            text(d,(left+25,399),price,64,WHITE,True)
            text(d,(left+25,505),equiv,20,MUTED)
        text(d,(67,585),'Package totals shown. Monthly equivalents are for comparison only.',18,MUTED)
    else:
        for i,item in enumerate(items):
            top=344+i*75
            d.rounded_rectangle((66,top,1214,top+59),radius=11,fill=PANEL)
            d.ellipse((87,top+19,109,top+41),fill=LIME)
            text(d,(129,top+10),item,25,WHITE)
    for i in range(4):
        x=66+i*291
        d.rounded_rectangle((x,633,x+270,637),radius=2,fill=LINE)
        amount=1 if i<idx else min(1,local/6) if i==idx else 0
        if amount>0:d.rounded_rectangle((x,633,x+max(2,int(270*amount)),637),radius=2,fill=LIME)
    text(d,(66,664),'quicktvpakage.uk',20,LIME)
    text(d,(825,664),'Silent guide · Text captions available',18,MUTED)
    return im

ffmpeg=shutil.which('ffmpeg')
if not ffmpeg:
    import imageio_ffmpeg
    ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()

metadata=json.loads((ROOT/'src/videos.json').read_text(encoding='utf-8'))
for video in metadata:
    slug=video['slug']
    target=OUT/f'{slug}.mp4'
    command=[ffmpeg,'-y','-loglevel','error','-f','rawvideo','-vcodec','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart',str(target)]
    proc=subprocess.Popen(command,stdin=subprocess.PIPE)
    try:
        for number in range(24*FPS):
            proc.stdin.write(frame(slug,number/FPS).tobytes())
    finally:proc.stdin.close()
    if proc.wait()!=0:raise RuntimeError(f'FFmpeg failed: {slug}')
    frame(slug,1).save(OUT/f'{slug}.jpg',quality=89,optimize=True)
    captions=['WEBVTT','']
    short_captions = {
      'choose-your-package': [
        ['Find your fit.', 'Compare four TV packages.'],
        ['4K: £16 / 1 month; £45 / 6 months.', 'Or £60 / 12 months.'],
        ['8K: £80 / 12 months.', 'Confirm hardware and available content.'],
        ['WhatsApp +44 7754 271228.', 'Confirm details before paying.']
      ],
      'before-you-order': [
        ['Find your exact device model.', 'Share it before ordering.'],
        ['Check your internet connection.', 'Ask about package requirements.'],
        ['Ask about content and apps.', 'Confirm connection limits and resolution.'],
        ['Confirm price, setup and terms.', 'Keep passwords and card details private.']
      ]
    }
    for i,cue in enumerate(short_captions[slug]):
        captions.extend([f'00:{i*6:02d}.000 --> 00:{(i+1)*6:02d}.000',*cue,''])
    (OUT/f'{slug}.vtt').write_text('\n'.join(captions),encoding='utf-8')
    print(f'Rendered {target.name}: {target.stat().st_size:,} bytes',flush=True)

# A local share image with exact branding and prices; no third-party logos.
im=Image.new('RGB',(1200,630),BG)
d=ImageDraw.Draw(im)
d.rounded_rectangle((68,60,116,108),radius=12,fill=LIME)
d.polygon([(85,72),(85,96),(103,84)],fill=BG)
text(d,(132,60),'QuickTV Pakage',32,WHITE,True)
text(d,(68,170),'4K & 8K TV packages.',64,WHITE,True)
text(d,(68,253),'A clearer choice for your night in.',38,LIME,True)
for i,(quality,cost,period) in enumerate([('4K','£16','1 month'),('4K','£45','6 months'),('4K','£60','12 months'),('8K','£80','12 months')]):
    x=68+i*275
    d.rounded_rectangle((x,350,x+250,530),radius=14,fill=PANEL,outline=LINE,width=2)
    text(d,(x+22,365),quality,20,LIME,True)
    text(d,(x+22,396),cost,48,WHITE,True)
    text(d,(x+22,469),period,22,MUTED)
text(d,(68,566),'United Kingdom · quicktvpakage.uk',22,MUTED)
im.save(ROOT/'dist/assets/social-preview.jpg',quality=90,optimize=True)
print('Rendered social-preview.jpg',flush=True)
