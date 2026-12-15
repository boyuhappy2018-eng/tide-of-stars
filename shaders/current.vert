// Persistent world-space dust, Pearl lights, fluke trails and water spray.
uniform vec4 plumes[28];
uniform vec4 pearls[80];
out vec3 hue;
flat out int kind;
void main(){
    int id=gl_VertexID;
    float i=float(id);
    vec3 r=dice(i+450.),s=dice(i+19181.);
    vec3 p;
    float radius,alpha=1.,minPx=1.1;
    kind=0;
    if(id<80){
        vec4 pearl=pearls[id];
        p=pearl.xyz;
        kind=1;
        hue=mix(vec3(1.,.49,.088),vec3(1.,.8,.36),s.g);
        alpha=pearl.w*(.93+.17*sin(i+t*2.6))*(1.-smoothstep(54.,103.,length(eye-p)));
        radius=1.88+.21*sin(t*3.+i);minPx=8.;
    }else if(id<1590){
        int index=int(26.99*r.x);
        vec4 trail=mix(plumes[index],plumes[index+1],s.g);
        float age=(float(index)+s.g)/27.;
        float side=s.r<.5?-1.:1.;
        float u=sin(age*7.+s.b+2.*t);
        float off=side*(.7+1.36*r.g+age*(u+1.76*s.g));
        p=trail.xyz+vec3(vec2(cos(trail.w),-sin(trail.w))*off,age*2.52*(r.b-.5));
        alpha=sq(1.-age)*(.47+.88*helm.y)*smoothstep(2.7,9.,distance(eye,p));
        radius=.035+.087*r.y;
        hue=mix(ice,gold,step(.72,s.y))*(.66+1.35*r.z);
    }else if(id<3430){
        float age=hitWater.w-.4*r.z;
        float a=s.x*TAU;
        float v=age*(4.+6.1*r.y);
        float h=age*(3.+10.*s.y-7.7*age);
        p=vec3(hitWater.xy+vec2(cos(a),sin(a))*(v+.85),h);
        p.xy+=vec2(sin(hitWater.z),cos(hitWater.z))*r.z*6.9;
        alpha=step(0.,age)*smoothstep(0.,.4,h)*(1.-smoothstep(.72,1.54,age));
        radius=.032+.153*s.b;
        hue=mix(ice,vec3(1.),r.y)*1.76;
    }else if(id<4460){
        float age=beaconFX.w;
        float a=r.z*TAU;
        p=beaconFX.xyz+normalize(s-.5)*(7.7+age*9.*r.x)+vec3(0.,0.,age*3.);
        radius=.046+.24*r.y;
        hue=mix(gold,vec3(1.,.85,.5),r.z)*2.6;
        alpha=1.-smoothstep(.23,1.72,age);
    }else if(id<6700){
        float age=callFX.w;
        p=callFX.xyz+normalize(s-.5)*(age*32.+r.z*.91);
        radius=.06+.34*r.y;
        hue=mix(ice,vec3(.4,1.,.79),r.x)*1.83;
        alpha=1.-smoothstep(.66,1.83,age);
    }else{
        vec3 box=vec3(82.,82.,70.);
        p=cycleSpace(box*r+vec3(.23*t,.17*t,(.14+s.y*.53)*t),box);
        float fall=1.-smoothstep(21.,35.,length(eye-p));
        alpha=fall*smoothstep(.38,2.5,length(eye-p))*(.36+.28*sin(t+i))*(.22+s.g*.91);
        radius=.043+.125*pow(r.y,7.);
        hue=mix(ice,gold,step(abyss?.89:.69,s.z));
        if(abyss&&s.y>.95)kind=2;
        if(!abyss)alpha*=.68;
        alpha+=.51*contact(p)*fall;
    }
    gl_Position=project(p);
    float pixels=radius*res.x/(2.*focal*max(.1,gl_Position.w));
    gl_PointSize=clamp(pixels,minPx,kind==1?116.:28.);
    if(gl_Position.w<.26||alpha<.003)gl_Position=vec4(2.,2.,2.,1.);
    hue*=alpha;
}
