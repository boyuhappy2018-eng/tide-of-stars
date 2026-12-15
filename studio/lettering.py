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
def captions():
    # Each label occupies the same space on a 16:9 frame.
    labels=[('驾驶星鲸','P I L O T   T H E   W H A L E'),('呼唤同伴','C A L L   T H E   P O D'),
            ('鲸眼视角','F I R S T   P E R S O N'),('穿越星门','C H A S E   T H E   G A T E S')]
    out=Image.new('L',(1536,1728))
    fonts='/System/Library/Fonts/Supplemental/'
    chinese=ImageFont.truetype(fonts+'Songti.ttc',103,index=3)
    english=ImageFont.truetype(fonts+'Baskerville.ttc',37)
    for j,(title,small) in enumerate(labels):
        tile=Image.new('L',(1536,432));d=ImageDraw.Draw(tile)
        d.line((53,123,53,301),fill=160,width=3)
        d.polygon([(53,106),(59,119),(53,132),(47,119)],fill=255)
        for k,char in enumerate(title):
            d.text((149+k*127,177),char,font=chinese,fill=255,anchor='mm')
        d.text((103,275),small,font=english,fill=230,anchor='lm')
        out.paste(tile.transpose(Image.Transpose.FLIP_TOP_BOTTOM),(0,j*432))
    return out
if __name__=='__main__':
    Path('build').mkdir(exist_ok=True)
    Path('build/lettering.raw').write_bytes(lettering().transpose(Image.Transpose.FLIP_TOP_BOTTOM).tobytes())
