uniform vec4 gates[4];
uniform vec4 gateSize;
out vec2 st;
flat out float alpha;
void main(){
    int j=gl_InstanceID;
    vec4 target=gates[j];
    float radius=abs(gateSize[j]);
    float u=float(gl_VertexID/2)/160.;
    float across=float(gl_VertexID%2)*2.-1.;
    vec3 horizontal=vec3(cos(target.w),-sin(target.w),0.);
    float a=TAU*u;
    vec3 offset=horizontal*cos(a)+vec3(0,0,sin(a));
    vec3 p=target.xyz+offset*(radius+across*1.55);
    st=vec2(u,across);
    alpha=(1.-smoothstep(112.,196.,length(target.xyz-eye)))/(1.+3.*float(j));
    if(gateSize[j]<0.)alpha=-alpha;
    gl_Position=project(p);
}
