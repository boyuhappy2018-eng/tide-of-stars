uniform vec4 camera[4];
uniform vec2 res;
uniform float mirror;
uniform sampler2D noiseMap;
uniform sampler2D imageMap;
#define eye camera[0].xyz
#define focal camera[0].w
#define look camera[1].xyz
#define roll camera[1].w
#define origin camera[2].xyz
#define pitch camera[2].w
#define bank camera[3].x
#define yaw camera[3].y
#define chapter camera[3].z
// Film clock and autonomous simulation clock share a single set of shaders.
uniform vec4 tide;
uniform vec4 echoPoint;
uniform vec4 ripple;
#define stageTime camera[3].w
#define t (stageTime+tide.x)
#define liveView (tide.w>0.5)
#define abyss (chapter<1.5)
// Flight-only parameters. The offline renderer leaves helm.x at zero.
uniform vec4 helm;       // enabled, boost, swim phase, camera height in water
uniform vec4 eventFX;    // gate flash, velocity, first person, final celebration
uniform vec4 hitWater;   // x, y, heading, seconds since crossing
uniform vec4 beaconFX;
uniform vec4 callFX;
#define sailing (helm.x>0.5)
#define sun (sailing ? vec3(eye.xy+vec2(0.,237.),67.) : vec3(0,40,10.5))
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
mat3 basis(){
    vec3 f=normalize(look-eye),r=normalize(cross(f,vec3(0,0,1))),u=cross(r,f);
    return mat3(cos(roll)*r+sin(roll)*u,cos(roll)*u-sin(roll)*r,f);
}
vec3 ray(vec2 uv){
    return normalize(basis()*vec3((uv*2.-1.)*vec2(1.,res.y/res.x)*focal,1.))*vec3(1,1,mirror);
}
vec4 project(vec3 p){
    p.z*=mirror;
    vec3 v=(p-eye)*basis();
    return vec4(v.xy/focal*vec2(1.,res.x/res.y),v.z*1.00009-.04,v.z);
}
vec3 whaleRot(vec3 u){
    u.yz=rot(bank)*u.yz;u.xz=rot(pitch)*u.xz;u.xy=rot(yaw)*u.xy;
    return u;
}
vec3 cam(){return eye*vec3(1,1,mirror);}
float glint(float a){return pow(sat(a),6.);}
float contact(vec3 here){
    if(sailing){
        float u=length(here-callFX.xyz)-32.*callFX.w;
        return exp(-.086*u*u)*(1.-smoothstep(.76,2.45,callFX.w));
    }
    if(!liveView||echoPoint.w>3.6)return 0.;
    float r=distance(here,echoPoint.xyz);
    float d=r-echoPoint.w*7.5;
    return exp(-d*d*.56)*(1.-smoothstep(.6,3.6,echoPoint.w));
}
float blaze(){
    if(sailing)return .18+.09*sin(t*.73)+.4*eventFX.x+.68*eventFX.w;
    if(liveView)return .24+.16*sin(t*.63)+.64*exp(-max(.0,echoPoint.w)*1.94);
    return .55*smoothstep(9.83,10.,t)*(1.-smoothstep(10.,10.82,t)) + .95*smoothstep(20.2,22.02,t)*(1.-.80*smoothstep(22.02,24.1,t));
}
