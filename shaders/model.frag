uniform vec4 calf;
in vec3 world;
in vec3 norm;
in vec3 local;
flat in int matId;
out vec4 result;
float flakes(vec3 p){
    vec3 j=floor(p);
    float q=field(j);
    vec3 d=fract(p)-.5;
    return smoothstep(.79,.97,q)*exp(-dot(d,d)*29.);
}
void main(){
    if(!abyss&&world.z<0.&&(!sailing||mirror<0.)) discard;
    vec3 n=normalize(norm),v=normalize(cam()-world);
    if(dot(n,v)<0.)n=-n;
    float rim=1.-sat(dot(n,v));
    vec3 L=abyss?normalize(vec3(.29,.46,1.)):normalize(sun+vec3(-1,0,4)-world);
    vec3 R=reflect(-v,n);
    vec3 col;
    int m=matId;
    if(m<=4){
        vec3 p=local;
        vec3 a=vec3(p.x*.59,p.y,p.z);
        float f=f3(a*2.8+.4);
        float g=f3(a*10.+2.4*f);
        float leather=field(a*78.);
        float grain=field(a*193.);
        float pat=smoothstep(.46,.82,f+.45*g-.145);
        n=normalize(n+.021*(leather-.5)+.048*(g-.5));
        vec3 back=mix(vec3(.003,.012,.041),vec3(.027,.21,.315),pat*.87);
        back+=vec3(.005,.019,.081)*smoothstep(.32,.88,g);
        float pale=smoothstep(.68,.9,g*.6+.34*leather+.20*f);
        back+=vec3(.09,.19,.22)*pale;
        vec3 skin=m==0?back:(m==1?mix(vec3(.081,.137,.18),vec3(.44,.46,.46),pat*.72+g*.26):vec3(.002,.005,.012));
        skin*=.63+.45*grain+.25*leather;
        float side=sat(dot(n,normalize(vec3(-.15,-.7,.76))));
        float key=sat(dot(n,L));
        float sky=sat(.5+.5*n.z);
        vec3 skyLight=vec3(.084,.24,.46)*(.20+side*.93)+vec3(.062,.13,.23)*sq(1.-sky);
        col=skin*(skyLight+key*(abyss?vec3(.26,.83,1.24):vec3(1.25,.68,.35)));
        // Dappled light and drifting luminous plankton in the animal's skin
        float wave=fbm(p.xy*1.45+p.z+vec2(.42*t,-.36*t));
        float line=1.-abs(2.*field(p*2.6+wave*3.+t*.46)-1.);
        if(abyss)col+=vec3(.049,.22,.34)*pow(line,13.)*sky*(.24+pat);
        float flow=f3(a*1.43+vec3(.21*t,0.,0.));
        float river=pow(1.-abs(2.*flow-1.),14.);
        float flecks=flakes(p*5.)+.74*flakes(p*13.)+.43*flakes(p*31.);
        if(m==0)col+=vec3(.05,.36,.58)*river*(.05+pat*.33)+
          mix(ice,gold,smoothstep(.33,.61,flow))*flecks*(.23+1.94*pat+river*4.1);
        float spec=sat(dot(R,normalize(vec3(-.3,-.8,1.))));
        float hard=pow(spec,82.)*.46+pow(sat(dot(R,L)),50.)*1.35;
        vec3 edge=mix(vec3(.055,.49,.73),vec3(1.65,.66,.175),abyss?0.:smoothstep(-.2,.85,n.z));
        col+=vec3(.08,.28,.48)*(.11+.52*g)*pow(sat(R.z),5.);
        col+=vec3(.42,.79,1.)*hard*(.32+g)+edge*pow(rim,3.4)*(.23+.45*sky+.87*key);
        if(m<2){
            float occl=exp(-pow(length((local-vec3(.85,sign(local.y)*1.63,-.43))*vec3(.46,.8,1.31)),2.));
            col*=1.-.79*occl;
            col+=vec3(.008,.035,.097)*sq(rim);
        }
        if(m==2)col*=.25;
        if(m==3)col=vec3(1.,.53,.15)*(3.8+2.*g);
        if(m==4)col=mix(vec3(.9,.28,.07),vec3(1.,.77,.28),g)*(2.3+2.*sin(.9*p.x+2.*t)+1.1*river);
        if(abyss){
            float fog=1.-exp(-.023*length(world-eye));
            col=mix(col,vec3(.007,.069,.155)*(.45+sky*1.2),fog);
        }else{
            col+=vec3(.08,.31,.34)*exp(-abs(world.z)*1.8);
        }
    }else{
        float light=sat(.27+.73*dot(n,normalize(vec3(-.43,-.38,.92))));
        float ring=pow(sat(dot(R,normalize(vec3(.46,-.6,.8)))),14.);
        float shine=.15+.7*light+1.7*sq(rim)+2.5*ring+1.2*pow(abs(R.z),9.);
        col=gold*shine*(m==5?.35:1.18);
        if(m==7)col=vec3(1.,.65,.26)*(3.1+blaze()*2.);
        if(m==8)col=vec3(.012,.11,.24)*shine+sq(rim)*vec3(.2,.53,.74);
        col+=vec3(.042,.057,.07);
    }
    if(liveView){
        float beat=contact(world);
        col+=mix(ice,gold,.42+.38*sin(6.*local.x))*(.15+sq(rim)+.45*float(m>=3))*beat;
        if(m==3||m==4||m==7)col*=1.+tide.y*.81+beat*4.;
    }
    if(sailing&&m<5){
        float immersion=1.-smoothstep(-1.3,1.3,world.z);
        float above=smoothstep(-2.,4.,eye.z);
        col=mix(col,vec3(.007,.139,.21)+.37*col,immersion*above*.77);
        col+=vec3(.011,.068,.09)*smoothstep(0.,3.,world.z)*(1.-above);
        col+=vec3(.45,.89,1.)*exp(-sq(world.z/.19))*.88;
        col+=ice*helm.y*(pow(rim,3.)*.74+float(m>=3));
        if(mirror>0.&&eventFX.z<.5)col+=vec3(.015,.066,.11)*pow(sat(n.z),2.)*(.3+field(local*2.2));
        if(m==0)col*=vec3(.85,.87,.97);
    }
    if(calf.w>.0){
        col+=mix(vec3(.1,.33,.54),vec3(.49,.186,.051),step(.59,calf.w))*(sq(rim)+.21);
        col=mix(col,vec3(.011,.055,.117),smoothstep(19.,81.,length(eye-world))*.74);
    }
    result=vec4(col,1.);
}
