layout(std140) uniform FrameUBO {
 mat4 uView,uProj,uViewProj,uInvViewProj;
 vec4 uCamPos,uTime,uResolution,uRealm,uAstrolabePos,uAstrolabeRot,uTile;
};
layout(std140) uniform PlayerUBO {
 vec4 uWhalePos,uWhaleQuat,uWhaleMotion,uSonar,uBreach,uFeedback;
};
layout(std140) uniform WorldUBO {
 vec4 uCalfA,uCalfB;
 vec4 uLimits,uBurst,uFocus,uAwake,uVelocity,uMood;
};
uniform sampler2D noiseMap;
uniform float mirror;
uniform float uClip;
#define eye (uCamPos.xyz)
#define res (uResolution.xy)
#define sun (uAstrolabePos.xyz)
#define t (uTime.x)
#define origin (uWhalePos.xyz)
vec3 cycleSpace(vec3 anchor,vec3 rangeBox){
    return mod(anchor-eye+.5*rangeBox,rangeBox)-.5*rangeBox+eye;
}
const vec3 gold=vec3(1.,.48,.134);
const vec3 ice=vec3(.165,.69,1.);
const float PI=3.141592654;
const float TAU=6.283185307;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float hash(float p){
    vec3 q=fract(vec3(p)*vec3(.1031,.11369,.13787));
    q+=dot(q,q.yzx+19.19);
    return fract((q.x+q.y)*q.z);
}
vec3 dice(float i){
    return texelFetch(noiseMap,ivec2(int(i)%256,(int(i)/256)%256),0).rgb;
}
float noise(vec2 p){
    vec2 f=fract(p);f=f*f*(3.-2.*f);
    return textureLod(noiseMap,(floor(p)+f+.5)/256.,0.).r;
}
float field(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec2 uv=i.xy+vec2(37,17)*i.z+f.xy+.5;
    return mix(textureLod(noiseMap,uv/256.,0.).r,textureLod(noiseMap,(uv+vec2(37,17))/256.,0.).r,f.z);
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
const mat2 M=mat2(1.6,1.2,-1.2,1.6);
float fbm(vec2 p){
    float z=0.,w=.51;
    for(int j=0;j<6;j++){z+=w*noise(p);p=M*p+3.41;w*=.5;}
    return z;
}
float f3(vec3 p){
    float z=0.,w=.52;
    for(int j=0;j<5;j++){z+=w*field(p);p=p.yzx*2.035+1.23;w*=.51;}
    return z;
}
vec3 qRotate(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 cam(){return eye*vec3(1,1,mirror);}
vec4 project(vec3 p){p.z*=mirror;return uViewProj*vec4(p,1.);}
vec3 ray(vec2 uv){
 vec2 xy=(2.*uv-1.+uTile.zw)/vec2(uProj[0][0],uProj[1][1]);
 return normalize(vec3(xy,-1.)*mat3(uView))*vec3(1,1,mirror);
}
// Same Gerstner displacement in the water mesh and the object clip equation.
void swell(inout vec3 offset,vec2 p,vec2 dir,float waveLength,float amplitude,float speed){
 float k=TAU/waveLength,phase=k*dot(dir,p)-speed*t;
 offset+=amplitude*vec3(.44*dir*cos(phase),sin(phase));
}
vec3 gerstner(vec2 p){
 vec3 o=vec3(0.);
 swell(o,p,vec2(.8,.6),22.,.29,1.62);
 swell(o,p,vec2(-.6,.8),13.,.176,2.18);
 swell(o,p,vec2(.28,-.96),6.8,.091,2.9);
 swell(o,p,vec2(-.96,-.28),3.45,.052,3.74);
 swell(o,p,vec2(.6,.8),1.75,.025,5.73);
 return o;
}
float surfaceAt(vec2 p){return gerstner(p-gerstner(p).xy).z;}
bool clipped(vec3 p){
 return uClip!=0.&&uClip*(p.z-(abs(p.z)<.82?surfaceAt(p.xy):0.))<-.036;
}
float caustic(vec3 p){
 if(p.z>.7)return 0.;
 vec2 q=(p.xy-p.z*vec2(.23,.38))*.31;
 q+=vec2(sin(q.y+.37*t),cos(q.x-.64*t))*.57;
 float a=noise(q+vec2(.25,-.14)*t),b=noise(rot(.89)*q*1.4+.24*t);
 float line=pow(sat(1.-abs(a+b-1.)),18.);
 return line*(.24+.62*b)*exp(.024*min(0.,p.z));
}
float scatterSSS(vec3 n,vec3 v,vec3 l,float thickness){
 float wrap=sat(.42-.58*dot(n,l));
 float back=pow(sat(dot(v,-normalize(l+n*.23))),3.);
 return exp(-2.85*thickness)*wrap*(.38+2.62*back);
}
float contact(vec3 p){
 if(uSonar.w<=0.)return 0.;
 float d=length(p-uSonar.xyz);
 return exp(-sq((d-uSonar.w)*.76))*(1.-smoothstep(.79,1.,uSonar.w/uLimits.z))*step(d,uLimits.z);
}
float blaze(){return .29+.075*sin(.51*t)+.54*uFeedback.x+.94*uFocus.z;}
float viewZ(float z){return uLimits.x*uLimits.y/(uLimits.y-z*(uLimits.y-uLimits.x));}
