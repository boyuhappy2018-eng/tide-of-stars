"""Bake parametric meshes to 16-bit normalized vertex streams for Metal GL & WebGL."""
from pathlib import Path
import numpy as np, struct
import whale, orrery
V=[];F=[];base=0
for name,m,v,f in whale.meshes()+orrery.meshes():
    v=np.asarray(v,dtype=np.float64);f=np.asarray(f,dtype=np.int32).reshape(-1,3)
    normals=np.zeros_like(v)
    a,b,c=(v[idx] for idx in f.T)
    fn=np.cross(b-a,c-a)
    fn/=np.maximum(1e-16,np.linalg.norm(fn,axis=1)[:,None])
    for j in f.T: np.add.at(normals,j,fn)
    normals/=np.maximum(1e-16,np.linalg.norm(normals,axis=1)[:,None])
    s=9 if m<=4 else 1.5
    assert np.abs(v).max()<s
    group=next((i+1 for i,key in enumerate(['Sidereal','Ecliptic','Boreal']) if name.startswith(key)),0)
    d=np.empty((len(v),8),dtype='<i2')
    d[:,:3]=np.rint(32767*v/s); d[:,3]=m*256
    d[:,4:7]=np.rint(32767*normals);d[:,7]=group*256
    V.append(d); F.append(f+base);base+=len(v)
v=np.concatenate(V);f=np.concatenate(F)
print(f'{len(v):,} vertices • {len(f):,} faces')
Path('build/legacy').mkdir(parents=True,exist_ok=True)
Path('build/legacy/sculpture.bin').write_bytes(struct.pack('<I',len(v))+v.tobytes()+f.astype('<u4').tobytes())
