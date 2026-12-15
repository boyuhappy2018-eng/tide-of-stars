out vec3 world;
out vec3 slope;
float vertical(vec2 p){

    float x=p.x/145.,y=(p.y-24.)/86.;
    vec2 q=p*.046;
    float n=0.,w=.57;
    for(int j=0;j<7;j++){
        float z=1.-abs(2.*noise(q)-1.);
        n+=z*w;w*=.52*mix(.71,1.12,z);q=M*q+14.;
    }
    float amp=smoothstep(.22,.87,abs(x)*2.1+.17*noise(q*.003));
    float shelf=smoothstep(0.,.19,y)*(.43+.55*y+.28*sq(sin(10.*y+.7*sin(x*15.))));
    float z=-3.+shelf*(4.3+15.3*amp)*(n*.98+.22);
    z*=.78+.47*noise(p*.025);
    return z;
}
void main(){
#ifdef BROWSER
    vec2 grid=vec2(float(gl_VertexID/2)/511.,float(gl_InstanceID+gl_VertexID%2)/96.);
#else
    vec2 grid=vec2(float(gl_VertexID/2)/1023.,float(gl_InstanceID+gl_VertexID%2)/190.);
#endif
    vec2 p=vec2((grid.x*2.-1.)*145.,24.+grid.y*86.);
    float z=vertical(p);
    slope=normalize(vec3(vertical(p-vec2(.23,0))-vertical(p+vec2(.23,0)),vertical(p-vec2(0,.23))-vertical(p+vec2(0,.23)),.46));
    world=vec3(p,z);
    gl_Position=project(world);
}
