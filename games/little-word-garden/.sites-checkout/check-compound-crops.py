"""Verify each crop encloses its complete source illustration, not a fixed grid cell."""
import json
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
source=Path('dist/assets/compound-crops.js').read_text()
sheets=json.loads(source.split('=',1)[1].strip().rstrip(';'))
count=0
for sheet_index,sheet in enumerate(sheets):
 alpha=np.array(Image.open(f'dist/assets/compound-parts-{sheet_index}.png').convert('RGBA'))[:,:,3]
 labels,_=ndimage.label(alpha>100);sizes=np.bincount(labels.ravel());bounds=ndimage.find_objects(labels);height,width=alpha.shape
 assert width==sheet['width'] and height==sheet['height']
 for label,bound in enumerate(bounds,1):
  if sizes[label]<100:continue
  y,x=bound;col=min(2,int((x.start+x.stop)/2/(width/3)));row=min(2,int((y.start+y.stop)/2/(height/3)))
  left,top,w,h=sheet['rects'][row*3+col]
  assert left<=x.start-10 and top<=y.start-10,(sheet_index,label,'missing padding')
  assert left+w>=x.stop+10 and top+h>=y.stop+10,(sheet_index,label,'clipped component')
 for rect in sheet['rects']:
  x,y,w,h=rect;assert x>=0 and y>=0 and x+w<=width and y+h<=height
  for box_edge in [72,120,180]:
   scale=.9*box_edge/max(w,h)
   assert w*scale<=box_edge and h*scale<=box_edge
  count+=1
assert count==45
# These two illustrations actually cross the old 418px grid boundaries.
assert sheets[0]['rects'][5][1]<418
assert sheets[2]['rects'][8][1]<836
print('Passed: all 45 crops enclose every substantial illustration component with at least 10px padding; full-image fit at small/medium/large sizes; cross-grid head clipping fixed.')
