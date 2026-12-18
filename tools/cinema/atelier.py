"""Build the editable Blender companion to Tide of Stars.

Blender 4.5 LTS   •   blender --background --factory-startup --python tools/cinema/atelier.py
The saved scene is self-contained. The separate film renderer shares geometry
and cinematography with this scene but has its own lighting and effects.
"""
import sys
from pathlib import Path
from math import sin, cos, pi, exp, sqrt, tau
from random import Random

import bpy
from mathutils import Vector, noise

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
import whale, orrery, voyage

def smooth(a,b,t):
    v=max(0.,min(1.,(t-a)/(b-a)))
    return v*v*(3-2*v)

def blend(a,b,f):
    return tuple(x*(1-f)+y*f for x,y in zip(a,b))

def collection(title):
    col=bpy.data.collections.new(title)
    bpy.context.scene.collection.children.link(col)
    bpy.context.view_layer.active_layer_collection=bpy.context.view_layer.layer_collection.children[title]
    return col

def mesh(label,pts,faces,material,smooth_faces=True,colors=None):
    geo=bpy.data.meshes.new(label)
    geo.from_pydata(pts,[],faces)
    geo.materials.append(material)
    if smooth_faces: geo.polygons.foreach_set('use_smooth',[True]*len(faces))
    if colors is not None:
        field=geo.attributes.new('tide_rgb','FLOAT_VECTOR','POINT')
        field.data.foreach_set('vector',[i for rgb in colors for i in rgb])
    geo.update()
    obj=bpy.data.objects.new(label,geo)
    bpy.context.collection.objects.link(obj)
    return obj

def root(label,pos):
    obj=bpy.data.objects.new(label,None)
    bpy.context.collection.objects.link(obj)
    obj.location=pos
    obj.empty_display_size=.6
    return obj

def animate_linear(thing):
    for f in thing.animation_data.action.fcurves:
        for k in f.keyframe_points: k.interpolation='LINEAR'

def specular(name,c,metal=.5,roughness=.34,emit=0):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*c,1)
    m.use_nodes=True
    m.cycles.emission_sampling='NONE'
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*c,1)
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=roughness
    if emit:
        p.inputs['Emission Color'].default_value=(*c,1)
        p.inputs['Emission Strength'].default_value=emit
    return m

def node(m,name,x,y):
    n=m.node_tree.nodes.new('ShaderNode'+name)
    n.location=x,y
    return n

def link(m,a,b,src=0,dst=0):
    m.node_tree.links.new(a.outputs[src],b.inputs[dst])

def radiance(name,base,additive=False):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*base,1)
    m.cycles.emission_sampling='NONE'
    m.node_tree.nodes.clear()
    light=node(m,'Emission',-10,200)
    a=node(m,'Attribute',-235,202)
    a.attribute_name='tide_rgb'
    link(m,a,light,'Vector')
    if additive:
        plus=node(m,'AddShader',235,200)
        link(m,light,plus)
        link(m,node(m,'BsdfTransparent',0,-32),plus,0,1)
        light=plus
    link(m,light,node(m,'OutputMaterial',481,200))
    return m

def grid(nx,ny):
    return [(i,i+1,i+nx+2,i+nx+1) for j in range(ny)
            for i in range(j*(nx+1),j*(nx+1)+nx)]

