// As armas em cena: uma malha por tipo e uma linha de ossos para cada cópia, na mão de alguém ou voando.
import {OSSOS_ARMA} from '../gente/armas.mjs';
const N=OSSOS_ARMA.length,LINHA=N*12;
export function armamento(R,equipe){
  const tipos=new Map();
  const falta=ids=>ids.filter(id=>!tipos.get(id)?.malha).map(id=>[['arma',id],m=>{tipo(id).malha??=R.malhaGente(m)}]);
  function tipo(id,cabe=8){let t=tipos.get(id);if(!t){t={id,malha:null,ossos:null,dados:new Float32Array(LINHA*cabe),cabe,copias:[],lista:[],grupo:null};tipos.set(id,t)}return t}
  // Uma cópia nova. "cabe" é quantas podem existir ao mesmo tempo (as flechas pedem mais).
  function nova(id,cabe){
    const t=tipo(id,cabe);let c=t.copias.find(c=>c.livre);
    if(!c){if(t.copias.length>=t.cabe)return null;c={tipo:t,linha:t.copias.length,item:{x:0,y:0,z:0,g:0,k:1,l0:t.copias.length,pal:0,oculto:true}};t.copias.push(c);t.lista.push(c.item)}
    c.livre=false;c.item.oculto=true;c.puxa=0;c.comFlecha=false;return c;
  }
  const guardar=c=>{c.livre=true;c.item.oculto=true};
  // matriz (coluna a coluna) vezes um deslocamento no espaço da arma, escrita no osso b da linha
  function osso(c,b,m,dx,dy,dz,some=false){
    const d=c.tipo.dados,o=c.linha*LINHA+b*12;if(some){d.fill(0,o,o+12);return}
    for(let l=0;l<3;l++){d[o+l*4]=m[l];d[o+l*4+1]=m[4+l];d[o+l*4+2]=m[8+l];d[o+l*4+3]=m[12+l]+m[l]*dx+m[4+l]*dy+m[8+l]*dz}
  }
  function escrever(c,m,[dx,dy,dz]){osso(c,0,m,dx,dy,dz);osso(c,1,m,dx,dy+c.puxa,dz);osso(c,2,m,dx,dy+c.puxa,dz,!c.comFlecha);osso(c,3,m,dx,dy,dz)}
  // Na mão: segue o cabo que a técnica do corpo calcula. "pega" é onde a palma fica na peça.
  const ZERO=[0,0,0];
  function naMao(c,h,pega=ZERO){const m=h.cabo();if(!m){c.item.oculto=true;return}const i=c.item;i.x=h.x;i.y=h.y;i.z=h.z;i.g=h.giro;i.k=h.k;i.oculto=h.oculto;escrever(c,m,pega)}
  // Solta no mundo: q é o giro (quatérnio) e s o tamanho
  const Mq=new Float64Array(16);
  function solta(c,x,y,z,q,s=1){
    const [a,b,d,w]=q,i=c.item;Mq[0]=1-2*(b*b+d*d);Mq[1]=2*(a*b+d*w);Mq[2]=2*(a*d-b*w);Mq[4]=2*(a*b-d*w);Mq[5]=1-2*(a*a+d*d);Mq[6]=2*(b*d+a*w);Mq[8]=2*(a*d+b*w);Mq[9]=2*(b*d-a*w);Mq[10]=1-2*(a*a+b*b);Mq[12]=Mq[13]=Mq[14]=0;
    i.x=x;i.y=y;i.z=z;i.g=0;i.k=s;i.oculto=false;escrever(c,Mq,ZERO);
  }
  // grupos para a cena; as malhas precisam ter chegado da oficina
  function gente(ids){
    return ids.map(id=>{const t=tipo(id);if(!t.malha)equipe.ja(falta([id]));t.ossos??=R.texturaOssos(N,t.cabe,t.dados);return t.grupo??={malha:t.malha,ossos:t.ossos,lista:t.lista,semSombra:id==='flecha'}});
  }
  function mandar(){for(const t of tipos.values())if(t.ossos&&t.lista.some(i=>!i.oculto))R.mandarOssos(t.ossos,N,t.dados,0,t.cabe)}
  function soltar(){for(const t of tipos.values()){t.malha?.soltar();if(t.ossos)R.soltarTextura(t.ossos)}tipos.clear()}
  return {falta,nova,guardar,naMao,solta,gente,mandar,soltar,tipo};
}
