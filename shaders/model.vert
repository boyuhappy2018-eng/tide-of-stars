layout(location=0) in vec3 pos;
layout(location=1) in vec3 attributes;
layout(location=2) in vec3 normal;
layout(location=3) in vec2 texcoord;
layout(location=4) in vec4 tangent;
uniform float meshScale;
uniform int instanceId;
uniform vec4 instancePos,instanceQuat,instanceMotion;
uniform int ringIndex;
out vec3 world,norm,local,axis;
out vec2 st;
out float occlusion,charge;
flat out int material,section;
void main(){
 vec3 p=local=pos*meshScale;
 vec3 n=normal,a=tangent.xyz;
 section=int(attributes.z+.5);material=int(attributes.x+.5);occlusion=attributes.y/255.;st=texcoord;charge=0.;
 if(material<5){
   vec4 motion=instanceId==0?uWhaleMotion:instanceMotion;
   vec4 orientation=instanceId==0?uWhaleQuat:instanceQuat;
   float flex=smoothstep(1.15,7.5,-p.x);
   float phase=motion.x+.39*p.x;
   float sway=.78+.46*min(1.,uWhalePos.w/21.)+.25*motion.w;
   p.z+=sway*flex*sin(phase)+.075*sin(phase*1.17)+flex*motion.z;
   p.y+=flex*(2.31*motion.y+.31*cos(phase*.73));
   n.xy=rot(-.55*motion.y*sin(flex*PI))*n.xy;
   n.xz=rot(.42*flex*cos(phase)-.29*sin(phase)*sin(flex*PI))*n.xz;
   float wing=smoothstep(1.67,4.8,abs(local.y))*(1.-smoothstep(2.9,4.6,-p.x));
   float flap=sin(motion.x*.7151+.21*p.x+1.42);
   p.z+=wing*.97*flap;
   n.yz=rot(.27*wing*sign(p.y)*flap)*n.yz;
   world=qRotate(orientation,p)*(instanceId==0?1.:instancePos.w)+(instanceId==0?origin:instancePos.xyz);
   norm=qRotate(orientation,n);axis=qRotate(orientation,a);
 }else{
   float angle=uAstrolabeRot[ringIndex];
   charge=uAwake[ringIndex];
   p.xz=rot(angle)*p.xz;n.xz=rot(angle)*n.xz;
   world=sun+p*uAstrolabePos.w;norm=n;axis=a;
 }
 gl_Position=project(world);
}
