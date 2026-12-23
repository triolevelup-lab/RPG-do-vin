// Corpo, cabeça e olhos do Character Engine, prontos para vestir, e a conversão
// da roupa costurada no ateliê para a malha compacta que o jogo desenha.
import {feminine,headField,shape,makeBody,makeHead} from '../laboratorio/modules/body.mjs';
import {mesh} from '../laboratorio/geometry/mesh.mjs';
import {bind} from '../laboratorio/deformation/skin.mjs';
import {M} from '../nucleo/tintas.mjs';

// Placas curvas dos olhos, coladas na face pelo zero do perfil da cabeça.
function rosto(rig,base=feminine,n=16){
  const [cx,cy,rx,ry]=base.eye,p=[],t=[],coords=[];
  for(const sign of [-1,1]){
    const offset=p.length/3;
    for(let j=0;j<=n;j++){
      const v=j/n*2-1,y=cy+ry*v,field=headField(y,base);
      for(let i=0;i<=n;i++){
        const u=i/n*2-1,x=cx*sign+rx*u;let lo=0,hi=.26;
        for(let k=0;k<17;k++){const z=(lo+hi)/2;if(field(x,z)<0)lo=z;else hi=z}
        p.push(x,y,hi+.002);coords.push(i/n,j/n);
        const a=offset+(n+1)*j+i;if(i*j)t.push(a-n-2,a-n-1,a,a-n-2,a,a-1);
      }
    }
  }
  const m=mesh('eyes',p,t,'eyes');m.shapeId=base.id;m.uvs.set(coords);return bind(m,rig,'head');
}
export function partesDoCorpo(rig,modelo,{hCorpo=.018,hCabeca=.016,olhos=16}={}){
  const base=shape(modelo);let corpo,cabeca,placas;// cada parte só é modelada quando alguém usa
  return {get corpo(){return corpo??=bind(makeBody(hCorpo,base),rig)},get cabeca(){return cabeca??=bind(makeHead(hCabeca,base),rig,'head')},get olhos(){return placas??=rosto(rig,base,olhos)}};
}
// Junta peças de pele e o traje numa malha só. pele: [{malha,mat,cor,fatia}]
export function compactar(traje,pele,passo=36){
  const n=traje.pontos+pele.reduce((a,p)=>a+p.malha.positions.length/3,0),dados=new ArrayBuffer(n*passo),f=new Float32Array(dados),b=new Int8Array(dados),u=new Uint8Array(dados),idx=[];let v=0;
  const um=(p,i,nn,mat,js,j0,ws,c,fatia,uv)=>{
    if(typeof c==='function')c=c(uv[i*2],uv[i*2+1]);// cor que muda pela peça (íris de duas cores)
    const k=v*9,q=v*passo;f[k]=p[i*3];f[k+1]=p[i*3+1];f[k+2]=p[i*3+2];
    for(let c=0;c<3;c++)b[q+12+c]=Math.max(-127,Math.min(127,Math.round(nn[i*3+c]*127)));b[q+15]=mat;
    let s=0,maior=0;for(let c=0;c<4;c++){u[q+16+c]=js[j0+c];const w=Math.round(ws[j0+c]*255);u[q+20+c]=w;s+=w;if(ws[j0+c]>ws[j0+maior])maior=c}u[q+20+maior]+=255-s;
    for(let k2=0;k2<3;k2++)u[q+24+k2]=Math.max(0,Math.min(255,Math.round(c[k2]*255)));u[q+27]=fatia;f[k+7]=uv[i*2];f[k+8]=uv[i*2+1];v++;
  };
  for(const {malha:m,mat,cor,fatia=0} of pele){
    // só guarda os pontos usados: a pele escondida pela roupa não pesa
    const novo=new Map();
    for(const i of m.indices){if(!novo.has(i)){novo.set(i,v);um(m.positions,i,m.normals,mat,m.joints,i*4,m.weights,cor,fatia,m.uvs)}idx.push(novo.get(i))}
  }
  const b0=v;for(let i=0;i<traje.pontos;i++)um(traje.posicoes,i,traje.normais,traje.materiais[i],traje.ossos,i*4,traje.pesos,[traje.cores[i*3],traje.cores[i*3+1],traje.cores[i*3+2]],traje.fatias[i],traje.uvs);
  for(const i of traje.indices)idx.push(b0+i);
  return {dados:new Uint8Array(dados,0,v*passo).slice(),indices:v<65536?new Uint16Array(idx):new Uint32Array(idx),pontos:v,soltos:traje.soltos};
}
export const peca={corpo:(m,cor,fatia)=>({malha:m,mat:M.pele,cor,fatia}),cabeca:(m,cor,fatia)=>({malha:m,mat:M.rosto,cor,fatia}),olhos:(m,cor,fatia)=>({malha:m,mat:M.olho,cor,fatia})};
