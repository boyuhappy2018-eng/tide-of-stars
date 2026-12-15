in vec3 world;
in vec3 slope;
out vec4 result;
void main(){
    if(world.z<0.)discard;
    vec3 n=normalize(cross(dFdx(world),dFdy(world)));
    if(n.z<0.) n*=-1.;
    n=normalize(mix(n,slope,.83));
    vec3 L=normalize(vec3(-world.x,.63*(50.-world.y),13.));
    float q=fbm(world.xy*1.5+world.z*2.);
    float snow=smoothstep(.49,.88,n.z+.28*q)*smoothstep(3.,13.,world.z+2.*q);
    vec3 albedo=mix(vec3(.008,.018,.04),vec3(.23,.345,.51),snow)*(.32+1.3*q);
    vec3 stone=albedo*(vec3(.18,.26,.39)+vec3(1.38,.78,.44)*pow(sat(dot(n,L)),2.));
    float fog=sat(1.-exp(-.011*max(0.,world.y-23.)-.52*exp(-world.z*.37)));
    vec3 air=mix(vec3(.022,.068,.151),vec3(.47,.197,.122),exp(-abs(world.x)*.039));
    vec3 alps=mix(stone,air,fog*(.68+.18*q));
    float wisp=fbm(world.xy*vec2(.073,.12)+vec2(.043*t,world.z*.57));
    float haze=pow(wisp,2.7)*exp(-.42*abs(world.z-2.));
    result=vec4(alps+air*.87*haze,1.);
}
