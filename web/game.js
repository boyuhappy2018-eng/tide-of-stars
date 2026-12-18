(()=>{var Ae=.008333333333333333,re=.25,ne=4e3,J=[0,1150,95,145],fe=28,ve=32,Ze=.6,$e=4.5,et=-56,Ue=170,Me=[[-112,505,0],[94,690,.36],[-185,888,-.37]],Ee=Math.PI*2;var I=(e,t=0,a=1)=>Math.max(t,Math.min(a,e)),X=(e,t,a)=>e+(t-e)*a,N=(e,t,a)=>{let o=I((a-e)/(t-e));return o*o*(3-2*o)},C=(e,t,a,o)=>X(t,e,Math.exp(-o*a)),Re=(e,t)=>Math.atan2(Math.sin(t-e),Math.cos(t-e)),B=(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],V=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],W=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Y=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],xe=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],De=e=>Math.hypot(e[0],e[1],e[2]),j=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]),Z=e=>Y(e,1/(De(e)||1)),se=(e,t,a)=>B(e,Y(V(t,e),a));function H(e,t=0,a=0){let o=(Math.PI/2-e)*.5,s=-t*.5,r=a*.5,{cos:n,sin:i}=Math;return[i(r)*n(s)*n(o)-n(r)*i(s)*i(o),n(r)*i(s)*n(o)+i(r)*n(s)*i(o),n(r)*n(s)*i(o)-i(r)*i(s)*n(o),n(r)*n(s)*n(o)+i(r)*i(s)*i(o)]}function q(e,t){let a=Y(xe(e,t),2);return B(B(t,Y(a,e[3])),xe(e,a))}function ie(e,t,a=.85,o=0){let[s,r,n]=V(t,e);return{pos:e,q:H(Math.atan2(s,r),Math.atan2(n,Math.hypot(s,r)),o),vfov:a}}function tt(e,t,a=new Float32Array(16)){for(let o=0;o<4;o++)for(let s=0;s<4;s++)a[o*4+s]=e[s]*t[o*4]+e[s+4]*t[o*4+1]+e[s+8]*t[o*4+2]+e[s+12]*t[o*4+3];return a}function ot({pos:e,q:t,vfov:a,tile:o},s){let r=q(t,[0,-1,0]),n=q(t,[0,0,1]),i=q(t,[-1,0,0]),c=[r[0],n[0],i[0],0,r[1],n[1],i[1],0,r[2],n[2],i[2],0,-W(r,e),-W(n,e),-W(i,e),1],p=[...r,0,...n,0,...i,0,...e,1],[d,m,b,x]=o||[1,1,0,0],y=m/Math.tan(a/2),f=y/s,A=(ne+re)/(re-ne),R=2*ne*re/(re-ne),z=[f,0,0,0,0,y,0,0,b,x,A,-1,0,0,R,0],h=[1/f,0,0,0,0,1/y,0,0,0,0,0,1/R,b/f,x/y,-1,A/R];return{view:c,proj:z,vp:tt(z,c),inverse:tt(p,h)}}function at(e,t,a){let o=e.createBuffer(1,e.sampleRate*3,e.sampleRate),s=o.getChannelData(0);for(let d=0;d<s.length;d++)s[d]=2*Math.random()-1;function r(d,m){let b=e.createBufferSource(),x=e.createBiquadFilter(),y=e.createGain(),f=e.createStereoPanner();return f.pan.value=m,b.buffer=o,b.loop=!0,x.type=d,x.Q.value=.63,y.gain.value=0,b.connect(x).connect(y).connect(f).connect(t),b.onended=()=>{b.disconnect(),x.disconnect(),y.disconnect(),f.disconnect()},b.start(0,1.3+m),{src:b,change(A,R){x.frequency.setTargetAtTime(A,e.currentTime,.094),y.gain.setTargetAtTime(R,e.currentTime,.088)}}}let n=r("lowpass",0),i=r("bandpass",.12),c=r("bandpass",-.82),p=r("bandpass",.82);return{update(d,m){let b=I(d.speed/38),x=d.bank;n.change(X(120,450,b),m*(.19+.36*b)),i.change(2350+740*d.skim,d.skim*(.055+.039*b)),c.change(290+770*b+135*x,(1-m)*(.036+.104*b)*(1-.43*x)),p.change(340+750*b-145*x,(1-m)*(.041+.113*b)*(1+.43*x))},event(d){let m=e.currentTime+.01;if(d==="stroke"&&a(t,72,m,.38,.049,"sine",37,.041),d==="plunge"||d==="breach"){a(t,116,m,1.64,.3,"sine",27,.018),a(t,62,m+.099,1.2,.21,"sine",36,.048);let b=e.createBufferSource(),x=e.createBiquadFilter(),y=e.createGain();if(b.buffer=o,x.type="lowpass",x.frequency.setValueAtTime(3900,m),x.frequency.exponentialRampToValueAtTime(195,m+1.72),y.gain.setValueAtTime(1e-4,m),y.gain.linearRampToValueAtTime(.26,m+.12),y.gain.exponentialRampToValueAtTime(1e-4,m+2),b.connect(x).connect(y).connect(t),b.onended=()=>{b.disconnect(),x.disconnect(),y.disconnect()},b.start(m),b.stop(m+2.1),d==="breach")for(let f=0;f<7;f++){let A=1700*.87**f;a(t,A,m+.17+f*f*.025,.31,.022,"sine",A*.73,.006)}}},dispose(){for(let d of[n,i,c,p])d.src.stop()}}}var Oe=[[0,7,12,15,19,24,27],[3,10,15,19,22,27,31],[5,12,17,22,24,29,34],[10,17,22,27,29,34,39]],K=e=>92.4986*2**(e/12);function Ao(e){let t=new Set;function a(n,i,c,p,d,m="sine",b=i,x=.012){let y=e.createOscillator(),f=e.createGain();y.type=m,y.frequency.setValueAtTime(i,c),b!==i&&y.frequency.exponentialRampToValueAtTime(b,c+p*.74),f.gain.setValueAtTime(1e-5,c),f.gain.exponentialRampToValueAtTime(Math.max(2e-5,d),c+x),f.gain.exponentialRampToValueAtTime(1e-5,c+p),y.connect(f).connect(n),t.add(y),y.onended=()=>{y.disconnect(),f.disconnect(),t.delete(y)},y.start(c),y.stop(c+p+.005)}let o=0,s=0;function r(n,i){let c=e.currentTime;c>o+.31&&(s=0);let p=Math.max(o,Math.ceil((c+.012)/.08)*.08);o=p+.08;let d=K(i[2+s++%5]+12);return a(n,d,p,1.5,.076),a(n,d*2.005,p,.67,.021),p}return{live:t,voice:a,chime:r,stop(){for(let n of t)n.stop()}}}function rt(e){let t=e.createGain(),a=e.createBiquadFilter(),o=e.createDynamicsCompressor();a.type="lowpass",a.Q.value=.42,t.gain.value=0,a.connect(o).connect(t).connect(e.destination);let[s,r,n,i]=Array.from({length:4},()=>{let h=e.createGain();return h.gain.value=0,h.connect(a),h}),{voice:c,chime:p,stop:d}=Ao(e),m=at(e,a,c),b=[-.71,.71].map(h=>{let v=e.createStereoPanner();return v.pan.value=h,v.connect(a),v}),x=Oe[0],y=0,f=0,A=0,R=0;function z(h){let v=e.currentTime+.012;if(m.event(h),["pearl","style","node","bloom"].includes(h)&&p(a,x),h==="sonar"&&(c(a,369,v,1.85,.14,"sine",739,.032),c(a,1108,v+.085,1.31,.06,"sine",917)),h==="sing")for(let[l,u]of[[0,1],[.62,1.25],[1.06,1.5]]){let E=u===1?a:b[u===1.25?0:1];c(E,138*u,v+l,3.1,.29,"sine",305*u,.53),c(E,277*u,v+l,2.77,.074,"triangle",619*u,.46)}if(h==="breach"||h==="ignite"||h==="finish"){R=v+4;for(let[l,u]of x.entries())c(a,K(u),v+.072*l,3.6,.082,"triangle",K(u),.124)}}return{event:z,update(h,v,l){let u=h.whale,E=e.currentTime,M=N(1.2,-1.2,h.camera.pos[2]),g=(_,w,F=.28)=>_.gain.setTargetAtTime(w,E,F),{settings:S,state:T}=l;if(g(t,!T.flying||S.muted?0:S.mix,.073),!T.flying)return;if(m.update(u,M),a.frequency.setTargetAtTime(16500-15050*M,E,.112),g(s,.54+.35*M),g(r,v.combo>=2?.83:N(14,22,u.speed)),g(n,v.act>=1?.73:N(15,38,u.pos[2])*.69,.64),g(i,Math.max(I((R-E)/2),v.act===2?.4+h.climax*.46:0)),E>=f){x=Oe[y++%Oe.length],f=E+4.8;for(let[_,w]of x.slice(0,4).entries()){c(s,K(w-12),E,8,.22/(1+_*.49),"sine",K(w-12)*1.003,1.72);for(let F of[.996,1.004])c(n,K(w+12)*F,E+.18*_,6.7,.044,"triangle",K(w+12),1.67)}}let k=Math.floor(u.phase*2/Math.PI);A!==k&&(A=k,c(r,K(x[2+k%5]+12),E,.97,.052),k%2===0&&c(i,K(x[k/2%4]),E,1.92,.092,"sawtooth",K(x[k/2%4])*1.004,.24))},dispose(){d(),m.dispose();for(let h of[s,r,n,i,a,t,o,...b])h.disconnect()}}}async function be(e){if(e==="sculpture_v2.bin"&&typeof DecompressionStream=="function"){let a=await fetch(new URL("./web/sculpture.tos",document.baseURI));if(a.ok)return new Response(a.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()}let t=await fetch(new URL("./assets/"+e,document.baseURI));if(!t.ok)throw new Error(e+" "+t.status);return t.arrayBuffer()}function nt(e,t){let a=e.getParameter(e.MAX_TEXTURE_SIZE),o=e.getParameter(e.MAX_RENDERBUFFER_SIZE),s=e.getParameter(e.MAX_VIEWPORT_DIMS),r=p=>Array.from(e.getInternalformatParameter(e.RENDERBUFFER,p,e.SAMPLES)),n=e.getParameter(e.MAX_SAMPLES),i=r(e.DEPTH_COMPONENT24),c=r(t).filter(p=>p>1&&p<=n&&i.includes(p)).sort((p,d)=>p-d);return{maxTex:a,maxRB:o,maxSamples:n,samples:c,limit:Math.min(a,o,...s)}}var te=()=>[Math.round(innerWidth*devicePixelRatio),Math.round(innerHeight*devicePixelRatio)];function Le([e,t],a){return a.limit/Math.max(e,t)}function st(e,t,a,o){let s=e==="cinema",r=s||e==="ultra";return{atlas:Math.min(t.limit,o||(r?4096:e==="low"?1024:2048)),reflection:r?1:e==="low"?.5:.71,samples:a==="max"||a==null&&s?t.samples.at(-1)||0:t.samples.includes(+a)?+a:r&&a==null&&t.samples.at(-1)||0}}function it(){let e=0,t=0,a=1,o="";return(s,r,n,i)=>{let c=te(),p=Le(c,i);if(r!==o&&(a=1,e=0,t=0,o=r),r==="auto"&&(e+=s,t++,e>1.6)){let m=t/e;m<51?a*=Math.sqrt(m/58):m>58&&a<1&&(a=Math.min(1,a*1.075)),a=Math.max(.75/devicePixelRatio,a),e=t=0}let d=Math.min(p,n*a);return[...c.map(m=>Math.round(m*d)),r]}}var ye=new Uint8Array(256*256*4),Be=417;for(let e=0;e<ye.length;e++)Be=Math.imul(1664525,Be)+1013904223>>>0,ye[e]=Be>>>24;function Te(e,t){return ye[((e&255)+256*(t&255))*4]/255}function ke(e,t){let a=Math.floor(e),o=Math.floor(t),s=N(0,1,e-a),r=N(0,1,t-o);return X(X(Te(a,o),Te(a+1,o),s),X(Te(a,o+1),Te(a+1,o+1),s),r)}function Mo(e,t){let a=.015*e,o=.015*t,s=0,r=.71;for(let c=0;c<6;c++){let p=1-Math.abs(ke(a,o)*2-1);s+=r*p*p,r*=.53;let d=a;a=1.6*a-1.2*o+14.52,o=1.2*d+1.6*o+14.52}let n=Math.max((Math.abs(e)-56*Math.sin(.012*t)-51*ke(.011*e,.011*t))*.95,(Math.abs(t-550)-485)*N(15,305,Math.abs(e))),i=Math.sin(.035*e+.85*Math.sin(.019*t));return X(-54+(.45+.55*i*i)*(12*s+9*ke(.026*e,.026*t)),18+(58+132*ke(.006*e,.006*t))*s,N(231,365,n))}var Ce=new Map;function ue(e,t){let a=e+t*1024;if(!Ce.has(a)){let o=0;for(let s of[-2,2])for(let r of[-2,2])o+=.25*Mo(e*4+s,t*4+550+r);Ce.set(a,o)}return Ce.get(a)}function $(e,t){let a=Math.floor(e/4),o=Math.floor((t-550)/4),s=e/4-a,r=(t-550)/4-o,n=s+r<=1?ue(a,o)*(1-s-r)+s*ue(a+1,o)+r*ue(a,o+1):ue(a+1,o+1)*(s+r-1)+(1-s)*ue(a,o+1)+(1-r)*ue(a+1,o);return Math.max(et,n)}function lt(e){e[0]=I(e[0],-775,775),e[1]=I(e[1],-395,1480);for(let[t,a,o]of Me){let s=e[0]-t,r=e[1]-a;if(Math.abs(s)>65||Math.abs(r)>65||e[2]<-9)continue;let n=Math.cos(o),i=Math.sin(o),c=s*n+r*i,p=-s*i+r*n,d=(e[2]+5)/1.09,m=42/(Math.hypot(c,d)||1),b=Math.hypot(c*(1-m),p,d*(1-m));if(b>0&&b<16){let x=16/b-1;e[0]+=x*(n*c*(1-m)-i*p),e[1]+=x*(i*c*(1-m)+n*p),e[2]+=x*d*(1-m)*1.09}}}var ct=[[.8,.6,22,.29,1.62],[-.6,.8,13,.176,2.18],[.28,-.96,6.8,.091,2.9],[-.96,-.28,3.45,.052,3.74],[.6,.8,1.75,.025,5.73]];function Ne(e,t,a){let o=0,s=0,r=0;for(let[n,i,c,p,d]of ct){let m=.44*p*Math.cos(Math.PI*2/c*(e*n+t*i)-d*a);o+=n*m,s+=i*m}for(let[n,i,c,p,d]of ct)r+=p*Math.sin(Math.PI*2/c*((e-o)*n+(t-s)*i)-d*a);return r}var ft=`layout(std140) uniform FrameUBO {
 mat4 uView,uProj,uViewProj,uInvViewProj;
 vec4 uCamPos,uTime,uResolution,uRealm,uAstrolabePos,uAstrolabeRot,uTile;
};
layout(std140) uniform PlayerUBO {
 vec4 uWhalePos,uWhaleQuat,uWhaleMotion,uSonar,uBreach,uFeedback;
};
layout(std140) uniform WorldUBO {
 vec4 uCalfA,uCalfB;
 vec4 uLimits,uBurst,uFocus,uAwake,uVelocity,uMood;
};
uniform sampler2D noiseMap;
uniform float mirror;
uniform float uClip;
#define eye (uCamPos.xyz)
#define res (uResolution.xy)
#define sun (uAstrolabePos.xyz)
#define t (uTime.x)
#define origin (uWhalePos.xyz)
vec3 cycleSpace(vec3 anchor,vec3 rangeBox){
    return mod(anchor-eye+.5*rangeBox,rangeBox)-.5*rangeBox+eye;
}
const vec3 gold=vec3(1.,.48,.134);
const vec3 ice=vec3(.165,.69,1.);
const float PI=3.141592654;
const float TAU=6.283185307;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float hash(float p){
    vec3 q=fract(vec3(p)*vec3(.1031,.11369,.13787));
    q+=dot(q,q.yzx+19.19);
    return fract((q.x+q.y)*q.z);
}
vec3 dice(float i){
    return texelFetch(noiseMap,ivec2(int(i)%256,(int(i)/256)%256),0).rgb;
}
float noise(vec2 p){
    vec2 f=fract(p);f=f*f*(3.-2.*f);
    return textureLod(noiseMap,(floor(p)+f+.5)/256.,0.).r;
}
float field(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec2 uv=i.xy+vec2(37,17)*i.z+f.xy+.5;
    return mix(textureLod(noiseMap,uv/256.,0.).r,textureLod(noiseMap,(uv+vec2(37,17))/256.,0.).r,f.z);
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
const mat2 M=mat2(1.6,1.2,-1.2,1.6);
float fbm(vec2 p){
    float z=0.,w=.51;
    for(int j=0;j<6;j++){z+=w*noise(p);p=M*p+3.41;w*=.5;}
    return z;
}
float f3(vec3 p){
    float z=0.,w=.52;
    for(int j=0;j<5;j++){z+=w*field(p);p=p.yzx*2.035+1.23;w*=.51;}
    return z;
}
vec3 qRotate(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 cam(){return eye*vec3(1,1,mirror);}
vec4 project(vec3 p){p.z*=mirror;return uViewProj*vec4(p,1.);}
vec3 ray(vec2 uv){
 vec2 xy=(2.*uv-1.+uTile.zw)/vec2(uProj[0][0],uProj[1][1]);
 return normalize(vec3(xy,-1.)*mat3(uView))*vec3(1,1,mirror);
}
// Same Gerstner displacement in the water mesh and the object clip equation.
void swell(inout vec3 offset,vec2 p,vec2 dir,float waveLength,float amplitude,float speed){
 float k=TAU/waveLength,phase=k*dot(dir,p)-speed*t;
 offset+=amplitude*vec3(.44*dir*cos(phase),sin(phase));
}
vec3 gerstner(vec2 p){
 vec3 o=vec3(0.);
 swell(o,p,vec2(.8,.6),22.,.29,1.62);
 swell(o,p,vec2(-.6,.8),13.,.176,2.18);
 swell(o,p,vec2(.28,-.96),6.8,.091,2.9);
 swell(o,p,vec2(-.96,-.28),3.45,.052,3.74);
 swell(o,p,vec2(.6,.8),1.75,.025,5.73);
 return o;
}
float surfaceAt(vec2 p){return gerstner(p-gerstner(p).xy).z;}
bool clipped(vec3 p){
 return uClip!=0.&&uClip*(p.z-(abs(p.z)<.82?surfaceAt(p.xy):0.))<-.036;
}
float caustic(vec3 p){
 if(p.z>.7)return 0.;
 vec2 q=(p.xy-p.z*vec2(.23,.38))*.31;
 q+=vec2(sin(q.y+.37*t),cos(q.x-.64*t))*.57;
 float a=noise(q+vec2(.25,-.14)*t),b=noise(rot(.89)*q*1.4+.24*t);
 float line=pow(sat(1.-abs(a+b-1.)),18.);
 return line*(.24+.62*b)*exp(.024*min(0.,p.z));
}
float scatterSSS(vec3 n,vec3 v,vec3 l,float thickness){
 float wrap=sat(.42-.58*dot(n,l));
 float back=pow(sat(dot(v,-normalize(l+n*.23))),3.);
 return exp(-2.85*thickness)*wrap*(.38+2.62*back);
}
float contact(vec3 p){
 if(uSonar.w<=0.)return 0.;
 float d=length(p-uSonar.xyz);
 return exp(-sq((d-uSonar.w)*.76))*(1.-smoothstep(.79,1.,uSonar.w/uLimits.z))*step(d,uLimits.z);
}
float blaze(){return .29+.075*sin(.51*t)+.54*uFeedback.x+.94*uFocus.z;}
float viewZ(float z){return uLimits.x*uLimits.y/(uLimits.y-z*(uLimits.y-uLimits.x));}
`;var ut=`out vec2 uv;
void main(){
 uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 gl_Position=vec4(uv*2.-1.,1.,1.);
}
`;function pt(e){let t=e.getContext("webgl2",{antialias:!1,depth:!1,alpha:!1,stencil:!1,powerPreference:"high-performance"});if(!t)throw Error("\u8BF7\u5F00\u542F WebGL 2 \u786C\u4EF6\u52A0\u901F");let a=!!t.getExtension("EXT_color_buffer_float")||!!t.getExtension("EXT_color_buffer_half_float"),o=a?t.RGBA16F:t.RGBA8,s=new Map,r=[];function n(f,A){if(s.has(A))return s.get(A);let R=t.createShader(f);return t.shaderSource(R,`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`+ft+`
`+A),t.compileShader(R),s.set(A,R),R}function i(f,A){let R=t.createProgram();t.attachShader(R,n(t.VERTEX_SHADER,f||ut)),t.attachShader(R,n(t.FRAGMENT_SHADER,A)),t.linkProgram(R);let z=new Map,h=l=>(z.has(l)||z.set(l,t.getUniformLocation(R,l)),z.get(l));function v(l=1,u=0){return t.useProgram(R),t.uniform1f(h("mirror"),l),t.uniform1f(h("uClip"),u),h}return r.push(R),{use:v,at:h,id:R}}function c(){for(let[f,A]of s){if(!t.getShaderParameter(A,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(A)+f.slice(0,150));t.deleteShader(A)}for(let f of r){if(!t.getProgramParameter(f,t.LINK_STATUS))throw Error(t.getProgramInfoLog(f));for(let[A,R]of["FrameUBO","PlayerUBO","WorldUBO"].entries()){let z=t.getUniformBlockIndex(f,R);z!==t.INVALID_INDEX&&t.uniformBlockBinding(f,z,A)}}s.clear(),r.length=0}function p(f,A){t.activeTexture(t.TEXTURE0+f),t.bindTexture(t.TEXTURE_2D,A)}function d(f,A,R,z){p(R,z),t.uniform1i(f(A),R)}function m(f,A,R=o,z=1,h=!1){let v=t.createTexture();p(12,v),t.texStorage2D(t.TEXTURE_2D,z,R,f,A);for(let[l,u]of[[t.TEXTURE_MAG_FILTER,h?t.NEAREST:t.LINEAR],[t.TEXTURE_MIN_FILTER,h?t.NEAREST:z>1?t.LINEAR_MIPMAP_LINEAR:t.LINEAR],[t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE],[t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE]])t.texParameteri(t.TEXTURE_2D,l,u);return v}function b(f,A,R=!1,z=o,h=0){f=Math.max(1,f|0),A=Math.max(1,A|0);let v=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,v);let l=[];function u(g,S,T){if(h){let _=t.createRenderbuffer();return t.bindRenderbuffer(t.RENDERBUFFER,_),t.renderbufferStorageMultisample(t.RENDERBUFFER,h,S,f,A),t.framebufferRenderbuffer(t.FRAMEBUFFER,g,t.RENDERBUFFER,_),l.push(()=>t.deleteRenderbuffer(_)),null}let k=m(f,A,S,1,T);return t.framebufferTexture2D(t.FRAMEBUFFER,g,t.TEXTURE_2D,k,0),l.push(()=>t.deleteTexture(k)),k}let E=u(t.COLOR_ATTACHMENT0,z,!1),M=R?u(t.DEPTH_ATTACHMENT,t.DEPTH_COMPONENT24,!0):null;if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error("Framebuffer "+f+" \xD7 "+A+" incomplete");return{fb:v,w:f,h:A,color:E,z:M,begin(){t.bindFramebuffer(t.FRAMEBUFFER,v),t.viewport(0,0,f,A)},release(){for(let g of l)g();t.deleteFramebuffer(v)}}}let x=m(256,256,t.RGBA8);t.texSubImage2D(t.TEXTURE_2D,0,0,0,256,256,t.RGBA,t.UNSIGNED_BYTE,ye);for(let f of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,f,t.REPEAT);return p(0,x),t.depthFunc(t.LEQUAL),{gl:t,format:o,hdr:a,pass:i,link:c,bind:p,sample:d,image:m,target:b,full:()=>t.drawArrays(t.TRIANGLES,0,3)}}function dt(e){function t(r,n){let i=e.createBuffer(),c=new Float32Array(n);return e.bindBuffer(e.UNIFORM_BUFFER,i),e.bufferData(e.UNIFORM_BUFFER,c.byteLength,e.DYNAMIC_DRAW),e.bindBufferBase(e.UNIFORM_BUFFER,r,i),{data:c,send(){e.bindBuffer(e.UNIFORM_BUFFER,i),e.bufferSubData(e.UNIFORM_BUFFER,0,c)}}}let a=t(0,92),o=t(1,24),s=t(2,32);return(r,n,i)=>{let{camera:c,whale:p}=r,d=ot(c,n/i),m=a.data;return m.set(d.view),m.set(d.proj,16),m.set(d.vp,32),m.set(d.inverse,48),m.set([...c.pos,c.vfov,r.time,r.wall??r.time,r.dt||0,r.timeScale??1,n,i,1/n,1/i,N(1.2,-1.2,c.pos[2]),N(1.2,-1.2,p.pos[2]),r.palette||0,r.exposure||0,...r.dial||J,...r.rings,...c.tile||[1,1,0,0]],64),o.data.set([...p.pos,p.speed,...p.q,p.phase,p.bend,p.flex,p.boost,...r.sonar,...r.breach,r.flash||0,r.skim||0,(r.combo||0)/8,+!!c.first]),s.data.set([.12,.95,1,1,1,.47,.076,1,re,ne,fe,ve,...r.burst,r.focus||20,r.dof||0,r.climax||0,r.charge||0,...r.awake,...p.velocity||[0,0,0],r.breachSpeed||0,r.rollSpark||0,r.podBonus||0,r.ignition||0,r.cover?1:0]),a.send(),o.send(),s.send(),d.vp}}var mt=`in vec2 uv;
out vec4 result;
uniform sampler2D heights;
uniform int bakeNormals;
void main(){
 vec2 p=(uv-.5)*2048.+vec2(0,550);
 if(bakeNormals==1){
   vec2 e=vec2(1./float(textureSize(heights,0).x),0);
   vec3 n=normalize(vec3(texture(heights,uv-e.xy).r-texture(heights,uv+e.xy).r,
     texture(heights,uv-e.yx).r-texture(heights,uv+e.yx).r,4096.*e.x/384.));
   result=vec4(texture(heights,uv).r,.5+.5*n);return;
 }
 vec2 q=p*.015;float ridge=0.,amp=.71;
 for(int j=0;j<6;j++){float a=1.-abs(noise(q)*2.-1.);ridge+=a*a*amp;q=M*q+14.52;amp*=.53;}
 float peak=abs(p.x)-56.*sin(.012*p.y)-51.*noise(.011*p);
 float border=max(peak*.95,(abs(p.y-550.)-485.)*smoothstep(15.,305.,abs(p.x)));
 float coast=smoothstep(231.,365.,border);
 float canyon=sin(.035*p.x+.85*sin(.019*p.y));
 float bed=-54.+(.45+.55*canyon*canyon)*(12.*ridge+9.*noise(p*.026));
 float h=mix(bed,18.+(58.+132.*noise(.006*p))*ridge,coast);
 result=vec4((h+64.)/384.,0,0,1);
}
`;var ht=`uniform sampler2D terrain;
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
`;var vt=`in vec3 world,norm;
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
`;function xt(e){let{gl:t,pass:a,sample:o,full:s,target:r}=e,n=a(null,mt),i=a(ht,vt),c=[];for(let b=0;b<64;b++)for(let x=0;x<64;x++){let y=b*65+x;c.push(y,y+1,y+65,y+1,y+66,y+65)}let p=t.createVertexArray();t.bindVertexArray(p),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ELEMENT_ARRAY_BUFFER,new Uint16Array(c),t.STATIC_DRAW),t.bindVertexArray(null);let d,m;return{bake(b){d?.release(),m=Math.max(1,Math.round(b/2048));let x=r(b,b);d=r(b,b),x.begin();let y=n.use();t.uniform1i(y("bakeNormals"),0),s(),d.begin(),t.uniform1i(y("bakeNormals"),1),o(y,"heights",5,x.color),s(),x.release()},draw(b,x,y){let f=i.use(b,x);o(f,"terrain",4,d.color),t.uniform1i(f("mode"),0),t.bindVertexArray(p);let A=q(y.q,[1,0,0]);for(let R=0;R<8;R++)for(let z=0;z<8;z++){let h=(z-3.5)*256-y.pos[0],v=(R-3.5)*256+550-y.pos[1];if(x<0&&h*h+v*v>465**2||h*A[0]+v*A[1]<-188-110*Math.abs(A[2])&&b>0)continue;let l=m;for(let u=0;u<l;u++)for(let E=0;E<l;E++)t.uniform3f(f("patchGrid"),(z+u/l)*64,(R+E/l)*64,1/l),t.drawElements(t.TRIANGLES,c.length,t.UNSIGNED_SHORT,0)}t.bindVertexArray(null),t.disable(t.CULL_FACE),t.uniform1i(f("mode"),1);for(let R of Me)t.uniform3fv(f("arch"),R),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,162,24)}}}var bt=`in vec2 uv;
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
`;function yt(e,t){let a=new DataView(t);if(a.getUint32(0)!==1414484786)throw new Error("Invalid TOS2 file");let o=a.getUint32(4,!0),{stride:s,parts:r}=JSON.parse(new TextDecoder().decode(new Uint8Array(t,8,o))),n=new Map;for(let i of r){let c=e.createVertexArray();e.bindVertexArray(c);let p=i.offset+8+o;e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Uint8Array(t,p,i.vertices*s),e.STATIC_DRAW),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint32Array(t,p+i.vertices*s,i.count),e.STATIC_DRAW);for(let[d,m,b,x,y]of[[0,3,e.FLOAT,0,!1],[1,3,e.UNSIGNED_BYTE,12,!1],[2,3,e.BYTE,16,!0],[3,2,e.UNSIGNED_SHORT,20,!0],[4,4,e.BYTE,24,!0]])e.enableVertexAttribArray(d),e.vertexAttribPointer(d,m,b,y,s,x);n.set(i.name+i.lod,{...i,vao:c})}return e.bindVertexArray(null),(i,c,p)=>{let d=n.get(i+c);e.bindVertexArray(d.vao),e.uniform1f(p,d.scale),e.drawElements(e.TRIANGLES,d.count,e.UNSIGNED_INT,0),e.bindVertexArray(null)}}function gt(e){let{gl:t,image:a,pass:o,bind:s,full:r}=e,n=o(null,bt);return i=>{let c=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,c);let p=[0,1].map(d=>{let m=a(i,i,t.RGBA8,1+Math.floor(Math.log2(i)));return t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+d,t.TEXTURE_2D,m,0),m});t.drawBuffers([t.COLOR_ATTACHMENT0,t.COLOR_ATTACHMENT1]),t.viewport(0,0,i,i),n.use(),r(),t.bindFramebuffer(t.FRAMEBUFFER,null),t.deleteFramebuffer(c);for(let d of p)s(12,d),t.generateMipmap(t.TEXTURE_2D);return p}}var wt=`in vec2 uv;
out vec4 result;
uniform sampler2D source;
uniform vec2 outputSize;
void main(){
 vec2 span=res/outputSize;
 if(max(span.x,span.y)<=1.001){result=vec4(texture(source,uv).rgb,1.);return;}
 // Exact pixel-box integration, including non-integer SSAA and edge pixels.
 vec2 lo=(gl_FragCoord.xy-.5)*span,hi=lo+span;
 vec3 sum=vec3(0.);
 for(int j=int(floor(lo.y));j<int(ceil(hi.y));j++){
   for(int i=int(floor(lo.x));i<int(ceil(hi.x));i++){
     vec2 a=vec2(i,j),w=max(vec2(0.),min(hi,a+1.)-max(lo,a));
     sum+=texelFetch(source,ivec2(i,j),0).rgb*w.x*w.y;
   }
 }
 result=vec4(sum/(span.x*span.y),1.);
}
`;var At=`in vec2 uv;
out vec4 result;
uniform sampler2D depthMap;
uniform int steps;
void main(){
 vec3 d=ray(uv);
 float depth=viewZ(texture(depthMap,uv).x)/max(.001,-(mat3(uView)*d).z);
 float distanceToSurface=d.z>0.?max(.1,-eye.z)/d.z:uLimits.y;
 float len=min(102.,min(depth,distanceToSurface));
 float stepLen=len/float(steps);
 float seed=texelFetch(noiseMap,ivec2(gl_FragCoord.xy)%256,0).x;
 float light=0.;
 for(int i=0;i<steps;i++){
   float at=(float(i)+seed)*stepLen;
   vec3 p=eye+d*at;
   vec2 q=(p.xy-p.z*vec2(.23,.38))*.15;
   float beam=noise(q+vec2(.054,.11)*t)+.42*noise(q*2.4-.13*t);
   light+=pow(sat(beam-.21),5.)*exp(-.024*at+.021*p.z)*stepLen;
 }
 float phase=pow(sat(dot(d,normalize(vec3(.23,.38,1.)))),6.);
 result=vec4(vec3(.046,.54,.67)*light*(.024+.109*phase)*uRealm.x,1.);
}
`;var Mt=`in vec2 uv;
out vec4 result;
uniform sampler2D source,base;
uniform int mode;
vec3 karis(vec3 c){return c/(1.+max(c.r,max(c.g,c.b))*.091);}
vec3 tap(vec2 d){vec3 c=texture(source,uv+d).rgb;return mode==0?karis(c):c;}
void main(){
 vec2 e=.5/vec2(textureSize(source,0));
 vec3 c=tap(e)+tap(-e)+tap(vec2(e.x,-e.y))+tap(vec2(-e.x,e.y));
 if(mode==2){
   c=c*2.+tap(vec2(0.,2.*e.y))+tap(vec2(0.,-2.*e.y))+tap(vec2(2.*e.x,0.))+tap(vec2(-2.*e.x,0.));
   c=texture(base,uv).rgb+.83*c/12.;
 }else{
   c=(4.*tap(vec2(0.))+c)*.125;
   if(mode==0){
     float l=max(c.r,max(c.b,c.g)),k=clamp(l-1.1+.5,0.,1.);
     c*=max(l-1.1,.5*k*k)/max(l,.0001);
   }
 }
 result=vec4(c,1.);
}
`;var Et=`in vec2 uv;
out vec4 result;
uniform sampler2D source,bloom,depthMap,shafts;
uniform int cinema;
vec3 aces(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
void main(){
 vec2 v=uv;
 vec2 screenUV=.5+.5*(2.*uv-1.+uTile.zw)/uTile.xy;
 float age=uBreach.w;
 float droplets=(1.-uMood.w)*(1.-smoothstep(.15,2.6,age));
 float sparkle=0.;
 if(droplets>0.){
   vec2 p=screenUV*vec2(29.,29.*res.y*uTile.y/(res.x*uTile.x));p.y+=age*age*.63;
   vec3 seed=texture(noiseMap,(floor(p)+.5)/256.).rgb;
   vec2 delta=fract(p)-.22-.56*seed.xy;
   float r=length(delta);
   float bead=step(.75,seed.z)*(1.-smoothstep(.025,.118*seed.z,r))*droplets;
   v+=delta*.21*bead*uTile.xy;
   sparkle=bead*pow(sat(.57+delta.y*6.),5.);
 }
 vec3 col=texture(source,v).rgb;
 if(uFocus.y>.01){
   float z=viewZ(texture(depthMap,v).x);
   float blur=uFocus.y*min(1.,abs(uFocus.x-z)/max(1.,z))*res.y*uTile.y*.016;
   vec2 offset=vec2(1.,0.);
   float weight=1.;
   int taps=cinema==1?64:24;
   for(int i=0;i<taps;i++){
     offset=rot(2.4)*offset;
     vec2 q=v+offset*sqrt((float(i)+.5)/float(taps))*blur/res;
     vec3 bokeh=texture(source,q).rgb;
     float highlight=1.+dot(bokeh,vec3(.24,.52,.24))*.42;
     col+=bokeh*highlight;weight+=highlight;
   }
   col/=weight;
 }
 if(uRealm.x>0.)col+=texture(shafts,v).rgb;
 col+=.23*texture(bloom,v).rgb+sparkle+uFeedback.x*vec3(.12,.21,.29);
 col=mix(col,col*vec3(1.45,.63,1.31)+col.b*vec3(.112,0.,.026),sat(-uRealm.z));
 col=mix(col,col*vec3(1.52,.97,.63)+col.b*vec3(.26,.042,0.),sat(uRealm.z));
 col*=mix(1.,.84,uRealm.x)*exp2(uRealm.w)*(1.-.77*dot(screenUV-.5,screenUV-.5));
 col=pow(aces(col*.91),vec3(.4545));
 col+=(texelFetch(noiseMap,ivec2(gl_FragCoord.xy)%256,0).r-.5)/180.;
 result=vec4(col,dot(col,vec3(.299,.587,.114)));
}
`;var Rt=`in vec2 uv;
out vec4 result;
uniform sampler2D source;
float lum(vec2 p){return texture(source,p).a;}
void main(){
 vec2 dx=vec2(1./res.x,0.),dy=vec2(0.,1./res.y);
 vec4 center=texture(source,uv);
 float m=center.a,n=lum(uv+dy),s=lum(uv-dy),e=lum(uv+dx),w=lum(uv-dx);
 float lo=min(m,min(min(n,s),min(e,w))),hi=max(m,max(max(n,s),max(e,w)));
 float range=hi-lo;
 if(range<max(.045,hi*.135)){result=vec4(center.rgb,1.);return;}
 float ne=lum(uv+dx+dy),nw=lum(uv-dx+dy),se=lum(uv+dx-dy),sw=lum(uv-dx-dy);
 float H=abs(nw+sw-2.*w)+2.*abs(n+s-2.*m)+abs(ne+se-2.*e);
 float V=abs(nw+ne-2.*n)+2.*abs(w+e-2.*m)+abs(sw+se-2.*s);
 bool horiz=H>=V;
 vec2 normal=horiz?dy:dx,tangent=horiz?dx:dy;
 float a=horiz?n:e,b=horiz?s:w;
 if(abs(a-m)<abs(b-m)){normal=-normal;a=b;}
 float mean=(m+a)*.5,cut=abs(m-a)*.25;
 vec2 line=uv+.5*normal;
 float da=1.,db=1.,l1=0.,l2=0.;
 for(int i=0;i<6;i++){
   if(abs(l1)<cut){l1=lum(line-tangent*da)-mean;if(abs(l1)<cut)da+=i<2?1.5:3.;}
   if(abs(l2)<cut){l2=lum(line+tangent*db)-mean;if(abs(l2)<cut)db+=i<2?1.5:3.;}
 }
 float edge=((da<db?l1:l2)*(m-mean)<0.)?.5-min(da,db)/(da+db):0.;
 float subpixel=abs((2.*(n+s+w+e)+nw+ne+sw+se)/12.-m)/range;
 result=vec4(texture(source,uv+normal*max(edge,.72*sq(smoothstep(0.,1.,subpixel)))).rgb,1.);
}
`;function Tt({gl:e,format:t,pass:a,sample:o,full:s,target:r}){let n=a(null,Mt),i=a(null,Et),c=a(null,Rt),p=a(null,wt),d=a(null,At),m,b,x,y,f,A=[],R=[],z=[];function h(...l){let u=r(...l);return z.push(u),u}function v(l,u,E,M){u.begin();let g=n.use();e.uniform1i(g("mode"),E),o(g,"source",1,l.color),o(g,"base",2,(M||l).color),s()}return{resize(l,u,{samples:E,reflection:M}){for(let g of z)g.release();z=[],A=[],R=[],b=h(l,u,!0),m=E?h(l,u,!0,t,E):b,x=h(l,u,!1,e.RGBA8),f=E?x:h(l,u,!1,e.RGBA8),y=h(l*M,u*M);for(let g=1;g<=5;g++)A.push(h(l>>g,u>>g)),g<5&&R.push(h(l>>g,u>>g))},get scene(){return m},present(l){let{w:u,h:E}=m;if(e.disable(e.DEPTH_TEST),m!==b&&(e.bindFramebuffer(e.READ_FRAMEBUFFER,m.fb),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,b.fb),e.blitFramebuffer(0,0,u,E,0,0,u,E,e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT,e.NEAREST)),l.camera.pos[2]<1.2){y.begin();let _=d.use();o(_,"depthMap",2,b.z),e.uniform1i(_("steps"),l.high?32:12),s()}for(let _=0;_<5;_++)v(_?A[_-1]:b,A[_],_?1:0);let M=A[4];for(let _=3;_>=0;_--)v(M,R[_],2,A[_]),M=R[_];x.begin();let g=i.use();if(o(g,"shafts",4,y.color),e.uniform1i(g("cinema"),l.high?1:0),o(g,"source",1,b.color),o(g,"bloom",2,M.color),o(g,"depthMap",3,b.z),s(),m===b&&(f.begin(),o(c.use(),"source",1,x.color),s()),l.camera.tile){f.begin();return}let S=e.drawingBufferWidth,T=e.drawingBufferHeight;e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,S,T);let k=p.use();o(k,"source",1,f.color),e.uniform2f(k("outputSize"),S,T),s()}}}var kt=`out vec3 waterPoint,waveNormal;
uniform vec2 grid;
void main(){
 float u=float(gl_VertexID/2)/grid.x;
 float v=float(gl_InstanceID+gl_VertexID%2)/grid.y;
 float a=TAU*u;
 // Logarithmic polar grid follows the eye, in metres. Only its sampling moves.
 float nearScale=2.+.13*abs(eye.z);
 float radius=nearScale*(exp(log(1.+uLimits.y/nearScale)*v)-1.);
 vec2 p=eye.xy+vec2(cos(a),sin(a))*radius;
 waterPoint=vec3(p,0.)+gerstner(p);
 vec3 side=vec3(.046,0.,0.),along=vec3(0.,.046,0.);
 waveNormal=normalize(cross(side+gerstner(p+side.xy)-gerstner(p),along+gerstner(p+along.xy)-gerstner(p)));
 gl_Position=project(waterPoint);
}
`;var zt=`in vec3 waterPoint,waveNormal;
out vec4 result;
vec2 waves(vec2 p,float dist){
    vec2 n=vec2(0);
    mat2 basisW=rot(.13);
    float a=.66;
    p=p*vec2(.13,.33)+1.26;
    for(int j=0;j<8;j++){
        vec2 z=basisW*p+vec2(.14,-.22)*t*float(j+1);
        vec2 w=textureLod(noiseMap,z/256.,0.).rg-.5;
        n+=w*a;
        p*=2.17;basisW*=rot(.85);
        a*=.78;
        if(float(j)>7.5-log2(max(1.,dist*.18)))break;
    }
    return n;
}
uniform sampler2D reflectionMap,throughMap,throughDepth;
void main(){
 vec3 p=waterPoint,d=normalize(p-eye);
 bool below=eye.z<surfaceAt(eye.xy);
 vec4 hit=project(p);
 vec2 uv=.5+.5*hit.xy/hit.w;
 float dis=length(p-eye);
 vec3 face=normalize(waveNormal);
 if(face.z<0.)face=-face;
 vec2 delta=p.xy-uBreach.xy;
 float r=length(delta),age=uBreach.w;
 float crest=r-age*5.2;
 float foam=exp(-sq(crest*.51)-.42*age);
 vec2 n=waves(p.xy,dis)+foam*sin(8.*r-10.*age)*normalize(delta+.0001)*.63;
 vec3 N=normalize(face+vec3(n*.15,0.));
 vec2 ripple=(n+face.xy*1.8)*vec2(.028,.091)*(.27+.73*exp(-dis*.025))*uTile.xy;
 vec2 sampleUV=uv+ripple*.38;
 float depth=viewZ(texture(throughDepth,sampleUV).x);
 float thickness=max(0.,depth-hit.w);
 vec3 c;
 if(!below){
   vec3 reflected=texture(reflectionMap,uv+ripple).rgb;
   vec3 transmit=texture(throughMap,mix(uv,sampleUV,smoothstep(0.,1.4,thickness))).rgb;
   float fres=pow(1.-sat(-dot(d,N)),4.);
   float glint=pow(sat(dot(reflect(d,N),normalize(sun-p))),310.);
   vec3 water=vec3(.002,.021,.043)+vec3(.008,.065,.116)*sq(n.x+.5);
   transmit=mix(water,transmit*vec3(.63,.91,.93),exp(-vec3(.29,.15,.115)*thickness));
   c=mix(transmit,reflected,mix(.16,.38,smoothstep(0.,4.,thickness))+.47*fres);
   c+=gold*glint*(.16+blaze())+vec3(.031,.114,.135)*sq(n.y);
   c=mix(c,vec3(.089,.119,.157),.72*smoothstep(195.,1300.,dis));
 }else{
   // Air is visible only through the cone whose sine is 1 / 1.333.
   float cosine=dot(d,N),window=smoothstep(.633,.688,cosine);
   vec3 outgoing=refract(d,-N,1.333);
   vec4 sky=project(eye+outgoing*140.);
   vec2 skyUV=.5+.5*sky.xy/max(.001,sky.w);
   float edge=min(.5-abs(skyUV.x-.5),.5-abs(skyUV.y-.5));
   vec3 transmitted=texture(throughMap,clamp(skyUV,.001,.999)).rgb;
   vec3 light=mix(vec3(.09,.56,.76),transmitted,smoothstep(0.,.075,edge));
   vec3 reflected=texture(reflectionMap,uv+ripple).rgb;
   c=mix(reflected*.63+vec3(.003,.036,.072),light*vec3(.48,.86,1.)+vec3(.04,.31,.43),window);
   c+=ice*(.15+.29*window)*pow(1.-abs(2.*noise(p.xy*.72+.34*t+n)-1.),6.);
   c+=ice*exp(-sq((cosine-.67)*54.))*.83;
   c=mix(c,vec3(.003,.048,.124),1.-exp(-.014*dis));
 }
 float tip=noise(p.xy*3.+n);
 vec2 fwd=normalize(qRotate(uWhaleQuat,vec3(1.,0.,0.)).xy+.00001);
 vec2 offset=p.xy-origin.xy;
 float back=-dot(fwd,offset),flank=abs(dot(offset,vec2(fwd.y,-fwd.x)));
 float wake=exp(-abs(flank-1.4-.29*back))*(exp(-sq(origin.z*.41))+.72*uFeedback.y)*smoothstep(-2.,3.,back)*(1.-smoothstep(4.,35.,back));
 c+=ice*(.12+.98*tip)*(wake+foam+contact(p));
 c=mix(vec3(.054,.237,.32),c,smoothstep(.015,.79,abs(eye.z-surfaceAt(eye.xy))));
 result=vec4(c,1.);
}
`;function St({pass:e,gl:t,sample:a,full:o,target:s}){let r=e(kt,zt),n,i,c,p;return{resize(d,m,b){c=Math.ceil(Math.sqrt(d*m)/3),p=Math.ceil(c*.6),n?.release(),i?.release(),n=s(d*b,m*b,!0),i=s(d*b,m*b,!0)},prepare(d,m){let b=m<0?-1:1;d(n,-1,b),d(i,1,-b)},draw(){let d=r.use();t.depthMask(!0),a(d,"reflectionMap",1,n.color),a(d,"throughMap",2,i.color),a(d,"throughDepth",3,i.z),t.uniform2f(d("grid"),c,p),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,2*(c+1),p)}}}var Pt=`// Pulsating bells and trailing tentacles. Anchors advance in the current.
layout(location=0) in vec4 bell;
layout(location=1) in float bloom;
out vec3 world,radiance;
out vec2 param;
flat out int fin;
void main(){
    float id=float(gl_InstanceID/26);
    int strip=gl_InstanceID%26;
    vec3 seed=vec3(bell.w,fract(bell.w*53.),fract(bell.w*73.));
    float phase=t*(.83+.61*seed.r)+seed.y*TAU;
    vec3 center=bell.xyz;
    float size=(.72+1.48*seed.y)*(.91+.1*sin(phase));
    float u=float(gl_VertexID/2)/36.,v=float(gl_VertexID%2);
    vec3 local;
    fin=strip<12?1:0;
    float b;
    if(fin==1){
        float k=(float(strip)+v)/12.,a=u*TAU;
        float r=sin(k*1.75)*(.93+.067*cos(12.*a)*k);
        local=vec3(r*cos(a),r*sin(a),cos(k*1.75)*(.85-.18*sin(phase))+.047*cos(a*12.)*k);
        param=vec2(u,k);
        b=.16+.29*pow(abs(cos(a*6.)),4.)+.67*pow(k,7.);
    }else{
        float a=TAU*float(strip-12)/14.;
        float w=.047+.045*sin(2.*a);
        float k=.76+.16*sin(phase-u*4.+a);
        float h=u*(2.7+1.38*sin(a*3.))+.14;
        local=vec3(k*cos(a),k*sin(a),-h);
        local.xy+=vec2(.44*sin(a+phase-u*7.),.57*cos(phase-u*5.))*u+vec2(-.43*u*u,0.);
        local+=vec3(1.,0.,0.)*mat3(uView)*w*(v-.5)*(1.-.87*u);
        param=vec2(v,u);
        b=.61*(1.-u)*(.76+.34*cos(u*12.-phase));
    }
    vec3 p=center+local*size;
    float d=length(center-eye);
    float fade=smoothstep(3.,10.,d)*(1.-smoothstep(35.,73.,d));
    vec3 color=mix(vec3(.068,.77,1.),vec3(1.,.21,.46),smoothstep(.26,.82,seed.r));
    world=p;
    radiance=mix(color,vec3(1.,.14,.45)+gold*1.8,bloom)*b*(1.+bloom*4.)*fade*(.77+.23*sin(phase)+.84*contact(p));
    gl_Position=project(p);
}
`;var _t=`in vec3 world;
in vec3 radiance;
in vec2 param;
flat in int fin;
out vec4 result;
void main(){
    if(clipped(world))discard;
    float light=1.;
    if(fin==1)light=.39+.44*pow(abs(cos(param.x*12.*PI)),7.)+.28*pow(abs(sin(5.*param.y+t)),4.)+.48*pow(param.y,11.);
    vec3 n=normalize(cross(dFdx(world),dFdy(world))+vec3(1e-7));
    vec3 v=normalize(cam()-world);
    float scatter=scatterSSS(n,v,normalize(vec3(.32,.29,1.)),.12+.37*param.y);
    result=vec4(radiance*(light+scatter*.87),1.);
}
`;var Ft=`out vec3 light;
const vec3 points[10]=vec3[10](
    vec3(.59,0,0),vec3(.13,0,.15),vec3(.15,-.1,0),vec3(.13,0,-.131),vec3(.15,.1,0),
    vec3(-.37,0,0),vec3(-.55,0,.144),vec3(-.55,0,-.144),vec3(-.05,-.15,-.063),vec3(-.05,.15,-.063));
const int indices[36]=int[36](0,1,2,0,2,3,0,3,4,0,4,1,5,2,1,5,3,2,5,4,3,5,1,4,5,6,7,1,2,8,1,4,9,5,1,8);
void main(){
    float i=float(gl_InstanceID);
    vec3 seed=dice(i),r=dice(i+3201.);
    float id=floor(i/450.);
    float freq=.21+.033*id;
    float a=t*freq+id*2.3+seed.x*3.85;
    float rad=7.+2.8*id+sin(3.*a)*1.4+(seed.y-.5)*(2.7+sin(7.*a));
    float z0=3.7*sin(1.67*a+id*2.5)+1.49*id-3.1;
    float z=z0+(seed.z-.5)*(1.5+1.15*cos(3.*a))+.37*sin(11.*a+2.*r.y+t);
    float flock=floor(i/72.);
    vec3 dd=dice(flock+702.);
    vec3 center=cycleSpace((dd-.5)*vec3(143,143,77)+vec3(7.*sin(t*.44+flock),4.*cos(.53*t+flock),0.),vec3(143.,143.,77.));
    vec3 pos=center+vec3(7.*cos(a),6.*sin(a),.56*z);
    vec3 forward=qRotate(uWhaleQuat,vec3(1,0,0));
    vec3 delta=pos-origin;
    float longitudinal=dot(delta,forward);
    vec3 away=delta-clamp(longitudinal,-6.,5.)*forward;
    pos+=normalize(away+vec3(.001))*(1.-smoothstep(0.,8.,length(away)))*5.2;
    float speed=length(uVelocity.xyz);
    float wake=smoothstep(3.,10.,-longitudinal)*(1.-smoothstep(12.,37.,-longitudinal))*(1.-smoothstep(2.,14.,length(away)));
    float twist=longitudinal*.48+t*3.6+i*.016;
    pos+=qRotate(uWhaleQuat,vec3(0.,cos(twist),sin(twist)))*wake*min(4.,speed*.18);
    bool abyss=pos.z<0.;
    int idx=indices[gl_VertexID];
    vec3 u=points[idx];
    if(idx>4)u.y+=.11*sin(t*9.+i*7.);
    u.yz=rot(.64*sin(t*4.+i*13.))*u.yz;
    u.xz=rot(.54*cos(1.67*a+id*2.5))*u.xz;
    u.xy=rot(1.57-a)*u.xy;
    float scale=(.09+r.z*.225)*(abyss?1.:.86);
    gl_Position=project(pos+u*scale);
    float v=pow(sat(.5+.5*sin(2.7*t+15.*a+r.x*4.)),7.);
    light=abyss?mix(vec3(.002,.015,.027),vec3(.008,.093,.142),r.z):vec3(.26,.084,.012);
    light+=mix(ice,gold,abyss?step(.81,r.x):1.)*(idx==1?1.65:idx==0?.39:.083)*(.05+2.*v)*(abyss?.72:2.);
    light+=gold*2.*contact(pos);
    {
        if(abs(pos.z-eye.z)>37.||length(pos-eye)>64.)gl_Position=vec4(2,2,2,1);
        light=mix(light,vec3(.016,.135,.19),smoothstep(28.,69.,length(pos-eye)));
    }
    if(clipped(pos)||gl_Position.w<2.5)gl_Position=vec4(2,2,2,1);
}
`;var It=`in vec3 light;
out vec4 result;
void main(){ result=vec4(light,1.); }
`;var Ut=`uniform vec4 node;
uniform vec3 rightAxis,upAxis;
uniform float intensity;
out vec3 world;
out vec2 st;
flat out float alpha;
void main(){
 float angle=float(gl_VertexID/2)/144.;
 float across=float(gl_VertexID%2)*2.-1.;
 vec3 radial=cos(TAU*angle)*rightAxis+sin(TAU*angle)*upAxis;
 world=node.xyz+radial*(node.w+across*min(2.2,node.w*.24));
 st=vec2(angle,across);alpha=intensity;
 gl_Position=project(world);
}
`;var Dt=`in vec3 world;
in vec2 st;
flat in float alpha;
out vec4 result;
void main(){
    if(clipped(world))discard;
    bool activeGate=alpha>0.;
    vec3 hue=activeGate?mix(vec3(1.,.34,.055),vec3(1.,.72,.26),.5+.5*sin(st.x*25.13+t*3.)):vec3(.21,.83,1.);
    float d=st.y,a=st.x*TAU;
    float w=clamp(fwidth(d),.009,.25);
    float rune=abs(fract(st.x*48.+.5)-.5);
    float jewels=abs(fract(st.x*8.+.5)-.5);
    float fil=1.-smoothstep(.02,.04+w,abs(d));
    float rim=1.-smoothstep(.008,.014+w,abs(d-.41));
    float inner=1.-smoothstep(.005,.013+w,abs(d+.26));
    float spiral=1.-smoothstep(.005,.012+w,abs(d-.19*cos(6.*a+2.*t)));
    float bright=(1.3+.83*pow(.5+.5*cos(4.*a-2.2*t),6.));
    float markings=smoothstep(.08,.19,d)*(1.-smoothstep(.3,.37,d))*(1.-smoothstep(.015,.055,rune));
    float jewel=exp(-25.*abs(d-.39)-77.*jewels);
    float lit=fil*bright+.57*rim+.36*inner+.51*spiral+1.2*markings+6.5*jewel;
    lit+=exp(-5.*abs(d))*(.23+.1*sin(6.*a+t));
    result=vec4((lit*hue+.37*fil)*abs(alpha),1.);
}
`;var Ot=`uniform int startLayer;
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
`;var Lt=`in vec3 wp;
in vec2 coord;
flat in float layer;
in float opacity;
out vec4 result;
void main(){
    if(opacity<=0.||clipped(wp)||(layer<90.&&wp.z<0.))discard;
    vec3 c;
    if(layer<90.){
        vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
        vec3 v=normalize(cam()-wp);
        float fres=pow(1.-abs(dot(v,n)),2.);
        float l=coord.x*TAU;
        vec2 w=vec2(cos(l),sin(l));
        float strand=fbm(w*64.+5.*coord.y-t*.62);
        float f=fbm(vec2(coord.x*400.,coord.y*9.+t*.33));
        float mist=smoothstep(.35,.67,f+.23*strand-.25*coord.y);
        float foam=pow(sat(1.-coord.y),3.);
        vec3 colour=mix(vec3(.069,.49,.74),vec3(.47,.91,1.),strand);
        c=colour*(.087+.38*foam+.42*fres+.65*pow(strand,3.))*mist;
    }else{
        c=mix(vec3(.075,.38,.69),vec3(1.,.52,.14),step(.48,dice(layer).z))*(1.45+.74*sin(coord.x*52.-t*3.+layer));
    }
    result=vec4(c*opacity,0.);
}
`;var Bt=`layout(location=0) in vec3 start;
layout(location=1) in vec3 endPoint;
layout(location=2) in vec4 tint;
layout(location=3) in vec2 strand;
out vec3 world;
out vec2 st;
out vec4 color;
void main(){
 float u=float(gl_VertexID/2),side=float(gl_VertexID%2)*2.-1.;
 vec4 a=project(start),b=project(endPoint);
 color=tint;world=mix(start,endPoint,u);st=vec2(strand.y+u*length(start-endPoint),side);
 if(max(a.w,b.w)<=uLimits.x){gl_Position=vec4(2,2,2,1);return;}
 if(a.w<uLimits.x)a=mix(a,b,(uLimits.x-a.w)/max(.00001,b.w-a.w));
 if(b.w<uLimits.x)b=mix(b,a,(uLimits.x-b.w)/max(.00001,a.w-b.w));
 vec2 d=(b.xy/b.w-a.xy/a.w)*res;
 vec2 n=length(d)<1e-5?vec2(0.,1.):vec2(-d.y,d.x)/length(d);
 gl_Position=mix(a,b,u);
 gl_Position.xy+=side*n*gl_Position.w/res*strand.x*max(1.,res.y*uTile.y/700.);
}
`;var Ct=`in vec3 world;
in vec2 st;
in vec4 color;
out vec4 result;
void main(){
 if(clipped(world))discard;
 float pulse=1.+.86*pow(.5+.5*sin(st.x*.34-t*3.8),6.);
 float d=abs(st.y);
 result=vec4(color.rgb*color.a*(.13*exp(-3.*d)+exp(-sq(d*4.)))*pulse,1.);
}
`;var Nt=`layout(location=0) in vec4 center;
layout(location=1) in vec4 tint;
uniform int batch;
out vec4 color;
void main(){
 float id=float(gl_VertexID);
 vec3 p=center.xyz;
 float radius=center.w;
 color=tint;
 if(batch!=0){
   vec3 f=dice(id*2.+80.);
   if(batch==1){
     p=cycleSpace(f*vec3(99.,108.,75.)+vec3(.6*sin(id+t),.7*cos(id+.71*t),.36*t),vec3(99.,108.,75.));
     float wet=smoothstep(-.2,.2,p.z);
     radius=.036+.065*f.z;
     color=vec4(mix(ice,gold,f.y*wet),(.5+.36*sin(16.*f.y+2.*t))*(1.-smoothstep(27.,52.,length(cam()-p)))+contact(p));
   }else{
     float age=batch==2?uBurst.w:batch==3?uBreach.w:f.z;
     vec3 centerPos=batch==2?uBurst.xyz:batch==3?vec3(uBreach.xy,0.):origin-uVelocity.xyz*f.z*.46;
     vec3 direction=normalize(f-.5+.001);
     p=centerPos+direction*(batch==4?4.:age*(5.+11.*hash(id)));
     if(batch==3)p.z=abs(p.z)+age*(4.-5.*age);
     radius=.06+.11*hash(id*2.);
     color=vec4(mix(ice,gold,step(.44,f.y)),(1.-smoothstep(.06,1.7,age))*(batch==4?uMood.x:2.5));
   }
 }
 gl_Position=project(p);
 gl_PointSize=max(1.5,radius*res.y*uProj[1][1]/max(.1,gl_Position.w));
 if(clipped(p)||color.w<.001||gl_Position.w<.6)gl_Position=vec4(2,2,2,1);
}
`;var qt=`in vec4 color;
out vec4 result;
void main(){
 vec2 p=gl_PointCoord-.5;
 float l=dot(p,p);
 float glow=.32*exp(-l*17.)+2.8*exp(-l*115.);
 result=vec4(color.rgb*color.a*glow,1.);
}
`;var Vt=`out vec3 world;
void main(){
 float a=float(gl_VertexID/2)*TAU/96.;
 float b=float(gl_InstanceID+gl_VertexID%2)*PI/48.;
 world=uSonar.xyz+uSonar.w*vec3(vec2(cos(a),sin(a))*sin(b),cos(b));
 gl_Position=project(world);
}
`;var jt=`in vec3 world;
out vec4 result;
void main(){
 if(clipped(world))discard;
 vec3 n=normalize(world-uSonar.xyz);
 float d=abs(dot(n,normalize(cam()-world)));
 float line=pow(abs(sin(world.z*2.)),30.);
 result=vec4(ice*(.014+.2*line+.86*pow(1.-d,3.))*contact(world),1.);
}
`;function Gt({gl:e,pass:t}){let a=t(Pt,_t),o=t(Ft,It),s=t(Ut,Dt),r=t(Ot,Lt),n=t(Bt,Ct),i=t(Nt,qt),c=t(Vt,jt);function p(x,y){let f=e.createVertexArray(),A=e.createBuffer();e.bindVertexArray(f),e.bindBuffer(e.ARRAY_BUFFER,A);let R=0,z=x.reduce((h,v)=>h+v)*4;return x.forEach((h,v)=>{e.enableVertexAttribArray(v),e.vertexAttribPointer(v,h,e.FLOAT,!1,z,R),e.vertexAttribDivisor(v,y),R+=h*4}),e.bindVertexArray(null),{vao:f,write(h){e.bindBuffer(e.ARRAY_BUFFER,A),e.bufferData(e.ARRAY_BUFFER,new Float32Array(h),e.DYNAMIC_DRAW)}}}let d=p([4,1],26),m=p([3,3,4,2],1),b=p([4,4],0);return{prepare(x){x.jellies?.length&&d.write(x.jellies),x.threads?.length&&m.write(x.threads),x.motes?.length&&b.write(x.motes)},draw(x,y,f){if(e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),x.jellies?.length&&f<=0&&(a.use(y,f||Math.sign(x.camera.pos[2])),e.bindVertexArray(d.vao),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,74,26*x.jellies.length/5),e.bindVertexArray(null)),f||(o.use(y,Math.sign(x.camera.pos[2])),e.drawArraysInstanced(e.TRIANGLES,0,36,2160)),x.goals?.length){let z=s.use(y,f);for(let h of x.goals)e.uniform4f(z("node"),...h.pos,h.radius),e.uniform3fv(z("rightAxis"),h.right),e.uniform3fv(z("upAxis"),h.up),e.uniform1f(z("intensity"),h.intensity),e.drawArrays(e.TRIANGLE_STRIP,0,290)}x.threads?.length&&(n.use(y,f),e.bindVertexArray(m.vao),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,x.threads.length/12),e.bindVertexArray(null)),x.sonar[3]>0&&(c.use(y,f),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,194,48));let A=i.use(y,f);function R(z,h){e.uniform1i(A("batch"),z),e.drawArrays(e.POINTS,0,h)}if(x.motes?.length&&(e.bindVertexArray(b.vao),R(0,x.motes.length/8),e.bindVertexArray(null)),!f){R(1,2600),x.burst[3]<1.7&&R(2,400),x.breach[3]<1.7&&R(3,700),x.rollSpark>0&&R(4,200);let z=r.use(y,f),h=x.breach[3]<5.6;e.uniform1i(z("startLayer"),h?0:90),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,514,(h?90:0)+12)}e.disable(e.BLEND)}}}var Wt=`out vec2 disk;
out vec3 world;
void main(){
 int i=gl_VertexID;
 disk=vec2(i%2,i/2)*2.-1.;
 disk*=1.02;
 float radius=.49*uAstrolabePos.w;
 world=sun+vec3(disk.x,.035,disk.y)*radius;
 gl_Position=project(world);
}
`;var Ht=`in vec2 disk;
in vec3 world;
out vec4 result;
void main(){
 if(clipped(world))discard;
 float r=length(disk);
 if(r>1.012)discard;
 float theta=atan(disk.y,disk.x);
 float filaments=fbm(vec2(theta*24.,r*21.-t*1.51));
 vec3 c=vec3(.003,.006,.019)+vec3(.009,.019,.046)*f3(vec3(disk*3.1,t*.033));
 float edge=abs(r-1.);
 float glow=.045*pow(r,3.)+1.43*exp(-edge*27.)+6.3*exp(-edge*73.);
 c+=mix(vec3(1.,.26,.065),vec3(1.,.7,.29),filaments)*glow;
 c+=vec3(1.,.67,.32)*10.*exp(-abs(edge-.018*filaments)*136.);
 vec2 bead=disk-vec2(cos(.87+.035*t),sin(.87+.035*t));
 c+=vec3(1.,.73,.42)*(.003+.015*blaze())/(.0007+dot(bead,bead));
 // The illuminated throat opens on approach so the pilot can see the far side.
 float aperture=(1.-smoothstep(.12,.92,abs(eye.y-sun.y)/uAstrolabePos.w))*1.24;
 if(r<aperture)discard;
 if(aperture>.01)c+=gold*3.1*exp(-abs(r-aperture)*48.);
 result=vec4(c,1.);
}
`;var Xt=`in vec2 uv;
out vec4 result;
float stars(vec2 p,float density,float size){
    vec2 a=floor(p);
    vec4 r=texelFetch(noiseMap,ivec2(mod(a,256.)),0);
    vec2 d=fract(p)-(.12+.76*r.xy);
    float g=exp(-dot(d,d)/(size*(.2+r.z)));
    return step(1.-density,r.w)*g*(.64+.36*sin(t*1.8+r.x*85.))*(.35+4.*pow(r.z,8.));
}
vec3 depths(vec3 d){
    float up=sat(.5+.5*d.z);
    vec3 source=normalize(vec3(.26,.32,1.));
    float sunAmt=sat(dot(d,source));
    vec3 base=mix(vec3(.0003,.002,.010),vec3(.009,.121,.28),pow(up,4.5));
    vec2 p=d.xy/max(.12,d.z+.2);
    vec2 r=p-source.xy;
    // Refracted rays converging on the bright opening overhead
    float a=atan(r.x,r.y),q=length(r);
    vec2 z=vec2(a*11.,1.2*q);
    float shafts=noise(z+vec2(.33*t,-.4*t))*.55+noise(2.6*z-.22*t)*.29+.16*noise(z*7.1);
    float bands=pow(sat(1.6*shafts-.27),3.);
    base+=vec3(.017,.215,.37)*(.07+bands*1.55)*pow(sunAmt,2.);
    base+=vec3(.066,.41,.68)*pow(sunAmt,13.)+vec3(.54,1.,1.)*pow(sunAmt,125.);
    if(d.z>0.){
        vec2 g=p*16.+vec2(.3,-.45)*t+eye.xy*.095;
        float f=fbm(g*.39);
        float w=1.-abs(2.*fbm(g+f*5.)-1.);
        base*=1.+smoothstep(.01,.6,d.z)*(.44*(w-.83)+1.9*pow(w,19.)*f);
    }
    {
        float depth=sat(-eye.z/46.);
        vec2 w=d.xy-.21*d.z+.075*vec2(sin(.016*t),cos(t*.026));
        vec2 u=w/max(.01,length(w));
        float aa=dot(d,vec3(.39,-.23,.8));
        vec2 drift=eye.xy*.037+vec2(.065*t,.11*t);
        float f=noise(6.*u+drift+aa);
        float rays=pow(abs(1.-2.*noise(29.*u+drift+aa)),3.);
        float shaftsFine=pow(noise(u*87.+.43*drift),5.);
        float flow=fbm(d.xy*3.+d.z+drift*.28);
        base+=vec3(.016,.21,.28)*(.12+.59*max(0.,d.z+.24))*(.36+f+.97*rays+.54*shaftsFine)*(.5+flow);
        base+=vec3(.038,.068,.22)*sq(flow)*(.4+depth);
        base*=.42+.58*smoothstep(-.86,.08,d.z);
        base+=vec3(.07,.66,.71)*sq(sat(d.z))*(1.-depth*.86);
        base=mix(base,base*vec3(.5,.43,.71)+vec3(.001,.004,.035),depth);
    }
    float flash=0.;
    return base*(.56+1.*.46)+flash*flash*vec3(.42,1.25,1.6);
}
vec3 firmament(vec3 d,float offset){
    vec3 c=cam();
    float h=max(0.,d.z);
    vec2 p=vec2(atan(d.x,d.y),asin(clamp(d.z,-1.,1.)));
    p.x+=offset;
    vec2 k=p*vec2(2.15,3.9)+vec2(.091,.4);
    float clouds=fbm(k+vec2(.013*t,0.));
    float level=fbm(2.4*k+vec2(clouds*2.,-.014*t));
    float galaxy=fbm(6.9*k+vec2(.03*t,-.023*t)+level*2.);
    float mist=pow(sat(1.12-abs(.6*p.x+p.y-.175+(clouds-.5)*.72)*2.4),3.);
    // Cobalt sky, torn clouds in the Milky Way, a warm marine haze.
    vec3 col=mix(vec3(.013,.063,.13),vec3(.001,.004,.025),1.-exp(-4.8*h));
    col+=vec3(.033,.126,.28)*pow(level,3.)+mist*pow(galaxy,3.)*(.23+.85*level)*mix(vec3(.42,.14,.5),vec3(.19,.77,1.),clouds);
    col+=vec3(.07,.36,.41)*pow(sat((level-.29)*1.8),4.);
    float veil=exp(-abs(d.z)*10.);
    col=mix(col,vec3(.39,.28,.26),veil*.38);
    // Slowly moving auroral folds.
    float a=p.x;
    float f=fbm(vec2(a*3.+.045*t,3.5+.07*t));
    float curtain=p.y-(.208+.28*(f-.5)+.067*sin(7.*a+.37*t)+.15*abs(a));
    float rays=noise(vec2(a*214.+.3*t,p.y*2.))*.39+noise(vec2(a*55.+.7*t,p.y))*.61;
    float aur=exp(-abs(curtain)*(curtain>0.?8.:102.))*(.26+.95*rays)*smoothstep(.16,.79,abs(a));
    col+=mix(vec3(.012,.57,.43),vec3(.27,.063,.36),sat(8.*curtain))*aur*(.48+blaze());
    // Integrate folded curtains at multiple world-space heights.
    if(d.z>.026){
      vec3 volume=vec3(0.);
      for(int j=0;j<9;j++){
        float h0=84.+float(j)*5.2;
        vec2 q=(c.xy+d.xy*max(3.,h0-c.z)/d.z)*.006;
        float curl=noise(q*.75+vec2(.04*t,.013*t));
        float fold=abs(noise(q*.47+curl*.54)-.5);
        float strand=noise(q*14.+.12*t);
        volume+=mix(vec3(.006,.77,.55),vec3(.51,.13,.83),float(j)/8.)
          *exp(-fold*23.)*(.016+.16*strand*strand)*sin((float(j)+.5)*PI/9.);
      }
      col+=volume*smoothstep(.026,.14,d.z);
    }
    float star=stars(p*140.,.063,.014)+stars(p*317.,.125,.022)*.69+stars(p*682.,.14,.052)*.39;
    col+=star*mix(vec3(.54,.78,1.),vec3(1.,.76,.5),galaxy)*smoothstep(.024,.2,d.z)*(.4+1.2*mist);
    // Eclipse on the plane of the brass instrument
    float hit=(sun.y-c.y)/(abs(d.y)>.00001?d.y:.00001);
    vec2 disk=(c.xz-sun.xz+d.xz*hit)/(.49*uAstrolabePos.w);
    float r=min(65.,length(disk));
    float theta=atan(disk.y,disk.x);
    float u=abs(r-1.);
    float hot=blaze();
    float sc=sat(dot(d,normalize(sun-c+.0001)));
    if(r<5.&&hit>.02){
    float stream=fbm(vec2(theta*9.-.13*t,u*2.5-.62*t));
    float lace=noise(vec2(theta*80.+stream*2.,u*9.-t));
    float corona=(.13+.52*stream+.87*sq(lace))*(.69+hot*.87);
    vec3 amber=mix(vec3(1.,.25,.074),vec3(1.,.62,.26),stream);
    if(hit<0.){r=40.;u=39.;disk=vec2(38.);sc=0.;}

    col+=vec3(.75,.186,.051)*pow(sc,34.)*(.49+hot*.63)*(.075+.69*galaxy)*(1.-smoothstep(3.,5.,r));
    col+=amber*corona*(.36*exp(-u*3.8)+3.2*exp(-u*14.)+7.*exp(-u*72.));
    float flame=fbm(vec2(theta*28.,r*33.-t*2.));
    col+=vec3(1.,.72,.35)*(6.+6.*hot)*exp(-abs(u-.018*flame)*140.);
    vec2 bead=disk-vec2(cos(.87+.035*t),sin(.87+.035*t));
    col+=vec3(1.,.73,.42)*(.003+.015*hot)/(.0007+dot(bead,bead))*(.6+hot);
    }
    // Wisps of backlit horizontal cloud above the mountain chain
    float l=fbm(p*vec2(6.,39.)+vec2(.039*t,clouds*3.));
    float cloud=smoothstep(.46,.78,l)*exp(-sq((p.y-.075)/.105));
    col=mix(col,vec3(.047,.10,.19)+vec3(1.,.51,.28)*pow(sc,14.)*level,cloud*.45);
    // Bolides streak past the instrument as the eclipse reaches totality.
    {
        vec2 q0=rot(-.46)*p;
        for(int j=0;j<6;j++){

            vec3 rnd=dice(float(j)+211.);
            float birth=17.95+5.4*rnd.x;
            float age=mod(t-birth,9.);
            if(age<0.||age>2.5) continue;
            vec2 from=vec2((rnd.y-.5)*2.5,.13+.355*rnd.z);
            vec2 ss=q0-from+vec2(age*(.31+.23*rnd.z),0.);
            float alpha=smoothstep(0.,.35,age)*(1.-smoothstep(.94,2.5,age));
            float v=exp(-abs(ss.y)*1220.)*exp(-abs(ss.x)*11.)*smoothstep(-.002,.005,ss.x);
            v+=2.8*exp(-length(ss)*222.);
            col+=mix(vec3(1.,.54,.195),vec3(.25,.65,1.),rnd.y)*alpha*v*1.25;
        }
        float wave=pow(sat(1.-abs(r-1.-uBurst.w*2.7)*6.),3.);
        col+=vec3(1.,.54,.19)*wave*exp(-.74*abs(r-1.))*.48*1.;
    }
    return col;
}
vec3 heavens(vec3 d){
    vec3 c=firmament(d,0.);
    // Both sides of the equirectangular seam share one field of stars.
    if(d.y<0.&&d.x<0.&&-d.x<-.39*d.y){
        c=mix(c,firmament(d,TAU),smoothstep(-.38,.0,d.x/max(.01,-d.y)));
    }
    return c;
}
void main(){
 vec3 d=ray(uv);
 float wet=uClip<0.?1.:uClip>0.?0.:uRealm.x;
 vec3 col=wet>=1.?depths(d):heavens(d);
 if(wet>0.&&wet<1.)col=mix(col,depths(d),wet);
 result=vec4(col,1.);
}
`;var Yt=`layout(location=0) in vec3 pos;
layout(location=1) in vec3 attributes;
layout(location=2) in vec3 normal;
layout(location=3) in vec2 texcoord;
layout(location=4) in vec4 tangent;
uniform float meshScale;
uniform int instanceId;
uniform vec4 instancePos,instanceQuat,instanceMotion;
uniform int ringIndex;
out vec3 world,norm,local,axis;
out vec2 st;
out float occlusion,charge;
flat out int material,section;
void main(){
 vec3 p=local=pos*meshScale;
 vec3 n=normal,a=tangent.xyz;
 section=int(attributes.z+.5);material=int(attributes.x+.5);occlusion=attributes.y/255.;st=texcoord;charge=0.;
 if(material<5){
   vec4 motion=instanceId==0?uWhaleMotion:instanceMotion;
   vec4 orientation=instanceId==0?uWhaleQuat:instanceQuat;
   float flex=smoothstep(1.15,7.5,-p.x);
   float phase=motion.x+.39*p.x;
   float sway=.78+.46*min(1.,uWhalePos.w/21.)+.25*motion.w;
   p.z+=sway*flex*sin(phase)+.075*sin(phase*1.17)+flex*motion.z;
   p.y+=flex*(2.31*motion.y+.31*cos(phase*.73));
   n.xy=rot(-.55*motion.y*sin(flex*PI))*n.xy;
   n.xz=rot(.42*flex*cos(phase)-.29*sin(phase)*sin(flex*PI))*n.xz;
   float wing=smoothstep(1.67,4.8,abs(local.y))*(1.-smoothstep(2.9,4.6,-p.x));
   float flap=sin(motion.x*.7151+.21*p.x+1.42);
   p.z+=wing*.97*flap;
   n.yz=rot(.27*wing*sign(p.y)*flap)*n.yz;
   world=qRotate(orientation,p)*(instanceId==0?1.:instancePos.w)+(instanceId==0?origin:instancePos.xyz);
   norm=qRotate(orientation,n);axis=qRotate(orientation,a);
 }else{
   float angle=uAstrolabeRot[ringIndex];
   charge=uAwake[ringIndex];
   p.xz=rot(angle)*p.xz;n.xz=rot(angle)*n.xz;
   world=sun+p*uAstrolabePos.w;norm=n;axis=a;
 }
 gl_Position=project(world);
}
`;var Kt=`in vec3 world,norm,local,axis;
in vec2 st;
in float occlusion,charge;
flat in int material,section;
uniform int instanceId;
uniform sampler2D inkMap,detailMap;
out vec4 result;
void main(){
 if(clipped(world))discard;
 vec3 n=normalize(norm),v=normalize(cam()-world);
 float wet=1.-smoothstep(-1.2,1.2,world.z),r=1.-sat(dot(v,n));
 vec3 key=normalize(mix(normalize(sun-world+vec3(-1.,0.,6.)),vec3(.29,.46,.89),wet));
 float dist=length(cam()-world);
 if(instanceId==3){
   result=vec4(ice*(.07+2.2*sq(r)+.17*sq(sin(world.z*11.+t*6.))),1.);return;
 }
 vec3 c;
 if(material<5){
   vec4 pigment=texture(inkMap,st),detail=texture(detailMap,st);
   vec3 tangent=normalize(axis-n*dot(n,axis)+vec3(.0001));
   n=normalize(n+mat3(tangent,cross(n,tangent),n)*vec3(detail.xy-.5,0.));
   float throat=smoothstep(.247,.297,abs(st.y-.5)+.034*sin(5.*st.x)-.114*(1.-smoothstep(.34,.75,st.x)));
   bool foil=section==4||section==5;
   float pale=material==1?1.:0.;
   vec3 base=mix(pigment.rgb,vec3(.16,.265,.312)*detail.z,pale);
   float shade=sat(.47+.53*n.z),diffuse=sat(dot(n,key));
   vec3 fill=vec3(.16,.38,.66)*(.21+.69*shade)+vec3(.066,.17,.22)*(1.-shade);
   c=base*(fill+diffuse*mix(vec3(.93,.63,.41),vec3(.19,.92,1.2),wet))*occlusion;
   vec3 h=normalize(key+v);
   float variance=dot(fwidth(n),fwidth(n));
   float rough=clamp(pigment.a+variance*.6,.32,1.);
   float spec=pow(sat(dot(n,h)),mix(115.,12.,rough))*(1.-rough);
   vec3 edge=mix(ice,vec3(1.,.59,.27),shade*(1.-wet));
   c+=vec3(.048,.195,.43)*pow(shade,3.)*.62+edge*spec*.28;
   c+=edge*pow(r,3.7)*(.13+.48*diffuse+.22*uWhaleMotion.w);
   float wave=texture(noiseMap,local.xy*.035+local.z*.021+vec2(.016,-.011)*t).g;
   c+=ice*pow(sat(1.-abs(2.*wave-1.)),10.)*wet*.12*shade;
   if(material==2)c*=.071;
   c=min(c,vec3(.67));
   vec3 vein=instanceId==1?uCalfA.rgb:instanceId==2?uCalfB.rgb:
      mix(vec3(.14,.72,1.),vec3(1.,.56,.16),smoothstep(-.62,.62,sin(st.y*34.+st.x*8.)));
   if(material==0&&section==1)c+=vein*detail.a*(1.14+.46*sin(15.*st.x-1.7*t)+.45*uWhaleMotion.w);
   if(material==4)c=vein*(2.6+.85*sin(local.x*1.6+t*2.));
   if(foil){
     float thickness=.08+.76*sin(PI*st.y)*(1.-.7*st.x);
     c+=scatterSSS(n,v,key,thickness)*mix(vec3(.17,.61,.89),vec3(1.,.46,.18),1.-wet);
   }
   c+=ice*caustic(world)*wet*(.11+.74*shade);
   if(material==3)c=section==12?vein*(3.46+.8*sin(t*2.+local.x)):vec3(3.4,1.67,.24);
   c+=vec3(.19,.76,.98)*exp(-sq((world.z-surfaceAt(world.xy))/.115));
 }else{
   vec3 R=reflect(-v,n);
   float shine=.23+.74*sat(dot(n,normalize(vec3(-.43,-.36,.93))))+.95*sq(r)+1.37*pow(abs(R.z),9.);
   c=gold*shine*(material==5?.49:1.13)+vec3(.033,.043,.065);
   if(material==7)c=vec3(1.,.64,.26)*(3.65+blaze()*2.);
   if(material==8)c=vec3(.024,.125,.247)*shine+ice*sq(r);
   c*=.86+charge*(1.3+uMood.z);
 }
 c+=contact(world)*ice*(.3+sq(r));
 c=mix(c,vec3(.005,.058,.107),wet*(1.-exp(-.014*max(0.,dist-14.))));
 result=vec4(c,1.);
}
`;var oa=["Meridian","Sidereal","Ecliptic","Boreal"];function qe(e,t){let a=pt(e),{gl:o,full:s,sample:r,pass:n}=a,i=dt(o),c=xt(a),p=gt(a),d=Tt(a),m=St(a),b=Gt(a),x=n(null,Xt),y=n(Yt,Kt),f=n(Wt,Ht),A=yt(o,t);a.link();let R=nt(o,a.format),z,h,v,l,u,E,M,g;function S(k,_,w="auto",F=null,P=null){if(k=Math.max(2,k|0),_=Math.max(2,_|0),k===u&&_===E&&w===M&&F===l&&P===g)return;u=k,E=_,M=w,l=F,g=P;let U=te(),L=Math.min(1,R.limit/Math.max(...U));e.width=Math.round(U[0]*L),e.height=Math.round(U[1]*L);let D=st(M,R,F,P);D.atlas!==v?.atlas&&(z&&(o.deleteTexture(z),o.deleteTexture(h)),[z,h]=p(D.atlas),c.bake(D.atlas)),v=D,d.resize(k,_,D),m.resize(k,_,D.reflection)}function T(k){k.high=v.reflection===1;let _=i(k,u,E);b.prepare(k),o.enable(o.DEPTH_TEST);function w(F,P,U){F.begin(),o.depthMask(!0),o.clear(o.COLOR_BUFFER_BIT|o.DEPTH_BUFFER_BIT),o.frontFace(P===-1?o.CW:o.CCW),o.enable(o.CULL_FACE);let L=U||Math.sign(k.camera.pos[2]-Ne(...k.camera.pos.slice(0,2),k.time))||1,D=y.use(P,L);r(D,"inkMap",6,z),r(D,"detailMap",7,h);let de=D("meshScale"),ae=0;function me(Q,G,he){U*G.pos[2]<-10*he||(o.uniform1i(D("instanceId"),Q),Q&&(o.uniform4f(D("instancePos"),...G.pos,he),o.uniform4fv(D("instanceQuat"),G.q),o.uniform4f(D("instanceMotion"),G.phase,G.bend||0,G.flex||0,G.boost||0)),A("Whale",ae,de))}me(0,k.whale,1),k.pod?.forEach((Q,G)=>me(G+1,Q,.58-G*.11));let we=()=>{y.use(P,L),r(D,"inkMap",6,z),r(D,"detailMap",7,h),o.enable(o.CULL_FACE),o.enable(o.BLEND),o.blendColor(0,0,0,.31),o.blendFunc(o.CONSTANT_ALPHA,o.ONE),o.depthMask(!1),me(3,k.ghost,.94),o.disable(o.BLEND),o.disable(o.CULL_FACE)};o.uniform1i(D("instanceId"),0),oa.forEach((Q,G)=>{o.uniform1i(D("ringIndex"),G),A(Q,ae,de)}),c.draw(P,L,k.camera),o.disable(o.CULL_FACE),L>0&&(f.use(P,L),o.drawArrays(o.TRIANGLE_STRIP,0,4)),U||m.draw(),o.depthMask(!1),x.use(P,U),s(),k.ghost&&!U&&we(),b.draw(k,P,U)}return m.prepare(w,k.camera.pos[2]-Ne(...k.camera.pos.slice(0,2),k.time)),w(d.scene,1,0),d.present(k),_}return{gl:o,caps:R,draw:T,resize:S,get config(){return v},get size(){return[u,E,M]}}}function pe(){return{whale:{pos:[0,0,7],q:H(0),speed:12,phase:2.2,bend:0,flex:0,boost:0},rings:[.075,.64,1.1,.23],awake:[0,0,0,0],time:12,sonar:[0,0,0,0],breach:[0,0,0,30],burst:[0,0,0,30]}}function Qt(e,t=0,a=0,o=0){let s=pe(),r=e>1.19,n=r?-5.85:-2.1,i=r?21.8:21.2/Math.min(1,e*1.2);return s.cover=!0,s.dial=[0,40,10.5,14.5],s.whale.pos=[-2.31,0,4.46+.21*Math.sin(t*.92)],s.whale.q=H(1.71,.681+.035*Math.sin(t),-.324),s.whale.phase=1.7+t*1.21,s.time=13.54+t,s.rings[1]+=t*.038,s.rings[2]-=t*.062,s.breach=[-4.4,0,1.72,2.6+.38*Math.sin(t*.83)],s.breachSpeed=11.5,s.camera=ie([n+i*Math.sin(a),-i*Math.cos(a),2.15+o],[n,0,r?4.8:3.7],r?.794:1.05,.019),s}var aa={COVER:{pause:"PAUSED",start:"VOYAGE",free:"SANCTUARY",film:"PROLOGUE"},VOYAGE:{switch:"SANCTUARY",finish:"SANCTUARY",photo:"PHOTO",pause:"PAUSED",home:"COVER"},SANCTUARY:{switch:"VOYAGE",photo:"PHOTO",pause:"PAUSED",home:"COVER"},PHOTO:{photo:"back",back:"back",home:"COVER"},PROLOGUE:{pause:"PAUSED",home:"COVER",finish:"COVER"},PAUSED:{pause:"back",back:"back",home:"COVER"}};function Jt(){let e="COVER",t=e;return{get mode(){return e},get previous(){return t},get flying(){return e==="VOYAGE"||e==="SANCTUARY"},send(a){let o=aa[e][a];return o?((o==="PAUSED"||o==="PHOTO")&&(t=e),e=o==="back"?t:o,!0):!1}}}function Ve(){let e=0;return(t,a)=>{for(e+=Math.min(.25,Math.max(0,t));e+1e-10>=Ae;)a(Ae),e-=Ae}}function je(e=[0,0,12]){return{pos:[...e],q:H(0),velocity:[0,14,0],heading:0,turn:0,pitch:0,bank:0,phase:0,speed:14,vertical:0,energy:1,charge:0,bend:0,flex:0,boost:0,skim:0,slip:0,rollTime:0,rollSide:0,rollSpark:0,streak:0,slow:0,breachAge:10,breach:[0,0,0,30],breachSpeed:0,stroke:0,tapped:!1}}function Zt(e,t){return e.rollTime>0?!1:(e.rollSide=t,e.rollTime=1.02,!0)}function $t(e,t,a,o=()=>{}){let s=e.pos,r=s[2],n=r<0,i=t.boost&&e.energy>.001,c=e.pitch;e.breach[3]+=a,e.breachAge+=a,e.turn=C(e.turn,(t.turn||0)*(n?1.49:1.31),6.4,a),e.heading+=e.turn*a,e.pitch=C(e.pitch,1.14*(t.pitch||0),n?4.6:4.1,a),e.bend=C(e.bend,e.turn*.64,5,a),e.flex=C(e.flex,I((c-e.pitch)/a*.34,-1,1),6,a);let p=0;e.rollTime>0&&(e.rollTime=Math.max(0,e.rollTime-a),p=e.rollSide*Ee*N(1.02,0,e.rollTime),e.rollTime===0&&o("roll")),e.rollSpark=Math.sin(Math.PI*e.rollTime/1.02),e.bank=C(e.bank,-.56*e.turn,5,a),e.q=H(e.heading,e.pitch,e.bank+p);let d=Math.sin(e.pitch),m=Math.max(0,-d),b=e.phase;e.phase+=a*(1.34+.074*e.speed+.64*e.boost);let x=Math.floor(e.phase/Ee)!==Math.floor(b/Ee);x&&o("stroke"),i&&(!e.tapped||x)&&Math.cos(e.phase)>.37&&(e.stroke=.42),e.tapped=i,e.stroke=Math.max(0,e.stroke-a),e.boost=C(e.boost,i?1:0,5,a),e.skim=C(e.skim,!n&&r<3.5?1:0,6,a),e.energy=I(e.energy+a*((i?-.25:.087)+e.skim*.45+e.slip*.09));let y=I(t.current||0),f=t.brake?3.6:14+4.5*e.skim+10*y+2*e.slip,A=e.boost*(e.stroke>0||i?1.25:1),R=n?.42:.21,z=y*(24-e.speed)*1.18,h=n?6.5*m:8.8*m-2.2*Math.max(0,d);if(e.speed=I(e.speed+a*((f-e.speed)*(t.brake?2.2:R)+Math.max(0,z)+h+A*9.4),3,38),n)e.charge=I(e.charge+a*I(-r/50)*e.speed*.032),e.vertical=C(e.vertical,1.8*(1-m)/2,2,a);else{let u=5.8*I(e.speed/14)*(1-.26*Math.max(0,d)),E=y>.55?0:5.8;e.vertical+=a*((u-E)*(1-y)-e.vertical*(e.vertical>0?.64:1.5))}let v=e.speed*Math.cos(e.pitch);e.velocity=[v*Math.sin(e.heading),v*Math.cos(e.heading),I(e.speed*d+e.vertical,-38,49)];for(let u=0;u<3;u++)s[u]+=a*e.velocity[u];if(n&&s[2]>=0&&e.velocity[2]>3.5){let u=e.charge;e.vertical+=(4.5+14*u)*I(d,.25,1),e.speed=Math.min(38,e.speed+8*u),e.slow=u>.5?.085:0,e.breachAge=0,e.breach=[s[0],s[1],e.heading,0],e.breachSpeed=e.speed,e.charge=0,o("breach",u)}!n&&s[2]<0&&o("plunge"),lt(s);let l=$(s[0],s[1])+3.4;s[2]<l&&(s[2]=l,e.vertical=Math.max(0,e.vertical),e.velocity[2]=Math.max(0,e.velocity[2])),s[2]>Ue&&(s[2]=Ue,e.vertical=Math.min(0,e.vertical))}function eo(e,t){let a=X(1,.45,e.slow/.085);return e.slow=Math.max(0,e.slow-t),a}function ra(e){return B(e.pos,q(e.q,[3.25,0,2.35+.075*Math.sin((e.phase+.39*3.25)*1.17)]))}function na(e,t){let[a,o,s,r]=e,[n,i,c,p]=t;return[r*n+a*p+o*c-s*i,r*i+o*p+s*n-a*c,r*c+s*p+a*i-o*n,r*p-a*n-o*i-s*c]}function Ge(){return{zoom:0,view:0,yaw:0,pitch:0,fov:.87,look:[0,0],orbit:0,tilt:.24,range:22,photoFov:.86}}function ze(e,t,a,o,s=!1){let r=I(1.12-o,0,.72),n=e.look[0],i=e.look[1];if(s){let y=H(e.orbit,e.tilt),f=B(t.pos,q(y,[e.range,0,0]));return ie(f,t.pos,e.photoFov)}let c=Math.exp(-1.28*t.breachAge);if(e.yaw+=Re(e.yaw,t.heading)*(1-Math.exp(-6.5*a)),e.pitch=C(e.pitch,t.pitch,6.5,a),e.fov=C(e.fov,.81+.19*I((t.speed-12)/26)+.083*t.boost+.112*c,4,a),e.view===1)return{pos:ra(t),q:na(t.q,H(Math.PI/2+n,i)),vfov:e.fov+.21+r*.33,first:!0};let p=e.view===2,d=(p?23:18.8)+r*13+e.zoom+c*4.6,m=H(e.yaw+n+(p?1.31:0),(p?0:e.pitch*.83)+i),b=B(t.pos,q(m,[-d,0,p?3.15:4.21]));b[2]=Math.max($(b[0],b[1])+1.7,b[2]);let x=B(t.pos,q(m,[p?0:4.2,0,p?.42:1.95]));return ie(b,x,e.fov+r*.38,t.bank*.16)}function to(e,t,a){let[o,s,r]=V(a.pos,t.pos);e.orbit=Math.atan2(o,s),e.tilt=Math.atan2(r,Math.hypot(o,s)),e.range=Math.max(14,De([o,s,r])),e.photoFov=a.vfov}var We={KeyH:"hide",KeyC:"view",Digit1:"chase",Digit2:"crown",Digit3:"wing",KeyG:"switch",KeyP:"photo",Escape:"back",KeyR:"roll",KeyT:"trail",Enter:"enter",KeyM:"mute",KeyF:"full"},sa=["KeyW","KeyA","KeyS","KeyD","KeyQ","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space","ShiftLeft","ShiftRight","KeyX"],ia=e=>Math.abs(e||0)<.14?0:Math.sign(e)*(Math.abs(e)-.14)/.86;function oo(e,t,a){let o=new Set,s=new Map,r=new Map,n,i=0,c=!1,p=!1,d=[],m=(...h)=>h.some(v=>o.has(v)||[...s.values()].includes(v)),b=h=>/INPUT|SELECT|TEXTAREA/.test(h.target.tagName),{state:x,rig:y,settings:f}=t;function A(h){let v=performance.now();v-(r.get(h)??-999)<285?(a(h==="KeyA"?"leftRoll":"roll"),r.delete(h)):r.set(h,v)}function R(){o.clear(),s.clear(),r.clear(),n=null,i=0,c=!1,p=!1,y.look.fill(0),document.body.removeAttribute("data-touch")}addEventListener("blur",()=>{R(),a("blur")}),document.addEventListener("visibilitychange",()=>{document.hidden&&(R(),a("blur"))}),addEventListener("keydown",h=>{let v=h.code;h.metaKey||h.ctrlKey||h.altKey||b(h)&&v!=="Escape"||!sa.includes(v)&&!We[v]||h.target.tagName==="BUTTON"&&["Enter","Space"].includes(v)&&!x.flying||(h.preventDefault(),!(h.repeat||o.has(v))&&(o.add(v),v==="KeyQ"&&x.flying&&(i=1e-4),(v==="KeyA"||v==="KeyD")&&A(v),We[v]&&a(We[v])))}),addEventListener("keyup",h=>o.delete(h.code)),document.addEventListener("click",h=>{let v=h.target.closest("[data-action]");v&&(a(v.dataset.action),v.blur())}),document.addEventListener("pointerdown",h=>{let v=h.target.closest("[data-hold]");if(v){v.dataset.hold==="KeyQ"&&(i=1e-4),v.setPointerCapture(h.pointerId),s.set(h.pointerId,v.dataset.hold);return}let l=h.target.closest("#stick");if(h.target!==e&&!l||n||x.mode==="PAUSED"||t.busy)return;x.mode==="COVER"&&a("pan");let[u,E]=[h.clientX,h.clientY];if(n={x:u,y:E,id:h.pointerId,dx:0,dy:0,start:performance.now(),stick:l,mode:x.mode,look:h.button===2,ink:x.mode==="PHOTO"&&t.paint&&h.button!==2},l){let M=l.getBoundingClientRect();n.x=M.left+M.width/2,n.y=M.top+M.height/2}h.target.setPointerCapture(h.pointerId),n.ink&&a("stamp",h)}),addEventListener("pointermove",h=>{if(n?.id!==h.pointerId||x.mode!==n.mode)return;let v=h.clientX-n.x,l=h.clientY-n.y,u=v-n.dx,E=l-n.dy;if(n.dx=v,n.dy=l,n.ink)a("draw",h);else if(x.mode==="PHOTO")y.orbit-=u*.006,y.tilt=I(y.tilt+E*.006,-1.49,1.49);else if(x.mode==="COVER")t.pan=I(t.pan-u*.004,-.91,.91),t.tilt=I(t.tilt+E*.016,-1.3,6);else if(n.look)y.look=[-v*.006,I(l*.005,-1.28,1.28)];else if(n.stick){let M=37/Math.max(37,Math.hypot(v,l));n.stick.style.setProperty("--tx",v*M+"px"),n.stick.style.setProperty("--ty",l*M+"px")}});function z(h){s.delete(h.pointerId),n?.id===h.pointerId&&(n.stick?.removeAttribute("style"),n.ink&&a("finishStroke"),n.mode==="COVER"&&a("release"),n=null)}for(let h of["pointerup","pointercancel","lostpointercapture"])addEventListener(h,z);return e.addEventListener("contextmenu",h=>h.preventDefault()),e.addEventListener("wheel",h=>{h.preventDefault(),x.mode==="PHOTO"?y.range=I(y.range*Math.exp(h.deltaY*.001),6,190):x.flying&&(y.zoom=I(y.zoom+h.deltaY*.013,-4,19))},{passive:!1}),h=>{let v=navigator.getGamepads?.()?.[0],l=T=>!!v?.buttons[T]?.pressed;for(let[T,k]of[[0,"enter"],[2,"roll"],[3,"view"],[4,"photo"],[8,"switch"],[9,"back"]])l(T)&&!d[T]&&a(k),d[T]=l(T);let u=T=>ia(v?.axes[T]);if(!n?.look)for(let T=0;T<2;T++)y.look[T]=C(y.look[T],u(T+2)*(T?1:2.45),8,h);if(!x.flying)return i=0,c=!1,{};m("KeyQ")||l(1)?(i+=h,i>=Ze&&!c&&(a("sing"),c=!0)):i&&(c||a("sonar"),i=0,c=!1);let E=n&&n.mode===x.mode&&!n.look,M=n?.stick?39:Math.min(innerWidth*.17,118),g=Number(m("KeyD","ArrowRight"))-Number(m("KeyA","ArrowLeft"))+u(0)+(E?n.dx/M:0),S=Number(m("KeyW","ArrowUp"))-Number(m("KeyS","ArrowDown"))-u(1)-(E?n.dy/M:0);return p=E&&!n.stick&&performance.now()-n.start>410&&Math.hypot(n.dx,n.dy)<15,{turn:I(g,-1,1),pitch:I(S,-1,1)*(f.invert?-1:1),boost:m("Space","ShiftRight","ShiftLeft")||l(7)||p,brake:m("KeyX")||l(6)}}}var ao=["\u6DF1\u84DD\u521D\u9192","\u6CA7\u6E9F\u51CC\u7A7A","\u661F\u6F6E\u5408\u6714"],ro=[["\u9CB8\u9C7C\u5EA7",[0,61,9],[0,123,-13],[6,191,-29],[43,239,-24],[106,250,-11]],["\u6D77\u8C5A\u5EA7",[163,214,17],[186,145,34],[154,73,11],[95,48,-10],[40,105,-27]],["\u8239\u5E06\u5EA7",[-19,162,-30],[-83,194,-25],[-143,234,-31],[-164,308,-12],[-137,374,32]],["\u5929\u9E45\u5EA7",[-111,440,24],[-112,505,10],[-95,580,2],[-44,628,1.8],[24,614,3]],["\u5929\u7434\u5EA7",[79,562,27],[145,533,62],[205,575,44],[198,631,10],[152,676,-17]],["\u5929\u9F99\u5EA7",[92,690,5],[35,737,38],[-35,759,61],[-104,764,27],[-158,811,2]],["\u98DE\u9A6C\u5EA7",[-185,888,11],[-162,960,42],[-96,998,66],[-36,955,54],[7,889,26]],["\u4ED9\u5973\u5EA7",[68,839,9],[145,852,1.8],[179,925,32],[149,992,50],[91,1016,21]],["\u661F\u5195\u5EA7",[36,980,-17],[-12,920,-31],[-60,937,-29],[-71,992,-12],[-31,1038,24],[-6,1087,69],J.slice(0,3)]];function He(e,t,a,o,s){let r=s*s,n=r*s;return t.map((i,c)=>i+.5*((a[c]-e[c])*s+(2*e[c]-5*i+4*a[c]-o[c])*r+(3*i-e[c]-3*a[c]+o[c])*n))}function no(e,t,a){let o=Z(xe(t,Math.abs(t[2])>.99?[0,1,0]:[0,0,1]));return{pos:e,normal:t,right:o,up:Z(xe(o,t)),radius:a}}function so(e,t,a){let o=W(V(e,a.pos),a.normal),s=W(V(t,a.pos),a.normal);if(o>0||s<0||s-o<1e-8)return!1;let r=V(se(e,t,-o/(s-o)),a.pos);return W(r,r)<=a.radius*a.radius+1e-7}function Xe(){let e=[];for(let[t,[a,...o]]of ro.entries())o.forEach((s,r)=>{e.push({name:a,pos:s,act:Math.floor(t/3),group:t,start:r===0,last:r===o.length-1})});return e.map((t,a)=>{let o=e[a-1]?.pos||[0,0,12],s=e[a+1]?.pos||[0,1210,95],r=Z(B(Z(V(t.pos,o)),Z(V(s,t.pos)))),n=a===e.length-1;return{...t,...no(t.pos,n?[0,1,0]:r,n?45:t.act===0?13:11.5),heart:n}})}function Se(e){let t=o=>{let s=174*Math.sin(.38*o)+23*Math.sin(.21*o),r=468-425*Math.cos(.14*o)+31*Math.sin(.24*o),n=14+42*Math.sin(.51*o)+7*Math.cos(.32*o);return[s,r,Math.max(n,$(s,r)+8)]};return Array.from({length:6},(o,s)=>{let r=6*e+s+1;return{...no(t(r),Z(V(t(r+1),t(r-1))),14),group:e,act:e%3,name:ro[e*5%9][0],start:!s,last:s===5}})}function io(e){return e>=0&&e<=fe/ve?Math.min(fe,e*ve):0}var Ye=(e,t)=>t[3]>0&&j(e,t)<=Math.min(fe,t[3]);function Pe(e,t,a){let o=Math.imul(e,1911520717)^Math.imul(t,1481932313)^Math.imul(a+1,837731);return o=Math.imul(o^o>>>16,2246822519),((o^o>>>13)>>>0)/4294967296}function ca(e,t){let a=26*(e+Pe(e,t,1)),o=26*(t+Pe(e,t,2)),s=Math.max($(a,o)+6,-6-Pe(e,t,3)*32);return s>-3?null:{pos:[a,o,s],seed:Pe(e,t,4),last:-20}}function la(e,t,a,o){return o-t.last<3.2||j(e.pos,t.pos)>$e&&!Ye(t.pos,a)?!1:(t.last=o,e.vertical+=6,e.charge=I(e.charge+.25),!0)}function co(){let e=new Map,t=[],a="",o=[];function s(r){let n=Math.floor(r.pos[0]/26),i=Math.floor(r.pos[1]/26);if(n+","+i!==a){a=n+","+i,o=[];for(let c=n-3;c<=n+3;c++)for(let p=i-3;p<=i+3;p++){let d=c+","+p;e.has(d)||e.set(d,ca(c,p));let m=e.get(d);m&&o.push(m)}}}return{summon(r){if(!t.length)for(let n of[-1,1])t.push({pos:B(r.pos,q(r.q,[-15,n*13,-3])),q:r.q,sign:n,phase:r.phase})},step(r,n,i,c,p,d){if(s(r),r.pos[2]<30)for(let m of o)la(r,m,n,i)&&d("bloom",m.pos);for(let m of t){let b=m.sign,x=i*1.42+b*1.6,y=r.breachAge<1.65,f=p*Math.sin(i*4+b)*5,A=B(r.pos,q(r.q,[y?-1:-4.7+1.83*Math.sin(x)+f,b*(7.4+1.1*Math.cos(x))+f,.82*Math.sin(x*2)+f]));m.pos=se(m.pos,A,1-Math.exp(-c*(y?12:5))),m.pos[2]=Math.max($(...m.pos)+1.8,m.pos[2]),m.phase=r.phase*1.22+b,m.q=r.q,m.bend=r.bend,m.flex=r.flex,m.boost=r.boost}r.slip=C(r.slip,t.length===2&&t.every(m=>j(r.pos,m.pos)<15)?1:0,3,c)},present(r){r.pod=t,r.podBonus=r.whale.slip,r.jellies=[];for(let n of o)j(r.camera.pos,n.pos)<76&&r.jellies.push(...n.pos,n.seed,Math.exp(-1.55*(r.time-n.last)))}}}var lo="tide2:";function ee(e,t=null){try{return JSON.parse(localStorage.getItem(lo+e))??t}catch{return t}}function ce(e,t){try{return localStorage.setItem(lo+e,JSON.stringify(t)),!0}catch{return!1}}var _e=7;function fo(){let e=[];return{push(t,a){e.length>=15*1200*_e||a*15<e.length/_e||e.push(...t.pos.map(o=>Math.round(o*20)),...t.q.map(o=>Math.round(o*32767)))},finish(t,a){if(t>=1200||t>=(ee("best")?.time||1/0))return!1;let o=new Uint8Array(new Int16Array(e).buffer),s="";for(let r=0;r<o.length;r+=8192)s+=String.fromCharCode(...o.subarray(r,r+8192));return ce("best",{time:t,pure:a,track:btoa(s)})}}}function uo(e=ee("best")){if(!e?.track)return()=>null;let t;try{t=new Int16Array(Uint8Array.from(atob(e.track),o=>o.charCodeAt(0)).buffer)}catch{return()=>null}let a=Math.floor(t.length/_e)-1;return o=>{let s=o*15,r=Math.floor(s),n=s-r;if(r>=a||r<0)return null;let i=(x,y)=>t[I(r+x,0,a)*_e+y],c=[0,1,2].map(x=>{let y=i(-1,x),f=i(0,x),A=i(1,x),R=i(2,x);return(2*f+n*(A-y+n*(2*y-5*f+4*A-R+n*(3*f-y-3*A+R))))/40}),p=[3,4,5,6],d=p.reduce((x,y)=>x+i(0,y)*i(1,y),0)<0?-1:1,m=p.map(x=>(1-n)*i(0,x)+n*i(1,x)*d),b=Math.hypot(...m)||1;return{pos:c,q:m.map(x=>x/b),phase:o*2.8}}}var le=[1,.59,.18],Fe=[.16,.78,1];function oe(e,t,a,o=le,s=1,r=4,n=0){e.threads.push(...t,...a,...o,s,r,n)}function po(e){return e.flatMap((t,a)=>{let o=e[a-1]?.pos||[0,0,12];return Array.from({length:5},(s,r)=>{let n=He(e[a-2]?.pos||o,o,t.pos,e[a+1]?.pos||t.pos,(r+1)/6);return{pos:B(n,Y(t.right,1.9*Math.sin(r*1.2+a))),at:null,hidden:r%3===2}})})}function mo(e="story",t=()=>{}){let a=e==="endless",o=e==="trial",s=co(),r=fo(),n=uo(),i=a?[...Se(0),...Se(1)]:Xe(),c=po(i),p=20,d=0,m=0,b=null,x=0,y=Xe().filter(v=>v.pos[2]>=50&&!v.heart),f={route:i,mode:e,race:o,endless:a,index:0,group:0,act:0,score:0,combo:0,elapsed:0,sonar:[0,0,0,0],earned:0,pearlCount:0,cd:0,finished:!1,best:!1,pure:!0,edge:[],flare:0,shift:0,boost:0,get node(){return i[this.index]},pulse(v){return f.cd>0?!1:(f.cd=2.5,p=0,f.sonar=[...v.pos,0],t("sonar"),!0)},sing(v,l){if(!(m>0)){if(l&&f.act===0&&!f.finished){t("locked");return}s.summon(v),m=4,t("sing")}},abandon(){o&&!f.finished&&(f.pure=!1)},step:z,present:h};function A(v,l){f.combo=Math.min(8,f.combo+1),x=6.5,f.score+=l*f.combo,t(v,f.combo)}function R(v,l,u){let E=f.index;if(f.index++,f.earned++,E&&f.edge.push([i[E-1].pos,u.pos,u.group]),v.energy=I(v.energy+.26),l.burst=[...u.pos,0],A("node",250),u.last)if(f.flare=1,d=0,b=u.pos,l.flash=.44,t("ignite",u.name),l.awake[[1,2,3][u.act]]=1,!a)u.group===2&&(f.act=1,s.summon(v),t("act",1)),u.group===5&&(f.act=2,l.awake[3]=1,l.awake[0]=1,t("act",2)),u.heart&&(f.finished=!0,f.boost=0,f.medal=f.elapsed<175?"\u661F\u5195 S":f.elapsed<235?"\u8F89\u5149 A":"\u5FAE\u8292 B",o&&f.pure&&(f.best=r.finish(f.elapsed,!0)),t("finish",f.medal));else{f.shift=[-1,1,0][u.group%3];let M=Se(u.group+2);c.push(...po([i.at(-1),...M]).slice(5)),i.push(...M),f.index>12&&(i.splice(0,6),f.index-=6,c.splice(0,30),f.edge.length>66&&f.edge.splice(0,6))}f.group=u.group}function z(v,l,u,E,M,g=!1){let S=E*eo(v,E),T=f.node,k=v.pos.slice(),_=M&&T&&!f.finished,w={...u},F=y.some(P=>Math.hypot(v.pos[0]-P.pos[0],v.pos[1]-P.pos[1])<12&&Math.abs(v.pos[2]-62)<22);if(w.current=F?1:0,_){g&&(f.pure=!1),f.elapsed+=E,x-=S,x<=0&&(f.combo=0);let[P,U,L]=V(T.pos,v.pos),D=Math.hypot(P,U,L),ae=W(V(v.pos,T.pos),T.normal)>0&&D<52,me=ae?V(V(T.pos,Y(T.normal,30)),v.pos):[P,U,L],[we,Q,G]=me,he=Re(v.heading,Math.atan2(we,Q)),go=Math.atan2(G,Math.hypot(we,Q)),Ie=g?.49:D<36&&!ae&&Math.abs(he)<.36?.115:0;Ie&&(w.turn=I((u.turn||0)+I(he*2.6,-1,1)*Ie,-1,1),w.pitch=I((u.pitch||0)+I(go*1.8,-1,1)*Ie,-1,1));let wo=Math.hypot(W([P,U,L],T.right),W([P,U,L],T.up));w.current=F||(v.pos[2]>40||T.heart)&&D<77&&wo<16?1:0}f.boost=w.current,$t(v,w,S,(P,U)=>{P==="roll"&&_&&A("style",85),t(P,U)}),l.time+=S,l.burst[3]+=S,l.flash=C(l.flash||0,0,6,S),p+=S,m-=S,f.cd=Math.max(0,f.cd-S),d+=S,f.flare=Math.exp(-1.13*d)*(b?1:0),f.sonar[3]=io(p),l.sonar=f.sonar,_&&o&&r.push(v,f.elapsed),_&&so(k,v.pos,T)&&R(v,l,T),_&&o&&(l.ghost=n(f.elapsed)),_||(l.ghost=null),s.step(v,f.sonar,l.time,S,f.flare,t);for(let P of c)if(!P.done){if(P.at===null)if(j(P.pos,v.pos)<3.15&&!P.hidden||Ye(P.pos,f.sonar))P.at=l.time;else continue;l.time-P.at>=.45&&(P.done=!0,f.pearlCount++,v.energy=I(v.energy+.042),_?A("pearl",35):t("pearl",1))}l.combo=f.combo,l.ignition=f.flare,l.climax=f.act===2?N(300,8,j(v.pos,J)):0;for(let P=0;P<4;P++){let U=[.017,-.038,.044,-.016][P];l.rings[P]+=U*S*(1+l.awake[P]*1.7),l.climax&&(l.rings[P]=C(l.rings[P],0,l.climax*2.5,S))}a&&(l.palette=C(l.palette||0,f.shift,.5,S))}function h(v,l,u){l.threads=[],l.motes=[],l.goals=[],s.present(l);let E=(g,S,T,k)=>l.motes.push(...g,S,...T,k);for(let[g,S,T]of f.edge)oe(l,g,S,le,.69+(T===f.group?3*f.flare:0),4.2),E(g,1.72,le,1.7);let M=f.index;if(M>0&&u&&!f.finished){let g=B(v.pos,q(v.q,[-7.4,v.bend*2.3,1.15*Math.sin(v.phase-2.88)+v.flex]));oe(l,i[M-1].pos,g,le,1.34,5)}if(f.finished&&d<8){let g=3+Math.min(115,d*23),S=1-N(2,8,d);for(let T=0;T<144;T++){let k=T*2.39996+d*.065,_=[Math.cos(k),.28*Math.sin(T*1.14)+.55,Math.sin(k)],w=g*(.45+.55*(T%12)/11),F=B(J,Y(_,w)),P=T%3?le:Fe;oe(l,B(J,Y(_,w*.73)),F,P,S*.6,3),E(F,g*.053,P,S*2)}}if(b&&d<2.7){let g=B(J,[0,0,[98,141,139][f.act]]);oe(l,b,se(b,g,N(0,.67,d)),le,f.flare*2.7,13)}for(let g of c){if(g.done||j(g.pos,v.pos)>142||g.at===null&&g.hidden)continue;let S=g.at===null?0:I((l.time-g.at)/.45),T=se(g.pos,v.pos,N(0,1,S)),k=1.5*Math.sin(Math.PI*S);T[0]+=Math.sin(S*10)*k,T[2]+=Math.cos(S*10)*k,E(T,1.31+S,Fe,1.58+S)}for(let g of y)if(!(j(v.pos,g.pos)>270))for(let S=0;S<10;S++){let T;for(let k=0;k<=14;k++){let _=S*.6283+k*.28+l.time*.44,w=9+2*Math.cos(.74*k+l.time),F=B(g.pos,[w*Math.sin(_),w*Math.cos(_),3.7*k-25]);k&&oe(l,T,F,S%2?[.22,1,.87]:[.53,.44,1],.21*Math.sin(k*Math.PI/14),34,k*3),T=F}}if(!(!u||!f.node))for(let g=M;g<Math.min(i.length,M+4);g++){let S=i[g];l.goals.push({...S,intensity:g===M?1.67:-.57/(g-M)}),E(S.pos,S.heart?11:2.4,g===M?le:Fe,1.76);let T=i[g-1]?.pos||[0,0,12],k=i[g-2]?.pos||T,_=i[g+1]?.pos||S.pos;for(let w=-1;w<=1;w++){let F=T;for(let P=1;P<=20;P++){let U=P/20,L=He(k,T,S.pos,_,U),D=Math.sin(Math.PI*U)*(w*2.8+1.51*Math.sin(U*9+l.time*.9+w));L[0]+=D,L[2]+=Math.sin(U*13-l.time+w)*D*.57,oe(l,F,L,S.pos[2]>40?[.51,.71,1]:Fe,.39/(1+g-M),w===0?7:4,P*3),F=L}}}}return f}var fa=()=>new Promise(e=>requestAnimationFrame(e));function Ke(e,t,a=te()){let o=Math.max(...a),s=e==="max"?t.limit:e==="native"?o:Number(e);return a.map(r=>Math.max(1,Math.round(r/o*Math.min(s,t.limit))))}async function ua(e,t,a,o,s){let r=e.createBuffer(),n=new Uint8ClampedArray(o*s*4);e.bindBuffer(e.PIXEL_PACK_BUFFER,r),e.bufferData(e.PIXEL_PACK_BUFFER,n.byteLength,e.STREAM_READ),e.readPixels(t,a,o,s,e.RGBA,e.UNSIGNED_BYTE,0),e.bindBuffer(e.PIXEL_PACK_BUFFER,null);let i=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);e.flush();try{for(;;){await fa();let c=e.clientWaitSync(i,0,0);if(c===e.WAIT_FAILED||e.isContextLost())throw Error("\u56FE\u5F62\u8BBE\u5907\u5DF2\u91CD\u7F6E");if(c!==e.TIMEOUT_EXPIRED)break}e.bindBuffer(e.PIXEL_PACK_BUFFER,r),e.getBufferSubData(e.PIXEL_PACK_BUFFER,0,n);for(let c=3;c<n.length;c+=4)n[c]=255;return new ImageData(n,o,s)}finally{e.bindBuffer(e.PIXEL_PACK_BUFFER,null),e.deleteSync(i),e.deleteBuffer(r)}}function Qe(e,t){let a=URL.createObjectURL(e),o=document.createElement("a");o.href=a,o.download=t,o.click(),setTimeout(()=>URL.revokeObjectURL(a),3e4)}async function ho(e,t,a,o){let[s,r]=Ke(a,e.caps),[n,i]=e.size,c=document.createElement("canvas");c.width=s,c.height=r;let p=c.getContext("2d",{alpha:!1,willReadFrequently:!0});if(!p)throw Error("\u8BBE\u5907\u65E0\u6CD5\u5206\u914D\u8BE5\u5C3A\u5BF8\u7684\u753B\u5E03");let d=Math.floor(.105*n),m=Math.floor(.135*i),b=n-2*d,x=i-2*m,y=Math.ceil(s/b)*Math.ceil(r/x),f=0,A=structuredClone(t);try{for(let z=0;z<r;z+=x)for(let h=0;h<s;h+=b){if(o(++f,y),e.size[0]!==n||e.size[1]!==i)throw Error("\u7A97\u53E3\u5C3A\u5BF8\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u62CD");A.camera.tile=[s/n,r/i,(2*(h-d)+n-s)/n,(2*(z-m)+i-r)/i],e.draw(A);let v=await ua(e.gl,d,m,Math.min(b,s-h),Math.min(x,r-z)),l=v.width*4;for(let u=0;u<Math.floor(v.height/2);u++){let E=v.height-1-u,M=v.data.slice(u*l,(u+1)*l);v.data.copyWithin(u*l,E*l,(E+1)*l),v.data.set(M,E*l)}p.putImageData(v,h,r-z-v.height)}let R=await new Promise(z=>c.toBlob(z,"image/png"));if(!R)throw Error("\u6D4F\u89C8\u5668\u65E0\u6CD5\u7F16\u7801\u8BE5\u5C3A\u5BF8");Qe(R,"\u661F\u6F6E-"+s+"x"+r+".png")}finally{c.width=c.height=0}}var vo=e=>Array.isArray(e)&&e.every(t=>Array.isArray(t)&&t.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)));function xo(){let e=ee("sky",[]),t=null,a=!1;vo(e)||(e=[]);try{if(location.hash.startsWith("#sky=")){let n=JSON.parse(atob(location.hash.slice(5)));vo(n)&&(e=e.concat(n))}}catch{}function o(){return t=null,a=!1,ce("sky",e)}function s(n,i){t||(t=[],e.push(t)),!(t.length&&j(t.at(-1),n)<i)&&(t.push(n.map(c=>Math.round(c*100)/100)),a=!0)}function r(n,i,c){let p=Math.tan(i.vfov/2),d=q(i.q,Z([1,-p*(2*n.clientX-innerWidth)/innerHeight,p*(1-2*n.clientY/innerHeight)]));s(B(i.pos,Y(d,c)),c*.006)}return{finish:o,paint:r,trail(n){s(B(n.pos,q(n.q,[-7.42,0,0])),1.4)},undo(){e.pop(),o()},clear(){e=[],o()},json(){Qe(new Blob([JSON.stringify(e)],{type:"application/json"}),"\u661F\u6F6E-\u661F\u56FE.json")},async share(){let n=location.href.split("#")[0]+"#sky="+btoa(JSON.stringify(e));await navigator.clipboard.writeText(n)},present(n){for(let i of e)i.forEach((c,p)=>{p&&oe(n,i[p-1],c,[1,.49,.16],1.24,5,p*2),(p%6===0||p===i.length-1)&&n.motes.push(...c,1.36,1,.69,.24,2.2)});a&&Math.floor(n.time*60)%120===0&&ce("sky",e)}}}async function bo(){let[e,t]=await Promise.all([be("cameras.bin"),be("score.m4a")]),a=new Float32Array(e),o=URL.createObjectURL(new Blob([t],{type:"audio/mp4"})),s=new Audio(o),r=pe();return r.dial=[0,40,10.5,14.5],{audio:s,dispose(){s.pause(),URL.revokeObjectURL(o)},frame(n,i){let c=Math.min(a.length/16-2,Math.floor(n*48)),p=Array.from({length:16},(d,m)=>X(a[c*16+m],a[c*16+16+m],n*48%1));return r.camera=ie(p.slice(0,3),p.slice(4,7),2*Math.atan(p[3]/Math.max(1,i)),p[7]),Object.assign(r.whale,{pos:p.slice(8,11),q:H(Math.PI/2-p[13],p[11],p[12]),phase:n*1.72}),r.rings=[.12*n,-.062*n,.04*n,-.047*n],r.time=n,r.breach=[-4,0,1.45,n>9.86?n-9.86:30],r.breachSpeed=12,r.climax=Math.exp(-Math.abs(n-21.8)),r}}}var O=e=>document.getElementById(e);function yo(e,t,a){let{state:o,settings:s,rig:r}=e,n,i="",c=(l,u=2.5)=>{O("toast").textContent=l,O("toast").hidden=!1,clearTimeout(n),n=setTimeout(()=>O("toast").hidden=!0,u*1e3)};function p(l,u){O(l).replaceChildren(...u.map(([E,M])=>new Option(M,E)))}p("samples",[["","\u968F\u9884\u8BBE"],["0","FXAA"],...t.samples.map(l=>[l,l+"\xD7 MSAA"])]);let d=[1024,2048,4096,8192,16384,t.limit];p("atlas",[["","\u968F\u9884\u8BBE"],...[...new Set(d)].filter(l=>l<=t.limit).map(l=>[l,l+"\xB2"])]),p("choice",[["native","\u539F\u751F"],[3840,"4K"],[5120,"5K"],[7680,"8K"],["max","\u786C\u4EF6\u6781\u9650"]].map(([l,u])=>[l,u+" \xB7 "+Ke(l,t).join(" \xD7 ")]));function m(){let l=Math.floor(100*Le(te(),t));O("ssaa").max=l;for(let u of document.querySelectorAll("[data-setting]"))u.type==="checkbox"?u.checked=s[u.id]:u.value=u.id==="ssaa"?Math.round(100*s.ssaa):s[u.id]??"";O("ratio").textContent=Math.min(l,Math.round(s.ssaa*100))+"%",O("ssaa").title="\u6700\u591A "+l+"% \xB7 \u539F\u751F "+te().join(" \xD7 "),O("limit").textContent="\u8BBE\u5907\u4E0A\u9650  "+t.limit+" px\u3000\xB7\u3000"+(t.samples.at(-1)||0)+"\xD7 MSAA\u3000\xB7\u3000\u8D85\u91C7\u6837 "+l+"%";for(let u of document.querySelectorAll("[data-ratio]"))u.disabled=Number(u.dataset.ratio)>l}m(),addEventListener("resize",m);for(let l of document.querySelectorAll("[data-ratio]"))l.addEventListener("click",()=>{s.ssaa=Number(l.dataset.ratio)/100,a("setting"),m(),l.blur()});document.addEventListener("input",l=>{let u=l.target,E=u.id,M=u.value;if(u.hasAttribute("data-setting")){if(E==="tier"&&(s.atlas=null,s.samples=null),E==="ssaa"){O("ratio").textContent=M+"%";return}s[E]=u.type==="checkbox"?u.checked:E==="tier"?M:M===""?null:Number(M)/(E==="ssaa"?100:1),a("setting"),m()}else E==="photoFov"||E==="range"?r[E]=+M:E==="choice"?e.choice=M:["dof","palette","rate","depth"].includes(E)&&(e[E]=+M)}),O("ssaa").addEventListener("change",l=>{s.ssaa=Number(l.target.value)/100,a("setting"),m()});let b=(l,u)=>{O(l).textContent!==u&&(O(l).textContent=u)},x=l=>Math.floor(l/60)+":"+String(Math.floor(l%60)).padStart(2,"0"),y=matchMedia("(pointer:coarse),(max-width:780px)"),f=0,A=0,R=0;function z(l,u,E){let M=O("bearing");if(!u){M.hidden=!0;return}let g=u.pos,S=L=>l[L]*g[0]+l[4+L]*g[1]+l[8+L]*g[2]+l[12+L],T=S(3),k=S(0)/Math.max(.01,Math.abs(T)),_=-S(1)/Math.max(.01,Math.abs(T)),w=V(g,E.pos),F=j(g,E.pos),P=W(w,u.normal)<0;if(M.hidden=T>0&&Math.abs(k)<.78&&Math.abs(_)<.67&&!P,M.hidden)return;let U=Math.atan2(_,k);M.style.left=50+Math.cos(U)*(y.matches?35:40)+"%",M.style.top=50+Math.sin(U)*(y.matches?18:29)+"%",M.firstElementChild.style.transform="rotate("+(U+Math.PI/2)+"rad)",M.lastElementChild.textContent=P?"\u7ED5\u56DE\u6B63\u9762":Math.round(F)+" m"}function h(l){if(i=l,O("cover").hidden=l!=="COVER",O("pause").hidden=l!=="PAUSED",O("photo").hidden=l!=="PHOTO",O("film").hidden=l!=="PROLOGUE",l==="COVER"){let u=ee("best");b("best",u?"\u7ADE\u901F\u7EAA\u5F55  "+x(u.time)+"   \xB7   \u7EAF\u51C0\u9886\u822A":"")}if(l==="PAUSED"){O("pause").scrollTop=0,m();let u=o.previous,E=u==="SANCTUARY",M=u==="COVER",g=E||u==="VOYAGE";b("caption",M?"\u663E\u793A\u4E0E\u58F0\u97F3":g?"\u822A\u884C\u6682\u505C":"\u5E8F\u7AE0\u6682\u505C"),O("pause").querySelector("[data-action=resume]").textContent=M?"\u5B8C\u6210":"\u7EE7\u7EED",O("pause").querySelector("[data-action=photo]").hidden=!g,O("pause").querySelector("[data-action=home]").hidden=M,O("switches").hidden=!g,O("switches").firstElementChild.textContent=E?"\u56DE\u5230\u9010\u661F\u4E4B\u65C5":"\u661F\u6D77\u6F2B\u6E38",O("switches").firstElementChild.hidden=!!e.world?.finished,O("switches").lastElementChild.textContent=e.trail?"\u505C\u6B62\u7EC7\u661F":"\u5F00\u59CB\u7EC7\u661F",O("assist").parentElement.hidden=E||!g&&!M,O("invert").parentElement.hidden=u==="PROLOGUE",b("manual",g?(y.matches?"\u62D6\u52A8\u6447\u6746\u6216\u6ED1\u52A8\u5C4F\u5E55\u5347\u6F5C\u8F6C\u5411\uFF0C\u957F\u6309\u5C4F\u5E55\u51B2\u523A\u3002\u8F7B\u89E6\u9CB8\u6B4C\u53D1\u51FA\u58F0\u5450\uFF0C\u957F\u6309\u53EC\u5524\u5E7C\u9CB8\u3002\u661F\u5F62\u6309\u94AE\u53EF\u5F00\u542F\u7EC7\u661F\u3002":`W / S  \u5347\u6F5C\u3000 A / D  \u8F6C\u5411\u3000 \u7A7A\u683C / Shift  \u51B2\u523A\u3000 X  \u51CF\u901F
\u53CC\u51FB A / D \u6216 R \u7FFB\u6EDA\u3000 \u9F20\u6807\u53F3\u952E\u73AF\u89C6\u3000 \u6EDA\u8F6E\u8C03\u8DDD
1 / 2 / 3 \u6216 C \u89C6\u89D2\u3000 G \u5207\u6362\u822A\u7EBF\u3000 T \u7EC7\u661F\u3000 P \u62CD\u7167
Q \u58F0\u5450\u3000 \u957F\u6309 Q \u9CB8\u6B4C\u3000 H \u754C\u9762\u3000 M \u97F3\u4E50\u3000 F \u5168\u5C4F`)+(E?"":`
\u987A\u7740\u661F\u6D41\u4ECE\u6B63\u9762\u7A7F\u8FC7\u91D1\u73AF\uFF0C\u7B2C\u4E00\u5E55\u540E\u53EF\u53EC\u5524\u5E7C\u9CB8\u3002`):u==="PROLOGUE"?"Esc \u6682\u505C\u6216\u7EE7\u7EED\u3000 M \u97F3\u4E50\u3000 F \u5168\u5C4F":"\u7535\u5F71\u7EA7\u5F00\u542F\u5168\u5206\u8FA8\u7387\u5012\u5F71\u4E0E\u786C\u4EF6\u652F\u6301\u7684\u6700\u9AD8\u591A\u91CD\u91C7\u6837\u3002\u8D85\u91C7\u6837\u6309\u5C4F\u5E55\u539F\u751F\u50CF\u7D20\u8BA1\u7B97\u3002")}if(l==="PHOTO"){O("photo").scrollTop=0;for(let u of["photoFov","range"])O(u).value=r[u];for(let u of["dof","palette","rate","depth"])O(u).value=e[u]}}function v(l,u,E){let{world:M,w:g}=e;if(i!==o.mode&&h(o.mode),O("flight").hidden=!o.flying||e.hide===!0,f++,A+=E,A>=.75&&(R=Math.round(f/A),f=A=0),i==="COVER"){let F=O("cover").querySelector("[data-action=mute] use"),P=s.muted?"#i-mute":"#i-sound";F.getAttribute("href")!==P&&F.setAttribute("href",P)}if(i==="PAUSED"&&b("pixels",u.size.slice(0,2).join(" \xD7 ")+(R?" \xB7 "+R+" FPS \xB7 ":" \xB7 ")+(u.config.samples?u.config.samples+"\xD7 MSAA":"FXAA")+" \xB7 \u53CD\u5C04 "+Math.round(u.config.reflection*100)+"%"),i==="PHOTO"&&(b("brush",e.paint?"\u8FD4\u56DE\u73AF\u89C6":"\u753B\u7B14"),O("range").value=r.range),!o.flying||e.hide)return;let S=i==="VOYAGE",T=S?M.node:null,k=g.pos[2]<0,_=T?Math.round(j(T.pos,g.pos)):0;b("journey",S?M.endless?"\u65E0\u5C3D\u661F\u6F6E":ao[M.act]:"\u661F\u6D77\u6F2B\u6E38"),b("points",T?T.name+"  "+M.earned+(M.endless?"":" / "+M.route.length)+"\u3000\xB7\u3000"+_+" m":e.trail?"\u2726 \u7EC7\u661F\u4E2D":"\u81EA\u7531\u822A\u884C"),b("chain",(M.race?x(M.elapsed)+"  ":"")+(S?M.score+" \u5206  "+(M.combo?"\xD7 "+M.combo:""):g.slip>.7?"\u53CC\u9CB8\u4F34\u6E38":"")),b("speed",g.speed.toFixed(1)+" m/s"),b("alt",(k?"\u6DF1 ":"\u9AD8 ")+Math.round(Math.abs(g.pos[2]))+" m"),b("medium",M.boost?"\u6781\u5149\u52A0\u901F":g.skim>.7?"\u955C\u9762\u6ED1\u7FD4":M.cd>0?"\u58F0\u5450  "+M.cd.toFixed(1)+" s":k?"\u84C4\u80FD "+Math.round(g.charge*100)+"%":"\u661F\u6F6E\u5DE1\u822A"),O("energy").style.strokeDasharray=g.energy*100+" 100",O("charge").style.strokeDasharray=g.charge*100+" 100",z(l,T,g);let w=y.matches?k?"\u8F7B\u89E6\u9CB8\u6B4C\u63A2\u6D4B\u661F\u73E0 \xB7 \u4E0A\u6ED1\u8DC3\u51FA\u6D77\u9762":"\u6ED1\u52A8\u5347\u6F5C\u8F6C\u5411 \xB7 \u957F\u6309\u51B2\u523A":S?k?"Q \u56DE\u58F0\u63A2\u6D4B\u3000 W + \u7A7A\u683C \u7834\u6D6A\u8DC3\u51FA":M.earned<2?"W \u4E0A\u5347\u3000 S \u4E0B\u6F5C\u3000 A D \u8F6C\u5411\u3000 \u7A7A\u683C \u51B2\u523A\u3000 C \u89C6\u89D2":M.act===1?"\u8D34\u6D77\u98DE\u884C\u8865\u80FD\u3000 \u53CC\u51FB A / D \u7FFB\u6EDA\u3000 \u957F\u6309 Q \u9CB8\u6B4C":M.act===2?"\u4E58\u6781\u5149\u52A0\u901F\u3000 \u7A7F\u8D8A\u661F\u76D8\u4E2D\u5FC3":"S \u4E0B\u6F5C\u84C4\u80FD\u3000 Q \u58F0\u5450\u3000 C \u89C6\u89D2":"G \u9010\u661F\u3000 T \u7EC7\u661F\u3000 \u957F\u6309 Q \u53EC\u5524\u5E7C\u9CB8\u3000 P \u62CD\u7167";b("hint",w)}return{message:c,update:v}}var ge=document.querySelector("#ocean");function Je(e){console.error(e);let t=document.querySelector("#error");t.hidden=!1,t.textContent=e.message}async function pa(){let e=await be("sculpture_v2.bin"),t=qe(ge,e),a=!1;ge.addEventListener("webglcontextlost",w=>{w.preventDefault(),a=!0,g("blur")}),ge.addEventListener("webglcontextrestored",()=>{try{t=qe(ge,e),a=!1}catch(w){Je(w)}});let o=Jt(),s=Ge(),r=xo(),n=it(),i={invert:!1,assist:!1,tier:"auto",ssaa:1,mix:.58,muted:!1,samples:null,atlas:null,...ee("settings",{})},c={state:o,rig:s,settings:i,pan:0,tilt:0,paint:!1,rate:1,trail:!1,palette:0,dof:0,depth:38,choice:"native",busy:!1},p=pe(),d=je(),m=Ve(),b=0,x=performance.now(),y=!1,f,A,R=0,z,h;function v(){window.AudioContext&&(z||(z=new AudioContext,h=rt(z)),z.state==="suspended"&&z.resume().catch(()=>{}))}addEventListener("pointerdown",v,{capture:!0}),addEventListener("keydown",v,{capture:!0});let l=yo(c,t.caps,g),u=l.message;function E(w){o.send(w==="free"?"free":"start")&&(p=pe(),d=je(),p.whale=d,m=Ve(),Object.assign(s,Ge()),p.camera=ze(s,d,0,innerWidth/innerHeight),f=mo(w,T),Object.assign(c,{w:d,s:p,world:f,trail:!1,rate:1,paint:!1,dof:0,palette:0}),w==="trial"&&(f.pure=!i.assist))}function M(){A?.dispose(),A=null,r.finish(),o.send("home"),c.trail=!1,c.paint=!1,c.rate=1}function g(w,F){if(!(c.busy&&!["blur","mute"].includes(w)))if(w==="setting"||w==="mute")w==="mute"&&(i.muted=!i.muted),ce("settings",i),A&&(A.audio.volume=i.muted?0:i.mix);else if(w==="full")(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>u("\u5F53\u524D\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u5168\u5C4F"));else if(o.mode==="COVER")["enter","story","free","trial","endless"].includes(w)&&E(w==="enter"?"story":w),w==="release"&&(y=!0),w==="pan"&&(y=!1),w==="options"&&o.send("pause"),w==="film"&&(c.busy=!0,u("\u6B63\u5728\u8F7D\u5165\u5E8F\u7AE0"),bo().then(P=>{A=P,R=0,o.send("film"),A.audio.volume=i.muted?0:i.mix,A.audio.play().catch(()=>u("\u6309 M \u5F00\u542F\u58F0\u97F3"))}).catch(()=>u("\u5E8F\u7AE0\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5")).finally(()=>c.busy=!1));else if(w==="home")M();else if(w==="back"||w==="blur"||w==="resume")o.flying||o.mode==="PROLOGUE"?(A?.audio.pause(),o.send("pause")):w!=="blur"&&(r.finish(),c.paint=!1,o.send("back"),A&&A.audio.play().catch(()=>{}));else if(w==="switch"||w==="trail"){if(o.mode==="PAUSED"&&["SANCTUARY","VOYAGE"].includes(o.previous)&&o.send("back"),!o.flying)return;if(w==="switch"){if(f.finished){u("\u661F\u76D8\u5DF2\u70B9\u4EAE \xB7 \u56DE\u5230\u4E3B\u83DC\u5355\u53EF\u91CD\u73A9");return}f.abandon(),o.send("switch"),u(o.mode==="VOYAGE"?"\u56DE\u5230\u822A\u7EBF":"\u661F\u6D77\u6F2B\u6E38")}w==="trail"&&(c.trail=!c.trail,c.trail||r.finish(),u(c.trail?"\u7EC7\u661F\u5DF2\u5F00\u542F":"\u661F\u56FE\u5DF2\u4FDD\u5B58"))}else if(w==="photo"){if(o.mode==="PAUSED"&&o.previous==="COVER")return;o.mode==="PAUSED"&&o.previous!=="PROLOGUE"&&o.send("back"),o.flying?(to(s,d,p.camera),r.finish()):(r.finish(),c.paint=!1),o.send("photo")}else o.mode==="PHOTO"?(w==="brush"&&(r.finish(),c.paint=!c.paint),w==="stamp"&&(r.finish(),r.paint(F,p.camera,c.depth)),w==="draw"&&r.paint(F,p.camera,c.depth),w==="finishStroke"&&r.finish(),["undo","clear","json"].includes(w)&&r[w](),w==="share"&&r.share().then(()=>u("\u5DF2\u590D\u5236\u661F\u56FE\u94FE\u63A5")).catch(()=>r.json()),w==="export"&&(c.busy=!0,ho(t,p,c.choice,(P,U)=>u("\u7ED8\u5236\u661F\u56FE  "+P+" / "+U)).then(()=>u("PNG \u5DF2\u5BFC\u51FA")).catch(P=>u(P.message)).finally(()=>c.busy=!1))):o.flying&&(w==="hide"&&(c.hide=!c.hide),(w==="roll"||w==="leftRoll")&&Zt(d,w==="roll"?1:-1),w==="sonar"&&f.pulse(d),w==="sing"&&f.sing(d,o.mode==="VOYAGE"),w==="view"&&(s.view=(s.view+1)%3),["chase","crown","wing"].includes(w)&&(s.view=["chase","crown","wing"].indexOf(w)))}let S=oo(ge,c,g);function T(w,F){h?.event(w),w==="breach"&&(p.flash=.62),w==="ignite"&&u(F+" \xB7 \u70B9\u4EAE"),w==="act"&&u(F===1?"\u7B2C\u4E8C\u5E55\u3000\u6CA7\u6E9F\u51CC\u7A7A  \xB7  \u5E7C\u9CB8\u5F52\u961F":"\u7B2C\u4E09\u5E55\u3000\u661F\u6F6E\u5408\u6714"),w==="locked"&&u("\u7B2C\u4E00\u5E55\u540E\u53EF\u53EC\u5524\u5E7C\u9CB8"),w==="bloom"&&u("\u6C34\u6BCD\u4E0A\u6D8C\u3000\u84C4\u80FD +25%"),w==="sing"&&u("\u9CB8\u7FA4\u56DE\u5E94"),w==="finish"&&(o.send("finish"),u("\u5408\u6714\u5B8C\u6210\u3000"+(f.race?F+(f.pure?" \xB7 \u7EAF\u51C0\u9886\u822A":""):"\u661F\u6D77\u6F2B\u6E38"),8))}function k(w){let F=Math.min(.1,Math.max(0,(w-x)*.001));if(x=w,a||document.hidden)return;b+=F;let P=S(F),U=innerWidth/innerHeight,L=n(F,i.tier,i.ssaa,t.caps);(!c.busy||!t.config)&&t.resize(...L,i.samples,i.atlas);let D=p;if(o.mode==="COVER"||o.mode==="PAUSED"&&o.previous==="COVER")y&&(c.pan=C(c.pan,0,3,F),c.tilt=C(c.tilt,0,3,F)),D=Qt(U,b,c.pan,c.tilt),D.threads=[],D.motes=[],r.present(D);else if(A){if(o.mode==="PROLOGUE"&&(R+=F),R>=28){M();return}D=A.frame(R,U)}else o.flying?(m(F*c.rate,ae=>{f.step(d,p,P,ae,o.mode==="VOYAGE",i.assist),c.trail&&r.trail(d)}),p.camera=ze(s,d,F,U),Object.assign(p,{charge:d.charge,breach:d.breach,breachSpeed:d.breachSpeed,rollSpark:d.rollSpark,skim:d.skim})):o.mode==="PHOTO"&&(p.camera=ze(s,d,F,U,!0)),f.present(d,p,(o.flying?o.mode:o.previous)==="VOYAGE"),r.present(p),(!f.endless||o.mode==="PHOTO")&&(p.palette=c.palette),p.dof=c.dof,p.focus=o.mode==="PHOTO"?s.range:19;D.dt=F,D.wall=b,D.timeScale=c.rate;let de=t.draw(D);if(h?.update(D,f,c),l.update(de,t,F),document.body.dataset.resolution=t.size.slice(0,2).join("x"),document.body.dataset.mode=o.mode,document.body.dataset.view=s.view,document.body.dataset.alt=d.pos[2].toFixed(1),document.body.dataset.x=d.pos[0].toFixed(1),!document.body.dataset.ready){if(t.gl.getError())throw Error("WebGL \u521D\u59CB\u5316\u5931\u8D25");document.body.dataset.ready="true",performance.mark("interactive")}}function _(w){try{k(w),requestAnimationFrame(_)}catch(F){Je(F)}}requestAnimationFrame(_)}pa().catch(Je);})();
