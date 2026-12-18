"""Tide of Stars • The pilgrim

The entire animal, including its luminous markings, is built from cross-sections.
Length 16 scene units, Z up, animal facing +X.  No external mesh or texture data.
"""
from math import sin, cos, pi, exp, sqrt, tanh
from bisect import bisect_right
from random import Random

INDIGO, NACRE, ONYX, SUN, THREAD = range(5)
TAU = 2*pi

def _sat(s):
    return min(1., max(0., s))

def _soft(a,b,x):
    t = _sat((x-a)/(b-a))
    return t*t*(3-2*t)

def _bell(x,w):
    return exp(-(x/w)**2)

def _plus(a,b):
    return (a[0]+b[0],a[1]+b[1],a[2]+b[2])

def _minus(a,b):
    return (a[0]-b[0],a[1]-b[1],a[2]-b[2])

def _mul(a,s):
    return (a[0]*s,a[1]*s,a[2]*s)

def _cross(a,b):
    return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])

def _unit(a):
    return _mul(a,1/sqrt(1e-26+sum(q*q for q in a)))

class _Profile:
    """Cubic Hermite loft through nonuniform, hand-drawn stations."""
    def __init__(self, rows):
        self.u=[row[0] for row in rows]
        self.p=[row[1:] for row in rows]
        self.d=[]
        for j, row in enumerate(self.p):
            a,b=max(j-1,0),min(j+1,len(rows)-1)
            self.d.append(_mul(_minus(self.p[b],self.p[a]),1/(self.u[b]-self.u[a])))
    def __call__(self,x):
        i=min(len(self.u)-2,max(0,bisect_right(self.u,x)-1))
        h=self.u[i+1]-self.u[i]
        t=_sat((x-self.u[i])/h)
        s=1-t
        return tuple(self.p[i][k]*(1+2*t)*s*s+self.p[i+1][k]*(1+2*s)*t*t+
                     h*t*s*(s*self.d[i][k]-t*self.d[i+1][k]) for k in range(3))

class _Skin:
    def __init__(self,name,material):
        self.name,self.material=name,material
        self.v,self.f=[],[]
    def grid(self,rows,rev=False,wrap=False):
        first=len(self.v)
        w=len(rows[0])
        for j,row in enumerate(rows):
            self.v.extend(row)
            if not j: continue
            for i in range(w if wrap else w-1):
                a=first+(j-1)*w+i
                b=first+(j-1)*w+(i+1)%w
                if rev: self.f.extend(((a,b,a+w),(b,b+w,a+w)))
                else:   self.f.extend(((a,a+w,b),(b,a+w,b+w)))
    def pearl(self,center,r,n=8,m=5,axis=None):
        if isinstance(r,(int,float)): r=(r,r,r)
        if axis is None: axis=((1,0,0),(0,1,0),(0,0,1))
        def v(u,a):
            return _plus(center,_plus(_mul(axis[0],r[0]*cos(u)*cos(a)),
                         _plus(_mul(axis[1],r[1]*cos(u)*sin(a)),_mul(axis[2],r[2]*sin(u)))))
        self.grid([[v((j/m-.5)*(pi-.0001),i*TAU/n) for i in range(n)]
                    for j in range(m+1)],True,True)
    def line(self,pts,radii,n=5):
        """Parallel-transported ribbon with a circular section."""
        ring=[]
        b=(0,0,1)
        for i,p in enumerate(pts):
            t=_unit(_minus(pts[min(i+1,len(pts)-1)],pts[max(0,i-1)]))
            a=_unit(_cross(b,t))
            b=_cross(t,a)
            r=radii[i] if isinstance(radii,list) else radii
            ring.append([_plus(p,_plus(_mul(a,r*cos(j*TAU/n)),_mul(b,r*sin(j*TAU/n))))
                         for j in range(n)])
        self.grid(ring,True,True)
    def data(self):
        return (self.name,self.material,self.v,self.f)

