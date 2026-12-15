out vec3 power;
out float blur;
out float type;
void main(){
    float i=float(gl_VertexID);
    vec3 s=dice(i),r=dice(i+22738.);
    float size=.011;
    float intensity=1.;
    vec3 pos;
    vec3 hue=mix(ice,gold,step(.67,r.y));
    type=0.;
    if(liveView&&i<2850.){
        float f=echoPoint.w;
        float a=r.x*TAU;
        float b=s.x*2.-1.;
        float ring=step(.52,s.y);
        float rad=(1.-exp(-1.04*f))*(1.4+6.5*s.z);
        vec3 dir=vec3(cos(a)*sqrt(1.-b*b),sin(a)*sqrt(1.-b*b),b);
        vec3 disk=basis()*vec3(cos(a+.27*f),sin(a+.27*f),.1*b);
        pos=echoPoint.xyz+mix(dir*rad,disk*(1.-exp(-.87*f))*(3.97+.18*r.z),ring);
        pos.z+=f*.37*(1.-ring);
        float e=1.-smoothstep(.46,3.6,f);
        size=.011+.053*r.z;
        intensity=(2.+3.*s.x)*e*smoothstep(0.,.27,f)*(.43+.57*sq(sin(i*25.+t*2.)));
        hue=mix(ice,gold,step(.35,s.z));
    }else if(abyss||i<9800.){
        pos=(s-.5)*vec3(43.,41.,38.);
        if(abyss)pos+=vec3(-12.,0.,-13.);
        pos.z+=sin(t*.81+i)*.23+t*(abyss?.32:.089);
        if(liveView)pos.z=mod(pos.z+19.,38.)-19.-(abyss?11.:0.);
        pos.x+=.23*sin(t*.4+i*5.);
        size=.006+.024*pow(r.x,5.);
        intensity=(.19+1.6*pow(r.z,3.))*(.61+.39*sin(t*1.8+3.*i));
        if(abyss){intensity*=.48;type=step(.88,r.x);hue=mix(ice,gold,step(.926,r.y));}
    }else if(i<28500.){
        // A crown of ballistic droplets, breaking into falling curtains of water.
        float age=stageTime-9.85-s.x*3.75;
        if(liveView&&stageTime<14.)age=mod(age+.57*tide.x,3.75);
        float a=TAU*s.y;
        float spread=.81+1.18*s.z+age*(.42+1.3*r.y);
        float z=age*(2.+5.35*pow(r.x,2.)+.81*sin(11.*a))-2.46*age*age;
        pos=vec3(-1.9-3.2*s.x+cos(a)*spread*1.4,sin(a)*spread,z);
        pos.x+=age*.19;
        hue=mix(vec3(.23,.74,1.),vec3(1.,.65,.25),pow(s.z,4.));
        intensity=(.34+2.*r.z)*smoothstep(0.,.17,z);
        size=.008+.029*pow(r.z,3.);
        if(age<0.||z<0.)intensity=0.;
    }else{
        // Glowing wake extending behind the flukes, carried in two reversing eddies
        float u=s.x;
        float a=u*9.+r.z*1.17-t*.74+(i>34000.?PI:0.);
        vec3 tail=vec3(-6.-u*26.,(1.47+3.3*u)*sin(a),.91*sin(t*1.5-2.3-4.*u)+cos(a)*u*3.);
        pos=origin+whaleRot(tail)+(s.yzx-.5)*vec3(2.6,2.,1.34)*(1.3+sin(a*2.7));
        hue=mix(gold,vec3(.22,.78,1.),step(.54,r.y));
        size=.016+.038*pow(r.x,3.);
        intensity=(1.-u)*(.94+5.3*pow(r.y,2.))*(.53+.45*sin(t*3.+r.x*27.));
    }
    gl_Position=project(pos);
    float dis=max(.03,gl_Position.w);
    float px=res.x*.5/focal*size/dis;
    float coc=res.x*.0026*abs(1.-length(eye-look)/dis);
    coc=min(coc,46.);
    blur=sat(coc/(px+.01));
    gl_PointSize=clamp(max(1.6,px*1.96+coc)*(mirror<0.?.5:1.),1.,65.);
    intensity*=min(1.,3.3*sq(px/gl_PointSize))*smoothstep(.36,1.1,dis);
    if(!abyss&&pos.z<.0)intensity=0.;
    if(intensity<.008||gl_Position.w<.25)gl_Position=vec4(2,2,2,1);
    power=hue*intensity;
}
