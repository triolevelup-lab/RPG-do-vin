// Anatomia v2. Medidas em mm no referencial da mão: palma, distal, polegar.
// As duas bases usam os mesmos pivôs e variam só a espessura dos tecidos.
import {add,mul,unit} from '../core/math/math.mjs';
export const digits=[
  {id:'index',name:'Indicador',w:39,lengths:[33,24,16],r:11.8,spread:.21},
  {id:'middle',name:'Médio',w:13,lengths:[36,26,17],r:12.1,spread:.055},
  {id:'ring',name:'Anelar',w:-13,lengths:[33,24,16],r:11.6,spread:-.095},
  {id:'little',name:'Mínimo',w:-39,lengths:[27,20,14],r:10.3,spread:-.28},
  {id:'thumb',name:'Polegar',lengths:[33,27,19],r:14}
];
export const palmAxis=unit([.22,.52,.83]);
export const gripCenter=[19,84,0];
export const wrist=s=>[s*.34,.68,.01];
export const local=(s,[u,v,w])=>[-s*u/1000,-v/1000,w/1000];
export const handPoint=(s,p)=>add(wrist(s),local(s,p));
export const digitId=(id,j,a)=>id+(j?j+1:'')+a;
export function digitBones(addBone,s,a){
  // Preserva o nó coletivo como raiz dos quatro dedos longos.
  addBone('fingers'+a,'hand'+a,handPoint(s,[-14,76,0]),'fixed',0,['palm']);
  for(const {id,w,lengths} of digits){
    const thumb=id==='thumb',dir=thumb?palmAxis:[0,1,0];
    let pos=thumb?[-3,35,30]:[-14,84,w];
    let parent=(thumb?'hand':'fingers')+a;
    lengths.forEach((length,j)=>{
      const key=digitId(id,j,a);
      const hinge=!thumb&&j>0;
      addBone(key,parent,handPoint(s,pos),hinge?'hinge':'ball',
        hinge?[0,j===1?1.95:1.55]:thumb?1.94:1.57,['digit',id],hinge?[0,0,-s]:null);
      parent=key;
      pos=add(pos,mul(dir,length));
    });
  }
}
