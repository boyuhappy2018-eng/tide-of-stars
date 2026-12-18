in vec2 uv;
out vec4 result;
uniform sampler2D source,base;
uniform int mode;
vec3 karis(vec3 c){return c/(1.+max(c.r,max(c.g,c.b))*.091);}
vec3 tap(vec2 d){vec3 c=texture(source,uv+d).rgb;return mode==0?karis(c):c;}
void main(){
 vec2 e=.5/vec2(textureSize(source,0));
 vec3 c=tap(e)+tap(-e)+tap(vec2(e.x,-e.y))+tap(vec2(-e.x,e.y));
 if(mode==2){
   c=c*2.+tap(vec2(0.,2.*e.y))+tap(vec2(0.,-2.*e.y))+tap(vec2(2.*e.x,0.))+tap(vec2(-2.*e.x,0.));
   c=texture(base,uv).rgb+.83*c/12.;
 }else{
   c=(4.*tap(vec2(0.))+c)*.125;
   if(mode==0){
     float l=max(c.r,max(c.b,c.g)),k=clamp(l-1.1+.5,0.,1.);
     c*=max(l-1.1,.5*k*k)/max(l,.0001);
   }
 }
 result=vec4(c,1.);
}
