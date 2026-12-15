in vec3 power;
in float blur;
in float type;
out vec4 result;
void main(){
    vec2 q=gl_PointCoord*2.-1.;float r=length(q);
    float v=mix(exp(-6.*r*r),.73*(1.-smoothstep(.81,1.,r)),blur*blur);
    if(type>.5)v=.13*v+exp(-sq((r-.71)*7.))*(.59+.4*q.y);
    result=vec4(power*v,0.);
}
