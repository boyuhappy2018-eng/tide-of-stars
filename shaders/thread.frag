in vec3 world;
in vec2 st;
in vec4 color;
out vec4 result;
void main(){
 if(clipped(world))discard;
 float pulse=1.+.86*pow(.5+.5*sin(st.x*.34-t*3.8),6.);
 float d=abs(st.y);
 result=vec4(color.rgb*color.a*(.13*exp(-3.*d)+exp(-sq(d*4.)))*pulse,1.);
}
