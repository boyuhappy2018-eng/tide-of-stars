in vec3 world;
in float height;
out vec4 result;
void main(){
    vec3 n=normalize(cross(dFdx(world),dFdy(world)));
    if(n.z<0.)n=-n;
    vec3 d=world-eye;
    float dist=length(d);
    vec2 q=world.xy+world.z*.72;
    if(abyss){
        float b=noise(q*.46);
        float a=noise(q*.23+b+vec2(.25*t,-.31*t));
        float w=pow(1.-abs(2.*noise(q*.33+1.48*a)-1.),12.);
        float veins=smoothstep(.76,.93,b)*pow(noise(q*3.2),3.);
        vec3 c=vec3(.005,.056,.103)*(.32+1.62*n.z)*(height*.083+.21);
        c+=vec3(.058,.33,.36)*(w*a*n.z+veins*3.)*(.38+.62*b);
        c+=vec3(.58,.185,.33)*veins*2.*smoothstep(6.,10.,height);
        c+=ice*.52*contact(world);
        float haze=1.-smoothstep(25.,74.,dist);
        float edge=1.-smoothstep(27.,62.,length(d.xy));
        if(edge<.002)discard;
        result=vec4(mix(vec3(.003,.024,.068),c,haze),edge*smoothstep(0.,6.,-eye.z));
    }else{
        if(height<0.)discard;
        float detail=fbm((q-.89*eye.xy)*.36);
        vec3 L=normalize(vec3(-d.x,256.-d.y,63.));
        float snow=smoothstep(.52,.99,n.z+.28*detail)*smoothstep(11.,34.,height+6.*detail);
        vec3 base=mix(vec3(.009,.022,.049),vec3(.25,.38,.58),snow);
        vec3 c=base*(vec3(.1,.28,.42)+vec3(1.2,.65,.3)*sq(sat(dot(n,L))))*(.55+detail);
        float warm=exp(-abs(d.x)*.014)*sat(d.y/120.);
        vec3 haze=mix(vec3(.046,.108,.193),vec3(.48,.174,.083),warm);
        float fog=.25+.44*sat((dist-170.)/140.)+.26*exp(-height*.15);
        result=vec4(mix(c,haze,sat(fog)*(.86+.3*detail))+.12*haze*detail,1.);
    }
}
