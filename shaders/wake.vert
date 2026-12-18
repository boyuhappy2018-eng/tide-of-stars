uniform int startLayer;
out vec3 wp;
out vec2 coord;
flat out float layer;
out float opacity;
void main(){
    float u=float(gl_VertexID/2)/256.;
    float edge=float(gl_VertexID%2);
    float i=float(gl_InstanceID+startLayer);

    layer=i;
    vec3 seed=dice(i+989.);
    float age=uBreach.w;
    if(i<90.){
        // Time of launch runs along each continuously breaking sheet of water.
        float f=i/90.;
        float a=u*TAU;
        float a2=a+.079*sin(5.*a+.38*age)+.04*cos(2.*a+.4*age);
        float elapsed=f*1.9+edge*.029;
        float birth=age-elapsed;
        float seedTime=birth+uBreach.x*.44;
        vec2 wave=vec2(cos(a2),sin(a2));
        float spray=fbm(7.*wave+vec2(seedTime*.78,1.7*f));
        float spur=fbm(19.*wave+vec2(.59*seedTime,f));
        float v=1.4+2.6*spray+1.1*spur+7.8*pow(spray,4.);
        float height=elapsed*(v-2.55*elapsed);
        float radius=.57+min(1.,max(.0,birth)*1.6)+elapsed*(1.42+2.54*spur)+.34*spray;
        vec2 offset=uBreach.xy+vec2(sin(uBreach.z),cos(uBreach.z))*birth*.12*uVelocity.w;
        height*=.7+.038*uVelocity.w;
        wp=vec3(offset+rot(-uBreach.z)*(wave*radius*vec2(1.,1.3)),height);
        coord=vec2(u,elapsed);
        opacity=smoothstep(0.,.45,birth)*(1.-smoothstep(2.3,3.86,birth))*smoothstep(-.1,.09,height)*(1.-smoothstep(.82,1.77,elapsed));
    }else{
        // Constellations unspool from both flukes and dissolve into the atmosphere.
        float j=i-90.;
        float side=mod(j,2.)*2.-1.;
        float lag=u*4.6;
        float run=uWhaleMotion.x-.39*7.47;
        float a=4.*u+.8*sin(t*.48)+seed.y*2.85;
        float q=u*13.+.97*sin(t*.62+u*8.);
        float y=side*(1.66+seed.x*.63)+u*3.25*cos(a);
        vec3 p=vec3(-7.4-u*23.,y,1.31*sin(run-lag)+u*(sin(a+side)*3.2+2.1*seed.z)+.33*u*sin(q+seed.x*5.));
        wp=qRotate(uWhaleQuat,p)+origin;
        wp.z+=(edge-.5)*(.008+.029*seed.y)*(1.2+u);
        coord=vec2(u,edge);
        opacity=(1.-smoothstep(.21,.85,u))*(.27+.65*seed.z)*(.7+uWhaleMotion.w+uMood.y*.32)*smoothstep(0.,.084,u);
    }
    gl_Position=project(wp);
    if(i<90.&&age>6.)gl_Position=vec4(2,2,2,1);
}
