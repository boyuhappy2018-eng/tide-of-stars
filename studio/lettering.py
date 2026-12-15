"""Draw the title mask with installed macOS fonts and an original eclipse emblem."""
from pathlib import Path
from math import pi,cos,sin
from PIL import Image, ImageDraw, ImageFont
def lettering():
    s=2; im=Image.new('L',(2048*s,1024*s),0); d=ImageDraw.Draw(im)
    def path(points,width=2,value=255):
        d.line([(x*s,y*s) for x,y in points],fill=value,width=max(1,int(s*width)),joint='curve')
    def star(x,y,h):
        d.polygon([((x+dx*h)*s,(y+dy*h)*s) for dx,dy in
                   [(0,-1),(.13,-.18),(.64,0),(.13,.14),(0,1),(-.13,.14),(-.64,0),(-.13,-.18)]],fill=255)
    def text(label,sz,font,index,y,tracking):
        ft=ImageFont.truetype('/System/Library/Fonts/Supplemental/'+font+'.ttc',s*sz,index=index)
        w=[ft.getlength(char)/s for char in label]
        x=1024-(sum(w)+(len(label)-1)*tracking)/2
        for char,b in zip(label,w):
            d.text(((x+b*.5)*s,s*y),char,fill=250,font=ft,anchor='mm')
            x+=b+tracking
    text('星潮',288,'Songti',3,461,208)
    text('TIDE OF STARS',74,'Baskerville',0,739,34)
    for r,a,b,w in [(70,.5,2*pi+.11,1.9),(56,3.32,7.91,3.8),(91,3.6,5.36,1.2),(91,6.7,8.5,1.2)]:
        path([(1024+r*cos(a+(b-a)*i/319),457+r*sin(a+(b-a)*i/319)) for i in range(320)],w)
    for side in [-1,1]:
        path([(1024,457+side*68),(1024,457+side*114)],1.5)
        path([(1024+side*501,456),(1024+side*808,456)],1.6,189)
        star(1024+side*490,456,21)
        star(1024+side*824,456,9)
        star(1024,457+side*125,12)
    star(1024,457,50)
    path([(966,457),(1082,457)],1.6)
    star(1090,480,22)
    return im.resize((2048,1024),Image.Resampling.LANCZOS)
if __name__=='__main__':
    Path('build').mkdir(exist_ok=True)
    Path('build/lettering.raw').write_bytes(lettering().transpose(Image.Transpose.FLIP_TOP_BOTTOM).tobytes())
