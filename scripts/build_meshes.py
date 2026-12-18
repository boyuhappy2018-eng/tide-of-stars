"""Compile the original Blender authoring surfaces, without decimation or coordinate quantization."""
import json, struct, sys
from collections import Counter
from pathlib import Path
from math import sqrt, atan2, tau
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools/cinema'))
import whale
import orrery

sub,add,mul,cross=orrery._sub,orrery._add,orrery._mul,orrery._cross
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def unit(v):return mul(v,1/(sqrt(dot(v,v)) or 1))
def snorm(v):return [round(127*max(-1,min(1,x))) for x in v]
def uv(v):return round(65535*max(0,min(1,v)))
STRIDE=28
class Batch:
    def __init__(self,name):
        self.name=name
        self.verts=bytearray()
        self.indices=[]
        self.surfaces=0
        self.radius=0
    def append(self,points,faces,mat,section=0,width=0,wrap=False):
        # Check each source patch separately. Temporarily cap open cross sections
        # for the signed-volume test only. Upper and lower skins retain their seam.
        check=list(faces)
        if width and wrap:
            for row in (0,len(points)-width):
                for i in range(1,width-1):
                    a,b=row+i,row+i+1
                    check.append((row,a,b) if row else (row,b,a))
        edges=Counter((a,b) for f in check for a,b in zip(f,(*f[1:],f[0])))
        assert all(v==1 for v in edges.values())
        if not width or wrap:
            assert all(edges[b,a]==1 for a,b in edges),(self.name,section)
            volume=sum(dot(points[a],cross(sub(points[b],points[a]),sub(points[c],points[a]))) for a,b,c in check)
            assert abs(volume)>1e-16
            if volume<0:faces=[(a,c,b) for a,b,c in faces]
        else:
            # For an open skin verify polarity against the local station center.
            total=0
            for a,b,c in faces:
                p=points[a]
                if section in (1,2):center=(p[0],0,whale._lip(p[0])[0])
                else:
                    front,rear,z=(whale._fluke if section==4 else whale._flipper)(abs(p[1]))
                    center=((front+rear)*.5,p[1],z)
                total+=dot(sub(p,center),cross(sub(points[b],p),sub(points[c],p)))
            assert abs(total)>1e-8
            if total<0:faces=[(a,c,b) for a,b,c in faces]
        offset=len(self.verts)//STRIDE
        normals=[(0,0,0)]*len(points)
        for a,b,c in faces:
            N=cross(sub(points[b],points[a]),sub(points[c],points[a]))
            for i in (a,b,c):
                normals[i]=add(normals[i],N)
                self.indices.append(offset+i)
        self.surfaces+=1
        for i,p in enumerate(points):
            n=unit(normals[i])
            tangent=(0,1,0) if section in (4,5) else (1,0,0)
            if abs(dot(n,tangent))>.996:tangent=(0,0,1)
            tangent=unit(sub(tangent,mul(n,dot(n,tangent))))
            u=(p[0]+7.02)/15.02
            v=.5+atan2(p[1],p[2]-whale._lip(p[0])[0])/tau if section else .5
            if section==2:v=(i%width)/(width-1)
            if section in (4,5):u=abs(p[1])/5.15;v=(i%width)/(width-1)
            ao=round(255*(.76+.24*max(n[2],0)))
            self.verts+=struct.pack('<fffBBBB4bHH4b',*p,mat,ao,section,0,*snorm(n),0,uv(u),uv(v),*snorm(tangent),127)
            self.radius=max(self.radius,sqrt(dot(p,p)))

def compile_sources():
    animal=Batch('Whale')
    rings={}
    class Mantle(whale._Skin):
        def grid(self,rows,rev=False,wrap=False):
            v,f=len(self.v),len(self.f)
            super().grid(rows,rev,wrap)
            animal.append(self.v[v:],[(a-v,b-v,c-v) for a,b,c in self.f[f:]],self.material,
                          int(self.name[:2]),len(rows[0]),wrap)
    class Instrument(orrery._Group):
        def rows(self,mat,rows,loop=False,poles=None):
            vertices,faces=self.batches[mat]
            v,f=len(vertices),len(faces)
            super().rows(mat,rows,loop,poles)
            batch=rings.setdefault(self.name,Batch(self.name))
            batch.append(vertices[v:],[(a-v,b-v,c-v) for a,b,c in faces[f:]],mat)
    skin,group=whale._Skin,orrery._Group
    try:
        whale._Skin,orrery._Group=Mantle,Instrument
        a,b=whale.meshes(),orrery.meshes()
    finally:
        whale._Skin,orrery._Group=skin,group
    for source,compiled in ((a,[animal]),(b,list(rings.values()))):
        count=sum(len(x[3]) for x in source)
        assert count*3==sum(len(item.indices) for item in compiled)
        assert sum(len(x[2]) for x in source)*STRIDE==sum(len(item.verts) for item in compiled)
        print(f'{count:,} original triangles, {len(compiled)} independently animated groups')
    return [animal,*rings.values()]

def main():
    parts=[];binary=bytearray()
    for obj in compile_sources():
        parts.append(dict(name=obj.name,lod=0,scale=1,offset=len(binary),vertices=len(obj.verts)//STRIDE,
            count=len(obj.indices),sphere=[0,0,0,round(obj.radius,5)],surfaces=obj.surfaces))
        binary.extend(obj.verts)
        binary.extend(struct.pack('<%dI'%len(obj.indices),*obj.indices))
    info=json.dumps(dict(version=2,stride=STRIDE,parts=parts),separators=(',',':')).encode()
    info+=b' '*(-len(info)%4)
    blob=b'TOS2'+struct.pack('<I',len(info))+info+binary
    print(f'{len(blob):,} bytes, {sum(p["surfaces"] for p in parts)} surfaces checked')
    (ROOT/'assets').mkdir(exist_ok=True)
    (ROOT/'assets/sculpture_v2.bin').write_bytes(blob)
if __name__=='__main__':main()
