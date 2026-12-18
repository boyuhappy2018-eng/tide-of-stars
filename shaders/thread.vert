layout(location=0) in vec3 start;
layout(location=1) in vec3 endPoint;
layout(location=2) in vec4 tint;
layout(location=3) in vec2 strand;
out vec3 world;
out vec2 st;
out vec4 color;
void main(){
 float u=float(gl_VertexID/2),side=float(gl_VertexID%2)*2.-1.;
 vec4 a=project(start),b=project(endPoint);
 color=tint;world=mix(start,endPoint,u);st=vec2(strand.y+u*length(start-endPoint),side);
 if(max(a.w,b.w)<=uLimits.x){gl_Position=vec4(2,2,2,1);return;}
 if(a.w<uLimits.x)a=mix(a,b,(uLimits.x-a.w)/max(.00001,b.w-a.w));
 if(b.w<uLimits.x)b=mix(b,a,(uLimits.x-b.w)/max(.00001,a.w-b.w));
 vec2 d=(b.xy/b.w-a.xy/a.w)*res;
 vec2 n=length(d)<1e-5?vec2(0.,1.):vec2(-d.y,d.x)/length(d);
 gl_Position=mix(a,b,u);
 gl_Position.xy+=side*n*gl_Position.w/res*strand.x*max(1.,res.y*uTile.y/700.);
}
