// Móveis do apartamento e das lojas. Cada função desenha na obra "o" e registra na
// cena "c" a colisão, a luz e o que dá para tocar. A frente do móvel olha para +Z.
import {T,clarear,misturar,sorte} from './obra.mjs';
export const COR={parede:[.800,.785,.875],paredeE:[.330,.300,.450],grafite:[.165,.150,.235],preto:[.110,.100,.160],branco:[.93,.92,.97],roxo:[.42,.27,.62],lilas:[.70,.58,.90],neon:[.74,.44,1],azul:[.42,.66,1],rosa:[1,.46,.80],quente:[1,.76,.46],
  metal:[.60,.60,.70],ouro:[.93,.72,.38],madeira:[.52,.36,.27],madeiraC:[.74,.57,.42],marmore:[.90,.88,.93],marmoreE:[.19,.17,.25],creme:[.93,.89,.84],verde:[.30,.52,.34],vidro:[.55,.68,.85],couro:[.20,.17,.24]};
const C=COR,TAU=Math.PI*2;
export const led=(o,a,b,cor=C.neon,r=.018)=>o.tubo([a,b],r,{tipo:T.neon,cor,b:.8,lados:5});
export const fita=(o,x,y,z,w,h,d,cor=C.neon)=>o.caixa(x,y,z,w,h,d,{tipo:T.neon,cor,b:.8});

// Põe um móvel virado: 0, 1, 2 ou 3 quartos de volta. A colisão e a luz giram junto.
export function virar(o,c,x,z,q,fn){
  const g=q*Math.PI/2,s=Math.round(Math.sin(g)),k=Math.round(Math.cos(g)),P=(a,b)=>[x+k*a+s*b,z-s*a+k*b],troca=q%2===1;
  const v={...c,bloco:(a,b,w,d,e)=>{const [X,Z]=P(a,b);return c.bloco(X,Z,troca?d:w,troca?w:d,e)},redondo:(a,b,r,e)=>c.redondo(...P(a,b),r,e),luz:(a,b,r,cor,f,e={})=>{const [X,Z]=P(a,b);c.luz(X,Z,r,cor,f,troca?{...e,sx:e.sz,sz:e.sx}:e)}};
  o.em([x,0,z],g,()=>fn(v));
}
// moita com pontas: em cada anel uma folha sai e a outra entra, para não parecer bola
export const moita=(o,x,y,z,k,cor,s,op={})=>{const n=op.lados??12,f=s*1.7,[rx,ry,rz]=op.r??[.24,.26,.22];o.bola(x,y,z,rx*k,ry*k,rz*k,{cor:p=>clarear(cor,.62+.66*Math.max(0,Math.min(1,(p[1]-y+ry*k)/(2*ry*k)))),tipo:T.folha,s:s&255,lados:n,voltas:op.voltas??6,vento:.06,fn:(P,g,i)=>{const e=1+((Math.round(g*n/Math.PI/2)+i)%2?.13:-.08)+.08*Math.sin(g*3+f+i);return [x+(P[0]-x)*e,y+(P[1]-y)*(1+.09*Math.sin(g*2+f)),z+(P[2]-z)*e]}});
  if(op.flor)for(let q=0;q<4;q++){const g=f+q*1.9;o.bola(x+Math.sin(g)*rx*k*.55,y+ry*k*(.62+.22*(q%2)),z+rz*k*(.35+.35*Math.cos(g)),.042,.034,.042,{cor:q%2?[.80,.60,1]:[.96,.72,.92],lados:6,voltas:4,linha:.4,vento:.06})}};
