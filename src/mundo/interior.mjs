// Paredes, portas e pisos dos interiores. O teto não existe e a parede da frente é
// só um degrau, para a câmera enxergar o cômodo inteiro.
import {T,clarear} from '../pecas/obra.mjs';
import {COR as C,led,fita} from '../pecas/moveis.mjs';
import {escrever} from '../pecas/letreiros.mjs';
import {novaCena} from './cena.mjs';
export const ALTO=2.7;
export function comodo(id,nome,w,d,op={}){
  const c=novaCena(id,nome,{x0:-w/2,x1:w/2,z0:-d/2,z1:d/2},{dentro:true,alto:op.alto??Math.max(5.4,ALTO*.863+d*.506+.7),cz:-ALTO*.863/2/.5055+.15,fundo:[.022,.016,.045]}),o=c.obra;
  c.w=w;c.d=d;c.portas=op.portas??[];
  const X=w/2,Z=d/2,E=.16,cor=op.parede??C.parede,corE=op.topo??[.13,.115,.20];
  // piso
  const z0=op.vala??-Z;// na plataforma do metrô o piso começa depois da vala dos trilhos
  o.parte({semLinha:true,semSombra:true},()=>o.chao(-X,z0,X,Z,0,{cor:op.pisoCor??[.60,.55,.70],tipo:op.piso??T.piso,x:op.pisoTam??4,b:op.pisoBrilho??.3,uv:[[-X,Z],[X,Z],[X,z0],[-X,z0]]}));
  const vaos=l=>c.portas.filter(p=>p.lado===l).map(p=>[p.em-(p.larg??1.15)/2,p.em+(p.larg??1.15)/2,p]).sort((a,b)=>a[0]-b[0]);
  const trechos=(l,a,b)=>{const r=[];let k=a;for(const [i,j] of vaos(l)){if(i>k)r.push([k,i]);k=j}if(b>k)r.push([k,b]);return r};
  o.parte({parede:1},()=>{
    // fundo
    const pn={cor,tipo:op.tipoParede??T.parede,x:op.painel??12,sem:'bn',topo:{cor:corE,tipo:T.fosco}};
    for(const [a,b] of trechos('n',-X-E,X+E)){o.caixa((a+b)/2,0,-Z-E/2,b-a,ALTO,E,pn);c.bloco((a+b)/2,-Z-.5,b-a,1)}
    for(const [,,p] of vaos('n')){const l=p.larg??1.15,h=p.alto??2.12;o.caixa(p.em,h,-Z-E/2,l,ALTO-h,E,{...pn,sem:'n'})}
    if(op.rodape!==false)for(const [a,b] of trechos('n',-X,X)){o.caixa((a+b)/2,0,-Z+.012,b-a,.10,.024,{cor:corE,tipo:T.brilho});if(op.led)fita(o,(a+b)/2,.10,-Z+.012,b-a,.012,.014,op.led)}
    if(op.led)led(o,[-X,ALTO-.10,-Z+.03],[X,ALTO-.10,-Z+.03],op.led,.022);
    // lados: a gente vê o topo e a ponta da parede
    for(const [l,s] of [['o',-1],['l',1]]){
      for(const [a,b] of trechos(l,-Z-E,Z+E*.5)){o.caixa(s*(X+E/2),0,(a+b)/2,E,ALTO,b-a,{cor:clarear(cor,.80),tipo:T.fosco,sem:'b',frente:{cor:clarear(corE,1.25)},topo:{cor:corE,tipo:T.fosco}});c.bloco(s*(X+.5),(a+b)/2,1,b-a)}
      for(const [,,p] of vaos(l)){const g=p.larg??1.15;o.caixa(s*(X+E/2),2.12,p.em,E,ALTO-2.12,g,{cor:clarear(cor,.80),tipo:T.fosco,sem:'',frente:{cor:clarear(corE,1.25)},topo:{cor:corE,tipo:T.fosco}})}
    }
    // frente: um degrau baixo
    for(const [a,b] of trechos('s',-X-E,X+E)){o.caixa((a+b)/2,-.30,Z+E/2,b-a,.40,E,{cor:clarear(corE,1.25),tipo:T.fosco,topo:{cor:corE,tipo:T.fosco}});c.bloco((a+b)/2,Z+.5,b-a,1)}
  });
  if(op.led){c.luz(0,-Z+.9,X*1.15,op.led,op.ledF??.62,{sx:1.15});}
  c.luz(0,.2,Math.max(X,Z)*1.25,op.luzCor??[1,.88,.80],op.luzF??.42,{sx:X>Z?1:.8,sz:Z>X?1:.8});
  for(const p of c.portas)porta(c,o,p,X,Z,op);
  return c;
}
// Nome em cima da porta, numa placa escura: assim dá para ler em parede clara.
export function nomeNaPorta(o,id,x,z,alt=.23,max=2.2){const [a,b]=escrever(o,id,x,2.41,z+.032,alt,{max});o.caixa(x,2.41-b/2-.02,z+.014,a+.03,b+.04,.028,{cor:[.070,.055,.12],tipo:T.brilho,ch:.01})}
// Porta de correr. Anda sozinha para o lado quando alguém chega perto.
function porta(c,o,p,X,Z,op){
  const l=p.larg??1.15,cor=p.cor??C.neon,q={n:[p.em,-Z,0],s:[p.em,Z,Math.PI],o:[-X,p.em,Math.PI/2],l:[X,p.em,-Math.PI/2]}[p.lado],[x,z,g]=q;
  const folha=(px,pz,gi)=>{const f=c.por(p.velha?'portaVelha':p.folha??'portaCorrer',{x:px,z:pz,g:gi,sx:l,sy:1,sz:1,fase:0,porta:p});p.folhas??=[];p.folhas.push(f)};
  const escuro=op.vao??[.070,.055,.12],bat=op.batente??C.grafite,mb=op.batente?T.madeira:T.metal;// bat: os batentes
  if(p.desenho){p.desenho(c,o,x,z,l);folha(x,z,0)
  }else if(p.lado==='n'){
    o.parte({},()=>{
      o.caixa(x,0,z-.95,l+.3,.02,1.7,{cor:clarear(op.pisoCor??[.5,.45,.6],.7)});o.caixa(x,0,z-1.75,l+.4,2.2,.06,{cor:escuro});for(const s of [-1,1]){o.caixa(x+s*(l/2+.10),0,z-.95,.2,2.14,1.6,{cor:escuro});o.caixa(x+s*(l/2+.05),0,z+.03,.10,2.20,.12,{cor:bat,tipo:mb,ch:.012})}
      o.caixa(x,2.12,z+.03,l+.2,.10,.12,{cor:bat,tipo:mb,ch:.012});if(!p.velha&&!op.batente)led(o,[x-l/2,2.10,z+.075],[x+l/2,2.10,z+.075],cor,.014);
    });
    folha(x,z-.06,0);if(!p.velha)c.luz(x,z+.4,1.3,cor,.5);if(p.placa)nomeNaPorta(o,p.placa,x,z,.23,l*1.1);
  }else if(p.lado==='s'){
    o.parte({},()=>{o.caixa(x,-.02,z+.45,l,.025,.95,{cor:clarear(op.pisoCor??[.5,.45,.6],.8)});for(const s of [-1,1])o.caixa(x+s*(l/2+.05),-.3,z+.06,.12,.66,.16,{cor:bat,tipo:mb,ch:.015});fita(o,x,.006,z-.05,l-.1,.008,.05,cor);seta(o,x,z-.42,Math.PI,cor)});
    c.luz(x,z,1.3,cor,.55);
  }else{
    const s=p.lado==='o'?-1:1;
    o.parte({},()=>{o.caixa(x+s*.45,-.02,z,.95,.025,l,{cor:clarear(op.pisoCor??[.5,.45,.6],.8)});for(const e of [-1,1]){o.caixa(x+s*.02,0,z+e*(l/2+.05),.36,2.18,.10,{cor:bat,tipo:mb,ch:.015});}
      o.caixa(x+s*.02,2.12,z,.36,.12,l+.2,{cor:bat,tipo:mb,ch:.015});fita(o,x-s*.02,.006,z,.05,.008,l-.1,cor);seta(o,x-s*.45,z,s>0?Math.PI/2:-Math.PI/2,cor);if(op.batente)return;fita(o,x-s*.165,.2,z-l/2-.05+.0,.012,1.8,.05,cor);
      fita(o,x-s*.10,.12,z-l/2+.012,.06,1.96,.014,cor)});
    folha(x+s*.05,z,Math.PI/2);c.luz(x-s*.2,z,1.4,cor,.6);
  }
  if(p.para){
    const m=.34,f=.62;p.zona=p.lado==='n'?[x-l/2,z-1.3,x+l/2,z+.02]:p.lado==='s'?[x-l/2,z+.10,x+l/2,z+1.4]:p.lado==='o'?[x-1.4,z-l/2,x-.08,z+l/2]:[x+.08,z-l/2,x+1.4,z+l/2];
    if(p.fundo)p.zona=[x-l/2,z-p.fundo-.9,x+l/2,z-p.fundo+.25];// escada: sai lá em cima
    c.saida(...p.zona,p.para,{porta:p,moto:p.moto});
    // depois do vão existe uma parede invisível, para ninguém cair fora do mapa
    if(p.lado==='s')c.bloco(x,z+1.8,l+1,.5,{escuro:0});else if(p.lado==='n')c.bloco(x,z-(p.fundo?p.fundo+1.05:1.75),l+1,.5,{escuro:0});else c.bloco(x+(p.lado==='o'?-1.8:1.8),z,.5,l+1,{escuro:0});
  }else if(p.lado==='n')c.bloco(x,z-.25,l,.5,{escuro:0});
  const e=p.longe??.75;p.x=x;p.z=z;p.chega={n:[x,z+e,0],s:[x,z-e,Math.PI],o:[x+e,z,Math.PI/2],l:[x-e,z,-Math.PI/2]}[p.lado];
  if(p.fundo){p.anda=[x,z+1.1];p.chega=[x,z-p.fundo+.45,0]}
}
function seta(o,x,z,g,cor){o.em([x,.008,z],g,()=>{for(const k of [0,.16])o.facetas([{p:[[-.16,0,-.02+k],[0,0,-.14+k],[0,0,-.08+k],[-.16,0,.04+k]]},{p:[[0,0,-.14+k],[.16,0,-.02+k],[.16,0,.04+k],[0,0,-.08+k]]}].map(q=>({p:q.p.slice().reverse()})),{tipo:T.neon,cor,b:.5,linha:0})})}
