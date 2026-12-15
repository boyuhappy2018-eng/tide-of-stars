layout(location=0) in vec4 xyzM;
layout(location=1) in vec4 nG;
uniform vec4 calf;
uniform vec4 gait;
out vec3 world;
out vec3 norm;
out vec3 local;
flat out int matId;
vec3 podRotation(vec3 v){
    v.yz=rot(gait.y)*v.yz;
    v.xz=rot(gait.z)*v.xz;
    v.xy=rot(gait.w)*v.xy;
    return v;
}
void main(){
    int m=int(round(xyzM.w*127.996));
    matId=m;
    vec3 v=xyzM.xyz*(m<=4?9.:1.5);
    vec3 n=nG.xyz;
    local=v;
    if(m<=4){
        float bend=smoothstep(1.15,7.5,-v.x);
        bool follower=calf.w>.0;
        float lean=follower?gait.y:bank;
        float stroke=follower?gait.x:sailing?helm.z:t*1.72;
        float sway=stroke+.39*v.x;
        float kick=bend*(1.+.42*smoothstep(7.,10.,stageTime)*(1.-smoothstep(10.,14.,stageTime)));
        v.z+=1.32*kick*sin(sway)+.075*sin(sway*1.17);
        v.y+=.36*bend*cos(sway*.73);
        if(sailing){
            v.y+=2.62*lean*bend;
            n.xy=rot(-.61*lean*sin(bend*PI))*n.xy;
        }
        n.xz=rot(.49*kick*cos(sway)-.29*sin(sway)*sin(bend*PI))*n.xz;
        float wing=smoothstep(1.67,4.8,abs(v.y))*(1.-smoothstep(2.9,4.6,-v.x));
        v.z+=wing*.97*sin(stroke*.7151+.21*v.x+1.42);
        n.yz=rot(.27*wing*sign(v.y)*sin(stroke*.7151+.21*v.x+1.42))*n.yz;
        if(follower){
            world=podRotation(v)*calf.w+calf.xyz;
            norm=podRotation(n);
        }else{
            world=whaleRot(v)+origin;
            norm=whaleRot(n);
        }
    }else{
        float group=round(nG.w*127.996);
        float angle=t*(group==1.?-.057:(group==2.?.083:.035));
        v.xz=rot(angle)*v.xz;n.xz=rot(angle)*n.xz;
        world=sun+v*(sailing?54.:14.5);norm=n;
    }
    gl_Position=project(world);
    if(m>=5&&abyss)gl_Position=vec4(2,2,2,1);
}
