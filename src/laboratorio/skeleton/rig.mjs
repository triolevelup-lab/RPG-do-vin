import {digitBones,local,gripCenter} from './digits.mjs';
import {origin,identity,X,Y,Z,axis,trs,trsEm,compose,comporEm,inverse,sub,len,unit,dot} from '../core/math/math.mjs';

export const sides=[-1,1];
export const side=s=>s<0?'R':'L';
export function description(){
  const bones=[];
  const addBone=(id,parent,at,type='ball',limit=1.2,tags=[],hingeAxis=null)=>{
    bones.push({id,parent,at,type,limit,tags,hingeAxis});
  };
  addBone('root',null,origin,'fixed',0);
  addBone('pelvis','root',[0,.69,0]);
  addBone('spine','pelvis',[0,.81,0]);
  addBone('chest','spine',[0,.94,0]);
  addBone('neck','chest',[0,1.09,0]);
  addBone('head','neck',[0,1.19,0],'ball',1.3,['head']);
  for(const s of sides){
    const a=side(s);
    const limb=(name,parent,x,y,z=0,type='ball',limit=2.6,tags=[])=>addBone(name+a,parent,[s*x,y,z],type,limit,tags);
    limb('clavicle','chest',.059,1.044,0,'ball',.62);
    limb('arm','clavicle'+a,.202,1.026);
    limb('forearm','arm'+a,.276,.857,-.007,'hinge',[-2.5,0]);
    limb('hand','forearm'+a,.34,.68,.01,'ball',1.1,['hand_socket']);
    digitBones(addBone,s,a);
    limb('thigh','pelvis',.102,.67,0);
    limb('shin','thigh'+a,.103,.373,.013,'hinge',[0,2.55]);
    limb('foot','shin'+a,.106,.09,-.006,'ball',1.25,['foot']);
    limb('toes','foot'+a,.117,.041,.115,'hinge',[-.7,.45]);
  }
  return bones;
}
export function makeRig(def=description()){
  const ids=new Map(),bones=[];
  for(const {id,parent,at,type,limit,tags,hingeAxis} of def){
    if(ids.has(id)||(!parent&&bones.length)||(parent&&!ids.has(parent))||!at.every(Number.isFinite))
      throw Error('RIG_HIERARCHY '+id);
    const parentIndex=parent?ids.get(parent):-1;
    const t=sub(at,bones[parentIndex]?.at??origin);
    const restLocal=Object.freeze({t:Object.freeze(t),q:Object.freeze([...identity]),s:Object.freeze([1,1,1])});
    ids.set(id,bones.length);
    bones.push({id,parentIndex,at:[...at],tags,jointType:type,hingeAxis,limits:limit,length:len(t),axis:unit(t),restLocal,
      currentLocal:{...restLocal},inverseBind:new Float64Array(inverse(trs(at))),world:new Float64Array(16),skin:new Float64Array(16)});
  }
  const rig={schemaVersion:1,version:'humanoid-2',bones,ids,get:id=>bones[ids.get(id)],
    bindKey:JSON.stringify(bones.map(b=>[b.id,b.parentIndex,b.at])),
    sockets:{head:['head',trs([0,.443,0])],back:['chest',trs([0,0,-.122])],waist:['pelvis',trs([0,.113,0])],
      handR:['handR',trs(local(-1,gripCenter))],handL:['handL',trs(local(1,gripCenter))]}};
  return fk(rig);
}
export function resetPose(rig){
  for(const b of rig.bones)b.currentLocal={...b.restLocal};
}
// "world" e "skin" de cada osso são reescritos no mesmo lugar: quem quiser guardar um quadro copia.
const LOCAL=new Float64Array(16),PADRAO=new Float64Array(trs());
export function fk(rig,model=PADRAO){
  const L=rig.bones;
  for(let i=0;i<L.length;i++){
    const b=L[i],c=b.currentLocal;
    comporEm(b.world,b.parentIndex<0?model:L[b.parentIndex].world,trsEm(LOCAL,c.t,c.q,c.s));
    comporEm(b.skin,b.world,b.inverseBind);
  }
  return rig;
}
export function socket(rig,id){
  const pair=rig.sockets[id];
  if(!pair)throw Error('SOCKET_ID');
  return compose(rig.get(pair[0]).world,pair[1]);
}
export function limits(rig){
  for(const b of rig.bones){
    const {q}=b.currentLocal;
    if(b.jointType==='hinge'){
      const hinge=b.hingeAxis??X;
      const angle=2*Math.atan2(dot(hinge,q),q[3]);
      b.currentLocal.q=axis(hinge,Math.max(b.limits[0],Math.min(angle,b.limits[1])));
    }else if(b.jointType==='ball'&&Math.abs(q[3])<Math.cos(b.limits/2)){
      b.currentLocal.q=axis(q.slice(0,3),Math.sign(q[3]||1)*b.limits);
    }
  }
}

// Mesmos 54 IDs. O terceiro corpo tem outro repouso e outras inversas.
export function animeRig(){
  const def=description();
  const axial={pelvis:.91,spine:1.075,chest:1.245,neck:1.414,head:1.522};
  const limb={clavicle:[.051,1.36,0],arm:[.156,1.338,0],
    forearm:[.227,1.087,-.007],thigh:[.092,.89,0],shin:[.092,.478,.013],
    foot:[.092,.09,-.006],toes:[.098,.042,.108]};
  for(const b of def){
    if(axial[b.id])b.at=[0,axial[b.id],0];
    else if(b.parent){
      const s=b.id.endsWith('R')?-1:1,key=b.id.slice(0,-1);
      if(limb[key]){
        const [x,y,z]=limb[key];b.at=[x*s,y,z];
      }else b.at=[b.at[0]-.052*s,b.at[1]+.166,b.at[2]];
    }
  }
  const rig=makeRig(def);
  rig.version='humanoid-2-long';rig.tall=true;
  rig.sockets.head=['head',trs([0,.288,0])];
  rig.sockets.waist=['spine',trs([0,0,0])];
  return rig;
}
