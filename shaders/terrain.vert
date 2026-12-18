uniform sampler2D terrain;
uniform vec3 arch;
uniform int mode;
uniform vec3 patchGrid;
out vec3 world,norm;
void main(){
 if(mode==0){
   vec2 coord=vec2(gl_VertexID%65,gl_VertexID/65)*patchGrid.z+patchGrid.xy;
   vec4 fieldData=textureLod(terrain,coord/512.,0.);
   world=vec3((coord-256.)*4.+vec2(0.,550.),fieldData.x*384.-64.);
   norm=fieldData.yzw*2.-1.;
 }else{
   float a=float(gl_VertexID/2)*PI/80.;
   float b=float(gl_InstanceID+gl_VertexID%2)*TAU/24.;
   float radius=10.9+2.4*sin(5.*a+cos(b)*1.5)+2.*sin(b*3.+a*18.);
   vec3 radial=vec3(cos(a),0.,sin(a));
   norm=radial*cos(b)+vec3(0,sin(b),0);
   world=radial*42.+norm*radius;
   world.z=world.z*1.09-5.;
   world.xy=rot(arch.z)*world.xy+arch.xy;norm.xy=rot(arch.z)*norm.xy;
 }
 gl_Position=project(world);
}
