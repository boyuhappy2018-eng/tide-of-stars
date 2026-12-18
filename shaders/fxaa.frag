in vec2 uv;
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
