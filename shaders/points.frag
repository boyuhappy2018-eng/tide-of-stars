in vec4 color;
out vec4 result;
void main(){
 vec2 p=gl_PointCoord-.5;
 float l=dot(p,p);
 float glow=.32*exp(-l*17.)+2.8*exp(-l*115.);
 result=vec4(color.rgb*color.a*glow,1.);
}
