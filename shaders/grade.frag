#ifdef CINEMA
uniform sampler2D titles;
uniform float reel;
uniform sampler2D captions;
#endif
in vec2 uv;
out vec4 result;
vec3 glow(vec2 p,float mip){
    vec3 a=textureLod(imageMap,p,mip).rgb;
    return a*smoothstep(.095,.51,max(a.g,a.r));
}
vec3 tonemap(vec3 a){
    a=max(a,vec3(0.));
    vec3 v=(a*(2.51*a+.03))/(a*(2.43*a+.59)+.14);
    return pow(clamp(v,0.,1.),vec3(.4545));
}
void main(){
    vec2 q=uv-.5;
    float wash=sailing?exp(-1.8*abs(eye.z))*.42+exp(-1.61*hitWater.w)*.34:0.;
    vec2 lens=uv;
    if(sailing&&wash>.005){
        vec2 flow=textureLod(noiseMap,(uv*vec2(29.,17.)+vec2(t,6.*t))/256.,0.).rg-.5;
        lens+=flow*wash*.018;
    }
    vec2 shift=q*dot(q,q)*(.0026+.009*helm.y);
    vec3 c=textureLod(imageMap,lens,0.).rgb;
    c.r=textureLod(imageMap,lens+shift,0.).r;
    c.b=textureLod(imageMap,lens-shift,0.).b;
    float l=max(0.,log2(res.x/1240.));
    vec3 bloom=glow(uv,1.6+l)*.19+glow(uv,2.9+l)*.23+glow(uv,4.3+l)*.26+
        glow(uv,5.6+l)*.28+glow(uv,7.+l)*.35;
    c+=bloom*(.24+.22*tide.y);
    if(liveView){
        if(tide.z<-.01) c=mix(c,vec3(c.g*.24+c.b*.37+c.r*.08,c.g*.55,c.b*.94+c.r*.62),-tide.z);
        if(tide.z>.01) c=mix(c,vec3(c.r*1.36+c.g*.27,c.g*.87+c.r*.14,c.b*.63+c.g*.09),tide.z);
        c*=exp2(.62*tide.y);
    }
    if(sailing){
        float amount=helm.y*dot(q,q);
        if(amount>.008){
            vec3 blur=textureLod(imageMap,lens-q*.039,1.).rgb+textureLod(imageMap,lens-q*.083,1.4).rgb;
            c=mix(c,blur*.5,amount*.68);
        }
        c+=vec3(.047,.37,.48)*(wash*(.72+dot(q,q))+.2*amount);
        c+=vec3(1.,.58,.23)*eventFX.x*(.038+dot(q,q)*.26);
    }
    float vig=1.-.88*dot(q,q);
    c*=vig*(abyss?.94:.88);
    c*=.84+.33*blaze();
    vec3 col=tonemap(c);
    col=mix(vec3(dot(col,vec3(.23,.66,.11))),col,1.046);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(t*24.),vec2(.06711056,.00583715))));
    col+=.019*(grain-.5);
#ifdef CINEMA
    float clockTime=sailing?reel:t;
    if(sailing){
        // Four bilingual chapter marks printed directly over game frames.
        float shot=clockTime<2.5?0.:clockTime<7.5?1.:clockTime<12.5?2.:3.;
        float st=shot==0.?.23:shot==1.?3.9:shot==2.?7.53:12.58;
        float label=smoothstep(st,st+.36,clockTime)*(1.-smoothstep(st+1.83,st+2.22,clockTime));
        vec2 pos=(uv-vec2(.054,.093))*vec2(3.,6.);
        pos.x+=.065*(1.-label);
        if(label>.0&&pos.x>0.&&pos.x<1.&&pos.y>0.&&pos.y<1.){
            vec2 paper=vec2(pos.x,(shot+pos.y)*.25);
            float ink=textureLod(captions,paper,.0).r;
            float shadow=textureLod(captions,paper,4.).r;
            col*=1.-shadow*label*.87;
            col=mix(col,vec3(1.,.905,.731),label*ink);
        }
    }
    // The camera continues its dolly under the end title.
    float dim=smoothstep(23.79,24.98,clockTime);
    float title=smoothstep(24.16,25.16,clockTime);
    float black=1.-smoothstep(27.15,27.98,clockTime);
    vec2 p=vec2(q.x,q.y*res.y/res.x)*vec2(1.,2.)*(1.58+.035*(clockTime-24.))+.5;
    float edge=1.-smoothstep(.49,.5,max(abs(p.x-.5),abs(p.y-.5)));
    float glyph=texture(titles,p).r*edge;
    float halo=(textureLod(titles,p,3.5).r*.36+textureLod(titles,p,5.).r*.53)*edge;
    float light=exp(-sq((p.x-.03-.39*(clockTime-24.55))*9.));
    vec3 ink=mix(vec3(.86,.58,.29),vec3(1.,.96,.81),sat(p.y+.25+light));
    vec3 night=mix(col,tonemap(textureLod(imageMap,uv,3.).rgb)*vec3(.086,.127,.22)+vec3(.003,.011,.03),dim);
    col=mix(night,ink,glyph*title)+vec3(1.,.54,.17)*halo*title*(.4+.6*light);
    col*=smoothstep(0.,.65,clockTime)*black;
#endif
    result=vec4(col,1.);
}
