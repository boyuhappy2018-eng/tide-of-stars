in vec2 uv;
out vec4 result;
uniform sampler2D heights;
uniform int bakeNormals;
void main(){
 vec2 p=(uv-.5)*2048.+vec2(0,550);
 if(bakeNormals==1){
   vec2 e=vec2(1./float(textureSize(heights,0).x),0);
   vec3 n=normalize(vec3(texture(heights,uv-e.xy).r-texture(heights,uv+e.xy).r,
     texture(heights,uv-e.yx).r-texture(heights,uv+e.yx).r,4096.*e.x/384.));
   result=vec4(texture(heights,uv).r,.5+.5*n);return;
 }
 vec2 q=p*.015;float ridge=0.,amp=.71;
 for(int j=0;j<6;j++){float a=1.-abs(noise(q)*2.-1.);ridge+=a*a*amp;q=M*q+14.52;amp*=.53;}
 float peak=abs(p.x)-56.*sin(.012*p.y)-51.*noise(.011*p);
 float border=max(peak*.95,(abs(p.y-550.)-485.)*smoothstep(15.,305.,abs(p.x)));
 float coast=smoothstep(231.,365.,border);
 float canyon=sin(.035*p.x+.85*sin(.019*p.y));
 float bed=-54.+(.45+.55*canyon*canyon)*(12.*ridge+9.*noise(p*.026));
 float h=mix(bed,18.+(58.+132.*noise(.006*p))*ridge,coast);
 result=vec4((h+64.)/384.,0,0,1);
}
