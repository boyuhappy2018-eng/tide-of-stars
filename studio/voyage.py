"""Shared blocking. Z is up. Angles on disk are radians and lenses are horizontal."""
from math import radians, sin, tan, atan
import json
from pathlib import Path

def hermite(knots, t):
    if t<=knots[0][0]: return knots[0][1:]
    if t>=knots[-1][0]: return knots[-1][1:]
    for i, k in enumerate(knots[:-1]):
        if t<knots[i+1][0]:
            a,b,c,d=knots[max(0,i-1)],k,knots[i+1],knots[min(i+2,len(knots)-1)]
            dt=c[0]-b[0]
            x=(t-b[0])/dt
            return [v+(w-v)*x*x*(3-2*x)+dt*x*(1-x)*((w-u)/(c[0]-a[0])*(1-x)-(z-v)/(d[0]-b[0])*x)
                    for u,v,w,z in zip(a[1:],b[1:],c[1:],d[1:])]

def frame(t):
    # centerline, pitch, bank and compass bearing
    x,y,z,p,b,h=hermite([
        (0,-23,1,-20,8,-9,0),(5,-14,0,-16,21,8,2),(8,-8,0,-12,53,8,0),
        (10,-5,0,-6.18,58,-6,0),(11.5,-3.8,0,-.55,52,-12,-3),
        (14,-2,0,5.0,36,-19,-7),(17.5,.3,0,7.5,11,-12,-9),
        (20,2,0,7,0,-4,0),(22,3.6,0,5.75,-6,6,6),(25,6.5,0,5.25,3,11,9),
        (28,10,1,6.1,13,2,12)],t)
    # Eye, target, horizontal FOV, roll. Independent cuts preserve lens changes.
    shots=[
        [(0, 3.85,-3.49,.26, 2.76,-1.65,.71, 52,-9),
         (2.7, 2.25,-5.2,-.39, 2.45,0,.72, 57,-4),
         (5, -2.65,-7.82,-2.8, .95,0,.47, 67,4)],
        [(5, -13,-5.4,-5.7, -.9,0,1.1, 78,12),
         (7.1,-8,-8.1,-6.85, .8,0,.8, 83,-3),
         (9,-1.2,-6.25,-5.9, 1.5,0,2, 84,-11),
         (10,2.9,-3.7,-2.6, 2.8,0,3.9, 86,-19)],
        [(10,3.4,-15,.46, -1.8,0,1.55, 67,-4),
         (11.8,1.1,-17.9,1.1, -1.5,0,3.4, 71,-2),
         (14.25,-3,-20.7,2.6, -1,0,5.43, 69,3)],
        [(14.25,7.9,-5.3,14.5, 2.3,0,7.6, 70,25),
         (15.85,3.8,-6.6,15.2, 1.1,0,7.7, 73,7),
         (17.5,-4.7,-9.6,13.3,-.1,0,7.55, 75,-13)],
        [(17.5,-6,-16.5,3.55, .2,0,7.5, 60,5),
         (19,-3.7,-18.6,3.05, 1.,0,7., 60.5,2.5),
         (22,2.8,-31,2.15, 1.75,0,5.78, 68,0),
         (24,4.1,-34.25,2.05, 2.2,0,5.88, 68,0),
         (28,6.3,-38.5,1.7, 2.9,0,6.12, 68,0)]]
    j=sum(t>=k[0][0] for k in shots[1:])
    cx,cy,cz,tx,ty,tz,fov,roll=hermite(shots[j],t)
    if j<2:
        cx+=x;cy+=y;cz+=z;tx+=x;ty+=y;tz+=z
    return [cx,cy,cz,tan(radians(fov)*.5),tx,ty,tz,radians(roll),x,y,z,radians(p),radians(b),radians(h),float(j),t]

def animate(camera,root):
    import bpy
    from mathutils import Vector, Quaternion
    camera.data.sensor_fit='HORIZONTAL'
    camera.data.sensor_width=36
    camera.rotation_mode='QUATERNION'
    root.rotation_mode='XYZ'
    prev=None
    for i in range(672):
        f=i+1
        a=frame(i/24)
        pos=Vector(a[:3])
        rot=(Vector(a[4:7])-pos).to_track_quat('-Z','Y') @ Quaternion((0,0,1),a[7])
        if prev is not None and rot.dot(prev)<0: rot.negate()
        prev=rot
        camera.location=pos
        camera.rotation_quaternion=rot
        camera.data.lens=18/a[3]
        camera.keyframe_insert(data_path='location',frame=f)
        camera.keyframe_insert(data_path='rotation_quaternion',frame=f)
        camera.data.keyframe_insert(data_path='lens',frame=f)
        root.location=a[8:11]
        root.rotation_euler=(a[12],-a[11],a[13])
        root.keyframe_insert(data_path='location',frame=f)
        root.keyframe_insert(data_path='rotation_euler',frame=f)
    for f,s in [(1,'01   Iris'),(121,'02   Ascent'),(241,'03   Breach'),(343,'04   Glide'),(421,'05   Aphelion'),(577,'06   Coda')]:
        bpy.context.scene.timeline_markers.new(s,frame=f)

if __name__=='__main__':
    import struct
    Path('cameras.bin').write_bytes(b''.join(struct.pack('<16f',*frame(i/48)) for i in range(28*48+1)))
