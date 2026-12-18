out vec3 waterPoint,waveNormal;
uniform vec2 grid;
void main(){
 float u=float(gl_VertexID/2)/grid.x;
 float v=float(gl_InstanceID+gl_VertexID%2)/grid.y;
 float a=TAU*u;
 // Logarithmic polar grid follows the eye, in metres. Only its sampling moves.
 float nearScale=2.+.13*abs(eye.z);
 float radius=nearScale*(exp(log(1.+uLimits.y/nearScale)*v)-1.);
 vec2 p=eye.xy+vec2(cos(a),sin(a))*radius;
 waterPoint=vec3(p,0.)+gerstner(p);
 vec3 side=vec3(.046,0.,0.),along=vec3(0.,.046,0.);
 waveNormal=normalize(cross(side+gerstner(p+side.xy)-gerstner(p),along+gerstner(p+along.xy)-gerstner(p)));
 gl_Position=project(waterPoint);
}
