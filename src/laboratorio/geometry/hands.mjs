import {add,mul,unit,cross,mix,lerp,smooth} from '../core/math/math.mjs';
import {digits,digitId,palmAxis,handPoint} from '../skeleton/digits.mjs';
import {sides,side} from '../skeleton/rig.mjs';
import {mesh} from './mesh.mjs';

const tau=2*Math.PI;
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));

// Recorta as duas pontas do campo do braço. A borda de cada corte é
// um ciclo orientado. A mão compartilha seus índices com o antebraço.
export function attachHands(body,wide,fine=false){
  const {positions:p,indices:t}=body??{positions:[],indices:[]},points=[],faces=[],weights=[],remap=new Map();
  const keep=i=>{
    if(!remap.has(i)){
      remap.set(i,points.length);
      points.push(Array.from(p.subarray(i*3,i*3+3)));
    }
    return remap.get(i);
  };
  const cut=i=>Math.abs(p[3*i])>.239&&p[3*i+1]<.687;
  const border=new Map();
  for(let i=0;i<t.length;i+=3){
    const a=t[i],b=t[i+1],c=t[i+2];
    if(cut(a)||cut(b)||cut(c))continue;
    const tri=[keep(a),keep(b),keep(c)];
    faces.push(...tri);
    if(p[3*a+1]>.77||Math.abs(p[3*a])<.20)continue;
    for(let j=0;j<3;j++){
      const u=tri[j],v=tri[(j+1)%3];
      if(!border.delete(v*body.positions.length+u))border.set(u*body.positions.length+v,[u,v]);
    }
  }
  const blend=new Map();
  const addPoint=(p,w)=>{weights[points.length]=w;return points.push(p)-1};
  for(const s of sides){
    const a=side(s),hand='hand'+a,group='fingers'+a;
    const pair=(from,to,q)=>[[from,1-q],[to,q]];
    const tri=(i,j,k)=>s>0?faces.push(i,j,k):faces.push(i,k,j);
    const ring=(count,f)=>range(count,i=>f((i+1)*tau/count,i));
    const link=(prev,next,hole=false)=>{
      const n=prev.length;
      for(let i=0;i<n;i++){
        if(hole&&i>=15&&i<19)continue;
        const j=(i+1)%n;
        tri(prev[i],next[i],next[j]);tri(prev[i],next[j],prev[j]);
      }
    };
    const size=wide?1.055:.976;
    let seam;
    if(!body&&fine){
      // Base longa. Fileiras em mm no referencial da mão. O braço inteiro
      // termina no primeiro anel da palma, sem tampas sobrepostas no pulso.
      const section=[
        [-525,132, 9, 12,-10],[-511,130,36,39,-10],[-487,124,50,51,-10],
        [-456,116,51,52,-10],[-415,106,48,48,-11],[-367,93,44,44,-13],
        [-321,80,39,39,-15],[-278,69,36,36,-17],[-256,64,36,36,-17],
        [-242,61,36,36,-17],[-227,57,36,36,-16],[-206,51,39,39,-14],
        [-181,45,42,42,-11],[-151,37,42,42,-8],[-115,28,38,39,-5],
        [-78,19,32,34,-3],[-49,12,27,31,-2],[-28,7,24,29,-1],
        [-14,3,23,28,0],[-6,1,23,28,0]
      ];
      const pole=addPoint(handPoint(s,[132,-528,-10]),[['arm'+a,1]]);
      for(const [v,u,h,b,w] of section){
        const weight=v< -90?pair('arm'+a,'forearm'+a,smooth(-290,-200,v)):
          pair('forearm'+a,hand,smooth(-38,32,v));
        const row=range(36,i=>{
          const angle=i*tau/36;
          return addPoint(handPoint(s,[u+h*Math.sin(angle),v,w-b*Math.cos(angle)]),weight);
        });
        if(seam)link(seam,row);
        else row.forEach((id,i)=>tri(pole,id,row[(i+1)%36]));
        seam=row;
      }
    }else{
      const edge=new Map();
      for(const [u,v] of border.values()){
        const [x,y]=points[u];
        if(s*x>.24&&y<.734)edge.set(s>0?u:v,s>0?v:u);
      }
      const angle=i=>Math.atan2(.335-s*points[i][0],.01-points[i][2]);
      const first=[...edge.keys()].sort((u,v)=>Math.abs(angle(u))-Math.abs(angle(v)))[0];
      seam=[first];
      while(seam.length<edge.size)seam.push(edge.get(seam.at(-1)));
      if(first===undefined||seam.length<8||new Set(seam).size!==edge.size||edge.get(seam.at(-1))!==first)throw Error('WRIST_TOPOLOGY');
      const seamAngle=angle(first);
      seam.forEach((id,i)=>{
        const phi=seamAngle+i*tau/seam.length;
        // Uniformiza o último anel sem propagar o recorte aos anéis do braço.
        points[id]=handPoint(s,[(wide?43:39)*Math.sin(phi)+4,-13,-44*size*Math.cos(phi)]);
        blend.set(id,.48);
        weights[id]=pair(hand,'forearm'+a,.65);
      });
    }
    const rows=[];
    // Altura distal, centro, meia espessura, meia largura, transição para nós.
    for(const [v,u,h,b,k] of [
      [2,-1,fine?25:34,fine?34:41,0],[14,-4,fine?26:29,fine?40:42,.1],[25,-7,26,47,.23],
      [36,-9,25,51,.45],[47,-11,24,53,.68],[58,-13,23,54,.83],
      [68,-14,21,54,.95],[75,-14,17,53,1],[81,-14,12,52,1]]){
      const row=ring(36,(phi,i)=>{
        const j=i<17?i:i===17?16:i===35?0:34-i;
        const f=j/8-1,front=i<17?1:i===17||i===35?0:-1;
        const pad=front>0?5*Math.exp(-((v-38)**2/590+(f-.57)**2/.16)):0;
        const thickness=Math.sqrt(1-.81*f**4);
        const contour=mix(Math.sin(phi),front*thickness,k);
        // Afina o dorso e as laterais. A polpa que recebe o cabo mantém a medida.
        const depth=u+size*h*contour*(1-(fine?.19:.085)*smooth(0,-.76,contour))+pad;
        const w=mix(-Math.cos(phi),f,k)*b*mix(size,1,k)*(1-(fine?.12:.047)*(1-k));
        const weight=fine&&v<32?pair('forearm'+a,hand,smooth(-38,32,v)):
          v<25?pair(hand,'forearm'+a,.35*(1-v/25)):pair(hand,group,smooth(50,81,v));
        // Três pontos internos da abertura do polegar não fazem parte da superfície.
        if(v>14&&v<58&&i>15&&i<19)return null;
        return addPoint(handPoint(s,[depth,v,w]),weight);
      });
      row.forEach((id,i)=>{
        if(id===null)return;
        if(v<15||v>=75)blend.set(id,.28);
        if(i>=14&&i<=20&&v>=14&&v<=58)blend.set(id,.52);
      });
      if(rows.length)link(rows.at(-1),row,v>14&&v<=58);
      rows.push(row);
    }
    // Costura entre anéis com contagens diferentes, avançando na ordem angular.
    const start=[rows[0][35],...rows[0].slice(0,35)];
    const n=seam.length;
    for(let i=0,j=0;i<n||j<36;){
      const u=seam[i%n],v=start[j%36];
      if((i+1)/n<(j+1)/36){i++;tri(u,v,seam[i%n])}
      else{j++;tri(u,v,start[j%36])}
    }
    const base=rows.at(-1);
    const webs=[base[35],...[4,8,12].map(j=>addPoint(handPoint(s,[-14,81,6.5*j-52]),[[group,1]])),base[17]];
    for(const {id,w,lengths,r} of digits){
      const thumb=id==='thumb',bone=j=>digitId(id,j,a);
      const [l1,l2,l3]=lengths,end=l1+l2+l3;
      const radius=size*r;
      const dir=thumb?palmAxis:[0,1,0];
      const center=thumb?[-3,35,30]:[-14,84,w];
      const A=thumb?unit([0,-dir[2],dir[1]]):[0,0,-1];
      const B=cross(A,dir);
      const j=(w+39)/26;
      let prev=thumb?[...rows[1].slice(15,20),...[2,3,4].map(i=>rows[i][19]),
        ...rows[5].slice(15,20).reverse(),...[4,3,2].map(i=>rows[i][15])]:
        [webs[j],...base.slice(j*4,j*4+5),webs[j+1],...base.slice(30-j*4,35-j*4)];
      const sections=thumb?[[24,1.14],[29,1.08]]:[[4,1.04],[10,1],[l1-10,.95]];
      sections.push([l1-3,.99],[l1+2,.99],[l1+8,.92],[l1+l2-6,.87],
        [l1+l2,.91],[l1+l2+5,.86],[end-3,.84],[end+1,.78],[end+4.5,.59],[end+radius*.625,.32]);
      for(const [distance,scale] of sections){
        const pos=add(center,mul(dir,distance));
        const influence=distance<l1-10?pair(thumb?hand:group,bone(0),thumb?smooth(12,31,distance):smooth(-3,10,distance)):
          distance<l1+l2*.5?pair(bone(0),bone(1),smooth(l1-10,l1+10,distance)):
          pair(bone(1),bone(2),smooth(l1+l2-8,l1+l2+8,distance));
        const next=range(prev.length,i=>{
          const phi=i*tau/prev.length-(thumb?Math.PI/4:0);
          const normal=add(mul(A,Math.cos(phi)),mul(B,Math.sin(phi)));
          const tip=smooth(end-15,end+4,distance);
          const taper=(fine?.14:.072)*smooth(1,l1-3,distance);
          // Variação de seção e ponta arredondada, sem deslocar o eixo das falanges.
          if(!thumb){
            normal[2]*=1-taper-.055*tip;
            if(normal[0]<0)normal[0]*=1-taper-.085*tip;
            normal[1]+=.056*tip;
          }else normal[2]*=1-.074*tip;
          return addPoint(handPoint(s,add(pos,mul(normal,radius*scale))),influence);
        });
        if(thumb&&distance<=30)next.forEach(id=>blend.set(id,.32));
        if(!thumb&&distance===4)next.forEach(id=>blend.set(id,.23));
        link(prev,next);prev=next;
      }
      const tip=addPoint(handPoint(s,add(center,mul(dir,end+radius*.69))),[[bone(2),1]]);
      prev.forEach((v,i)=>tri(v,tip,prev[(i+1)%prev.length]));
    }
  }
  // Relaxamento local nas transições de densidade, preservando as falanges.
  const neighbors=new Map([...blend.keys()].map(id=>[id,[]]));
  for(let i=0;i<faces.length;i++)neighbors.get(faces[i])?.push(faces[i%3===2?i-2:i+1]);
  for(let pass=0;pass<3;pass++){
    const copy=points.slice();
    for(const [id,near] of neighbors){
      const mean=[0,0,0];
      for(const j of near)for(let k=0;k<3;k++)mean[k]+=copy[j][k]/near.length;
      points[id]=lerp(copy[id],mean,blend.get(id));
    }
  }
  const m=mesh('body',points.flat(),faces,'skin');
  m.handWeights=weights;
  return m;
}
