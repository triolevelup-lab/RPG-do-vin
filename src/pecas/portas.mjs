// Portas e vidros que se mexem. Um metro de largura: a cópia estica até o vão.
import {T,clarear} from './obra.mjs';
import {COR as C} from './moveis.mjs';
// Quanto a coberta sobe em cada ponto: segue quadril, joelhos e pés de quem dorme de lado. Zero é o colchão.
const degrau=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},borda=t=>Math.sqrt(1-(1-Math.min(1,t/.06))**2);
const CORPO=[[-.44,.19,.27,.25,.375],[-.16,.27,.24,.20,.365],[.06,.31,.17,.27,.385]];// centro, meio tamanho e altura
export function alturaCoberta(u,z){
  let morro=0;for(const [cu,cz,ru,rz,h] of CORPO){const d=Math.hypot(Math.max(0,Math.abs(u-cu)-ru*.55)/(ru*.45),Math.max(0,Math.abs(z-cz)-rz*.55)/(rz*.45)),q=h*(1-degrau(.75,2.15,d));morro=Math.max(morro,q)+.10*Math.min(morro,q)*(1-Math.max(morro,q)/.42)}
  const dobra=morro/.4*(1-morro/.42)*4;return .085+morro+.010*Math.sin(u*17+z*11)+dobra*.016*Math.sin(u*31-z*13);
}
export const portas={
  portaCorrer(o){const c=[.52,.49,.66];
    o.caixa(0,0,0,1,2.12,.05,{cor:c,tipo:T.brilho,sem:'',parte:3,ch:.012});for(const z of [-1,1]){o.caixa(0,.10,z*.028,.86,1.92,.008,{cor:clarear(c,1.18),tipo:T.brilho,parte:3,sem:''});o.caixa(-.30,.18,z*.034,.05,1.76,.008,{cor:C.neon,tipo:T.neon,b:.6,parte:3,sem:''});o.caixa(.34,.92,z*.036,.05,.30,.02,{cor:C.metal,tipo:T.metal,parte:3,sem:''})}},
  portaVelha(o){const c=[.46,.33,.26];o.caixa(0,0,0,1,2.12,.05,{cor:c,tipo:T.madeira,sem:'',parte:3});for(const z of [-1,1]){for(const y of [.18,1.18])o.caixa(0,y,z*.027,.70,.80,.012,{cor:clarear(c,1.18),tipo:T.madeira,sem:'',parte:3});o.bola(.38,1.02,z*.05,.035,.035,.035,{cor:C.ouro,tipo:T.metal,parte:3})}},
  portaPredio(o){const c=[.30,.26,.40];o.caixa(0,0,0,1,2.12,.06,{cor:c,tipo:T.madeira,sem:'',parte:3});o.caixa(0,.12,.032,.80,1.86,.012,{cor:clarear(c,1.25),tipo:T.madeira,parte:3});o.caixa(.36,.95,.05,.035,.26,.03,{cor:C.metal,tipo:T.metal,parte:3});o.bola(0,1.52,.045,.020,.020,.012,{cor:C.ouro,tipo:T.metal,parte:3})},
  portaVidro(o){for(const s of [-1,1]){const p=s<0?3:4,x=s*.25;for(const [y,h] of [[0,.10],[2.10,.10]])o.caixa(x,y,0,.49,h,.05,{cor:C.preto,tipo:T.metal,sem:'',parte:p});for(const e of [-1,1])o.caixa(x+e*.225,0,0,.04,2.2,.05,{cor:C.preto,tipo:T.metal,sem:'',parte:p});o.caixa(x,.10,0,.41,2.0,.014,{cor:[.50,.62,.85],tipo:T.vidro,sem:'',parte:p});o.caixa(s*.055,.85,.035,.022,.42,.022,{cor:C.metal,tipo:T.metal,sem:'',parte:p})}},
  portaClara(o){// vidro claro com moldura branca e puxador de luz
    for(const s of [-1,1]){const p=s<0?3:4,x=s*.25,B=[.90,.92,.99];for(const [y,h] of [[0,.07],[2.13,.07]])o.caixa(x,y,0,.49,h,.05,{cor:B,tipo:T.brilho,sem:'',parte:p});for(const e of [-1,1])o.caixa(x+e*.232,0,0,.026,2.2,.05,{cor:B,tipo:T.brilho,sem:'',parte:p});o.caixa(x,.07,0,.43,2.06,.014,{cor:[.27,.37,.58],tipo:T.noturna,x:1,b:.42,sem:'',parte:p});for(const [k,l] of [[-.20,.13],[-.03,.035]])o.facetas([{p:[[x+k,.45,.0085],[x+k+l,.45,.0085],[x+k+l+.17,1.80,.0085],[x+k+.17,1.80,.0085]]}],{cor:[.42,.54,.76],tipo:T.noturna,x:1,b:.46,parte:p,linha:0});o.caixa(s*.045,.70,.035,.018,.62,.022,{cor:[.36,.94,.92],tipo:T.neon,b:.9,sem:'',parte:p})}},
  elevador(o){for(const s of [-1,1]){const p=s<0?3:4,x=s*.25;o.caixa(x,0,0,.496,2.22,.05,{cor:[.46,.44,.58],tipo:T.metal,sem:'',parte:p});o.caixa(x,.10,.028,.42,2.02,.01,{cor:[.56,.54,.68],tipo:T.metal,parte:p});
    // aço escovado: dois riscos inclinados de reflexo e o rodapé de proteção
    for(const [k,l] of [[.62,.34],[1.10,.10]])o.facetas([{p:[[x-.205,k,.034],[x+.205,k+.52,.034],[x+.205,k+.52+l,.034],[x-.205,k+l,.034]]}],{cor:[.68,.66,.80],tipo:T.metal,parte:p,linha:0});o.caixa(x,.10,.035,.42,.24,.008,{cor:[.40,.38,.52],tipo:T.metal,parte:p,linha:.5});o.caixa(s*.035,.10,.034,.014,2.02,.01,{cor:C.azul,tipo:T.neon,b:.6,parte:p})}},
  coberta(o){// edredom com a forma de quem dorme embaixo, caindo um pouco pela beirada da cama
    const fio=(a,b,n)=>[a,a+.008,a+.028,...Array.from({length:n+1},(_,i)=>a+.07+(b-a-.14)*i/n),b-.028,b-.008,b];
    const pano=(U,cor,mais)=>o.fatias(U.map(u=>[...fio(-.73,.70,22).map(z=>[u,alturaCoberta(u,z)*borda(Math.min(u-U[0],mais?1:U.at(-1)-u,z+.73))+mais,z]),...[.03,-.05,-.13,-.17].map((y,i)=>[u,y+mais*.4+.012*Math.sin(u*15),.722+.012*Math.sin(u*15)+mais*.4-(i>2?.012:0)])]),{cor,tipo:T.tecido,fecha:false,volta:false});
    pano(fio(-.70,.71,24),[.40,.27,.58],0);pano(fio(-.75,-.575,5),[.66,.52,.86],.022)},
  nada(o){o.caixa(0,-1,0,.01,.01,.01)},
  vidroBox(o){o.caixa(0,.07,0,1,1,.02,{cor:[.62,.78,.95],tipo:T.vidro,sem:'',linha:.6})}
};
