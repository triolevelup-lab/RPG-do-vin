// Uma cena é um mapa carregado: chão, paredes, móveis, luzes, colisão e o que dá para
// tocar. Só uma existe por vez. soltar() devolve tudo que ela usou na placa de vídeo.
import {obra} from '../pecas/obra.mjs';
export function novaCena(id,nome,lim,op={}){
  const c={id,nome,lim,dentro:false,alto:7.4,fixos:[],pecas:[],gente:[],luzes:[],ocupado:[],paredes:[],redondos:[],toques:[],saidas:[],rotulos:[],atualizar:[],obra:obra(),...op};
  // parede: retângulo que segura quem anda. baixo = também escurece o chão em volta.
  c.bloco=(x,z,w,d,o={})=>{const r={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,...o};c.paredes.push(r);if(o.escuro!==0)c.ocupado.push({...r,k:o.escuro??1});return r};
  c.redondo=(x,z,r,o={})=>{c.redondos.push({x,z,r});if(o.escuro!==0)c.ocupado.push({x0:x-r*.8,x1:x+r*.8,z0:z-r*.8,z1:z+r*.8,k:.8})};
  c.luz=(x,z,r,cor,f=1,o={})=>c.luzes.push({x,z,r,cor,f,...o});
  c.toque=(x,z,r,nome,acao,o={})=>{const t={x,z,r,nome,acao,...o};c.toques.push(t);return t};
  c.saida=(x0,z0,x1,z1,para,o={})=>{const s={x0,z0,x1,z1,para,...o};c.saidas.push(s);return s};
  // Peça repetida ou que se mexe: catálogo guarda a malha, a cena guarda as cópias. Toda cópia nasce com os
  // mesmos campos na mesma ordem: são lidas a cada quadro, e um feitio só deixa a leitura rápida e sem lixo.
  c.por=(tipo,o)=>{const q={x:o.x,y:o.y??0,z:o.z,g:o.g??0,sx:o.sx??1,sy:o.sy??1,sz:o.sz,fase:o.fase??0,a:o.a??1,some:o.some??0,oculto:o.oculto??false,cor:o.cor};for(const k in o)if(!(k in q))q[k]=o[k];c.pedidos??=new Map();if(!c.pedidos.has(tipo))c.pedidos.set(tipo,[]);c.pedidos.get(tipo).push(q);return q};
  return c;
}
// Colisão: círculo contra retângulos e círculos, deslizando pelas bordas.
export function colisor(c){
  const L=4,casas=new Map(),ch=(i,j)=>(i+512)*2048+j+512;
  c.paredes.forEach(p=>{for(let i=Math.floor((p.x0-.6)/L);i<=Math.floor((p.x1+.6)/L);i++)for(let j=Math.floor((p.z0-.6)/L);j<=Math.floor((p.z1+.6)/L);j++){const k=ch(i,j);if(!casas.has(k))casas.set(k,[[],[]]);casas.get(k)[0].push(p)}});
  c.redondos.forEach(p=>{const r=p.r+.6;for(let i=Math.floor((p.x-r)/L);i<=Math.floor((p.x+r)/L);i++)for(let j=Math.floor((p.z-r)/L);j<=Math.floor((p.z+r)/L);j++){const k=ch(i,j);if(!casas.has(k))casas.set(k,[[],[]]);casas.get(k)[1].push(p)}});
  const nada=[[],[]],moveis=[];// moveis: carros e pessoas, atualizados a cada quadro
  // Em duas etapas. A larga: só as paredes da casa da grade onde a pessoa está e, do que é redondo ou se mexe, só o
  // que toca uma caixa em volta dela. A fina: a conta certa de cada um. A posição anda em x e z e volta no fim.
  function resolver(p,de,r){
    const fx=p.x,fz=p.z,dex=de.x,dez=de.z,passos=Math.max(1,Math.ceil(Math.hypot(fx-dex,fz-dez)/(r*.8))),px=(fx-dex)/passos,pz=(fz-dez)/passos;let bateu=false,x=dex,z=dez;
    for(let s=0;s<passos;s++){
      x+=px;z+=pz;
      for(let v=0;v<3;v++){
        const casa=casas.get(ch(Math.floor(x/L),Math.floor(z/L)))??nada,R=casa[0],C=casa[1];let mexeu=false;
        for(const q of R){
          if(q.livre||q.soMoto&&r<.3)continue;
          const nx=Math.max(q.x0,Math.min(x,q.x1)),nz=Math.max(q.z0,Math.min(z,q.z1)),dx=x-nx,dz=z-nz,d=dx*dx+dz*dz;
          if(d>=r*r)continue;mexeu=bateu=true;
          if(d>1e-9){const l=Math.sqrt(d),k=(r-l)/l;x+=dx*k;z+=dz*k}
          else{const a=x-q.x0,b=q.x1-x,e=z-q.z0,f=q.z1-z,m=Math.min(a,b,e,f);if(m===a)x=q.x0-r;else if(m===b)x=q.x1+r;else if(m===e)z=q.z0-r;else z=q.z1+r}
        }
        for(const q of C){const dx=x-q.x,dz=z-q.z,a=q.r+r;if(dx>a||dx<-a||dz>a||dz<-a)continue;const d=Math.hypot(dx,dz)||1e-4,f=a-d;if(f>0){x+=dx/d*f;z+=dz/d*f;mexeu=bateu=true}}
        for(const q of moveis){// caixa girada (carro) ou círculo (pessoa)
          const dx=x-q.x,dz=z-q.z,e=(q.r||(q.w+q.d)/2)+r;if(dx>e||dx<-e||dz>e||dz<-e)continue;if(q.r){const d=Math.hypot(dx,dz)||1e-4,f=q.r+r-d;if(f>0){x+=dx/d*f;z+=dz/d*f;bateu=true}continue}
          const s=Math.sin(q.g),k=Math.cos(q.g),lx=k*dx-s*dz,lz=s*dx+k*dz,ex=q.w/2+r-Math.abs(lx),ez=q.d/2+r-Math.abs(lz);
          if(ex>0&&ez>0){let ax=0,az=0;if(ex<ez)ax=Math.sign(lx||1)*ex;else az=Math.sign(lz||1)*ez;x+=k*ax+s*az;z+=-s*ax+k*az;bateu=true}
        }
        if(!mexeu)break;
      }
    }
    p.x=x;p.z=z;return bateu;
  }
  const livre=(x,z,r=.25)=>{const [R,C]=casas.get(ch(Math.floor(x/L),Math.floor(z/L)))??nada;for(const q of R){if(q.livre||q.soMoto)continue;const dx=x-Math.max(q.x0,Math.min(x,q.x1)),dz=z-Math.max(q.z0,Math.min(z,q.z1));if(dx*dx+dz*dz<r*r)return false}for(const q of C)if(Math.hypot(x-q.x,z-q.z)<q.r+r)return false;return true};
  return {resolver,livre,moveis};
}