# Body stations. The three coordinates define half beam, dorsal and ventral height.
_body=_Profile([
    (-7.02,.012,.06,.04),(-6.84,.145,.145,-.093),(-6.24,.235,.254,-.23),
    (-5.78,.264,.365,-.31),(-4.95,.371,.552,-.475),(-4.25,.483,.736,-.58),
    (-3.37,.665,.965,-.74),(-2.35,.897,1.164,-.93),(-1.1,1.16,1.348,-1.137),
    (.42,1.438,1.476,-1.353),(1.76,1.578,1.497,-1.504),(2.78,1.592,1.405,-1.548),
    (3.55,1.524,1.206,-1.49),(4.29,1.43,1.028,-1.4),(5.5,1.237,.797,-1.16),
    (6.52,.984,.696,-.886),(7.25,.726,.645,-.556),(7.72,.456,.568,-.205),
    (7.91,.27,.492,.026),(7.99,.104,.412,.215),(8.,.002,.338,.334)])
_lip=_Profile([
    (-7.02,.05,0,0),(-4.,.032,0,0),(0.,.07,0,0),(2.1,.052,0,0),
    (2.6,.009,0,0),(2.95,-.135,0,0),(3.3,-.194,0,0),(3.9,-.131,0,0),
    (5.05,.09,0,0),(6.27,.243,0,0),(7.18,.286,0,0),(7.75,.299,0,0),(8.,.336,0,0)])

def _surface(x,a,offset=0):
    """Meridian of the animal, a = 0 at dorsal midline, ±π at keel."""
    w,top,bot=_body(x)
    z0=_lip(x)[0]
    jaw=_soft(2.54,3.2,x)*_soft(8.,7.87,x)
    c=cos(a)
    q=abs(a)-pi/2
    # A recessed mouth between the rostrum and the rolled lower lip.
    dy=jaw*(.049*_bell(q-.103,.094)-.049*_bell(q,.046)-.075*_soft(0,-.18,q))
    r=1+dy
    z=z0+((top-z0) if c>0 else (z0-bot))*c
    if c>0:
        z+=.058*jaw*_bell(a,.13)
    if q>0:
        # Long ventral pleats converge at the chin, blending into the peduncle.
        fluting=_soft(-1.54,2.92,x)*_soft(7.99,7.56,x)*_soft(.05,.32,q)
        wave=(.5+.5*cos((pi-abs(a))*32))**3
        fold=fluting*(.008-.029*wave)
        r+=fold
        z+=c*fold
    return x,(w*r+offset)*sin(a),z+c*offset

def _body_skins():
    back=_Skin('01 • Midnight mantle',INDIGO)
    belly=_Skin('02 • Singing throat',NACRE)
    creases=_Skin('03 • Baleen & pleats',ONYX)
    xs=[-7.02+i*13.54/114 for i in range(114)]+[6.52+1.48*sin(pi*.5*i/35) for i in range(36)]
    # Uneven white saddle. At the head it touches the corner of the mouth.
    def divide(x):
        return (pi/2+.676-.604*_soft(-.64,3.35,x)+.182*_bell(x-1.1,.84)
                +.066*sin(2.1*x)*_soft(3,.5,x)+.021*sin(5*x)*_soft(3,.5,x))
    def crown(x):
        b=divide(x)
        return ([-b+(b-pi/2)*k/10 for k in range(10)]+
                [-pi/2+pi*k/52 for k in range(53)]+
                [pi/2+(b-pi/2)*k/10 for k in range(1,11)])
    back.grid([[_surface(x,a) for a in crown(x)] for x in xs])
    belly.grid([[_surface(x,b+(2*pi-2*b)*i/128 if i<=64 else
                          b+(2*pi-2*b)*i/128-2*pi) for i in range(129)]
                   for x in xs for b in (divide(x),)])
    for side in (-1,1):
        pts=[_surface(x,side*(pi/2+.019),.022) for x in
             [2.69+5.302*sin(i*pi/236) for i in range(119)]]
        creases.line(pts,[.003+.038*_soft(2.68,3.35,x)*_soft(8.,7.6,x) for x,y,z in pts],9)
    creases.pearl((7.985,0,.329),(.017,.121,.022))
    return back,belly,creases

