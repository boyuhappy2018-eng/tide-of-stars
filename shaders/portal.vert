uniform vec4 node;
uniform vec3 rightAxis,upAxis;
uniform float intensity;
out vec3 world;
out vec2 st;
flat out float alpha;
void main(){
 float angle=float(gl_VertexID/2)/144.;
 float across=float(gl_VertexID%2)*2.-1.;
 vec3 radial=cos(TAU*angle)*rightAxis+sin(TAU*angle)*upAxis;
 world=node.xyz+radial*(node.w+across*min(2.2,node.w*.24));
 st=vec2(angle,across);alpha=intensity;
 gl_Position=project(world);
}
