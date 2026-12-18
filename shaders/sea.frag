in vec3 waterPoint,waveNormal;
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
uniform sampler2D reflectionMap,throughMap,throughDepth;
void main(){
 vec3 p=waterPoint,d=normalize(p-eye);
 bool below=eye.z<surfaceAt(eye.xy);
 vec4 hit=project(p);
 vec2 uv=.5+.5*hit.xy/hit.w;
 float dis=length(p-eye);
 vec3 face=normalize(waveNormal);
 if(face.z<0.)face=-face;
 vec2 delta=p.xy-uBreach.xy;
 float r=length(delta),age=uBreach.w;
 float crest=r-age*5.2;
 float foam=exp(-sq(crest*.51)-.42*age);
 vec2 n=waves(p.xy,dis)+foam*sin(8.*r-10.*age)*normalize(delta+.0001)*.63;
 vec3 N=normalize(face+vec3(n*.15,0.));
 vec2 ripple=(n+face.xy*1.8)*vec2(.028,.091)*(.27+.73*exp(-dis*.025))*uTile.xy;
 vec2 sampleUV=uv+ripple*.38;
 float depth=viewZ(texture(throughDepth,sampleUV).x);
 float thickness=max(0.,depth-hit.w);
 vec3 c;
 if(!below){
   vec3 reflected=texture(reflectionMap,uv+ripple).rgb;
   vec3 transmit=texture(throughMap,mix(uv,sampleUV,smoothstep(0.,1.4,thickness))).rgb;
   float fres=pow(1.-sat(-dot(d,N)),4.);
   float glint=pow(sat(dot(reflect(d,N),normalize(sun-p))),310.);
   vec3 water=vec3(.002,.021,.043)+vec3(.008,.065,.116)*sq(n.x+.5);
   transmit=mix(water,transmit*vec3(.63,.91,.93),exp(-vec3(.29,.15,.115)*thickness));
   c=mix(transmit,reflected,mix(.16,.38,smoothstep(0.,4.,thickness))+.47*fres);
   c+=gold*glint*(.16+blaze())+vec3(.031,.114,.135)*sq(n.y);
   c=mix(c,vec3(.089,.119,.157),.72*smoothstep(195.,1300.,dis));
 }else{
   // Air is visible only through the cone whose sine is 1 / 1.333.
   float cosine=dot(d,N),window=smoothstep(.633,.688,cosine);
   vec3 outgoing=refract(d,-N,1.333);
   vec4 sky=project(eye+outgoing*140.);
   vec2 skyUV=.5+.5*sky.xy/max(.001,sky.w);
   float edge=min(.5-abs(skyUV.x-.5),.5-abs(skyUV.y-.5));
   vec3 transmitted=texture(throughMap,clamp(skyUV,.001,.999)).rgb;
   vec3 light=mix(vec3(.09,.56,.76),transmitted,smoothstep(0.,.075,edge));
   vec3 reflected=texture(reflectionMap,uv+ripple).rgb;
   c=mix(reflected*.63+vec3(.003,.036,.072),light*vec3(.48,.86,1.)+vec3(.04,.31,.43),window);
   c+=ice*(.15+.29*window)*pow(1.-abs(2.*noise(p.xy*.72+.34*t+n)-1.),6.);
   c+=ice*exp(-sq((cosine-.67)*54.))*.83;
   c=mix(c,vec3(.003,.048,.124),1.-exp(-.014*dis));
 }
 float tip=noise(p.xy*3.+n);
 vec2 fwd=normalize(qRotate(uWhaleQuat,vec3(1.,0.,0.)).xy+.00001);
 vec2 offset=p.xy-origin.xy;
 float back=-dot(fwd,offset),flank=abs(dot(offset,vec2(fwd.y,-fwd.x)));
 float wake=exp(-abs(flank-1.4-.29*back))*(exp(-sq(origin.z*.41))+.72*uFeedback.y)*smoothstep(-2.,3.,back)*(1.-smoothstep(4.,35.,back));
 c+=ice*(.12+.98*tip)*(wake+foam+contact(p));
 c=mix(vec3(.054,.237,.32),c,smoothstep(.015,.79,abs(eye.z-surfaceAt(eye.xy))));
 result=vec4(c,1.);
}
