in vec2 uv;
out vec4 result;
uniform sampler2D source,bloom,depthMap,shafts;
uniform int cinema;
vec3 aces(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
void main(){
 vec2 v=uv;
 vec2 screenUV=.5+.5*(2.*uv-1.+uTile.zw)/uTile.xy;
 float age=uBreach.w;
 float droplets=(1.-uMood.w)*(1.-smoothstep(.15,2.6,age));
 float sparkle=0.;
 if(droplets>0.){
   vec2 p=screenUV*vec2(29.,29.*res.y*uTile.y/(res.x*uTile.x));p.y+=age*age*.63;
   vec3 seed=texture(noiseMap,(floor(p)+.5)/256.).rgb;
   vec2 delta=fract(p)-.22-.56*seed.xy;
   float r=length(delta);
   float bead=step(.75,seed.z)*(1.-smoothstep(.025,.118*seed.z,r))*droplets;
   v+=delta*.21*bead*uTile.xy;
   sparkle=bead*pow(sat(.57+delta.y*6.),5.);
 }
 vec3 col=texture(source,v).rgb;
 if(uFocus.y>.01){
   float z=viewZ(texture(depthMap,v).x);
   float blur=uFocus.y*min(1.,abs(uFocus.x-z)/max(1.,z))*res.y*uTile.y*.016;
   vec2 offset=vec2(1.,0.);
   float weight=1.;
   int taps=cinema==1?64:24;
   for(int i=0;i<taps;i++){
     offset=rot(2.4)*offset;
     vec2 q=v+offset*sqrt((float(i)+.5)/float(taps))*blur/res;
     vec3 bokeh=texture(source,q).rgb;
     float highlight=1.+dot(bokeh,vec3(.24,.52,.24))*.42;
     col+=bokeh*highlight;weight+=highlight;
   }
   col/=weight;
 }
 if(uRealm.x>0.)col+=texture(shafts,v).rgb;
 col+=.23*texture(bloom,v).rgb+sparkle+uFeedback.x*vec3(.12,.21,.29);
 col=mix(col,col*vec3(1.45,.63,1.31)+col.b*vec3(.112,0.,.026),sat(-uRealm.z));
 col=mix(col,col*vec3(1.52,.97,.63)+col.b*vec3(.26,.042,0.),sat(uRealm.z));
 col*=mix(1.,.84,uRealm.x)*exp2(uRealm.w)*(1.-.77*dot(screenUV-.5,screenUV-.5));
 col=pow(aces(col*.91),vec3(.4545));
 col+=(texelFetch(noiseMap,ivec2(gl_FragCoord.xy)%256,0).r-.5)/180.;
 result=vec4(col,dot(col,vec3(.299,.587,.114)));
}
