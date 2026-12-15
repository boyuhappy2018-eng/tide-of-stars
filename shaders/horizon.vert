out vec3 world;
out float height;
float ridges(vec2 q){
    float n=0.,w=.64;
    for(int j=0;j<5;j++){
        float z=1.-abs(2.*noise(q)-1.);
        n+=w*z;
        w*=.55*mix(.55,1.12,z);
        q=M*q+14.;
    }
    return n;
}
void main(){
    float ix=float(gl_VertexID/2),iy=float(gl_InstanceID+gl_VertexID%2);
    if(abyss){
        vec2 p=(vec2(ix,iy)-vec2(80.,64.)+floor(eye.xy))*1.;
        float reef=ridges(p*.086);
        height=reef*5.+6.6*noise(p*.034);
        world=vec3(p,-77.+height);
    }else{
        // The far islands live on two concentric shelves, with a valley due north.
        float a=ix*TAU/512.;
        float v=iy/32.;
        vec2 dir=vec2(sin(a),cos(a));
        vec2 p=dir*(158.+155.*v);
        vec2 q=p+eye.xy*.11;
        float amp=.32+.68*smoothstep(.18,.72,1.-dir.y+abs(dir.x));
        float shelf=smoothstep(.0,.33,v)*(1.-.25*sin(14.*v));
        height=-4.+shelf*(7.+amp*(8.+27.*noise(q*.023)))*(.11+ridges(q*.053));
        world=vec3(eye.xy+p,height);
    }
    gl_Position=project(world);
}
