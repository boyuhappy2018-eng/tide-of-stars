in vec3 hue;
flat in int kind;
out vec4 result;
void main(){
    vec2 s=2.*gl_PointCoord-1.;
    float r=length(s);
    if(r>1.)discard;
    float c=exp(-5.*r*r)+.38*exp(-21.*r*r);
    if(kind==1){
        vec2 a=abs(s);
        float star=exp(-min(a.x,a.y)*54.)*sq(1.-r);
        c=3.2*exp(-29.*r*r)+.6*exp(-5.*r)+1.5*star+.57*exp(-40.*abs(r-.37));
    }else if(kind==2)c=.18*c+.41*exp(-16.*abs(r-.64));
    result=vec4(hue*c,1.);
}
