in vec3 wp;
in vec2 coord;
flat in float layer;
in float opacity;
out vec4 result;
void main(){
    if(opacity<=0.||clipped(wp)||(layer<90.&&wp.z<0.))discard;
    vec3 c;
    if(layer<90.){
        vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
        vec3 v=normalize(cam()-wp);
        float fres=pow(1.-abs(dot(v,n)),2.);
        float l=coord.x*TAU;
        vec2 w=vec2(cos(l),sin(l));
        float strand=fbm(w*64.+5.*coord.y-t*.62);
        float f=fbm(vec2(coord.x*400.,coord.y*9.+t*.33));
        float mist=smoothstep(.35,.67,f+.23*strand-.25*coord.y);
        float foam=pow(sat(1.-coord.y),3.);
        vec3 colour=mix(vec3(.069,.49,.74),vec3(.47,.91,1.),strand);
        c=colour*(.087+.38*foam+.42*fres+.65*pow(strand,3.))*mist;
    }else{
        c=mix(vec3(.075,.38,.69),vec3(1.,.52,.14),step(.48,dice(layer).z))*(1.45+.74*sin(coord.x*52.-t*3.+layer));
    }
    result=vec4(c*opacity,0.);
}
