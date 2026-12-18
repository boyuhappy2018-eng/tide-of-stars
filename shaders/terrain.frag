in vec3 world,norm;
out vec4 result;
void main(){
 if(clipped(world))discard;
 vec3 n=normalize(norm);
 vec3 d=world-cam();float dist=length(d);
 vec2 p=world.xy+world.z*vec2(.47,.86);
 float detail=.5*noise(p*.24)+.31*noise(p*.51)+.19*noise(p*1.1);
 vec3 color;
 if(world.z<0.){
   float lace=pow(1.-abs(2.*noise(p*.31+1.35*detail+.14*t)-1.),9.);
   float vein=smoothstep(.59,.81,detail);
   vec3 coral=mix(vec3(.015,.87,.87),vec3(1.,.126,.37),smoothstep(.45,.75,noise(p*.049)));
   color=vec3(.004,.047,.084)*(.47+n.z)*(.35+detail)+coral*vein*(.32+1.72*noise(p*1.21));
   color+=vec3(.023,.38,.52)*lace*detail*(.4+.65*n.z);
   color+=ice*caustic(world)*(.36+.64*sat(n.z));
   color+=ice*contact(world)*(1.+1.7*abs(sin(world.z*5.)));
   color=mix(color,vec3(.003,.027,.076),1.-exp(-.024*max(0.,dist-22.)));
 }else{
   float warm=pow(sat(dot(normalize(sun-cam()),normalize(d))),9.);
   float snow=smoothstep(.54,.92,n.z+.32*detail)*smoothstep(16.,74.,world.z+detail*14.);
   vec3 rock=mix(vec3(.016,.044,.083),vec3(.36,.48,.64),snow)*(.38+1.12*detail);
   color=rock*(vec3(.22,.36,.58)+vec3(1.42,.82,.45)*sq(sat(dot(n,normalize(sun-world)))));
   vec3 haze=mix(vec3(.041,.093,.189),vec3(.49,.188,.091),warm);
   float fog=1.-exp(-.0011*dist-.64*exp(-.11*world.z));
   color=mix(color,haze,fog*.93);
   color+=haze*.8*pow(noise(vec2(.017*p.x+.051*t,world.z*.27)),3.)*exp(-.099*abs(world.z-4.));
   color+=ice*caustic(world)*(.36+.64*sat(n.z));
   color+=ice*contact(world)*.45;
 }
 result=vec4(color,1);
}
