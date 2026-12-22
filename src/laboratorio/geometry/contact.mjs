// Encaixe em milímetros, independente da malha visual fora da zona de apoio.
// Eixos U (palma), V (dedos estendidos), W (ao longo do cabo).
import {digits} from '../skeleton/digits.mjs';
import {clamp} from '../core/math/math.mjs';

export const handles={
  ember:['round',32],sword:['oval',30],bow:['oval',26],staff:['round',34],knife:['flat',24],scythe:['waist',32]
};
export const profiles=['round','oval','flat','cone','waist','organic'];
export function handleMesh(type,width,profile){
  if(!profiles.includes(type)||!(width>=22&&width<=36))throw Error('GRIP_PROFILE');
  const positions=[],indices=[],n=profile?.length??32;
  const levels=[-67,-62,-48,-32,-16,0,16,32,48,62,67];
  const power=x=>Math.sign(x)*Math.pow(Math.abs(x),.39);
  for(const [j,z] of levels.entries()){
    const r=width*.5*(type==='cone'?1+.22*z/67:type==='waist'?.82+.18*(z/60)**2:1);
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n,c=Math.cos(a),s=Math.sin(a);
      let u=r*c,v=r*s;
      if(type==='flat'){u=r*power(c);v=.80*r*power(s)}
      if(type==='oval')v*=1.32;
      if(type==='organic'){
        const k=.94+.125*Math.cos(3*a+z*.026);
        u=u*k+1.85*Math.sin(z*.056);v=v*k+1.25*Math.cos(z*.06);
      }
      if(profile){u*=profile[i];v*=profile[i]}
      positions.push(u,v,z);
      const k=j*n+i,l=j*n+(i+1)%n;
      if(j)indices.push(k-n,l-n,k,l-n,l,k);
    }
  }
  const last=(levels.length-1)*n;
  for(let i=1;i<n-1;i++)indices.push(0,i+1,i,last,last+i,last+i+1);
  return {positions,indices};
}

// É possível fornecer qualquer triangulação local. Recorta cada triângulo
// nas alturas das falanges. Amostra também as faces largas, não só os cantos.
export function section({positions:p,indices:f},w){
  const points=[];
  for(let i=0;i<f.length;i+=3){
    const ends=[];
    for(let j=0;j<3;j++){
      const a=f[i+j]*3,b=f[i+(j+1)%3]*3;
      const h=p[a+2]-w,k=p[b+2]-w;
      if((h<0)===(k<0))continue;
      const t=h/(h-k);
      ends.push([p[a]+t*(p[b]-p[a]),p[a+1]+t*(p[b+1]-p[a+1])]);
    }
    if(ends.length!==2)continue;
    const [[x,y],[u,v]]=ends,n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)/1.5));
    for(let j=0;j<=n;j++)points.push([x+(u-x)*j/n,y+(v-y)*j/n]);
  }
  if(!points.length||!points.every(p=>p.every(Number.isFinite)))throw Error('GRIP_SECTION');
  return points;
}

function wrapSection(points,digit,center){
  let u=-14-center,v=0,theta=0;
  const pad=digit.r*.91;
  return digit.lengths.map((length,j)=>{
    let turn=[1.5,1.95,1.55][j];
    for(const [x,y] of points){
      const dx=x-u,dy=y-v,d=Math.hypot(dx,dy);
      if(d>length+pad||d<pad-.05)continue;
      const a=Math.atan2(dx,dy)-theta;
      const tangent=d*d-pad*pad<=length*length?
        Math.asin(Math.min(1,pad/d)):Math.acos(clamp((d*d+length*length-pad*pad)/(2*d*length),-1,1));
      const delta=Math.atan2(Math.sin(a-tangent),Math.cos(a-tangent));
      if(delta>=-.0001)turn=Math.min(turn,Math.max(0,delta));
    }
    theta+=turn;u+=length*Math.sin(theta);v+=length*Math.cos(theta);
    return turn;
  });
}

export function fitGrip(geometry){
  const sections=digits.slice(0,4).map(d=>section(geometry,d.w));
  const thumb=section(geometry,29);
  const all=sections.flat().concat(thumb);
  let min=Infinity,max=-Infinity,depth=0;
  for(const [x,y] of all){min=Math.min(min,x);max=Math.max(max,x);depth=Math.max(depth,Math.abs(y))}
  if(max-min>43||max-min<12||depth>28||min>=0||max<=0)throw Error('GRIP_REACH');
  const center=3-min;
  const angles=sections.map((pts,i)=>wrapSection(pts,digits[i],center));
  const reach=clamp((center+thumb.reduce((m,p)=>Math.max(m,p[0]),0)-35)*.62,-9,6);
  const bend=clamp((thumb.reduce((m,p)=>Math.max(m,-p[1]),0)-16)*.38,-4,4);
  return {center,angles,opposition:[[22+reach,16-bend,17],[21+reach*.6,11,-11],[5-reach*.4,15+bend,-13]]};
}

const cache=new Map();
export function handleFor(item){
  if(cache.has(item))return cache.get(item);
  const [type,size]=Object.hasOwn(handles,item)?handles[item]:item.split('-');
  if(!profiles.includes(type)||![24,26,28,30,32,34,36].includes(+size)||(!Object.hasOwn(handles,item)&&item!==type+'-'+Number(size)))throw Error('GRASP_ITEM');
  const geometry=handleMesh(type,+size);
  const handle={type,width:+size,geometry,...fitGrip(geometry)};
  cache.set(item,handle);
  return handle;
}
