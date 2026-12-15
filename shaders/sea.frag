in vec2 uv;
out vec4 result;
vec2 waves(vec2 p,float dist){
    vec2 n=vec2(0);
    mat2 basisW=rot(.13);
    float a=.66;
    p=p*vec2(.13,.33)+1.26;
    for(int j=0;j<8;j++){
        vec2 z=basisW*p+vec2(.14,-.22)*t*float(j+1);
        vec2 w=textureLod(noiseMap,z/256.,0.).rg-.5;
        n+=w*a;
        p*=2.17;basisW*=rot(.85);
        a*=.78;
        if(float(j)>7.5-log2(max(1.,dist*.18)))break;
    }
    return n;
}
void main(){
    vec3 d=ray(uv);
    if(d.z>=-.0001)discard;
    float dis=-eye.z/d.z;
    vec3 pos=eye+dis*d;
    vec4 clip=project(pos);gl_FragDepth=clip.z/clip.w*.5+.5;
    float r=length(pos.xy-(sailing?hitWater.xy:vec2(-3.7,0)));
    float age=sailing?hitWater.w:stageTime-10.;
    float crest=r-age*(sailing?6.2:1.48);
    float foam=exp(-sq(crest*.43))*exp(-.25*age);
    vec2 n=waves(pos.xy,dis);
    if(liveView&&ripple.w<5.&&!sailing){
        float f=length(pos.xy-ripple.xy)-ripple.w*5.;
        float wave=sin(f*7.)*exp(-abs(f)*.77)*(1.-smoothstep(1.,5.,ripple.w));
        n+=.57*wave*normalize(pos.xy-ripple.xy+.00001);foam+=.85*abs(wave);
    }
    n+=foam*sin(8.*r-10.*age)*normalize(pos.xy-(sailing?hitWater.xy:vec2(-3.7,0))+.0001)*.63;
    float e=1.-exp(-dis*.036);
    vec2 dUV=vec2(.051,.235)*n*(1.3-.95*e);
    vec3 reflection=textureLod(imageMap,uv+dUV,1.05+e*.82+.5*abs(n.y)).rgb;
    vec3 norm=normalize(vec3(n*.28,1.));
    float fres=pow(1.-sat(-dot(d,norm)),4.);
    vec3 v=reflect(d,norm);
    vec3 L=normalize(sun-pos);
    float spec=pow(sat(dot(v,L)),275.);
    vec3 c=mix(vec3(.002,.021,.044)+vec3(.011,.084,.102)*sq(n.x+.5),reflection,.32+.52*fres);
    c+=vec3(1.,.56,.21)*spec*(.21+blaze());
    float tip=noise(pos.xy*3.+n);
    c+=vec3(.16,.61,.69)*foam*pow(tip,2.)*(.36+abs(n.x));
    c+=vec3(.035,.11,.15)*sq(n.y)*tip;
    if(sailing){
        vec2 fwd=vec2(cos(yaw),sin(yaw));
        vec2 from=pos.xy-origin.xy;
        float back=-dot(fwd,from),offset=abs(dot(from,vec2(fwd.y,-fwd.x)));
        float wake=exp(-abs(offset-1.4-.27*back))*exp(-sq(origin.z*.33))*smoothstep(-2.,3.,back)*(1.-smoothstep(3.,25.,back));
        c+=ice*(.15+.61*tip)*wake;
        c+=vec3(.011,.059,.091)*pow(tip,3.)*exp(-dis*.037);
        c=mix(c,vec3(.044,.147,.194),.36*smoothstep(120.,310.,dis));
        c=mix(c,vec3(.14,.134,.178),smoothstep(310.,1900.,dis));
    }
    if(sailing)c=mix(vec3(.02,.19,.25),c,smoothstep(0.,1.24,eye.z));
    result=vec4(c,1.);
}
