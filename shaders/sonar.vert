out vec3 world;
void main(){
 float a=float(gl_VertexID/2)*TAU/96.;
 float b=float(gl_InstanceID+gl_VertexID%2)*PI/48.;
 world=uSonar.xyz+uSonar.w*vec3(vec2(cos(a),sin(a))*sin(b),cos(b));
 gl_Position=project(world);
}
