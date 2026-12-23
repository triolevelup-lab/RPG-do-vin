// Carros de Nexus Prime e Nova Prime. A frente olha para +Z. A lataria (parte 9) recebe a cor de
// cada cópia; as rodas são outra peça, para girar sem mexer no resto.
import {T,clarear} from './obra.mjs';
import {escrever} from './letreiros.mjs';
const TAU=Math.PI*2,PRETO=[.085,.080,.12],VIDRO=[.10,.13,.24],CROMO=[.70,.72,.82];
// Desenha a carroceria por fatias ao longo do comprimento: cada fatia é um contorno
// arredondado com largura, altura de baixo e de cima. Dá curva de verdade à lataria.
export function casco(o,fatias,op,n=22,q=.42){
  const L=fatias.map(([z,w,y0,y1,k=q])=>Array.from({length:n},(_,i)=>{const g=i*TAU/n+TAU/n/2,c=Math.cos(g),s=Math.sin(g),e=v=>Math.sign(v)*Math.pow(Math.abs(v),k);return [e(c)*w/2,(y0+y1)/2+e(s)*(y1-y0)/2,z]}));
  o.fatias(L,op);
}
const lata={cor:[1,1,1],tipo:T.brilho,parte:9};
function vidros(o,{z0,z1,z2,z3,w0,w1,y0,y1}){
  // cabine: para-brisa, laterais e vidro traseiro numa peça escura; o teto por cima
  const c=[[z0,y0,w0],[z1,y1,w1],[z2,y1,w1],[z3,y0,w0]],F=(a,b,s,e)=>{const [za,ya,wa]=a,[zb,yb,wb]=b;return s?[[wa/2,ya,za],[-wa/2,ya,za],[-wb/2,yb,zb],[wb/2,yb,zb]]:null};
  const V={cor:VIDRO,tipo:T.vidro};
  o.facetas([{p:F(c[3],c[2],1).map(([x,y,z])=>[-x,y,z]),uv:[[0,0],[1.2,0],[1.2,.6],[0,.6]]}],{...V,linha:.6});o.facetas([{p:F(c[0],c[1],1),uv:[[0,0],[1.2,0],[1.2,.6],[0,.6]]}],{...V,linha:.6});
  for(const s of [-1,1]){const p=[[s*w0/2,y0,z3],[s*w0/2,y0,z0],[s*w1/2,y1,z1],[s*w1/2,y1,z2]];o.facetas([{p:s>0?p:p.reverse(),uv:[[0,0],[2,0],[2,.6],[0,.6]]}],{...V,linha:.6})}
  // colunas da cabine: seguem a inclinação do vidro e prendem o teto na lataria
  const col=(a,b,g)=>{for(const s of [-1,1])o.tubo([[s*(a[2]/2-.01),a[1]-.03,a[0]],[s*(b[2]/2-.01),b[1]+.02,b[0]]],g,{...lata,lados:6,linha:.5})};
  col(c[3],c[2],.036);col(c[0],c[1],.060);
  return (zc,l=.07)=>col([zc,y0,w0],[zc,y1,w1],l*.55);
}
function luzes(o,{zf,zt,w,y,yt=y,barra}){
  // farol em lâmina e lanterna de ponta a ponta
  for(const s of [-1,1]){o.caixa(s*w*.36,y,zf,w*.20,.055,.05,{cor:[.92,.97,1],tipo:T.neon,b:.9,sem:'n'});o.caixa(s*w*.36,y-.035,zf-.012,w*.23,.12,.05,{cor:PRETO,tipo:T.brilho,sem:'n'})}
  if(barra)o.caixa(0,y+.035,zf+.004,w*.52,.018,.03,{cor:[.70,.86,1],tipo:T.neon,b:.6,sem:'n'});
  o.caixa(0,yt,zt,w*.80,.050,.05,{cor:[1,.22,.28],tipo:T.neon,b:.7,sem:'s'});o.caixa(0,yt-.045,zt+.012,w*.86,.14,.05,{cor:PRETO,tipo:T.brilho,sem:'s'});
}
const saia=(o,w,z0,z1,y=.16)=>{o.caixa(0,y,(z0+z1)/2,w*.96,.12,z1-z0,{cor:PRETO,tipo:T.fosco,ch:.03,sem:''})};
const arco=(o,w,z,r=.36)=>{for(const s of [-1,1])o.em([s*(w/2-.035),.33,z],[0,Math.PI/2,0],()=>o.torno(0,0,0,[[-.0,.01],[0,.01]],{lados:3,fecha:false,linha:0,cor:PRETO}))};
const placa=(o,z,s,y)=>o.caixa(0,y,z,.34,.10,.015,{cor:[.86,.88,1],tipo:T.neon,b:.12,linha:.5,sem:''});
const portas=(o,w,zs,y0,y1)=>{for(const s of [-1,1]){for(const z of zs)o.caixa(s*(w/2+.001),y0,z,.008,y1-y0,.014,{cor:PRETO,linha:0});o.caixa(s*(w/2+.012),y1-.12,zs[0]-.20,.02,.026,.16,{cor:CROMO,tipo:T.metal,linha:.4})}};
export const carros={
  carroMini(o){// compacto redondinho, elétrico
    casco(o,[[-1.52,1.10,.34,.70],[-1.44,1.42,.26,.86],[-1.10,1.58,.22,.94],[0,1.62,.20,.92],[.95,1.58,.20,.84],[1.38,1.42,.24,.74],[1.52,1.12,.32,.60]],lata);saia(o,1.56,-1.25,1.25);
    const col=vidros(o,{z0:-1.30,z1:-.92,z2:.32,z3:.98,w0:1.44,w1:1.14,y0:.88,y1:1.42});casco(o,[[-.98,1.02,1.38,1.44],[-.85,1.20,1.36,1.50],[.20,1.20,1.36,1.52],[.38,1.02,1.38,1.44]],lata,18);col(-.42,.09);
    luzes(o,{zf:1.47,zt:-1.47,w:1.36,y:.58,yt:.66,barra:true});placa(o,-1.535,-1,.44);portas(o,1.61,[.62,-.42],.32,.86);for(const s of [-1,1])o.macia(s*.84,.90,.62,.16,.11,.11,.04,{...lata,n:2});o.caixa(0,.40,1.50,.70,.10,.05,{cor:PRETO,tipo:T.brilho,ch:.02});
  },
  carroSedan(o){// baixo e comprido, teto preto
    casco(o,[[-2.18,1.20,.42,.74],[-2.08,1.62,.30,.88],[-1.50,1.78,.24,.94],[-.2,1.82,.21,.90],[1.05,1.78,.21,.84],[1.85,1.64,.25,.72],[2.14,1.24,.32,.58]],lata);saia(o,1.74,-1.80,1.80);
    const col=vidros(o,{z0:-1.72,z1:-1.02,z2:.10,z3:1.12,w0:1.58,w1:1.22,y0:.88,y1:1.32});casco(o,[[-1.12,1.08,1.28,1.33],[-.95,1.28,1.26,1.39],[.0,1.28,1.26,1.39],[.18,1.08,1.28,1.33]],lata,18);o.caixa(0,1.375,-.46,.84,.022,.84,{cor:VIDRO,tipo:T.vidro,ch:.01});col(-.44,.08);
    luzes(o,{zf:2.09,zt:-2.12,w:1.56,y:.54,yt:.70,barra:true});placa(o,-2.175,-1,.50);portas(o,1.81,[.70,-.42,-1.30],.32,.84);for(const s of [-1,1])o.macia(s*.95,.90,.78,.18,.10,.10,.035,{...lata,n:2});
    for(const s of [-1,1])o.tubo([[s*.915,.30,-1.2],[s*.925,.29,0],[s*.915,.30,1.2]],.012,{tipo:T.neon,cor:[.60,.45,1],b:.3,lados:5});o.caixa(0,.94,-1.95,1.30,.03,.16,{cor:PRETO,tipo:T.brilho,ch:.01});
  },
  carroSuv(o){// alto, com barras no teto
    casco(o,[[-2.06,1.40,.44,.98],[-1.98,1.74,.34,1.08],[-1.20,1.88,.30,1.12],[.4,1.90,.28,1.08],[1.45,1.82,.29,1.00],[1.98,1.66,.34,.86],[2.10,1.36,.42,.74]],lata,22,.36);saia(o,1.84,-1.75,1.75,.22);
    const col=vidros(o,{z0:-1.92,z1:-1.66,z2:.28,z3:1.02,w0:1.68,w1:1.38,y0:1.06,y1:1.62});casco(o,[[-1.74,1.26,1.58,1.64],[-1.58,1.44,1.56,1.70],[.18,1.44,1.56,1.70],[.36,1.26,1.58,1.64]],lata,18);col(-.50,.09);col(-1.40,.09);
    luzes(o,{zf:2.05,zt:-2.03,w:1.66,y:.72,yt:.88,barra:true});placa(o,-2.08,-1,.60);portas(o,1.89,[.70,-.48,-1.45],.42,1.04);for(const s of [-1,1]){o.macia(s*1.0,1.04,.76,.18,.14,.12,.04,{...lata,n:2});o.tubo([[s*.60,1.70,-1.5],[s*.62,1.76,-1.3],[s*.62,1.76,-.0],[s*.60,1.70,.16]],.022,{cor:CROMO,tipo:T.metal,lados:6})}o.caixa(0,.46,2.08,1.05,.20,.05,{cor:PRETO,tipo:T.brilho,ch:.03});
  },
  carroTaxi(o){// amarelo, com luz no teto
    casco(o,[[-2.10,1.30,.42,.80],[-2.02,1.62,.30,.92],[-1.40,1.76,.24,.98],[0,1.78,.22,.95],[1.20,1.74,.22,.88],[1.90,1.60,.26,.76],[2.10,1.26,.34,.62]],lata);saia(o,1.70,-1.72,1.72);
    const col=vidros(o,{z0:-1.74,z1:-1.28,z2:.12,z3:.98,w0:1.56,w1:1.24,y0:.92,y1:1.44});casco(o,[[-1.36,1.12,1.40,1.46],[-1.20,1.30,1.38,1.52],[.04,1.30,1.38,1.52],[.20,1.12,1.40,1.46]],lata,18);col(-.50,.09);
    luzes(o,{zf:2.05,zt:-2.05,w:1.54,y:.56,yt:.74,barra:true});placa(o,-2.095,-1,.52);portas(o,1.77,[.66,-.48,-1.32],.32,.90);o.caixa(0,1.51,-.50,.56,.17,.22,{cor:[1,.88,.42],tipo:T.noturna,b:.6,ch:.03});
    for(const s of [-1,1]){for(let i=0;i<14;i++)o.caixa(s*.892,.60+(i%2)*.07,-1.42+i*.205,.008,.07,.105,{cor:PRETO,linha:0});o.macia(s*.94,.94,.74,.17,.11,.10,.035,{cor:PRETO,n:2})}
  },
  carroVan(o){// van de entregas
    casco(o,[[-2.30,1.64,.42,1.86],[-2.22,1.86,.32,2.00],[-1.2,1.92,.30,2.06],[.85,1.92,.30,2.04],[1.30,1.90,.30,1.76],[1.95,1.82,.32,1.16],[2.28,1.62,.38,.92],[2.36,1.34,.46,.80]],lata,22,.30);saia(o,1.86,-1.95,1.95,.24);
    o.facetas([{p:[[-.80,1.18,1.985],[.80,1.18,1.985],[.74,1.76,1.355],[-.74,1.76,1.355]],uv:[[0,0],[1.6,0],[1.6,.8],[0,.8]]}],{cor:VIDRO,tipo:T.vidro,linha:.6});for(const s of [-1,1]){const p=[[s*.968,1.16,1.62],[s*.968,1.16,.72],[s*.962,1.72,.72],[s*.962,1.72,1.26]];o.facetas([{p:s>0?p:p.reverse(),uv:[[0,0],[1,0],[1,.6],[0,.6]]}],{cor:VIDRO,tipo:T.vidro,linha:.6})}
    luzes(o,{zf:2.28,zt:-2.25,w:1.72,y:.66,yt:.92,barra:true});placa(o,-2.32,-1,.62);portas(o,1.925,[.62,-.75],.42,1.80);for(const s of [-1,1]){o.placa([s*.972,.98,s>0?.42:-2.02],[s*.972,.98,s>0?-2.02:.42],.72,{tipo:T.tela,x:5,s:7,cor:[.62,.46,1]});o.macia(s*1.06,1.18,1.42,.16,.24,.10,.035,{cor:PRETO,n:2})}
  },
  roda(o){// centro no eixo; gira pela fase
    const aro={cor:[.62,.62,.74],tipo:T.metal,parte:1};o.em([0,0,0],[0,0,-Math.PI/2],()=>{o.torno(0,-.11,0,[[0,.25],[.02,.325],[.20,.325],[.22,.25]],{cor:[.10,.095,.13],tipo:T.roda,parte:1,lados:20,topo:{cor:[.17,.16,.23],tipo:T.metal,parte:1}});o.torno(0,.085,0,[[0,.215],[.012,.215]],{cor:[.17,.16,.23],tipo:T.metal,parte:1,lados:18});o.torno(0,-.115,0,[[0,.205],[.02,.215]],{cor:[.17,.16,.23],tipo:T.metal,parte:1,lados:18})});
    for(let i=0;i<5;i++){const g=i*TAU/5;for(const s of [-1,1])o.em([s*.118,0,0],[0,g,0],()=>0);const c=Math.cos(g),n=Math.sin(g);for(const s of [-1,1])o.tubo([[s*.120,.04*c,.04*n],[s*.118,.22*c,.22*n]],.026,{cor:[.80,.80,.90],tipo:T.metal,lados:5,parte:1,linha:0})}
  },
  onibus(o){// o ônibus que liga as cidades
    const R={cor:[.46,.32,.78],tipo:T.brilho},B={cor:[.93,.93,.99],tipo:T.brilho};
    casco(o,[[-4.55,2.20,1.00,2.72],[-4.42,2.44,1.00,2.92],[-3.6,2.50,1.00,2.98],[3.7,2.50,1.00,2.98],[4.40,2.46,1.00,2.92],[4.60,2.34,1.00,2.78],[4.67,2.18,1.02,2.64]],B,26,.24);
    casco(o,[[-4.58,2.22,.48,1.14],[-4.40,2.48,.36,1.16],[3.7,2.53,.32,1.16],[4.42,2.49,.35,1.16],[4.63,2.36,.42,1.14],[4.70,2.20,.50,1.10]],R,26,.20);
    // janelas panorâmicas dos dois lados
    for(const s of [-1,1]){const q=(z0,z1,y0,y1,c,t,b=0,f=0,sem=0)=>{const x=s*(1.272+f),p=[[x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]];o.facetas([{p:s>0?p:p.reverse(),uv:sem?[[0,0],[1,0],[1,1],[0,1]]:[[0,0],[z1-z0,0],[z1-z0,1],[0,1]]}],{cor:c,tipo:t,b,x:sem?1:0,s:sem&255,linha:0})};
      q(-4.05,4.0,1.28,2.36,PRETO,T.brilho);for(let i=0;i<6;i++){const z=-3.95+i*1.32;if(s<0&&(i===1||i===5))continue;q(z,z+1.24,1.36,2.28,[1,1,1],T.janela,0,.012,i*53+(s>0?17:5))}
      q(-4.3,4.2,1.10,1.15,[.70,.50,1],T.neon,.5,.012);q(-4.1,4.0,2.52,2.60,[.45,.80,1],T.neon,.5,.012);
      if(s<0)for(const z of [-2.0,3.28]){q(z-.62,z+.62,.46,2.36,PRETO,T.brilho,0,.006)}
    }
    // para-brisa e letreiro
    const frente=(l,y0,y1,z,op)=>o.placa([-l/2,y0,z],[l/2,y0,z],y1-y0,op);
    frente(2.06,1.18,2.58,4.685,{cor:PRETO,tipo:T.brilho});frente(1.94,1.24,2.14,4.70,{cor:VIDRO,tipo:T.vidro});escrever(o,'linha7',0,2.36,4.705,.24,{max:1.86});o.caixa(0,1.18,4.70,.03,.96,.02,{cor:PRETO,linha:0});
    frente(1.70,.62,.74,4.712,{cor:PRETO,tipo:T.brilho});
    for(const s of [-1,1]){o.caixa(s*.78,.80,4.70,.44,.17,.06,{cor:PRETO,tipo:T.brilho,ch:.02});o.caixa(s*.78,.845,4.725,.36,.08,.05,{cor:[.94,.97,1],tipo:T.neon,b:.9});o.caixa(s*.95,.74,-4.58,.22,.40,.05,{cor:[1,.24,.30],tipo:T.neon,b:.6});o.tubo([[s*1.22,2.30,4.45],[s*1.42,2.34,4.72],[s*1.42,2.02,4.74]],.03,{cor:PRETO,lados:6});o.macia(s*1.42,1.66,4.74,.12,.38,.10,.04,{cor:PRETO,tipo:T.brilho,n:2})}
    o.caixa(0,1.35,-4.56,1.9,.95,.04,{cor:VIDRO,tipo:T.vidro});for(const z of [-2.6,.4,2.6])o.macia(0,2.95,z,1.6,.22,1.3,.09,{cor:[.80,.80,.90],tipo:T.brilho,n:2});
    for(const s of [-1,1])for(const z of [-2.85,2.45])o.em([s*1.20,.42,z],[0,0,Math.PI/2],()=>o.torno(0,-.10,0,[[0,.50],[.20,.50]],{cor:PRETO,lados:18}));
  },
  portaOnibus(o){// folha dupla que corre para os lados. A frente olha para +Z.
    for(const s of [-1,1]){const p=s<0?3:4;o.caixa(s*.29,0,0,.57,1.86,.05,{cor:[.20,.17,.30],tipo:T.brilho,parte:p,sem:'',ch:.01});o.caixa(s*.29,.30,.028,.44,1.46,.01,{cor:VIDRO,tipo:T.vidro,parte:p});o.caixa(s*.05,.60,.05,.03,.60,.03,{cor:[1,.80,.40],tipo:T.metal,parte:p})}},
  voador(o){// carro voador que cruza por cima da rua
    casco(o,[[-1.75,.60,.02,.30],[-1.55,1.20,-.10,.42],[-.6,1.62,-.18,.46],[.5,1.60,-.18,.40],[1.35,1.20,-.12,.26],[1.80,.54,-.02,.14]],lata);casco(o,[[-1.10,.50,.38,.44],[-.70,.96,.34,.74],[.15,.96,.32,.74],[.85,.50,.28,.36]],{cor:VIDRO,tipo:T.vidro},16);
    for(const s of [-1,1]){for(const z of [-1.05,.95])o.torno(s*.78,-.26,z,[[0,.20],[.10,.26],[.16,.22]],{cor:PRETO,tipo:T.metal,lados:12}),o.torno(s*.78,-.275,z,[[0,.17],[.02,.17]],{cor:[.45,.80,1],tipo:T.neon,b:1,lados:12});o.caixa(s*.48,.16,-1.66,.40,.06,.06,{cor:[1,.28,.42],tipo:T.neon,b:.8});o.caixa(s*.42,.08,1.62,.30,.05,.06,{cor:[.95,.98,1],tipo:T.neon,b:.9})}
  }
};
// eixo da frente, eixo de trás, meia bitola, raio da roda, comprimento e largura
export const medidasCarro={carroMini:{f:.98,t:-.98,b:.70,r:.30,c:3.05,w:1.62},carroSedan:{f:1.36,t:-1.32,b:.80,r:.325,c:4.35,w:1.82},carroSuv:{f:1.32,t:-1.28,b:.84,r:.375,c:4.2,w:1.90},carroTaxi:{f:1.32,t:-1.30,b:.78,r:.325,c:4.2,w:1.78},carroVan:{f:1.48,t:-1.42,b:.85,r:.36,c:4.7,w:1.92},onibus:{f:2.45,t:-2.85,b:1.13,r:.46,c:9.3,w:2.52}};
