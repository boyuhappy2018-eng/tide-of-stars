// Each instance is one brush interval, with gl_VertexID expanding it to a soft strip.
layout(location=0) in vec4 firstStar;
layout(location=1) in vec4 lastStar;
out vec2 coord;
flat out float seed;
flat out float extent;
flat out float star;
void main(){
    vec3 a=firstStar.xyz,b=lastStar.xyz;
    vec3 u=normalize(b-a+vec3(.00001,0.,0.));
    vec3 v=normalize(cross(u,cam()-.5*(a+b)));
    float endStep=gl_VertexID>=2?1.:0.;
    float side=(gl_VertexID%2)==0?-1.:1.;
    float w=clamp(distance(.5*(a+b),cam())*.015,.035,.6);
    float dist=length(b-a);
    seed=lastStar.w;
    star=step(.5,seed);
    extent=dist/w;
    coord=vec2(mix(-extent-1.,1.,endStep),side);
    vec3 pos=mix(a,b,endStep)+w*(u*(endStep*2.-1.)+v*side);
    gl_Position=project(pos);
}