def celestial():
    collection('02   /   Orrery')
    dial=root('ASTROLABE   /   Axis',(0,40,10.5))
    dial.scale=(14.5,)*3
    metals={5:specular('Meridian • Patina',(.46,.176,.041),.77,.31,.14),
            6:specular('Meridian • Electrum',(1.,.526,.141),.82,.24,.65),
            7:specular('Meridian • Filament',(1.,.667,.27),.37,.22,9.),
            8:specular('Meridian • Lapis',(.031,.107,.218),.68,.18,.083)}
    for label,slot,verts,faces in orrery.meshes():
        part=mesh(label,verts,faces,metals[slot],True)
        part.parent=dial
        if slot in (5,6):
            part.data.set_sharp_from_angle(angle=.72)
    for i in [1,672]:
        dial.rotation_euler.y=-.035*(i-1)/24
        dial.keyframe_insert(data_path='rotation_euler',frame=i)
    animate_linear(dial)

    collection('03   /   Eclipse')
    # Inward limb shading, followed by a ragged additive plasma atmosphere.
    disk=radiance('Umbra • Penumbra',(.012,.021,.069))
    def form(r,f,a):
        return (r*cos(a),40.13+f,10.5+r*sin(a))
    n=672
    verts=[]; cols=[]
    for i in range(27):
        r=7.2*(1-(1-i/26)**2)
        for j in range(n+1):
            a=tau*j/n
            v=exp((r-7.2)*3.6)
            hot=(.22+.78*(.5-.5*cos(a-.82))**6)
            cols.append((.003+v*.41*hot,.005+v*.138*hot,.014+v*.042*hot))
            verts.append(form(max(.00001,r),0,a))
    mesh('Umbra   /   The dark sun',verts,grid(n,26),disk,colors=cols)
    mat=radiance('Corona • Chromosphere',(1.,.53,.11),True)
    rng=Random(1643)
    modes=[(rng.randint(1,21),rng.random()*tau,1/(k+3)) for k in range(14)]
    shape=[sum(amp*sin(nu*j*tau/n+phase) for nu,phase,amp in modes)
           for j in range(n+1)]
    verts=[]; cols=[]
    radii=[-.19,-.069,-.032,-.002,.033,.071,.12,.185,.255,.34,.48,.613,.82,
           1.12,1.61,2.2,3.1,4.4,6.6,8.4,10.6,13.4,16.3]
    for d in radii:
        for j in range(n+1):
            a=tau*j/n
            verts.append(form(7.2+d,-.058,a))
            fleck=(.73+.27*sin(73*a+sin(93*a+d)))
            jet=.91+.74*shape[j]+.11*sin(57*a)+.041*sin(130*a)
            heat=.35+.74*(.5-.5*cos(a-.82))**6
            scatter=exp(-max(d,0)/(max(.12,jet)*.48))*(.64+1.8*fleck)
            spark=22*exp(-abs(d)*22)*(.83+.7*fleck)+2.8*exp(-abs(d)*4)
            haze=.58*exp(-max(0,d)*.276)*smooth(16.3,10,d)
            b=(spark+scatter+haze)*smooth(-.19,-.04,d)
            cols.append((b*heat,(.374*b+.252*spark)*heat,(.094*b+.156*spark)*heat))
    corona=mesh('Corona   /   Ember veil',verts,grid(n,len(radii)-1),mat,colors=cols)
    corona.visible_shadow=False
    corona.hide_select=True

def firmament():
    collection('04   /   Firmament')
    # The emitting skydome is visible to the lens and to the water mirror.
    m=radiance('Nightfall • Cyan & ochre',(.032,.092,.214))
    a=m.node_tree.nodes.get('Attribute')
    a.location=(-1050,380)
    tex=node(m,'NewGeometry',-1250,-100)
    warp=node(m,'VectorMath',-1018,-50)
    warp.operation='MULTIPLY'
    warp.inputs[1].default_value=(.028,.025,.127)
    link(m,tex,warp,'Position')
    cloud=node(m,'TexNoise',-827,-50)
    cloud.inputs['Scale'].default_value=1.4
    cloud.inputs['Detail'].default_value=7.
    cloud.inputs['Roughness'].default_value=.58
    cloud.inputs['Distortion'].default_value=.786
    link(m,warp,cloud)
    ramp=node(m,'ValToRGB',-587,0)
    ramp.color_ramp.elements[0].position=.278
    ramp.color_ramp.elements[0].color=(.17,.26,.48,1.)
    ramp.color_ramp.elements[1].position=.762
    ramp.color_ramp.elements[1].color=(2.37,2.18,2.1,1.)
    ramp.color_ramp.elements.new(.49).color=(.74,.83,.96,1.)
    link(m,cloud,ramp,'Fac')
    tint=node(m,'VectorMath',-240,210)
    tint.operation='MULTIPLY'
    link(m,a,tint,'Vector')
    link(m,ramp,tint,'Color',1)
    link(m,tint,m.node_tree.nodes.get('Emission'))
    pts=[]; colors=[]
    nx=268; ny=91
    for j in range(ny+1):
        latitude=-.259+1.83*(j/ny)**1.62
        z=sin(latitude)
        for i in range(nx+1):
            lon=(i/nx-.5)*tau
            v=Vector((sin(lon)*cos(latitude),cos(lon)*cos(latitude),z))
            pts.append(tuple(342*v))
            height=max(z,0)
            heat=exp(-(lon/.46)**2)
            horizon=blend((.217,.472,.583),(2.38,.743,.187),heat)
            blue=blend((.027,.158,.326),(.489,.254,.203),heat**1.6)
            tint=blend(horizon,blue,smooth(-.02,.137,height))
            tint=blend(tint,(.0025,.0121,.062),smooth(.038,.382,height))
            band=exp(-((height-.39-.24*sin(lon*2.4+.45))/.129)**2)
            tint=tuple(u+band*b for u,b in zip(tint,(.023,.081,.143)))
            colors.append(tint)
    dome=mesh('Atmosphere   /   Last light',pts,grid(nx,ny),m,colors=colors)
    dome.visible_shadow=False
    dome.visible_diffuse=False
    dome.hide_select=True
    dome.display_type='WIRE'

    stars=Random(332)
    pts=[]; faces=[]; colors=[]
    for j in range(4418):
        a=stars.uniform(-1.36,1.36)
        z=stars.uniform(.025,.79)
        d=Vector((sin(a),cos(a),z)).normalized()
        x=Vector((cos(a),-sin(a),0))
        y=x.cross(d)
        hue=stars.choice(((1.,.76,.46),(.63,.84,1.),(.46,.8,1.),(1.,.946,.834)))
        b=stars.random()**9
        energy=(1.84+b*11.2)
        radius=.036+.19*stars.random()**5+.165*b
        p=d*285
        for arm in range(1+(b>.82)*2):
            length=radius*(5 if arm else 1)
            width=radius*(.166 if arm else 1.)
            right,up=(x,y) if arm!=2 else (y,x)
            k=len(pts)
            pts.extend([tuple(p+length*right),tuple(p+width*up),
                        tuple(p-length*right),tuple(p-width*up)])
            colors.extend([tuple(i*energy*(.43 if arm else 1.) for i in hue)]*4)
            faces.append((k,k+1,k+2,k+3))
    star=mesh('Stars   /   Planisphere',pts,faces,radiance('Stars • Natural colour',(1.,.83,.72)),False,colors)
    star.visible_shadow=False
    star.hide_select=True

