in vec3 world;
in vec2 st;
flat in float alpha;
out vec4 result;
void main(){
    if(clipped(world))discard;
    bool activeGate=alpha>0.;
    vec3 hue=activeGate?mix(vec3(1.,.34,.055),vec3(1.,.72,.26),.5+.5*sin(st.x*25.13+t*3.)):vec3(.21,.83,1.);
    float d=st.y,a=st.x*TAU;
    float w=clamp(fwidth(d),.009,.25);
    float rune=abs(fract(st.x*48.+.5)-.5);
    float jewels=abs(fract(st.x*8.+.5)-.5);
    float fil=1.-smoothstep(.02,.04+w,abs(d));
    float rim=1.-smoothstep(.008,.014+w,abs(d-.41));
    float inner=1.-smoothstep(.005,.013+w,abs(d+.26));
    float spiral=1.-smoothstep(.005,.012+w,abs(d-.19*cos(6.*a+2.*t)));
    float bright=(1.3+.83*pow(.5+.5*cos(4.*a-2.2*t),6.));
    float markings=smoothstep(.08,.19,d)*(1.-smoothstep(.3,.37,d))*(1.-smoothstep(.015,.055,rune));
    float jewel=exp(-25.*abs(d-.39)-77.*jewels);
    float lit=fil*bright+.57*rim+.36*inner+.51*spiral+1.2*markings+6.5*jewel;
    lit+=exp(-5.*abs(d))*(.23+.1*sin(6.*a+t));
    result=vec4((lit*hue+.37*fil)*abs(alpha),1.);
}