export function vaso(o,c,x,z,k=1,jeito=0,s=1,op={}){
  const r=sorte(s*13+7);
  o.torno(x,0,z,[[0,.15*k],[.02,.17*k],[.30*k,.21*k],[.34*k,.215*k],[.34*k,.19*k],[.30*k,.18*k]],{tipo:T.brilho,cor:op.pote??(jeito%2?C.branco:C.grafite),lados:14});
  o.cilindro(x,.29*k,z,.185*k,.02,{cor:[.20,.14,.14],lados:12});
  const verde=op.folha??(jeito===2?[.40,.62,.44]:jeito===3?[.52,.36,.62]:C.verde),n=jeito===1?7:11;
  for(let i=0;i<n;i++){
    const g=i*2.4+r(),l=(jeito===1?.75:.50)*k*(.75+.5*r()),a=.45+.5*r(),dx=Math.sin(g),dz=Math.cos(g),p=[],larg=(jeito===1?.035:.075)*k;
    for(let j=0;j<=5;j++){const u=j/5,e=a*l*Math.pow(u,1.4),y=.30*k+l*1.25*u-.55*l*a*u*u;p.push([x+dx*e,y,z+dz*e])}
    const w=u=>larg*Math.sin(Math.PI*Math.min(1,.12+u*.88))+.004,L=[],R=[],uv=[],t=[];
    p.forEach((q,j)=>{const u=j/5,W=w(u);L.push([q[0]+dz*W,q[1]+.012*k,q[2]-dx*W],[q[0],q[1]-.010*k,q[2]],[q[0]-dz*W,q[1]+.012*k,q[2]+dx*W]);for(let e=0;e<3;e++)uv.push([e/2,u]);if(j){const b=(j-1)*3;t.push(b,b+1,b+3,b+1,b+4,b+3,b+1,b+2,b+4,b+2,b+5,b+4,b,b+3,b+1,b+1,b+3,b+4,b+1,b+4,b+2,b+2,b+4,b+5)}});
    o.lisa(L,t,uv,{tipo:T.fosco,cor:clarear(verde,.8+.45*r()),vento:.25,linha:.4});
  }
  c?.redondo(x,z,.20*k);
}
export function tapete(o,x,z,w,d,cor,o2={}){o.caixa(x,.004,z,w,.022,d,{tipo:o2.tipo??T.felpudo,cor,ch:.01,linha:.5});if(o2.borda)o.caixa(x,.003,z,w+.10,.016,d+.10,{tipo:T.tecido,cor:o2.borda,linha:.4})}
export function janelaCidade(o,c,x,z,w,h,y=.55,op={}){
  // vidro com a cidade viva atrás, moldura fina e parapeito iluminado
  o.placa([x-w/2,y,z+.02],[x+w/2,y,z+.02],h,{tipo:T.horizonte,x:Math.min(255,Math.round(w/h*10))});
  const m=op.moldura??C.grafite;for(const [a,b,e,f] of [[x,y-.05,w+.12,.06],[x,y+h-.01,w+.12,.07]])o.caixa(a,b,z+.05,e,f,.12,{cor:m,tipo:T.metal,ch:.012});
  const n=op.vaos??Math.max(1,Math.round(w/1.5));for(let i=0;i<=n;i++)o.caixa(x-w/2+w*i/n,y,z+.045,i%n?.035:.07,h,.09,{cor:m,tipo:T.metal});
  if(op.cortina){for(const s of [-1,1])o.fatias([0,1].map(k=>Array.from({length:14},(_,i)=>{const u=i/13;return [x+s*(w/2+.02-u*.46),y-.45+(h+.62)*k,z+.13+.035*Math.sin(u*19)]})).reverse(),{tipo:T.tecido,cor:op.cortina,volta:false,fecha:false,linha:.5}),o.fatias([0,1].map(k=>Array.from({length:14},(_,i)=>{const u=i/13;return [x+s*(w/2+.02-u*.46),y-.45+(h+.62)*k,z+.13+.035*Math.sin(u*19)]})),{tipo:T.tecido,cor:op.cortina,volta:false,fecha:false,linha:0});o.tubo([[x-w/2-.2,y+h+.18,z+.13],[x+w/2+.2,y+h+.18,z+.13]],.016,{tipo:T.metal,cor:C.metal})}
  c?.luz(x,z+1.3,Math.max(2.4,w*.8),[.50,.58,.92],.42,{sx:1.2});
}
export function quadro(o,x,y,z,w,h,jeito,cor=C.neon,s=1){o.caixa(x,y,z+.03,w+.08,h+.08,.05,{cor:C.preto,tipo:T.brilho,ch:.01});o.placa([x-w/2,y+.04,z+.058],[x+w/2,y+.04,z+.058],h,{tipo:T.tela,x:jeito,s,cor})}
export function cama(o,c,x,z,w=2.15,d=1.55){// cabeceira na parede da esquerda; o lado comprido olha para a câmera
  o.caixa(x,.06,z,w,.24,d,{cor:C.grafite,tipo:T.brilho,ch:.03});fita(o,x,.035,z,w-.10,.03,d-.08);
  o.caixa(x-w/2-.05,.06,z,.13,1.12,d+.16,{cor:C.grafite,tipo:T.tecido,ch:.03});led(o,[x-w/2+.025,1.19,z-d/2],[x-w/2+.025,1.19,z+d/2]);
  for(const k of [-1,0,1])o.macia(x-w/2+.04,.42,z+k*d*.32,.10,.66,d*.30,.045,{cor:[.215,.190,.300],tipo:T.tecido,n:2});
  o.macia(x+.03,.22,z,w-.10,.24,d-.08,.09,{cor:[.90,.88,.95],tipo:T.tecido});
  o.macia(x-w/2+.36,.42,z-.36,.44,.17,.62,.08,{cor:[.96,.95,1],tipo:T.tecido,fn:p=>[p[0],p[1]-.03*Math.cos((p[2]-z+.36)*4),p[2]]});
  o.macia(x-w/2+.36,.42,z+.36,.44,.17,.62,.08,{cor:[.80,.70,.94],tipo:T.tecido,fn:p=>[p[0],p[1]-.03*Math.cos((p[2]-z-.36)*4),p[2]]});
  c?.bloco(x,z,w+.12,d);c?.luz(x,z+d/2+.1,1.5,C.neon,.50,{sx:1.3});
}
export function abajur(o,c,x,y,z,cor=C.quente){o.cilindro(x,y,z,.07,.02,{cor:C.preto,tipo:T.brilho,lados:12});o.cilindro(x,y+.02,z,.012,.17,{cor:C.metal,tipo:T.metal,lados:6});o.torno(x,y+.17,z,[[0,.115],[.16,.080]],{cor,tipo:T.noturna,b:1,lados:14});c?.luz(x,z+.25,2.6,cor,.85)}
export function criado(o,c,x,z,w=.52){o.caixa(x,0,z,w,.50,.42,{cor:C.grafite,tipo:T.brilho,ch:.02});for(const y of [.10,.29])o.caixa(x,y,z+.215,w-.07,.16,.012,{cor:clarear(C.grafite,1.3),tipo:T.brilho,ch:.006}),o.caixa(x,y+.12,z+.225,.14,.012,.02,{cor:C.metal,tipo:T.metal});c?.bloco(x,z,w,.42)}
export function guardaRoupa(o,c,x,z,w=2.3,h=2.35){
  const d=.62;o.caixa(x,0,z,w,h,d,{cor:C.grafite,tipo:T.brilho,ch:.02});
  // vão aberto no meio, com cabides e prateleiras acesas
  const v=w*.46,z1=z+d/2;o.caixa(x,.12,z1-.0,v,h-.24,.012,{cor:[.085,.075,.13]});led(o,[x-v/2+.02,h-.16,z1+.01],[x+v/2-.02,h-.16,z1+.01],C.lilas);
  o.tubo([[x-v/2,h-.30,z1+.05],[x+v/2,h-.30,z1+.05]],.012,{cor:C.metal,tipo:T.metal,lados:6});
  const cores=[[.30,.20,.42],[.93,.93,.98],[.78,.69,.93],[.14,.13,.17],[.40,.30,.60],[.30,.35,.50],[.86,.60,.72]];
  for(let i=0;i<7;i++){const X=x-v/2+.10+i*(v-.2)/6,l=.62+.10*((i*5)%3);o.fatias([[h-.36,.03],[h-.42,.052],[h-.55,.050],[h-.36-l,.055]].reverse().map(([y,r])=>Array.from({length:8},(_,j)=>{const g=-j*TAU/8;return [X+Math.cos(g)*r,y,z1+.055+Math.sin(g)*r*.9]})),{cor:cores[i],tipo:T.tecido,linha:.6})}
  for(const y of [.14,.44,.66])o.caixa(x,y,z1+.02,v,.025,.12,{cor:clarear(C.grafite,1.5),tipo:T.brilho});
  for(let i=0;i<4;i++)o.caixa(x-v/2+.14+i*.24,.465,z1+.03,.18,.06+.05*(i%2),.10,{cor:cores[(i*3)%7],tipo:T.tecido,ch:.02});
  for(let i=0;i<3;i++)for(const s of [-1,1])o.macia(x-v/2+.18+i*.32+s*.045,.165,z1+.05,.07,.08,.13,.03,{cor:[[.12,.10,.13],[.95,.95,1],[.72,.55,.92]][i],tipo:T.brilho,n:2});
  for(const s of [-1,1]){const l=(w-v)/2,X=x+s*(v/2+l/2);o.caixa(X,.06,z1+.012,l-.03,h-.12,.03,{cor:clarear(C.grafite,1.22),tipo:T.brilho,ch:.012});o.caixa(X-s*(l/2-.07),h*.42,z1+.035,.022,.38,.025,{cor:C.neon,tipo:T.neon,b:.6})}
  c.bloco(x,z,w,d);c.luz(x,z1+.5,1.8,C.lilas,.55);
}
export function espelhoAlto(o,c,x,z,w=.86,h=1.95){
  o.caixa(x,.05,z,w+.10,h+.10,.07,{cor:C.preto,tipo:T.brilho,ch:.02});o.placa([x-w/2,.10,z+.04],[x+w/2,.10,z+.04],h,{tipo:T.vidro,cor:[.62,.74,.95],uv:[[0,0],[w,0],[w,h],[0,h]]});
  for(const s of [-1,1])led(o,[x+s*(w/2+.02),.12,z+.045],[x+s*(w/2+.02),h+.08,z+.045],C.azul,.014);led(o,[x-w/2,h+.10,z+.045],[x+w/2,h+.10,z+.045],C.azul,.014);
  c.bloco(x,z,w+.1,.10);c.luz(x,z+.5,1.9,C.azul,.75);
}
export function cadeiraGamer(o,c,x,z,g=0,cor=C.roxo){
  o.em([x,0,z],g,()=>{for(let i=0;i<5;i++){const a=i*TAU/5;o.tubo([[0,.09,0],[Math.sin(a)*.27,.05,Math.cos(a)*.27]],.022,{cor:C.preto,tipo:T.metal,lados:5});o.bola(Math.sin(a)*.27,.035,Math.cos(a)*.27,.032,.032,.032,{cor:C.preto,lados:6,voltas:4})}
    o.cilindro(0,.09,0,.028,.30,{cor:C.metal,tipo:T.metal,lados:8});o.macia(0,.38,.02,.50,.13,.50,.055,{cor:C.preto,tipo:T.tecido,n:2});
    o.macia(0,.50,-.20,.48,.74,.13,.06,{cor:C.preto,tipo:T.tecido,n:2,fn:p=>[p[0]*(1-.18*Math.max(0,p[1]-1.0)),p[1],p[2]-.10*(p[1]-.5)]});
    for(const s of [-1,1]){o.macia(s*.17,.54,-.155,.07,.62,.06,.028,{cor,tipo:T.tecido,n:2,fn:p=>[p[0],p[1],p[2]-.10*(p[1]-.5)]});o.caixa(s*.28,.58,.02,.06,.035,.28,{cor:C.preto,tipo:T.brilho,ch:.01});o.caixa(s*.28,.42,.0,.03,.17,.05,{cor:C.preto,tipo:T.metal})}
    o.macia(0,1.04,-.215,.24,.12,.07,.03,{cor,tipo:T.tecido,n:2})});c?.redondo(x,z,.30);
}
export function escrivaninha(o,c,x,z,w=1.9){
  o.caixa(x,.72,z,w,.05,.66,{cor:C.grafite,tipo:T.madeira,ch:.012});for(const s of [-1,1])o.caixa(x+s*(w/2-.06),0,z,.06,.72,.56,{cor:C.preto,tipo:T.metal,ch:.01});led(o,[x-w/2+.02,.715,z+.335],[x+w/2-.02,.715,z+.335],C.neon,.012);
  for(const [dx,ang,j,s] of [[-.40,.12,2,3],[.34,-.12,3,9]])o.em([x+dx,.77,z-.14],ang,()=>{o.cilindro(0,0,0,.10,.012,{cor:C.preto,tipo:T.metal});o.caixa(0,0,-.02,.04,.20,.03,{cor:C.preto,tipo:T.metal});o.caixa(0,.13,0,.72,.42,.035,{cor:C.preto,tipo:T.brilho,ch:.008});o.placa([-.34,.15,.020],[.34,.15,.020],.38,{tipo:T.tela,x:j,s,cor:C.azul})});
  o.caixa(x-.08,.77,z+.17,.44,.018,.14,{cor:C.preto,tipo:T.brilho,ch:.006});for(let i=0;i<3;i++)fita(o,x-.08,.787,z+.13+i*.04,.40,.004,.022,[C.neon,C.azul,C.rosa][i]);o.macia(x+.28,.77,z+.18,.065,.035,.10,.016,{cor:C.preto,n:2});
  o.caixa(x+w/2-.30,.0,z-.02,.24,.52,.50,{cor:C.preto,tipo:T.brilho,ch:.015});o.placa([x+w/2-.40,.06,z+.235],[x+w/2-.20,.06,z+.235],.40,{tipo:T.tela,x:5,s:4,cor:C.neon});
  o.cilindro(x-w/2+.20,.77,z+.10,.042,.10,{cor:C.lilas,tipo:T.brilho,lados:12});
  c.bloco(x,z,w,.66);c.luz(x,z+.6,2.0,[.50,.50,1],.70);
}
export function gatoPelucia(o,x,y,z,k=1){const p={cor:[.13,.11,.16],tipo:T.pelucia};o.bola(x,y+.10*k,z,.10*k,.11*k,.09*k,p);o.bola(x,y+.25*k,z+.02*k,.095*k,.085*k,.085*k,p);for(const s of [-1,1]){o.torno(x+s*.055*k,y+.31*k,z+.01*k,[[0,.032*k],[.055*k,.003]],{...p,lados:6});o.bola(x+s*.035*k,y+.26*k,z+.098*k,.014*k,.018*k,.008*k,{cor:[.98,.80,.30],tipo:T.neon,b:.1,lados:6,voltas:4});o.bola(x+s*.06*k,y+.03*k,z+.07*k,.035*k,.03*k,.045*k,p)}o.tubo([[x+.08*k,y+.05*k,z-.05*k],[x+.17*k,y+.08*k,z-.02*k],[x+.18*k,y+.17*k,z]],.020*k,{...p,lados:6})}
export function sofa(o,c,x,z,w,cor,op={}){
  const d=op.d??.98,h=.42,B=clarear(cor,.84),n=Math.max(2,Math.round(w/.9)),l=(w-.44)/n;
  o.macia(x,.07,z,w,.26,d,.06,{cor:B,tipo:T.tecido,n:2});for(const s of [-1,1])for(const e of [-1,1])o.cilindro(x+s*(w/2-.12),0,z+e*(d/2-.12),.025,.08,{cor:C.preto,tipo:T.metal,lados:8});
  o.macia(x,.22,z-d/2+.13,w,.58,.27,.11,{cor:B,tipo:T.tecido});for(const s of [-1,1])o.macia(x+s*(w/2-.12),.22,z+.02,.25,.34,d-.06,.10,{cor:B,tipo:T.tecido});
  for(let i=0;i<n;i++){const X=x-w/2+.22+l*(i+.5);o.macia(X,.21,z+.09,l-.02,.18,d-.30,.07,{cor,tipo:T.tecido});o.macia(X,.35,z-d/2+.31,l-.04,.44,.20,.085,{cor,tipo:T.tecido,fn:p=>[p[0],p[1],p[2]-.12*(p[1]-.5)]})}
  (op.almofadas??[]).forEach(([dx,k],i)=>o.em([x+dx,.39,z-d/2+.46],[0,-.32,(i%2?1:-1)*.22],()=>o.macia(0,0,0,.40,.38,.14,.065,{cor:k,tipo:T.tecido,n:2})));
  if(op.led)fita(o,x,.03,z,w-.2,.03,d-.2,op.led);
  c.bloco(x,z,w,d);if(op.led)c.luz(x,z+d/2,w*.6,op.led,.4,{sx:1.3});
}
export function mesaCentro(o,c,x,z,w=1.3,d=.7,cor=C.preto){o.caixa(x,.30,z,w,.05,d,{cor,tipo:T.marmore,ch:.015,b:.6});o.caixa(x,.0,z,w*.7,.30,d*.55,{cor:clarear(cor,1.2),tipo:T.brilho,ch:.02});fita(o,x,.285,z,w*.86,.014,d*.8,C.quente);c?.bloco(x,z,w,d);c?.luz(x,z+.2,1.4,C.quente,.35)}
export function livros(o,x,y,z,n,s=1,h=.24){const r=sorte(s);let X=x;for(let i=0;i<n;i++){const w=.028+.026*r(),H=h*(.72+.28*r()),k=r();o.caixa(X+w/2,y,z,w-.003,H,.15,{cor:k<.3?C.roxo:k<.5?C.lilas:k<.65?[.86,.80,.72]:k<.8?[.30,.34,.55]:C.preto,tipo:T.fosco,linha:.45});X+=w}return X}
export function estante(o,c,x,z,w=1.6,h=2.1,s=3,cor=C.grafite){
  const d=.36,n=5,r=sorte(s);o.caixa(x,0,z-d/2+.02,w,h,.04,{cor:clarear(cor,.7)});for(const e of [-1,0,1])o.caixa(x+e*(w/2-.02),0,z,.04,h,d,{cor,tipo:T.madeira,ch:.008});
  for(let i=0;i<=n;i++){const y=i*(h-.04)/n;o.caixa(x,y,z,w,.04,d,{cor,tipo:T.madeira,ch:.008});if(i&&i<n)led(o,[x-w/2+.04,y-.01,z-.12],[x+w/2-.04,y-.01,z-.12],C.quente,.008)}
  for(let i=0;i<n;i++)for(const e of [-1,1]){const y=.04+i*(h-.04)/n,X=x+(e<0?-w/2+.06:.04),k=r();if(k<.55)livros(o,X,y,z,Math.floor(6+r()*9),s*7+i*2+e,.27);else if(k<.75){o.torno(X+.22,y,z,[[0,.05],[.06,.085],[.14,.06],[.20,.035],[.23,.05]],{cor:[C.lilas,C.ouro,C.azul][Math.floor(r()*3)],tipo:T.brilho,lados:12})}else{o.bola(X+.24,y+.11,z,.09,.09,.09,{cor:C.neon,tipo:T.noturna,b:.6});o.caixa(X+.24,y,z,.14,.03,.12,{cor:C.preto})}}
  c.bloco(x,z,w,d);c.luz(x,z+.5,1.6,C.quente,.35);
}
export function televisao(o,c,x,y,z,w,h,op={}){
  o.caixa(x,y,z+.04,w+.06,h+.06,.05,{cor:C.preto,tipo:T.brilho,ch:.012});const f=o.faixas.length;o.placa([x-w/2,y+.03,z+.068],[x+w/2,y+.03,z+.068],h,{tipo:T.tela,x:op.jeito??4,s:op.s??2,cor:C.azul});
  if(op.aura!==0)for(const s of [-1,1])led(o,[x+s*(w/2+.05),y,z+.02],[x+s*(w/2+.05),y+h,z+.02],op.aura??C.neon,.015);c?.luz(x,z+1.1,w*1.05,[.62,.50,1],.75,{sx:1.2});return f;
}
export function painelRipado(o,x,z,w,h,cor=C.madeira,n){n??=Math.round(w/.11);o.caixa(x,0,z+.02,w,h,.04,{cor:clarear(cor,.55)});for(let i=0;i<n;i++)o.caixa(x-w/2+(i+.5)*w/n,0,z+.06,w/n*.58,h,.05,{cor:clarear(cor,.92+.12*((i*7)%3)/2),tipo:T.madeira,linha:.4})}
export function luminariaArco(o,c,x,z,s=1){o.cilindro(x,0,z,.17,.035,{cor:C.preto,tipo:T.brilho,lados:16});const p=[];for(let i=0;i<=12;i++){const u=i/12;p.push([x+s*(1.05*u*u),.03+1.95*Math.sin(u*1.75)/Math.sin(1.57),z+.10*u])}o.tubo(p,.016,{cor:C.metal,tipo:T.metal,lados:7});const e=p.at(-1);o.torno(e[0],e[1]-.17,e[2],[[0,.19],[.05,.18],[.12,.08]],{cor:C.quente,tipo:T.noturna,b:1,lados:16});o.torno(e[0],e[1]-.05,e[2],[[0,.085],[.05,.02]],{cor:C.preto,tipo:T.brilho,lados:12});c.redondo(x,z,.16);c.luz(e[0],e[2]+.3,2.8,C.quente,.9)}
export function pendente(o,c,x,y,z,cor=C.quente,r=.13){o.tubo([[x,2.9,z],[x,y+.16,z]],.007,{cor:C.preto,lados:4});o.torno(x,y,z,[[0,r],[.05,r*.96],[.13,r*.45]],{cor,tipo:T.noturna,b:1,lados:14});o.torno(x,y+.13,z,[[0,r*.48],[.05,r*.22],[.09,.02]],{cor:C.preto,tipo:T.brilho,lados:12});c.luz(x,z+.2,2.1,cor,.65)}
export function cadeira(o,c,x,z,g=0,cor=C.couro){o.em([x,0,z],g,()=>{for(const a of [-1,1])for(const b of [-1,1])o.tubo([[a*.15,.44,b*.15],[a*.19,0,b*.19]],.014,{cor:C.metal,tipo:T.metal,lados:6});o.macia(0,.42,0,.43,.08,.42,.035,{cor,tipo:T.tecido,n:2});o.macia(0,.52,-.19,.42,.40,.06,.028,{cor,tipo:T.tecido,n:2,fn:p=>[p[0],p[1],p[2]-.12*(p[1]-.5)]})});c?.redondo(x,z,.24)}
export function vasoSanitario(o,c,x,z,cor=C.branco){o.macia(x,.0,z+.06,.36,.38,.52,.10,{cor,tipo:T.brilho});o.macia(x,.37,z+.10,.38,.06,.46,.028,{cor:clarear(cor,1.02),tipo:T.brilho,n:2});o.macia(x,.36,z-.22,.42,.42,.18,.05,{cor,tipo:T.brilho,n:2});o.cilindro(x,.78,z-.22,.035,.012,{cor:C.metal,tipo:T.metal,lados:10});c.bloco(x,z,.42,.66)}
export function pia(o,c,x,z,w,op={}){
  const corpo=op.corpo??C.grafite,tampo=op.tampo??C.marmoreE,n=op.cubas??1;o.caixa(x,.12,z,w,.70,.52,{cor:corpo,tipo:T.madeira,ch:.015});o.caixa(x,0,z-.03,w-.08,.12,.44,{cor:C.preto});o.caixa(x,.82,z+.01,w+.04,.05,.56,{cor:tampo,tipo:T.marmore,ch:.012,b:.4});fita(o,x,.10,z+.18,w-.12,.02,.02,op.led??C.neon);
  for(let i=0;i<n;i++){const X=x-w/2+w*(i+.5)/n;o.torno(X,.87,z+.03,[[0,.12],[.09,.20],[.10,.20],[.10,.18],[.03,.11]],{cor:C.branco,tipo:T.brilho,lados:18,sz:.8});o.tubo([[X,.87,z-.19],[X,1.07,z-.19],[X,1.11,z-.15],[X,1.09,z-.07]],.014,{cor:op.torneira??C.metal,tipo:T.metal,lados:7});for(const s of [-1,1])o.caixa(X+s*(w/n/4),.17,z+.262,w/n/2-.03,.58,.014,{cor:clarear(corpo,1.25),tipo:T.madeira,ch:.006})}
  c.bloco(x,z,w,.56);
}
export function espelhoPia(o,c,x,y,z,w,h,cor=C.azul,redondo=false){
  if(redondo){const pts=k=>Array.from({length:28},(_,i)=>{const g=i*TAU/28;return [x+Math.cos(g)*w/2*k,y+h/2+Math.sin(g)*h/2*k]});o.facetas([{p:pts(1.07).map(p=>[...p,z+.02])}],{cor,tipo:T.neon,b:.7,linha:0});o.facetas([{p:pts(1).map(p=>[...p,z+.03]),uv:pts(1).map(p=>[p[0],p[1]-y])}],{cor:[.66,.76,.95],tipo:T.vidro,linha:0})}
  else{o.caixa(x,y,z+.015,w+.06,h+.06,.02,{cor,tipo:T.neon,b:.7});o.placa([x-w/2,y+.03,z+.035],[x+w/2,y+.03,z+.035],h,{tipo:T.vidro,cor:[.66,.76,.95],uv:[[0,0],[w,0],[w,h],[0,h]]})}
  c.luz(x,z+.8,w*.7+1.1,misturar(cor,[1,1,1],.4),.75);
}
export function banheira(o,c,x,z,w=1.9,d=1.15,cor=C.branco,op={}){
  const h=.58,N=30,anel=(rx,rz,y,q=.55)=>Array.from({length:N},(_,i)=>{const g=-i*TAU/N,s=Math.sin(g),k=Math.cos(g),e=v=>Math.sign(v)*Math.pow(Math.abs(v),q);return [x+e(k)*rx,y,z+e(s)*rz]});
  o.fatias([anel(w/2-.10,d/2-.10,0),anel(w/2-.02,d/2-.02,.12),anel(w/2,d/2,h-.04),anel(w/2-.02,d/2-.02,h),anel(w/2-.12,d/2-.12,h),anel(w/2-.15,d/2-.15,h-.12)],{cor,tipo:T.brilho,fecha:false});
  o.facetas([{p:anel(w/2-.14,d/2-.14,h-.13)}],{cor:op.agua??[.50,.72,.95],tipo:T.agua,linha:0});fita(o,x,.02,z,w-.25,.025,d-.25,op.led??C.azul);
  if(op.espuma!==false){const r=sorte(5);for(let i=0;i<12;i++)o.bola(x-w*.30+r()*w*.42,h-.11,z-d*.22+r()*d*.40,.05+.05*r(),.03+.03*r(),.05+.04*r(),{cor:[.97,.96,1],lados:8,voltas:5,linha:.3})}
  o.tubo([[x+w/2-.10,h,z-.22],[x+w/2-.10,h+.24,z-.22],[x+w/2-.22,h+.28,z-.22],[x+w/2-.27,h+.20,z-.22]],.018,{cor:op.torneira??C.metal,tipo:T.metal,lados:8});
  c.bloco(x,z,w,d);c.luz(x,z+d/2,w*.8,op.led??C.azul,.6,{sx:1.2});
}
export function toalhas(o,x,y,z,cor=C.lilas){o.tubo([[x-.30,y,z+.08],[x+.30,y,z+.08]],.012,{cor:C.metal,tipo:T.metal,lados:6});for(const s of [-1,1])o.caixa(x+s*.02-.12*s,y-.48,z+.08,.22,.50,.05,{cor:s>0?cor:C.branco,tipo:T.tecido,ch:.018})}
export function armarios(o,c,x0,x1,z,op={}){// bancada de cozinha encostada na parede
  const w=x1-x0,x=(x0+x1)/2,cor=op.cor??C.grafite,tampo=op.tampo??C.marmoreE,n=Math.round(w/.6);
  o.caixa(x,.10,z,w,.76,.60,{cor,tipo:T.madeira,ch:.01});o.caixa(x,0,z-.04,w,.10,.50,{cor:C.preto});o.caixa(x,.86,z+.01,w+.02,.045,.64,{cor:tampo,tipo:T.marmore,ch:.01,b:.6});
  for(let i=0;i<n;i++){const X=x0+(i+.5)*w/n;o.caixa(X,.14,z+.305,w/n-.02,.70,.014,{cor:clarear(cor,1.22),tipo:T.madeira,ch:.006});o.caixa(X,.78,z+.318,w/n*.5,.014,.018,{cor:C.metal,tipo:T.metal})}
  if(op.alto!==0){const Y=1.50,H=.72;o.caixa(x,Y,z-.12,w,H,.36,{cor,tipo:T.madeira,ch:.01});for(let i=0;i<n;i++){const X=x0+(i+.5)*w/n;o.caixa(X,Y+.02,z+.065,w/n-.02,H-.04,.014,{cor:i%4===2?[.45,.55,.72]:clarear(cor,1.22),tipo:i%4===2?T.vidro:T.madeira,ch:.006})}led(o,[x0+.05,Y-.012,z+.02],[x1-.05,Y-.012,z+.02],C.quente,.012);o.caixa(x,.905,z-.30,w,.60,.02,{cor:[.30,.27,.38],tipo:T.marmore,b:.6});c.luz(x,z+.6,w*.62,C.quente,.75,{sx:1.1})}
  c.bloco(x,z,w,.62);
}
export function geladeira(o,c,x,z,w=.92,h=1.98){o.caixa(x,.04,z,w,h,.70,{cor:[.64,.65,.74],tipo:T.metal,ch:.02});for(const s of [-1,1]){o.caixa(x+s*w/4,.62,z+.355,w/2-.02,h-.62,.02,{cor:[.70,.71,.80],tipo:T.metal,ch:.008});o.caixa(x+s*.045,.85,z+.385,.022,.72,.025,{cor:C.preto,tipo:T.metal})}o.caixa(x,.08,z+.355,w-.02,.50,.02,{cor:[.70,.71,.80],tipo:T.metal,ch:.008});o.placa([x+.12,1.30,z+.368],[x+.36,1.30,z+.368],.30,{tipo:T.tela,x:3,s:6,cor:C.azul});c.bloco(x,z,w,.72)}
export function caixaPapelao(o,c,x,y,z,k=1,g=0,cor=[.66,.50,.36]){o.em([x,y,z],g,()=>{o.caixa(0,0,0,.50*k,.38*k,.42*k,{cor,ch:.008});o.caixa(0,.381*k,0,.07*k,.004,.42*k,{cor:[.84,.74,.56]});o.caixa(0,.20*k,.212*k,.16*k,.08*k,.004,{cor:[.90,.86,.78]})});if(c)c.bloco(x,z,.50*k,.44*k)}
export function balcao(o,c,x,z,w,op={}){const cor=op.cor??C.grafite,d=op.d??.62;o.caixa(x,.06,z,w,.92,d,{cor,tipo:T.brilho,ch:.02});o.caixa(x,.98,z,w+.10,.05,d+.10,{cor:op.tampo??C.marmoreE,tipo:T.marmore,ch:.014,b:.5});for(let i=0;i<Math.round(w/.5);i++)o.caixa(x-w/2+(i+.5)*w/Math.round(w/.5),.16,z+d/2+.006,.40,.68,.014,{cor:clarear(cor,1.3),tipo:T.brilho,ch:.006});fita(o,x,.94,z+d/2+.02,w-.06,.018,.02,op.led??C.neon);fita(o,x,.03,z+d/2-.06,w-.10,.02,.02,op.led??C.neon);c.bloco(x,z,w+.06,d+.06);c.luz(x,z+d/2+.3,w*.6,op.led??C.neon,.6,{sx:1.2})}
