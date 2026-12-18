in vec2 uv;
out vec4 result;
uniform sampler2D depthMap;
uniform int steps;
void main(){
 vec3 d=ray(uv);
 float depth=viewZ(texture(depthMap,uv).x)/max(.001,-(mat3(uView)*d).z);
 float distanceToSurface=d.z>0.?max(.1,-eye.z)/d.z:uLimits.y;
 float len=min(102.,min(depth,distanceToSurface));
 float stepLen=len/float(steps);
 float seed=texelFetch(noiseMap,ivec2(gl_FragCoord.xy)%256,0).x;
 float light=0.;
 for(int i=0;i<steps;i++){
   float at=(float(i)+seed)*stepLen;
   vec3 p=eye+d*at;
   vec2 q=(p.xy-p.z*vec2(.23,.38))*.15;
   float beam=noise(q+vec2(.054,.11)*t)+.42*noise(q*2.4-.13*t);
   light+=pow(sat(beam-.21),5.)*exp(-.024*at+.021*p.z)*stepLen;
 }
 float phase=pow(sat(dot(d,normalize(vec3(.23,.38,1.)))),6.);
 result=vec4(vec3(.046,.54,.67)*light*(.024+.109*phase)*uRealm.x,1.);
}
