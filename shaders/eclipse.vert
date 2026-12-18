out vec2 disk;
out vec3 world;
void main(){
 int i=gl_VertexID;
 disk=vec2(i%2,i/2)*2.-1.;
 disk*=1.02;
 float radius=.49*uAstrolabePos.w;
 world=sun+vec3(disk.x,.035,disk.y)*radius;
 gl_Position=project(world);
}
