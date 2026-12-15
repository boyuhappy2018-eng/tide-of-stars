in vec2 coord;
flat in float seed;
flat in float extent;
flat in float star;
out vec4 result;
void main(){
    float dx=max(0.,max(coord.x,-extent-coord.x));
    float r=length(coord);
    float y=length(vec2(dx,coord.y));
    float core=exp(-y*51.);
    float twinkle=sin(t*3.7+seed*134.27);
    float mist=exp(-y*7.);
    vec3 c=mix(vec3(.44,.74,1.),vec3(1.,.68,.21),.72);
    float soft=smoothstep(-.13,.10,coord.x+extent)*(1.-smoothstep(-.09,.15,coord.x));
    vec3 beam=c*(1.57*core+.12*mist)*soft;
    vec2 q=rot(seed*87.)*coord;
    float crossRay=exp(-min(abs(q.x),abs(q.y))*78.)*exp(-r*3.);
    vec3 gleam=(gold+vec3(.2,.31,.45))*(5.6*exp(-sq(r*15.))+2.*crossRay+.87*exp(-r*5.))*(1.+.37*twinkle);
    result=vec4(beam+star*gleam,0.);
}
