layout(location=0) in vec4 xyzM;
layout(location=1) in vec4 nG;
out vec3 world;
out vec3 norm;
out vec3 local;
flat out int matId;
void main(){
    int m=int(round(xyzM.w*127.996));
    matId=m;
    vec3 v=xyzM.xyz*(m<=4?9.:1.5);
    vec3 n=nG.xyz;
    local=v;
    if(m<=4){
        float bend=smoothstep(1.15,7.5,-v.x);
        float sway=t*1.72+.39*v.x;
        float kick=bend*(1.+.42*smoothstep(7.,10.,stageTime)*(1.-smoothstep(10.,14.,stageTime)));
        v.z+=1.32*kick*sin(sway)+.075*sin(sway*1.17);
        v.y+=.36*bend*cos(sway*.73);
        n.xz=rot(.49*kick*cos(sway)-.29*sin(sway)*sin(bend*PI))*n.xz;
        float wing=smoothstep(1.67,4.8,abs(v.y))*(1.-smoothstep(2.9,4.6,-v.x));
        v.z+=wing*.97*sin(t*1.23+.21*v.x+1.42);
        n.yz=rot(.27*wing*sign(v.y)*sin(t*1.23+.21*v.x+1.42))*n.yz;
        world=whaleRot(v)+origin;
        norm=whaleRot(n);
    }else{
        float group=round(nG.w*127.996);
        float angle=t*(group==1.?-.057:(group==2.?.083:.035));
        v.xz=rot(angle)*v.xz;n.xz=rot(angle)*n.xz;
        world=sun+v*14.5;norm=n;
    }
    gl_Position=project(world);
    if(m>=5&&abyss)gl_Position=vec4(2,2,2,1);
}
