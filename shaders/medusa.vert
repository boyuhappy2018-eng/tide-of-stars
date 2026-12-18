// Pulsating bells and trailing tentacles. Anchors advance in the current.
layout(location=0) in vec4 bell;
layout(location=1) in float bloom;
out vec3 world,radiance;
out vec2 param;
flat out int fin;
void main(){
    float id=float(gl_InstanceID/26);
    int strip=gl_InstanceID%26;
    vec3 seed=vec3(bell.w,fract(bell.w*53.),fract(bell.w*73.));
    float phase=t*(.83+.61*seed.r)+seed.y*TAU;
    vec3 center=bell.xyz;
    float size=(.72+1.48*seed.y)*(.91+.1*sin(phase));
    float u=float(gl_VertexID/2)/36.,v=float(gl_VertexID%2);
    vec3 local;
    fin=strip<12?1:0;
    float b;
    if(fin==1){
        float k=(float(strip)+v)/12.,a=u*TAU;
        float r=sin(k*1.75)*(.93+.067*cos(12.*a)*k);
        local=vec3(r*cos(a),r*sin(a),cos(k*1.75)*(.85-.18*sin(phase))+.047*cos(a*12.)*k);
        param=vec2(u,k);
        b=.16+.29*pow(abs(cos(a*6.)),4.)+.67*pow(k,7.);
    }else{
        float a=TAU*float(strip-12)/14.;
        float w=.047+.045*sin(2.*a);
        float k=.76+.16*sin(phase-u*4.+a);
        float h=u*(2.7+1.38*sin(a*3.))+.14;
        local=vec3(k*cos(a),k*sin(a),-h);
        local.xy+=vec2(.44*sin(a+phase-u*7.),.57*cos(phase-u*5.))*u+vec2(-.43*u*u,0.);
        local+=vec3(1.,0.,0.)*mat3(uView)*w*(v-.5)*(1.-.87*u);
        param=vec2(v,u);
        b=.61*(1.-u)*(.76+.34*cos(u*12.-phase));
    }
    vec3 p=center+local*size;
    float d=length(center-eye);
    float fade=smoothstep(3.,10.,d)*(1.-smoothstep(35.,73.,d));
    vec3 color=mix(vec3(.068,.77,1.),vec3(1.,.21,.46),smoothstep(.26,.82,seed.r));
    world=p;
    radiance=mix(color,vec3(1.,.14,.45)+gold*1.8,bloom)*b*(1.+bloom*4.)*fade*(.77+.23*sin(phase)+.84*contact(p));
    gl_Position=project(p);
}