def ridges():
    collection('05   /   Folded coast')
    for layer in range(3):
        pts=[]; cols=[]
        steps=816
        rows=56
        def height(x,y):
            elevation=0
            for k in range(6):
                freq=.104*2.09**k
                elevation+=((.514-abs(noise.noise((x*freq,y*freq,13.7+layer))))*2.4)*.61**k
            low=1.58+layer*1.24
            high=8.68+layer*5.
            falloff=smooth(8+4*layer,34+13*layer,abs(x))
            peak=.292+.204*sin(x*.178+layer*1.43)+.309*elevation
            return max(.08,(low+high*falloff)*peak)
        for j in range(rows+1):
            across=j/rows
            for i in range(steps+1):
                x=(i/steps-.5)*(181+42*layer)
                y=51+layer*24+across*25+2.61*sin(.38*x+layer)+1.56*sin(x*.89)
                z=height(x,y)*sin(across*pi)**1.62-.28
                pts.append((x,y,z))
                fog=exp(-max(z,0)*.314)
                gold=exp(-(x/(19+10*layer))**2)
                cool=blend((.003,.018,.039),(.047,.104,.194),layer*.5)
                mist=blend((.106,.203,.346),(1.07,.319,.073),gold)
                distance=blend(cool,mist,.44*fog+.082*layer)
                if i>0 and j>0:
                    slope=2.81*(pts[-2][2]-z)
                    side=1 if x>0 else -1
                    gleam=smooth(.14,3.98,side*slope)*smooth(.4,10,z)
                    emissive=(.073,.093,.138)
                    distance=tuple(v+e*gleam*(.97-layer*.38) for v,e in zip(distance,emissive))
                cols.append(distance)
        m=specular('Coast • Haze %02d'%(layer+1),(.036,.102,.163),.09,.64)
        p=m.node_tree.nodes.get('Principled BSDF')
        a=node(m,'Attribute',-454,41)
        a.attribute_name='tide_rgb'
        link(m,a,p,'Vector','Emission Color')
        p.inputs['Emission Strength'].default_value=.69
        t=node(m,'TexNoise',-712,-120)
        link(m,node(m,'NewGeometry',-949,-140),t,'Position')
        t.inputs['Scale'].default_value=3.83
        t.inputs['Detail'].default_value=5.
        bump=node(m,'Bump',-281,-220)
        bump.inputs['Strength'].default_value=.67
        bump.inputs['Distance'].default_value=.14
        link(m,t,bump,'Fac','Height')
        link(m,bump,p,'Normal','Normal')
        mesh('Cordillera   /   %02d'%(layer+1),pts,grid(steps,rows),m,False,cols)

