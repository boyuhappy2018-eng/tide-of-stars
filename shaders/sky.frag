in vec2 uv;
out vec4 result;
float stars(vec2 p,float density,float size){
    vec2 a=floor(p);
    vec4 r=texelFetch(noiseMap,ivec2(mod(a,256.)),0);
    vec2 d=fract(p)-(.12+.76*r.xy);
    float g=exp(-dot(d,d)/(size*(.2+r.z)));
    return step(1.-density,r.w)*g*(.64+.36*sin(t*1.8+r.x*85.))*(.35+4.*pow(r.z,8.));
}
vec3 depths(vec3 d){
    float up=sat(.5+.5*d.z);
    vec3 source=normalize(vec3(.26,.32,1.));
    float sunAmt=sat(dot(d,source));
    vec3 base=mix(vec3(.0003,.002,.010),vec3(.009,.121,.28),pow(up,4.5));
    vec2 p=d.xy/max(.12,d.z+.2);
    vec2 r=p-source.xy;
    // Refracted rays converging on the bright opening overhead
    float a=atan(r.x,r.y),q=length(r);
    vec2 z=vec2(a*11.,1.2*q);
    float shafts=noise(z+vec2(.33*t,-.4*t))*.55+noise(2.6*z-.22*t)*.29+.16*noise(z*7.1);
    float bands=pow(sat(1.6*shafts-.27),3.);
    base+=vec3(.017,.215,.37)*(.07+bands*1.55)*pow(sunAmt,2.);
    base+=vec3(.066,.41,.68)*pow(sunAmt,13.)+vec3(.54,1.,1.)*pow(sunAmt,125.);
    if(d.z>0.){
        vec2 g=p*16.+vec2(.3,-.45)*t+(sailing?eye.xy*.095:vec2(0.));
        float f=fbm(g*.39);
        float w=1.-abs(2.*fbm(g+f*5.)-1.);
        base*=1.+smoothstep(.01,.6,d.z)*(.44*(w-.83)+1.9*pow(w,19.)*f);
    }
    if(sailing){
        float depth=sat(-eye.z/46.);
        vec2 w=d.xy-.21*d.z+.075*vec2(sin(.016*t),cos(t*.026));
        vec2 u=w/max(.01,length(w));
        float aa=dot(d,vec3(.39,-.23,.8));
        vec2 drift=eye.xy*.037+vec2(.065*t,.11*t);
        float f=noise(6.*u+drift+aa);
        float rays=pow(abs(1.-2.*noise(29.*u+drift+aa)),3.);
        float shaftsFine=pow(noise(u*87.+.43*drift),5.);
        float flow=fbm(d.xy*3.+d.z+drift*.28);
        base+=vec3(.016,.21,.28)*(.12+.59*max(0.,d.z+.24))*(.36+f+.97*rays+.54*shaftsFine)*(.5+flow);
        base+=vec3(.038,.068,.22)*sq(flow)*(.4+depth);
        base*=.42+.58*smoothstep(-.86,.08,d.z);
        base+=vec3(.07,.66,.71)*sq(sat(d.z))*(1.-depth*.86);
        base=mix(base,base*vec3(.5,.43,.71)+vec3(.001,.004,.035),depth);
    }
    float flash=liveView?0.:smoothstep(9.27,9.999,t);
    return base*(.56+smoothstep(3.,10.,stageTime)*.46)+flash*flash*vec3(.42,1.25,1.6);
}
vec3 firmament(vec3 d,float offset){
    vec3 c=cam();
    float h=max(0.,d.z);
    vec2 p=vec2(atan(d.x,d.y),asin(clamp(d.z,-1.,1.)));
    p.x+=offset;
    vec2 k=p*vec2(2.15,3.9)+vec2(.091,.4);
    float clouds=fbm(k+vec2(.013*t,0.));
    float level=fbm(2.4*k+vec2(clouds*2.,-.014*t));
    float galaxy=fbm(6.9*k+vec2(.03*t,-.023*t)+level*2.);
    float mist=pow(sat(1.12-abs(.6*p.x+p.y-.175+(clouds-.5)*.72)*2.4),3.);
    // Cobalt sky, torn clouds in the Milky Way, a warm marine haze.
    vec3 col=mix(vec3(.013,.063,.13),vec3(.001,.004,.025),1.-exp(-4.8*h));
    col+=vec3(.033,.126,.28)*pow(level,3.)+mist*pow(galaxy,3.)*(.23+.85*level)*mix(vec3(.42,.14,.5),vec3(.19,.77,1.),clouds);
    col+=vec3(.07,.36,.41)*pow(sat((level-.29)*1.8),4.);
    float veil=exp(-abs(d.z)*10.);
    col=mix(col,vec3(.39,.28,.26),veil*.38);
    // Slowly moving auroral folds.
    float a=p.x;
    float f=fbm(vec2(a*3.+.045*t,3.5+.07*t));
    float curtain=p.y-(.208+.28*(f-.5)+.067*sin(7.*a+.37*t)+.15*abs(a));
    float rays=noise(vec2(a*214.+.3*t,p.y*2.))*.39+noise(vec2(a*55.+.7*t,p.y))*.61;
    float aur=exp(-abs(curtain)*(curtain>0.?8.:102.))*(.26+.95*rays)*smoothstep(.16,.79,abs(a));
    col+=mix(vec3(.012,.57,.43),vec3(.27,.063,.36),sat(8.*curtain))*aur*(.48+blaze());
    float star=stars(p*140.,.063,.014)+stars(p*317.,.125,.022)*.69+stars(p*682.,.14,.052)*.39;
    col+=star*mix(vec3(.54,.78,1.),vec3(1.,.76,.5),galaxy)*smoothstep(.024,.2,d.z)*(.4+1.2*mist);
    // Eclipse on the plane of the brass instrument
    float hit=(sun.y-c.y)/(abs(d.y)>.00001?d.y:.00001);
    vec2 disk=(c.xz-sun.xz+d.xz*hit)/(sailing?26.8:7.2);
    float r=min(65.,length(disk));
    float theta=atan(disk.y,disk.x);
    float u=abs(r-1.);
    float hot=blaze();
    float sc=sat(dot(d,normalize(sun-c)));
    if(!sailing||(r<5.&&hit>.02)){
    float stream=fbm(vec2(theta*9.-.13*t,u*2.5-.62*t));
    float lace=noise(vec2(theta*80.+stream*2.,u*9.-t));
    float corona=(.13+.52*stream+.87*sq(lace))*(.69+hot*.87);
    vec3 amber=mix(vec3(1.,.25,.074),vec3(1.,.62,.26),stream);
    if(hit<0.){r=40.;u=39.;disk=vec2(38.);sc=0.;}
    if(liveView&&r<1.024&&hit>.02){
        vec4 projected=project(c+d*hit);
        gl_FragDepth=.5+.5*projected.z/projected.w;
    }
    col+=vec3(.75,.186,.051)*pow(sc,34.)*(.49+hot*.63)*(.075+.69*galaxy);
    col+=amber*corona*(.36*exp(-u*3.8)+3.2*exp(-u*14.)+7.*exp(-u*72.));
    float flame=fbm(vec2(theta*28.,r*33.-t*2.));
    vec3 ball=vec3(.003,.006,.019)+vec3(.012,.018,.047)*f3(vec3(disk*3.1,t*.033))+
              amber*(.048*pow(r,3.)+.8*exp(-u*38.));
    col=mix(col,ball,1.-smoothstep(.991,1.,r));
    col+=vec3(1.,.72,.35)*(6.+6.*hot)*exp(-abs(u-.018*flame)*140.);
    vec2 bead=disk-vec2(cos(.87+.035*t),sin(.87+.035*t));
    col+=vec3(1.,.73,.42)*(.003+.015*hot)/(.0007+dot(bead,bead))*(.6+hot);
    }
    // Wisps of backlit horizontal cloud above the mountain chain
    float l=fbm(p*vec2(6.,39.)+vec2(.039*t,clouds*3.));
    float cloud=smoothstep(.46,.78,l)*exp(-sq((p.y-.075)/.105));
    col=mix(col,vec3(.047,.10,.19)+vec3(1.,.51,.28)*pow(sc,14.)*level,cloud*.45);
    // Bolides streak past the instrument as the eclipse reaches totality.
    if(t>17.5||liveView){
        vec2 q0=rot(-.46)*p;
        for(int j=0;j<18;j++){
            if(sailing&&j>=6)break;
            vec3 rnd=dice(float(j)+211.);
            float birth=17.95+5.4*rnd.x;
            float age=liveView?mod(t-birth,9.):t-birth;
            if(age<0.||age>2.5) continue;
            vec2 from=vec2((rnd.y-.5)*2.5,.13+.355*rnd.z);
            vec2 ss=q0-from+vec2(age*(.31+.23*rnd.z),0.);
            float alpha=smoothstep(0.,.35,age)*(1.-smoothstep(.94,2.5,age));
            float v=exp(-abs(ss.y)*1220.)*exp(-abs(ss.x)*11.)*smoothstep(-.002,.005,ss.x);
            v+=2.8*exp(-length(ss)*222.);
            col+=mix(vec3(1.,.54,.195),vec3(.25,.65,1.),rnd.y)*alpha*v*1.25;
        }
        float wave=pow(sat(1.-abs(r-1.-(sailing?beaconFX.w:liveView?echoPoint.w:t-21.81)*2.7)*6.),3.);
        col+=vec3(1.,.54,.19)*wave*exp(-.74*abs(r-1.))*.48*(liveView?1.:smoothstep(21.81,22.,t));
    }
    return col;
}
vec3 heavens(vec3 d){
    vec3 c=firmament(d,0.);
    // Both sides of the equirectangular seam share one field of stars.
    if(sailing&&d.y<0.&&d.x<0.&&-d.x<-.39*d.y){
        c=mix(c,firmament(d,TAU),smoothstep(-.38,.0,d.x/max(.01,-d.y)));
    }
    return c;
}
void main(){
    gl_FragDepth=1.;
    vec3 d=ray(uv);
    if(sailing&&!abyss&&mirror>0.&&eye.z>1.4&&d.z<-.001&&eye.z/(-d.z)<310.){
        result=vec4(.019,.066,.14,1.);return;
    }
    vec3 col=abyss?depths(d):heavens(d);
    if(sailing&&mirror>0.&&abs(eye.z)<1.4){
        float s=smoothstep(-1.4,1.4,eye.z);
        col=mix(depths(d),heavens(d),s);
        col+=vec3(.08,.28,.32)*(1.-abs(2.*s-1.));
    }
    result=vec4(col,1.);
}
