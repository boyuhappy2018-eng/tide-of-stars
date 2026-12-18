in vec2 uv;
layout(location=0) out vec4 pigment;
layout(location=1) out vec4 detail;
void main(){
 vec2 p=uv*vec2(13.,8.);
 float m=fbm(p+fbm(p*1.5)*2.);
 float g=fbm(p*4.+3.*m);
 float pores=noise(p*79.);
 float pat=smoothstep(.34,.86,m+.38*g-.12);
 vec3 albedo=mix(vec3(.004,.016,.047),vec3(.038,.194,.264),pat);
 albedo+=vec3(.093,.203,.247)*smoothstep(.64,.89,g*.57+.38*pores+.22*m);
 float axis=abs(uv.y-.5);
 float veins=0.;
 for(int k=0;k<4;k++){
    float i=float(k),u=uv.x;
    float center=.034+.053*i+.024*sin(13.*u+2.5*i)+.014*cos(27.*u+i);
    float graph=(axis-center)*1000.;
    float x=fract(u*(19.+i*4.)+i*.23)-.5;
    float y=length(vec2(31.*x,graph));
    veins+=.56*exp(-sq(graph))+.96*exp(-sq(y*.52))+.17*exp(-.12*y);
 }
 float speck=smoothstep(.78,.91,noise(p*19.))*smoothstep(.42,.7,m);
 float drag=1.-abs(2.*fbm(p*.87+g*.13)-1.);
 float lum=sat(veins+speck+.24*pow(drag,19.))*smoothstep(.035,.13,uv.x)*(1.-smoothstep(.77,.94,uv.x));
 vec2 gradient=vec2(dFdx(g),dFdy(g))*.81+vec2(pores-.5,noise(p*65.)-.5)*.046;
 pigment=vec4(albedo*(.78+.39*pores),.32+.43*g);
 detail=vec4(.5+gradient,.59+.41*pat,lum);
}
