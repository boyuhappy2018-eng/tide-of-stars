out vec3 light;
const vec3 points[10]=vec3[10](
    vec3(.59,0,0),vec3(.13,0,.15),vec3(.15,-.1,0),vec3(.13,0,-.131),vec3(.15,.1,0),
    vec3(-.37,0,0),vec3(-.55,0,.144),vec3(-.55,0,-.144),vec3(-.05,-.15,-.063),vec3(-.05,.15,-.063));
const int indices[36]=int[36](0,1,2,0,2,3,0,3,4,0,4,1,5,2,1,5,3,2,5,4,3,5,1,4,5,6,7,1,2,8,1,4,9,5,1,8);
void main(){
    float i=float(gl_InstanceID);
    vec3 seed=dice(i),r=dice(i+3201.);
    float id=floor(i/450.);
    float freq=.21+.033*id;
    float a=t*freq+id*2.3+seed.x*3.85;
    float rad=7.+2.8*id+sin(3.*a)*1.4+(seed.y-.5)*(2.7+sin(7.*a));
    float z0=3.7*sin(1.67*a+id*2.5)+1.49*id-3.1;
    float z=z0+(seed.z-.5)*(1.5+1.15*cos(3.*a))+.37*sin(11.*a+2.*r.y+t);
    float flock=floor(i/72.);
    vec3 dd=dice(flock+702.);
    vec3 center=cycleSpace((dd-.5)*vec3(143,143,77)+vec3(7.*sin(t*.44+flock),4.*cos(.53*t+flock),0.),vec3(143.,143.,77.));
    vec3 pos=center+vec3(7.*cos(a),6.*sin(a),.56*z);
    vec3 forward=qRotate(uWhaleQuat,vec3(1,0,0));
    vec3 delta=pos-origin;
    float longitudinal=dot(delta,forward);
    vec3 away=delta-clamp(longitudinal,-6.,5.)*forward;
    pos+=normalize(away+vec3(.001))*(1.-smoothstep(0.,8.,length(away)))*5.2;
    float speed=length(uVelocity.xyz);
    float wake=smoothstep(3.,10.,-longitudinal)*(1.-smoothstep(12.,37.,-longitudinal))*(1.-smoothstep(2.,14.,length(away)));
    float twist=longitudinal*.48+t*3.6+i*.016;
    pos+=qRotate(uWhaleQuat,vec3(0.,cos(twist),sin(twist)))*wake*min(4.,speed*.18);
    bool abyss=pos.z<0.;
    int idx=indices[gl_VertexID];
    vec3 u=points[idx];
    if(idx>4)u.y+=.11*sin(t*9.+i*7.);
    u.yz=rot(.64*sin(t*4.+i*13.))*u.yz;
    u.xz=rot(.54*cos(1.67*a+id*2.5))*u.xz;
    u.xy=rot(1.57-a)*u.xy;
    float scale=(.09+r.z*.225)*(abyss?1.:.86);
    gl_Position=project(pos+u*scale);
    float v=pow(sat(.5+.5*sin(2.7*t+15.*a+r.x*4.)),7.);
    light=abyss?mix(vec3(.002,.015,.027),vec3(.008,.093,.142),r.z):vec3(.26,.084,.012);
    light+=mix(ice,gold,abyss?step(.81,r.x):1.)*(idx==1?1.65:idx==0?.39:.083)*(.05+2.*v)*(abyss?.72:2.);
    light+=gold*2.*contact(pos);
    {
        if(abs(pos.z-eye.z)>37.||length(pos-eye)>64.)gl_Position=vec4(2,2,2,1);
        light=mix(light,vec3(.016,.135,.19),smoothstep(28.,69.,length(pos-eye)));
    }
    if(clipped(pos)||gl_Position.w<2.5)gl_Position=vec4(2,2,2,1);
}