def ocean():
    collection('06   /   Sea & plankton')
    m=specular('Ocean • Blue hour',(.137,.286,.451),.81,.125)
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Coat Weight'].default_value=.52
    p.inputs['Coat Roughness'].default_value=.108
    geo=node(m,'NewGeometry',-1387,-181)
    warps=node(m,'VectorMath',-1159,-139)
    warps.operation='MULTIPLY'
    warps.inputs[1].default_value=(.49,1.43,.84)
    link(m,geo,warps,'Position')
    ripple=node(m,'TexNoise',-948,-121)
    ripple.noise_dimensions='4D'
    ripple.inputs['Scale'].default_value=2.11
    ripple.inputs['Detail'].default_value=3.
    ripple.inputs['Roughness'].default_value=.46
    for i in (1,672):
        ripple.inputs['W'].default_value=(i-1)/109
        ripple.inputs['W'].keyframe_insert(data_path='default_value',frame=i)
    animate_linear(m.node_tree)
    link(m,warps,ripple)
    bump=node(m,'Bump',-651,69)
    bump.inputs['Strength'].default_value=.385
    bump.inputs['Distance'].default_value=.043
    link(m,ripple,bump,'Fac','Height')
    link(m,bump,p,'Normal','Normal')
    link(m,bump,p,'Normal','Coat Normal')
    # Backlit ceiling below the sea surface.
    dye=node(m,'ValToRGB',-641,-228)
    dye.color_ramp.elements[0].position=.3
    dye.color_ramp.elements[0].color=(.001,.021,.064,1)
    dye.color_ramp.elements[1].position=.774
    dye.color_ramp.elements[1].color=(.153,.594,.968,1)
    link(m,ripple,dye,'Fac')
    light=node(m,'Emission',-303,-240)
    light.inputs['Strength'].default_value=.51
    link(m,dye,light)
    mix=node(m,'MixShader',342,160)
    link(m,geo,mix,'Backfacing')
    link(m,p,mix,0,1)
    link(m,light,mix,0,2)
    out=m.node_tree.nodes.get('Material Output')
    out.location=(608,168)
    link(m,mix,out)
    pts=[]
    nx=320; ny=342
    for j in range(ny+1):
        b=(2*j/ny-1)
        y=12+55*b+133*b**7
        for i in range(nx+1):
            a=2*i/nx-1
            x=36*a+172*a**7
            z=.083*sin(.635*y+.213*x)+.044*sin(.579*x-1.35*y+1.6)+.026*sin(.316*x+2.71*y+1.216)
            pts.append((x,y,z))
    body=mesh('Ocean   /   Swell',pts,grid(nx,ny),m)
    body.shape_key_add(name='Sea level')
    for k in range(2):
        key=body.shape_key_add(name=('Flood','Ebb')[k],from_mix=False)
        key.slider_min=-1
        key.data.foreach_set('co',[f for x,y,z in pts for f in
                 (x,y,z+.072*sin(.357*x-1.87*y+1.8+k*pi/2)+.038*cos(.631*x+.949*y+k*pi/2))])
        for i in range(5):
            key.value=cos((i-k)*pi/2)
            key.keyframe_insert(data_path='value',frame=1+24*i)
    for curve in body.data.shape_keys.animation_data.action.fcurves:
        curve.modifiers.new('CYCLES')
    # Suspended bioluminescent grains live in true 3D space.
    rng=Random(1444)
    pts=[]; faces=[]; colors=[]
    for i in range(5414):
        x=rng.uniform(-37,16); y=rng.uniform(-14,32); z=rng.uniform(-29,0)
        r=rng.uniform(.003,.023)*(.56+rng.random()**8)
        hue=(.221,.8,1.) if i%5 else (1.,.673,.24)
        power=rng.uniform(.5,5.4)
        k=len(pts)
        pts.extend([(x+r,y,z),(x-r*.76,y+.77*r,z),(x-r*.76,y-.77*r,z),
                    (x,y,z+1.4*r),(x,y,z-1.4*r)])
        colors.extend([tuple(power*v for v in hue)]*5)
        for j in range(3):
            u=k+j; v=k+(j+1)%3
            faces.extend([(u,v,k+3),(v,u,k+4)])
    air=mesh('Plankton   /   Blue fire',pts,faces,radiance('Plankton • Drifting sparks',(.34,.81,1)),False,colors)
    air.visible_shadow=False
    for i in [1,241,672]:
        air.location=(-i*.009,i*.004,i*.006-1.47)
        air.keyframe_insert(data_path='location',frame=i)
    bpy.ops.mesh.primitive_cube_add(size=2,location=(0,0,-46.16))
    deep=bpy.context.object
    deep.name='Pelagic   /   Light falloff'
    deep.scale=(130.,130.,46.)
    deep.display_type='WIRE'
    deep.hide_select=True
    water=bpy.data.materials.new('Pelagic • Aquamarine')
    water.use_nodes=True
    water.node_tree.nodes.clear()
    light=node(water,'VolumePrincipled',-260,32)
    light.inputs['Color'].default_value=(.16,.711,.91,1)
    light.inputs['Density'].default_value=.023
    light.inputs['Anisotropy'].default_value=.46
    light.inputs['Emission Color'].default_value=(.004,.164,.338,1)
    light.inputs['Emission Strength'].default_value=.0068
    link(water,light,node(water,'OutputMaterial',188,66),0,'Volume')
    deep.data.materials.append(water)

