in vec2 uv;
out vec4 result;
uniform sampler2D source;
uniform vec2 outputSize;
void main(){
 vec2 span=res/outputSize;
 if(max(span.x,span.y)<=1.001){result=vec4(texture(source,uv).rgb,1.);return;}
 // Exact pixel-box integration, including non-integer SSAA and edge pixels.
 vec2 lo=(gl_FragCoord.xy-.5)*span,hi=lo+span;
 vec3 sum=vec3(0.);
 for(int j=int(floor(lo.y));j<int(ceil(hi.y));j++){
   for(int i=int(floor(lo.x));i<int(ceil(hi.x));i++){
     vec2 a=vec2(i,j),w=max(vec2(0.),min(hi,a+1.)-max(lo,a));
     sum+=texelFetch(source,ivec2(i,j),0).rgb*w.x*w.y;
   }
 }
 result=vec4(sum/(span.x*span.y),1.);
}