# Spanwise sections are (leading X, trailing X, mean Z).
_flipper=_Profile([
    (1.,2.39,.32,-.48),(1.38,2.292,.336,-.602),(1.62,2.076,.41,-.732),
    (1.96,1.912,.33,-.918),(2.45,1.66,.017,-1.219),(2.98,1.21,-.392,-1.547),
    (3.49,.718,-.82,-1.814),(3.95,.159,-1.22,-1.988),(4.32,-.393,-1.565,-2.054),
    (4.66,-.98,-1.90,-2.001),(4.97,-1.65,-2.189,-1.887),
    (5.12,-2.14,-2.349,-1.777),(5.15,-2.39,-2.397,-1.738)])
_fluke=_Profile([
    (0.,-5.81,-6.985,.028),(.17,-5.78,-7.255,.019),(.56,-5.61,-7.31,-.049),
    (1.18,-5.62,-7.21,-.094),(1.65,-5.853,-7.213,-.065),
    (2.12,-6.25,-7.337,.061),(2.6,-6.814,-7.614,.279),
    (2.977,-7.49,-7.876,.57),(3.116,-7.858,-7.967,.705),(3.14,-7.996,-8.,.745)])

def _wing(y,angle,tail,side):
    front,rear,z=(_fluke if tail else _flipper)(y)
    t=y/3.14 if tail else (y-1)/4.15
    if not tail:
        for i in range(10):
            loc=1.88+i*.326
            front+=(.146-.011*i)*_bell(y-loc,.075-.0025*i)
    rear+= (.043 if tail else .022)*_soft(.08,.22,t)*_soft(1,.74,t)*sin(49*y+sin(23*y))
    chord=front-rear
    u=(1+cos(angle))*.5
    x=rear+chord*u
    z+=chord*((.058+.025*t) if tail else (.138-.11*t))*(u-.41)
    thick=(.109 if tail else .104)*chord
    thick+=.091*_bell(y if tail else y-1,.59)
    z+=thick*(.4+1.2*u)*sin(angle)
    return (x,side*y,z)

def _foils(tail,side):
    name=('04 • Crescent fluke' if tail else '05 • Wing')+(' L' if side>0 else ' R')
    up,low=_Skin(name,INDIGO),_Skin(name+' | pearl',NACRE)
    front=0. if tail else 1.
    span=3.14 if tail else 4.15
    ns=56 if tail else 84
    ys=[front+span*sin(i*pi*.5/ns) for i in range(ns+1)]
    def white(y):
        t=(y-front)/span
        return (.015+.29*_soft(.56,.87,t) if tail else
                .085+.84*_soft(.24,.83,t)+.16*sin(18*y)*_soft(.32,.65,t)+.33*_soft(.76,.93,t))
    for shell,k in [(up,0),(low,1)]:
        surf=[]
        for y in ys:
            alpha=white(y)
            edge=pi+.052+.11*sin(7*y)
            a,b=((alpha,edge) if k==0 else (edge,TAU+alpha))
            surf.append([_wing(y,a+(b-a)*i/17,tail,side) for i in range(18)])
        shell.grid(surf,side<0)
    return up,low

