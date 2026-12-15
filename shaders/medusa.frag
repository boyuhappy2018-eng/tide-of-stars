in vec3 radiance;
in vec2 param;
flat in int fin;
out vec4 result;
void main(){
    float light=1.;
    if(fin==1)light=.39+.44*pow(abs(cos(param.x*12.*PI)),7.)+.28*pow(abs(sin(5.*param.y+t)),4.)+.48*pow(param.y,11.);
    result=vec4(radiance*light,1.);
}
