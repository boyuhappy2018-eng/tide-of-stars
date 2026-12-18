in vec3 world,norm,local,axis;
in vec2 st;
in float occlusion,charge;
flat in int material,section;
uniform int instanceId;
uniform sampler2D inkMap,detailMap;
out vec4 result;
void main(){
 if(clipped(world))discard;
 vec3 n=normalize(norm),v=normalize(cam()-world);
 float wet=1.-smoothstep(-1.2,1.2,world.z),r=1.-sat(dot(v,n));
 vec3 key=normalize(mix(normalize(sun-world+vec3(-1.,0.,6.)),vec3(.29,.46,.89),wet));
 float dist=length(cam()-world);
 if(instanceId==3){
   result=vec4(ice*(.07+2.2*sq(r)+.17*sq(sin(world.z*11.+t*6.))),1.);return;
 }
 vec3 c;
 if(material<5){
   vec4 pigment=texture(inkMap,st),detail=texture(detailMap,st);
   vec3 tangent=normalize(axis-n*dot(n,axis)+vec3(.0001));
   n=normalize(n+mat3(tangent,cross(n,tangent),n)*vec3(detail.xy-.5,0.));
   float throat=smoothstep(.247,.297,abs(st.y-.5)+.034*sin(5.*st.x)-.114*(1.-smoothstep(.34,.75,st.x)));
   bool foil=section==4||section==5;
   float pale=material==1?1.:0.;
   vec3 base=mix(pigment.rgb,vec3(.16,.265,.312)*detail.z,pale);
   float shade=sat(.47+.53*n.z),diffuse=sat(dot(n,key));
   vec3 fill=vec3(.16,.38,.66)*(.21+.69*shade)+vec3(.066,.17,.22)*(1.-shade);
   c=base*(fill+diffuse*mix(vec3(.93,.63,.41),vec3(.19,.92,1.2),wet))*occlusion;
   vec3 h=normalize(key+v);
   float variance=dot(fwidth(n),fwidth(n));
   float rough=clamp(pigment.a+variance*.6,.32,1.);
   float spec=pow(sat(dot(n,h)),mix(115.,12.,rough))*(1.-rough);
   vec3 edge=mix(ice,vec3(1.,.59,.27),shade*(1.-wet));
   c+=vec3(.048,.195,.43)*pow(shade,3.)*.62+edge*spec*.28;
   c+=edge*pow(r,3.7)*(.13+.48*diffuse+.22*uWhaleMotion.w);
   float wave=texture(noiseMap,local.xy*.035+local.z*.021+vec2(.016,-.011)*t).g;
   c+=ice*pow(sat(1.-abs(2.*wave-1.)),10.)*wet*.12*shade;
   if(material==2)c*=.071;
   c=min(c,vec3(.67));
   vec3 vein=instanceId==1?uCalfA.rgb:instanceId==2?uCalfB.rgb:
      mix(vec3(.14,.72,1.),vec3(1.,.56,.16),smoothstep(-.62,.62,sin(st.y*34.+st.x*8.)));
   if(material==0&&section==1)c+=vein*detail.a*(1.14+.46*sin(15.*st.x-1.7*t)+.45*uWhaleMotion.w);
   if(material==4)c=vein*(2.6+.85*sin(local.x*1.6+t*2.));
   if(foil){
     float thickness=.08+.76*sin(PI*st.y)*(1.-.7*st.x);
     c+=scatterSSS(n,v,key,thickness)*mix(vec3(.17,.61,.89),vec3(1.,.46,.18),1.-wet);
   }
   c+=ice*caustic(world)*wet*(.11+.74*shade);
   if(material==3)c=section==12?vein*(3.46+.8*sin(t*2.+local.x)):vec3(3.4,1.67,.24);
   c+=vec3(.19,.76,.98)*exp(-sq((world.z-surfaceAt(world.xy))/.115));
 }else{
   vec3 R=reflect(-v,n);
   float shine=.23+.74*sat(dot(n,normalize(vec3(-.43,-.36,.93))))+.95*sq(r)+1.37*pow(abs(R.z),9.);
   c=gold*shine*(material==5?.49:1.13)+vec3(.033,.043,.065);
   if(material==7)c=vec3(1.,.64,.26)*(3.65+blaze()*2.);
   if(material==8)c=vec3(.024,.125,.247)*shine+ice*sq(r);
   c*=.86+charge*(1.3+uMood.z);
 }
 c+=contact(world)*ice*(.3+sq(r));
 c=mix(c,vec3(.005,.058,.107),wet*(1.-exp(-.014*max(0.,dist-14.))));
 result=vec4(c,1.);
}