def _dorsal():
    fin=_Skin('06 • Dorsal & keel',INDIGO)
    profile=_Profile([
        (.65,-2.23,-4.04,.284),(.87,-2.328,-3.494,.245),
        (1.05,-2.50,-3.237,.187),(1.17,-2.782,-3.20,.141),
        (1.28,-2.978,-3.265,.104),(1.42,-3.232,-3.45,.063),
        (1.515,-3.452,-3.575,.028),(1.539,-3.582,-3.589,.002)])
    rows=[]
    for j in range(26):
        z=.65+.889*j/25
        x1,x0,w=profile(z)
        rows.append([((x1+x0)/2+(x1-x0)*.5*cos(TAU*i/22),
                       w*sin(TAU*i/22)*(1+.3*cos(TAU*i/22)),z) for i in range(22)])
    fin.grid(rows,True,True)
    return fin

def _features():
    skin=_Skin('07 • Rosettes & brow',INDIGO)
    dark=_Skin('08 • Eyelid & pupil',ONYX)
    gold=_Skin('09 • Solar irises',SUN)
    silver=_Skin('10 • Catchlight',NACRE)
    for side in (-1,1):
        x,y,z=_surface(2.814,side*1.495)
        skin.pearl((x-.025,y-.048*side,z+.025),(.348,.096,.222),24,12)
        dark.pearl((x,y+.025*side,z),(.205,.085,.129),28,14)
        gold.pearl((x+.014,y+.099*side,z+.001),(.094,.026,.093),28,12)
        dark.pearl((x+.013,y+.116*side,z-.004),(.06,.023,.063),22,10)
        silver.pearl((x+.039,y+.137*side,z+.029),.013)
        gold.pearl((x+.059,y+.131*side,z+.017),.006)
        for sign in (-1,1):
            arc=[]
            for i in range(37):
                q=(i-18)/18
                arc.append((x+.359*q-.047,y+side*(.009+.047*(1-q*q)),
                            z+sign*(.064+.069*(1-q*q))-.052*q-.054*q*q))
            skin.line(arc,[.001+.045*sin(pi*i/36) for i in range(37)],8)
        # Blowholes embedded in the raised crown.
        skin.pearl(_surface(3.86,side*.103,-.033),(.35,.114,.084),16,8)
        dark.pearl(_surface(3.86,side*.103,.038),(.175,.045,.026),14,6)
    # Tubercles become finer along the chin. A small glowing follicle is embedded
    # into the larger organs on the upper jaw.
    for a,count,xa,xb,r,mat in [
        (0,7,4.42,7.717,.091,skin),
        (.69,8,4.77,7.798,.077,skin),
        (1.24,12,4.31,7.814,.067,skin),
        (1.83,7,6.14,7.82,.063,silver)]:
        for side in ((1,) if a==0 else (-1,1)):
            for i in range(count):
                t=i/(count-1)
                x=xa+(xb-xa)*(1.21*t-.21*t*t)
                ang=side*(a+.039*sin(i*4.2))
                s=r*(1-.23*t+.142*sin(3.72*i))
                mat.pearl(_surface(x,ang,-s*.34),(s*1.29,s,s),10,6)
                if mat==skin and i%3!=1:
                    gold.pearl(_surface(x,ang,s*.66),.013,6,4)
    return skin,dark,gold,silver

