from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1]
icon=Image.new('RGBA',(512,512),(0,0,0,0));d=ImageDraw.Draw(icon)
d.rounded_rectangle((0,0,511,511),radius=136,fill='#c4f45c')
d.polygon([(200,136),(376,256),(200,376)],fill='#10170c')
for size,name in [(32,'favicon-32.png'),(64,'favicon-64.png'),(180,'apple-touch-icon.png'),(192,'icon-192.png'),(512,'icon-512.png')]:
 icon.resize((size,size),Image.Resampling.LANCZOS).save(ROOT/'dist/assets'/name,optimize=True)
icon.save(ROOT/'dist/favicon.ico',format='ICO',sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
print('Rendered QuickTV favicon: ICO, PNG, Apple and Android sizes')
