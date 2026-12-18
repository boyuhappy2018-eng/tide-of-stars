in vec3 world;
out vec4 result;
void main(){
 if(clipped(world))discard;
 vec3 n=normalize(world-uSonar.xyz);
 float d=abs(dot(n,normalize(cam()-world)));
 float line=pow(abs(sin(world.z*2.)),30.);
 result=vec4(ice*(.014+.2*line+.86*pow(1.-d,3.))*contact(world),1.);
}