def _chart():
    """Stitched copper filaments and their irregular constellations."""
    filigree=_Skin('11 • Latitude',THREAD)
    stars=_Skin('12 • Meridian stars',SUN)
    rng=Random(434)
    for side in (-1,1):
        for j in range(4):
            x0=(-6.19,-5.92,-4.44,-2.89)[j]
            x1=(2.56,2.29,3.99,4.87)[j]
            def curve(t):
                x=x0+(x1-x0)*t
                a=(1.44-.235*sin(2*pi*t-.19)+.097*sin(3*pi*t)-
                   .04*t-.24*(1-t))
                if j==1: a-=.051+.114*sin(pi*t)**2
                if j==2: a=1.06+.19*sin(2*pi*t+.363)-.192*t
                if j==3: a=.443+.245*sin(2*pi*t+1.22)+.07*t
                return x,side*a
            count=100
            if j!=3:
                filigree.line([_surface(*curve(i/count),.008) for i in range(count+1)],
                              [.001+(.009 if j==0 else .0045)*sin(pi*i/count)**.6
                               for i in range(count+1)])
            for i in range(49):
                u=(i+.4)/49
                if j==1 and i%3: continue
                x,a=curve(u)
                r=rng.uniform(.009,.017)
                if i%8==4: r=.037 if j==0 else .025
                if i%8!=4: a+=side*(.049+rng.uniform(-.014,.014))*(1 if j==0 else -1)
                stars.pearl(_surface(x,a,.006),r,6,4)
        for tail in (False,True):
            def tract(u,j):
                y=1.45+3.51*u if not tail else .296+2.68*u
                return _wing(y,.79+.67*u+.192*sin(5*u)+.23*j+(0 if tail else .37),tail,side)
            for j in range(2):
                p=[tract(i/64,j) for i in range(65)]
                if not j:
                    filigree.line([_plus(q,(0,0,.006)) for q in p],
                                  [.001+.009*sin(pi*i/64) for i in range(65)])
                for i in range(j,64,3 if j else 10):
                    stars.pearl(p[i],.014 if j else .028,6,4)
    return filigree,stars

def meshes():
    """Return (name, material index, positions, outward-facing triangles)."""
    parts=[*_body_skins(),_dorsal(),*_features(),*_chart()]
    for tail in (False,True):
        for side in (-1,1): parts.extend(_foils(tail,side))
    return [p.data() for p in parts]

def _pigment(name,mid,cold,hot,metal,roughness,radiance):
    """Opalescent, gently weathered hide with a faint dusting of tiny stars."""
    import bpy
    material=bpy.data.materials.new(name)
    material.diffuse_color=(*mid,1.)
    material.use_nodes=True
    tree=material.node_tree
    nodes=tree.nodes
    links=tree.links
    nodes.clear()
    def node(kind,x,y):
        n=nodes.new('ShaderNode'+kind)
        n.location=x,y
        return n
    shader=node('BsdfPrincipled',120,200)
    shader.inputs['Base Color'].default_value=(*mid,1.)
    shader.inputs['Metallic'].default_value=metal
    shader.inputs['Roughness'].default_value=roughness
    shader.inputs['Coat Weight'].default_value=.27
    shader.inputs['Coat Roughness'].default_value=.29
    shader.inputs['Emission Color'].default_value=(*mid,1.)
    shader.inputs['Emission Strength'].default_value=radiance
    links.new(shader.outputs[0],node('OutputMaterial',450,200).inputs['Surface'])
    if not cold: return material
    pos=node('Attribute',-1160,170)
    pos.attribute_name='tide_rest'
    drift=node('VectorMath',-946,345)
    drift.operation='MULTIPLY'
    drift.inputs[1].default_value=(.51,1.54,1.81)
    links.new(pos.outputs['Vector'],drift.inputs[0])
    sea=node('TexNoise',-710,389)
    sea.inputs['Scale'].default_value=1.6
    sea.inputs['Detail'].default_value=6.
    sea.inputs['Roughness'].default_value=.61
    sea.inputs['Distortion'].default_value=.69
    links.new(drift.outputs[0],sea.inputs['Vector'])
    tint=node('ValToRGB',-390,425)
    tint.color_ramp.elements[0].position=.24
    tint.color_ramp.elements[0].color=(*cold,1.)
    tint.color_ramp.elements[1].position=.735
    tint.color_ramp.elements[1].color=(*hot,1.)
    tint.color_ramp.elements.new(.549).color=(*mid,1.)
    links.new(sea.outputs['Fac'],tint.inputs[0])
    links.new(tint.outputs[0],shader.inputs['Base Color'])
    grit=node('TexNoise',-705,-21)
    grit.inputs['Scale'].default_value=39.
    grit.inputs['Detail'].default_value=4.2
    links.new(pos.outputs['Vector'],grit.inputs['Vector'])
    bump=node('Bump',-379,-5)
    bump.inputs['Strength'].default_value=.21
    bump.inputs['Distance'].default_value=.006
    links.new(grit.outputs['Fac'],bump.inputs['Height'])
    links.new(bump.outputs['Normal'],shader.inputs['Normal'])
    if cold[0]<.1:
        dots=node('TexVoronoi',-700,-443)
        dots.inputs['Scale'].default_value=10.
        links.new(pos.outputs['Vector'],dots.inputs['Vector'])
        ink=node('ValToRGB',-389,-379)
        ink.color_ramp.elements[0].position=.018
        ink.color_ramp.elements[0].color=(2.3,1.55,.76,1.)
        ink.color_ramp.elements[1].position=.105
        ink.color_ramp.elements[1].color=(.001,.006,.021,1.)
        links.new(dots.outputs['Distance'],ink.inputs[0])
        links.new(ink.outputs[0],shader.inputs['Emission Color'])
        shader.inputs['Emission Strength'].default_value=1.8
    return material

