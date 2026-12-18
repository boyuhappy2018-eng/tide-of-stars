import {ASTROLABE} from '../core/constants.js'
import {add,sub,dot,scale,cross,length,unit,lerp,clamp} from '../core/math.js'
import {floorAt} from '../core/basin.js'
export const acts=['深蓝初醒','沧溟凌空','星潮合朔']
const atlas=[
 ['鲸鱼座',[0,61,9],[0,123,-13],[6,191,-29],[43,239,-24],[106,250,-11]],
 ['海豚座',[163,214,17],[186,145,34],[154,73,11],[95,48,-10],[40,105,-27]],
 ['船帆座',[-19,162,-30],[-83,194,-25],[-143,234,-31],[-164,308,-12],[-137,374,32]],
 ['天鹅座',[-111,440,24],[-112,505,10],[-95,580,2],[-44,628,1.8],[24,614,3]],
 ['天琴座',[79,562,27],[145,533,62],[205,575,44],[198,631,10],[152,676,-17]],
 ['天龙座',[92,690,5],[35,737,38],[-35,759,61],[-104,764,27],[-158,811,2]],
 ['飞马座',[-185,888,11],[-162,960,42],[-96,998,66],[-36,955,54],[7,889,26]],
 ['仙女座',[68,839,9],[145,852,1.8],[179,925,32],[149,992,50],[91,1016,21]],
 ['星冕座',[36,980,-17],[-12,920,-31],[-60,937,-29],[-71,992,-12],[-31,1038,24],[-6,1087,69],ASTROLABE.slice(0,3)]
]
export function spline(a,b,c,d,f){
 const f2=f*f,f3=f2*f
 return b.map((v,i)=>v+.5*((c[i]-a[i])*f+(2*a[i]-5*v+4*c[i]-d[i])*f2+(3*v-a[i]-3*c[i]+d[i])*f3))
}
export function disk(pos,normal,radius){
 const right=unit(cross(normal,Math.abs(normal[2])>.99?[0,1,0]:[0,0,1]))
 return {pos,normal,right,up:unit(cross(right,normal)),radius}
}
export function swept(a,b,g){
 const from=dot(sub(a,g.pos),g.normal),to=dot(sub(b,g.pos),g.normal)
 if(from>0||to<0||to-from<1e-8)return false
 const p=sub(lerp(a,b,-from/(to-from)),g.pos)
 return dot(p,p)<=g.radius*g.radius+1e-7
}
export function story(){
 const all=[]
 for(const [i,[name,...path]] of atlas.entries())path.forEach((pos,j)=>{
   all.push({name,pos,act:Math.floor(i/3),group:i,start:j===0,last:j===path.length-1})
 })
 return all.map((node,i)=>{
   const a=all[i-1]?.pos||[0,0,12],b=all[i+1]?.pos||[0,1210,95]
   const normal=unit(add(unit(sub(node.pos,a)),unit(sub(b,node.pos))))
   const heart=i===all.length-1
   return {...node,...disk(node.pos,heart?[0,1,0]:normal,heart?45:node.act===0?13:11.5),heart}
 })
}
export function infinite(group){
 // A continuous, periodically curling orbit. Only the local course window is retained.
 const at=i=>{
   // Deterministic, incommensurate frequencies keep the course in the basin.
   const x=174*Math.sin(.38*i)+23*Math.sin(.21*i)
   const y=468-425*Math.cos(.14*i)+31*Math.sin(.24*i)
   const z=14+42*Math.sin(.51*i)+7*Math.cos(.32*i)
   return [x,y,Math.max(z,floorAt(x,y)+8)]
 }
 const count=6
 return Array.from({length:count},(_,j)=>{
   const i=count*group+j+1
   return {...disk(at(i),unit(sub(at(i+1),at(i-1))),14),group,act:group%3,name:atlas[(group*5)%9][0],start:!j,last:j===count-1}
 })
}
