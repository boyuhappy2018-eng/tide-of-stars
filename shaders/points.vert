layout(location=0) in vec4 center;
layout(location=1) in vec4 tint;
uniform int batch;
out vec4 color;
void main(){
 float id=float(gl_VertexID);
 vec3 p=center.xyz;
 float radius=center.w;
 color=tint;
 if(batch!=0){
   vec3 f=dice(id*2.+80.);
   if(batch==1){
     p=cycleSpace(f*vec3(99.,108.,75.)+vec3(.6*sin(id+t),.7*cos(id+.71*t),.36*t),vec3(99.,108.,75.));
     float wet=smoothstep(-.2,.2,p.z);
     radius=.036+.065*f.z;
     color=vec4(mix(ice,gold,f.y*wet),(.5+.36*sin(16.*f.y+2.*t))*(1.-smoothstep(27.,52.,length(cam()-p)))+contact(p));
   }else{
     float age=batch==2?uBurst.w:batch==3?uBreach.w:f.z;
     vec3 centerPos=batch==2?uBurst.xyz:batch==3?vec3(uBreach.xy,0.):origin-uVelocity.xyz*f.z*.46;
     vec3 direction=normalize(f-.5+.001);
     p=centerPos+direction*(batch==4?4.:age*(5.+11.*hash(id)));
     if(batch==3)p.z=abs(p.z)+age*(4.-5.*age);
     radius=.06+.11*hash(id*2.);
     color=vec4(mix(ice,gold,step(.44,f.y)),(1.-smoothstep(.06,1.7,age))*(batch==4?uMood.x:2.5));
   }
 }
 gl_Position=project(p);
 gl_PointSize=max(1.5,radius*res.y*uProj[1][1]/max(.1,gl_Position.w));
 if(clipped(p)||color.w<.001||gl_Position.w<.6)gl_Position=vec4(2,2,2,1);
}