def _motion(p,phase):
    x,y,z=p
    tail=_soft(1.14,7.86,-x)
    wing=_soft(1.55,5.35,abs(y))*_soft(-3.6,-2.38,x)
    heave=.086*sin(phase+.432*x)
    wave=1.34*tail*sin(phase+.513*x)
    fin=.617*wing*sin(phase+abs(y)*.746)
    return x,y+.218*tail*sin(phase+.464*x+.441),z+heave+wave+fin

def build_blender():
    """Create an editable, cyclic two-mode swimming rig in the active collection.

    Returns the empty controlling the animal's placement. Its origin is the
    animal's centre of mass, with a neutral rotation and scale of one.
    """
    import bpy
    collection=bpy.context.collection
    root=bpy.data.objects.new('PILGRIM  /  Celestial humpback',None)
    root.empty_display_type='PLAIN_AXES'
    root.empty_display_size=.63
    collection.objects.link(root)
    pigments=[
        _pigment('Abyss • Lapis',(.023,.082,.179),(.003,.011,.035),(.118,.312,.434),.41,.329,.04),
        _pigment('Abyss • Silver',(.658,.768,.754),(.193,.334,.424),(.989,.901,.708),.17,.376,.085),
        _pigment('Abyss • Onyx',(.002,.004,.007),None,None,.114,.192,0),
        _pigment('Abyss • Polaris',(1.,.456,.077),None,None,.32,.22,5.),
        _pigment('Abyss • Gilding',(1.,.561,.205),None,None,.71,.233,1.61)]
    for label,index,verts,faces in meshes():
        geom=bpy.data.meshes.new(label)
        geom.from_pydata(verts,[],faces)
        geom.materials.append(pigments[index])
        geom.polygons.foreach_set('use_smooth',[True]*len(faces))
        if index in (INDIGO,NACRE):
            rest=geom.attributes.new('tide_rest','FLOAT_VECTOR','POINT')
            rest.data.foreach_set('vector',[v for xyz in verts for v in xyz])
        geom.update()
        obj=bpy.data.objects.new(label,geom)
        collection.objects.link(obj)
        obj.parent=root
        obj.shape_key_add(name='Bind pose')
        for k in (0,1):
            key=obj.shape_key_add(name=('Surge','Return')[k],from_mix=False)
            key.slider_min=-1
            key.data.foreach_set('co',[v for p in verts for v in _motion(p,k*pi*.5)])
            for j in range(5):
                key.value=cos((j-k)*pi*.5)
                key.keyframe_insert(data_path='value',frame=1+30*j)
        action=geom.shape_keys.animation_data.action
        for curve in action.fcurves:
            curve.modifiers.new('CYCLES')
            for k in curve.keyframe_points:
                k.interpolation='BEZIER'
                k.handle_left_type='AUTO_CLAMPED'
                k.handle_right_type='AUTO_CLAMPED'
    return root
