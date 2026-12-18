in vec2 disk;
in vec3 world;
out vec4 result;
void main(){
 if(clipped(world))discard;
 float r=length(disk);
 if(r>1.012)discard;
 float theta=atan(disk.y,disk.x);
 float filaments=fbm(vec2(theta*24.,r*21.-t*1.51));
 vec3 c=vec3(.003,.006,.019)+vec3(.009,.019,.046)*f3(vec3(disk*3.1,t*.033));
 float edge=abs(r-1.);
 float glow=.045*pow(r,3.)+1.43*exp(-edge*27.)+6.3*exp(-edge*73.);
 c+=mix(vec3(1.,.26,.065),vec3(1.,.7,.29),filaments)*glow;
 c+=vec3(1.,.67,.32)*10.*exp(-abs(edge-.018*filaments)*136.);
 vec2 bead=disk-vec2(cos(.87+.035*t),sin(.87+.035*t));
 c+=vec3(1.,.73,.42)*(.003+.015*blaze())/(.0007+dot(bead,bead));
 // The illuminated throat opens on approach so the pilot can see the far side.
 float aperture=(1.-smoothstep(.12,.92,abs(eye.y-sun.y)/uAstrolabePos.w))*1.24;
 if(r<aperture)discard;
 if(aperture>.01)c+=gold*3.1*exp(-abs(r-aperture)*48.);
 result=vec4(c,1.);
}
