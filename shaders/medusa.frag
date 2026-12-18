in vec3 world;
in vec3 radiance;
in vec2 param;
flat in int fin;
out vec4 result;
void main(){
    if(clipped(world))discard;
    float light=1.;
    if(fin==1)light=.39+.44*pow(abs(cos(param.x*12.*PI)),7.)+.28*pow(abs(sin(5.*param.y+t)),4.)+.48*pow(param.y,11.);
    vec3 n=normalize(cross(dFdx(world),dFdy(world))+vec3(1e-7));
    vec3 v=normalize(cam()-world);
    float scatter=scatterSSS(n,v,normalize(vec3(.32,.29,1.)),.12+.37*param.y);
    result=vec4(radiance*(light+scatter*.87),1.);
}
