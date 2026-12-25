"""Build the 3D-room assets from the game's own artwork. Needs Pillow. Run from .sites-checkout.
floor-<room>.webp: the painted floor seen from straight above, so CSS perspective puts it back exactly.
room-props.webp + room-props.js: objects from the existing compound-word and icon sheets, packed on one sheet.
Scene numbers must match assets/escape-scenes.js (1400 x 653 units)."""
from pathlib import Path
from PIL import Image
import json,re
A=Path('dist/assets');W,H,P=1400,653,1100;EDGE=14
scenes=json.loads(re.search(r'const roomDepth=(\{.*?\});',(A/'escape-scenes.js').read_text()).group(1))
TW,TH=1400,640
for name,(base,eye) in scenes.items():
    src=Image.open(A/f'uniform-{name}.webp').convert('RGB');sx,sy=src.width/W,src.height/H
    src=src.crop((int(EDGE*sx),0,src.width-int(EDGE*sx),src.height));iw=src.width
    wide=Image.new('RGB',(iw*3,src.height));flip=src.transpose(Image.FLIP_LEFT_RIGHT)
    wide.paste(flip,(0,0));wide.paste(src,(iw,0));wide.paste(flip,(iw*2,0))
    bottom=H-EDGE;depth=P*(1-(base-eye)/(bottom-eye));out=Image.new('RGB',(TW,TH))
    for row in range(TH):                      # one straight strip per depth; row 0 touches the wall
        k=P/(P-depth*(row+.5)/TH);y=min((eye+(base-eye)*k)*sy,src.height-2)
        cx=W/2;l=(cx-cx*k-EDGE)*sx+iw;r=(cx+cx*k-EDGE)*sx+iw
        out.paste(wide.transform((TW,1),Image.EXTENT,(l,y-.5,r,y+.5),Image.BICUBIC),(0,row))
    out.save(A/f'floor-{name}.webp',quality=82,method=6)
crops=json.loads(re.search(r'compoundPictureCrops=(\[.*\]);',(A/'compound-crops.js').read_text()).group(1))
icons={'plant':(1,1),'chest':(2,1),'gate':(2,2),'books':(0,0),'frame':(1,0),'letter':(2,0),'puzzle':(0,1),'clock':(0,2)}
parts={'flower':(0,1),'ball':(1,0),'cup':(1,1),'cake':(1,2),'coat':(1,3),'sand':(1,4),'box':(1,5),'star':(1,6),'basket':(2,5),'beetle':(3,0),'bird':(3,1),'house':(3,2),'tree':(3,3),'puppy':(3,4),'bell':(3,7),'pot':(4,2),'redbook':(4,3)}
CELL=256;cut={}
for name,(c,r) in icons.items():
    im=Image.open(A/'uniform-icons.webp').convert('RGBA');im=im.crop((c*418,r*418,c*418+418,r*418+418));cut[name]=im.crop(im.getchannel('A').point(lambda v:255*(v>24)).getbbox())
for name,(s,i) in parts.items():
    l,t,w,h=crops[s]['rects'][i];im=Image.open(A/f'compound-parts-{s}.webp').convert('RGBA').crop((l,t,l+w,t+h));cut[name]=im.crop(im.getchannel('A').point(lambda v:255*(v>24)).getbbox())
cols=5;rows=-(-len(cut)//cols);sheet=Image.new('RGBA',(cols*CELL,rows*CELL));where={}
for n,(name,im) in enumerate(cut.items()):
    big=CELL-6;f=min(big/im.width,big/im.height);im=im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS)
    x,y=n%cols*CELL+3,n//cols*CELL+3;sheet.paste(im,(x,y));where[name]=[x,y,im.width,im.height]
sheet.save(A/'room-props.webp',quality=74,method=6)
(A/'room-props.js').write_text("'use strict';\n// Made by tools/build-room-depth.py: [left, top, width, height] of each object on room-props.webp.\nconst roomProps="+json.dumps({'width':sheet.width,'height':sheet.height,'at':where},separators=(',',':'))+';\n')
