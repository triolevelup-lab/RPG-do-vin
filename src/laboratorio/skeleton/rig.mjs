import {digitBones,local,gripCenter} from './digits.mjs';
import {origin,identity,X,Y,Z,axis,trs,trsEm,compose,inverse,sub,len,unit,dot} from '../core/math/math.mjs';
import {quebrados} from '../core/math/contas.mjs';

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
    const restLocal=Object.freeze({t:quebrados(t),q:quebrados(identity),s:quebrados([1,1,1])});// ninguém escreve nestas listas
    ids.set(id,bones.length);
    bones.push({id,parentIndex,at:[...at],tags,jointType:type,hingeAxis,limits:limit,length:len(t),axis:unit(t),restLocal,
      currentLocal:{...restLocal},meu:quebrados(identity),inverseBind:new Float64Array(inverse(trs(at))),world:new Float64Array(16),skin:new Float64Array(16)});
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
// As duas contas são as de math.mjs, só que servem apenas aos ossos: vendo sempre o mesmo tipo de lista, o navegador
// não cria nada na memória ao ler os números.
const LOCAL=new Float64Array(16),PADRAO=new Float64Array(trs()),MODELO=new Float64Array(16);
function doOsso(o,t,q,s){
  const x=q[0],y=q[1],z=q[2],w=q[3],a=s[0],b=s[1],c=s[2],xx=x*x,yy=y*y,zz=z*z,ww=w*w,xy=x*y,xz=x*z,yz=y*z,wx=w*x,wy=w*y,wz=w*z;
  o[0]=(ww+xx-zz-yy)*a;o[1]=(wz+xy+wz+xy)*a;o[2]=(xz-wy-wy+xz)*a;o[3]=0;
  o[4]=(xy-wz-wz+xy)*b;o[5]=(ww+yy-xx-zz)*b;o[6]=(wx+yz+yz+wx)*b;o[7]=0;
  o[8]=(wy+xz+xz+wy)*c;o[9]=(yz-wx-wx+yz)*c;o[10]=(ww+zz-yy-xx)*c;o[11]=0;
  o[12]=t[0];o[13]=t[1];o[14]=t[2];o[15]=1;
}
function encaixar(o,a,b){
  const a0=a[0],a1=a[1],a2=a[2],a3=a[3],a4=a[4],a5=a[5],a6=a[6],a7=a[7],a8=a[8],a9=a[9],a10=a[10],a11=a[11],a12=a[12],a13=a[13],a14=a[14],a15=a[15];
  for(let c=0;c<16;c+=4){const x=b[c],y=b[c+1],z=b[c+2],w=b[c+3];o[c]=a0*x+a4*y+a8*z+a12*w;o[c+1]=a1*x+a5*y+a9*z+a13*w;o[c+2]=a2*x+a6*y+a10*z+a14*w;o[c+3]=a3*x+a7*y+a11*z+a15*w}
}
export function fk(rig,model=PADRAO){
  const L=rig.bones;if(!(model instanceof Float64Array)){for(let i=0;i<16;i++)MODELO[i]=model[i];model=MODELO}
  for(let i=0;i<L.length;i++){
    const b=L[i],c=b.currentLocal;doOsso(LOCAL,c.t,c.q,c.s);
    encaixar(b.world,b.parentIndex<0?model:L[b.parentIndex].world,LOCAL);encaixar(b.skin,b.world,b.inverseBind);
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