def spray():
    """Ballistic cohorts, with separate local velocity and gravitational fall."""
    collection('08   /   Spray')
    rng=Random(8235)
    m=specular('Spindrift • Moonstone',(.66,.81,.89),.47,.167)
    p=m.node_tree.nodes.get('Principled BSDF')
    a=node(m,'Attribute',-459,71)
    a.attribute_name='tide_rgb'
    link(m,a,p,'Vector','Emission Color')
    p.inputs['Emission Strength'].default_value=1.
    for group in range(21):
        f=218+group*6
        j=group/20
        x0=-2.11-3.85*j
        size=.46+1.01*(sin(j*pi)**.57)
        pts=[]; end=[]; faces=[]; colors=[]
        for i in range(143):
            a=rng.uniform(0,tau)
            r=size*rng.uniform(.74,1.33)
            p=Vector((x0+r*cos(a)*1.12,r*sin(a),-.29+rng.uniform(0,.26)))
            speed=rng.uniform(.89,3.12)
            v=Vector((speed*cos(a),speed*sin(a),rng.uniform(2.7,7.89)*size**.56))
            rad=rng.uniform(.004,.024)*(.74+rng.random()**5)
            width=rad*rng.uniform(1,3.7)
            color=rng.choice(((.193,.61,.842),(.55,.824,.994),(1.,.53,.138)))
            light=rng.uniform(.25,1.38)+rng.random()**14*6.4
            c=tuple(light*t for t in color)
            k=len(pts)
            for u in ((rad,0,0),(-rad*.76,.77*rad,0),(-rad*.76,-.77*rad,0),
                      (0,0,width),(0,0,-width)):
                q=p+Vector(u)
                pts.append(tuple(q))
                end.append(tuple(q+v*2.5))
                colors.append(c)
            for u in range(3):
                first=k+u; last=k+(u+1)%3
                faces.extend([(first,last,k+3),(last,first,k+4)])
        obj=mesh('Breach   /   %02d'%(group+1),pts,faces,m,True,colors)
        obj.visible_shadow=False
        obj.shape_key_add(name='Birth')
        key=obj.shape_key_add(name='Velocity',from_mix=False)
        key.data.foreach_set('co',[i for v in end for i in v])
        for n in range(-1,62):
            t=n/24
            obj.location=(0,0,-4.91*t*t if 0<=n<=60 else -120)
            obj.keyframe_insert(data_path='location',frame=n+f)
        for i in (0,60):
            key.value=i/60
            key.keyframe_insert(data_path='value',frame=f+i)
        animate_linear(obj.data.shape_keys)
        animate_linear(obj)


