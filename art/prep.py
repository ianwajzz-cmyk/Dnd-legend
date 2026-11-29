import sys,glob,os
from PIL import Image
src='/mnt/user-data/uploads/dnd-art'
for f in sorted(glob.glob(src+'/*.jpg')):
    n=os.path.basename(f)
    if n.startswith('test') or n.startswith('pc-'): continue
    im=Image.open(f).convert('RGB');w,h=im.size
    im=im.crop((0,0,w,h-40))  # drop the watermark strip at the bottom
    im.save('/home/claude/dnd/art/'+n,quality=82,optimize=True)
    print(n,im.size,os.path.getsize('/home/claude/dnd/art/'+n))