def lights():
    collection('07   /   Lighting')
    def area(label,position,target,color,watt,size):
        data=bpy.data.lights.new(label,'AREA')
        data.energy=watt
        data.shape='DISK'
        data.size=size
        data.color=color
        obj=bpy.data.objects.new(label,data)
        bpy.context.collection.objects.link(obj)
        if 'South' in label or 'West' in label: obj.visible_glossy=False
        obj.location=position
        obj.rotation_euler=(Vector(target)-Vector(position)).to_track_quat('-Z','Y').to_euler()
        return obj
    area('Crown   /   Warm rim',(-1,11,15),(2,0,6),(1.,.417,.134),11900,8.)
    area('Polaris   /   Blue key',(8,-8,16),(1,0,5),(.29,.69,1.),3960,9.)
    area('West   /   Edge',(-11,-2,8),(0,0,6),(.125,.458,1.),1940,6.)
    area('Astrolabe   /   Grazing',(-11,24,21),(0,40,10.5),(1.,.647,.3),17220,12.)
    area('Astrolabe   /   South',(18,38,5),(0,40,7),(.214,.481,1.),8200,8.)
    area('Bathyal   /   Diffusion',(-19,-8,-11),(-19,0,-19),(.046,.429,1.),640,9.)
    area('Bathyal   /   Shafts',(-14,7,-2),(-13,0,-15),(.124,.615,1.),2030,7.)
    area('Surface   /   Glint',(-8,-5,-1),(-9,0,-9),(.215,.579,1.),816,8.)

def finish(s):
    s.use_nodes=True
    graph=s.node_tree
    graph.nodes.clear()
    plate=graph.nodes.new('CompositorNodeRLayers')
    plate.location=(-565,110)
    prev=plate
    for j,(size,strength,threshold) in enumerate(((.36,.51,1.7),(.74,.33,1.92))):
        halo=graph.nodes.new('CompositorNodeGlare')
        halo.location=(-292+j*288,110)
        halo.glare_type='FOG_GLOW'
        halo.quality='HIGH'
        for key,v in [('Threshold',threshold),('Size',size),('Strength',strength)]:
            halo.inputs[key].default_value=v
        graph.links.new(prev.outputs['Image'],halo.inputs['Image'])
        prev=halo
    output=graph.nodes.new('CompositorNodeComposite')
    output.location=(319,110)
    graph.links.new(prev.outputs['Image'],output.inputs['Image'])
    for screen in bpy.data.screens:
        for region in screen.areas:
            # Remove the startup file browser's user-specific home path.
            for space in region.spaces:
                if space.type=='FILE_BROWSER' and space.params:
                    space.params.directory=b'/'*max(64,len(space.params.directory))
                    space.params.directory=b'//'
            if region.type=='VIEW_3D':
                view=region.spaces.active
                view.region_3d.view_perspective='CAMERA'
                view.region_3d.view_camera_zoom=13
                view.clip_end=750.
                view.shading.type='SOLID'
                view.shading.color_type='MATERIAL'
                view.shading.light='STUDIO'
                view.shading.studio_light='paint.sl'
                view.overlay.show_overlays=False
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.active_layer_collection=bpy.context.view_layer.layer_collection.children['01   /   Pilgrim']

def make():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    s=bpy.context.scene
    s.name='TIDE OF STARS   /   星潮'
    s.frame_start=1
    s.frame_end=672
    s.render.fps=24
    s.render.resolution_x=1920
    s.render.resolution_y=800
    s.render.resolution_percentage=100
    s.render.engine='CYCLES'
    s.cycles.samples=32
    s.cycles.preview_samples=12
    s.cycles.use_denoising=True
    s.cycles.use_preview_denoising=True
    s.cycles.max_bounces=4
    s.cycles.diffuse_bounces=1
    s.cycles.glossy_bounces=2
    s.cycles.volume_bounces=1
    s.cycles.sample_clamp_indirect=6.
    s.cycles.caustics_reflective=False
    s.cycles.caustics_refractive=False
    s.view_settings.view_transform='AgX'
    s.view_settings.look='AgX - Medium High Contrast'
    s.world=bpy.data.worlds.new('Twilight')
    s.world.use_nodes=True
    s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.021,.053,.133,1.)
    s.render.filepath='//renders/tide_'
    collection('00   /   Camera')
    bpy.ops.object.camera_add()
    camera=s.camera=bpy.context.object
    camera.name='Cinema   /   2.40'
    camera.data.clip_end=768.
    camera.data.clip_start=.037
    camera.data.passepartout_alpha=1.
    collection('01   /   Pilgrim')
    body=whale.build_blender()
    voyage.animate(camera,body)
    celestial()
    firmament()
    ridges()
    ocean()
    spray()
    lights()
    finish(s)
    s.frame_set(529)
    bpy.context.view_layer.objects.active=camera
    return s

if __name__=='__main__':
    make()
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE.parents[1]/'Tide-of-Stars.blend'),compress=True)
