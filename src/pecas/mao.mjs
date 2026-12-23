// O que a família do Makoto segura e os sinais que aparecem em cima da cabeça, como nas fichas.
// As coisas de mão são desenhadas "dentro da mão": origem no meio do punho, +Z sai pelo polegar e
// −Y acompanha os dedos. A parte 10 deixa a peça girar para qualquer lado junto com a mão.
import {T,clarear} from './obra.mjs';
import {LAR as C} from './lar.mjs';
const M={parte:10,sem:''},TAU=Math.PI*2;
// sinais: chatos, grossinhos e com contorno, de frente para a câmera
const S=cor=>({cor,tipo:T.noturna,b:.55});
const placa=(o,L,cor,h=.036)=>o.em([0,0,-h/2],[0,Math.PI/2,0],()=>o.prisma(L.map(([x,y])=>[x,-y]),0,h,{...S(clarear(cor,.82)),topo:S(cor)}));
export const coisasDeMao={
  colher(o){o.tubo([[0,0,.13],[0,0,-.20]],u=>.0085+.002*u,{...M,cor:C.clara,tipo:T.madeira,lados:7});o.bola(0,0,-.235,.032,.013,.046,{...M,cor:C.clara,tipo:T.madeira,lados:12,voltas:7});o.bola(0,.008,-.237,.023,.009,.034,{...M,cor:[.88,.55,.24],tipo:T.brilho,lados:10,voltas:5,linha:0})},
  faca(o){o.tubo([[0,0,-.060],[0,0,.062]],.0135,{...M,cor:C.preto,tipo:T.brilho,lados:7});o.facetas([-1,1].map(s=>({p:s>0?[[.003,.012,.262],[.003,-.036,.205],[.003,-.036,.062],[.003,.018,.062]]:[[-.003,.018,.062],[-.003,-.036,.062],[-.003,-.036,.205],[-.003,.012,.262]]})),{...M,cor:[.86,.89,.94],tipo:T.metal})},
  lapis(o){const a=[0,.085,.075],b=[0,-.100,-.012],e=k=>a.map((v,i)=>v+(b[i]-v)*k);o.tubo([e(.06),e(.84)],.0085,{...M,cor:C.ambar,tipo:T.brilho,lados:6});o.tubo([e(-.02),e(.06)],.0090,{...M,cor:C.rosa,tipo:T.fosco,lados:6});o.tubo([e(.84),e(1)],u=>.0085*(1-u)+.0012,{...M,cor:[.90,.74,.54],tipo:T.madeira,lados:6})},
  controle(o){o.caixa(0,-.135,0,.022,.175,.046,{...M,cor:C.preto,tipo:T.brilho,ch:.008});o.caixa(.0125,-.012,0,.003,.012,.012,{...M,cor:[1,.30,.26],tipo:T.neon,b:.7,linha:0});for(let i=0;i<3;i++)o.caixa(.0125,-.040-i*.024,0,.003,.012,.026,{...M,cor:C.metal,linha:0})},
  // livro aberto: a lombada fica na origem, as páginas olham para +Z
  livro(o){for(const s of [-1,1]){o.em([0,0,0],[s*.22,0,0],()=>{o.caixa(s*.082,-.115,-.006,.166,.230,.010,{...M,cor:[.24,.40,.32],tipo:T.tecido,ch:.004});o.caixa(s*.078,-.106,.004,.150,.212,.014,{...M,cor:C.creme,ch:.003});for(let i=0;i<8;i++)o.caixa(s*.078,.078-i*.024,.0185,.112-.03*((i*5)%3===0),.0045,.0012,{...M,cor:[.46,.42,.40],linha:0})})}},
  folha(o){o.placa([0,-.106,.001],[.150,-.106,.001],.212,{parte:10,cor:C.creme});o.placa([.150,-.106,-.001],[0,-.106,-.001],.212,{parte:10,cor:[.90,.86,.76]})},
  pipoca(o){o.torno(0,0,0,[[0,.050],[.02,.075],[.085,.115],[.085,.104],[.03,.070]],{cor:C.verde,tipo:T.brilho,lados:18,fecha:false});for(let i=0;i<30;i++){const g=i*2.399,r=.094*Math.sqrt((i+.5)/30);o.bola(Math.sin(g)*r,.082+.022*Math.cos(r*14)+.006*(i%3),Math.cos(g)*r,.020,.017,.020,{cor:i%4?[1,.96,.82]:[1,.86,.52],lados:6,voltas:4,linha:.4})}},
  milho(o){for(const [x,y,z] of [[0,0,0],[.012,.010,.006],[-.010,.008,.010]])o.bola(x,y,z,.017,.015,.017,{...M,cor:[1,.96,.82],lados:6,voltas:4,linha:.5})},
  regador(o){o.torno(0,-.17,0,[[0,.070],[.13,.080],[.135,.066]],{...M,cor:C.verde,tipo:T.brilho,lados:14});o.tubo([[0,-.15,.07],[0,-.08,.16],[0,-.02,.215]],.015,{...M,cor:C.verde,tipo:T.brilho,lados:7});o.bola(0,-.012,.222,.030,.018,.030,{...M,cor:clarear(C.verde,1.2),tipo:T.brilho,lados:9,voltas:5});o.tubo([[0,-.05,-.072],[0,-.02,-.105],[0,.012,-.06],[0,.012,.04],[0,-.035,.066]],.011,{...M,cor:clarear(C.verde,.8),tipo:T.brilho,lados:6})},
  // o microfone da emissora e a ficha de onde o repórter lê (a gente só vê as costas dela)
  microfone(o){o.tubo([[0,0,-.100],[0,0,-.088],[0,0,.075]],u=>u<.05?.0095:.0118+.0034*u,{...M,cor:[.13,.12,.18],tipo:T.metal,lados:10});o.caixa(0,-.0300,.062,.060,.060,.046,{...M,cor:[.86,.16,.22],tipo:T.brilho,ch:.007});for(const s of [-1,1]){o.caixa(s*.0305,-.017,.062,.002,.034,.022,{...M,cor:[1,.97,.95],linha:0});o.caixa(0,s>0?.0300:-.0320,.062,.034,.002,.022,{...M,cor:[1,.97,.95],linha:0})}
    o.fatias([[.086,.012],[.094,.027],[.112,.0325],[.132,.0310],[.147,.021],[.153,.006]].map(([z,r])=>Array.from({length:14},(_,i)=>{const g=i*TAU/14;return [Math.cos(g)*r,Math.sin(g)*r,z]})),{...M,cor:[.215,.21,.28],tipo:T.felpudo})},
  ficha(o){o.caixa(0,-.110,0,.165,.220,.006,{...M,cor:[.16,.25,.62],tipo:T.brilho});o.caixa(0,-.098,.0035,.145,.196,.001,{...M,cor:[.24,.36,.80],linha:0});const e=.0048;o.placa([-.050,-.030,e],[.050,-.030,e],.060,{parte:10,cor:[1,.97,.95]});o.placa([-.044,-.024,e+.0006],[.044,-.024,e+.0006],.048,{parte:10,cor:[.86,.16,.22]});for(const y of [-.078,-.062])o.placa([-.050,y,e],[.050,y,e],.007,{parte:10,cor:[.70,.78,1]});o.placa([.078,-.104,-.004],[-.078,-.104,-.004],.208,{parte:10,cor:C.creme})},
  vapor(o){o.facetas([{p:[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],uv:[[0,0],[1,0],[1,1],[0,1]]}],{tipo:T.halo,cor:[1,.97,.92],b:1,x:2})},
  // ---- sinais
  sCoracao(o){const L=[];for(let i=0;i<24;i++){const t=TAU*i/24;L.push([.0072*16*Math.sin(t)**3,.0072*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))])}placa(o,L,[.84,.10,.28])},
  sSusto(o){const cor=[1,.80,.24];o.macia(-.055,-.015,0,.036,.125,.036,.014,{...S(cor),n:1,fn:([x,y,z])=>{const k=.62+.55*(y+.015)/.125;return [-.055+(x+.055)*k,y,z]}});o.bola(-.055,-.050,0,.020,.020,.018,{...S(cor),lados:9,voltas:6});o.tubo([[.010,.078,0],[.022,.104,0],[.052,.114,0],[.080,.098,0],[.082,.066,0],[.060,.040,0],[.050,.010,0]],.015,{...S(cor),lados:8});o.bola(.050,-.050,0,.020,.020,.018,{...S(cor),lados:9,voltas:6})},
  sRaiva(o){for(let i=0;i<4;i++){const g=i*Math.PI/2,a=Math.cos(g),b=Math.sin(g),r=(x,y)=>[a*x-b*y,b*x+a*y,0];o.tubo([r(.022,.092),r(.026,.050),r(.050,.026),r(.092,.022)],.0145,{...S([1,.24,.22]),lados:7})}},
  sGota(o){o.bola(0,-.02,0,.046,.050,.026,{...S([.14,.46,.88]),lados:14,voltas:9,fn:([x,y,z])=>{const k=Math.max(0,y+.02)/.05;return [x*(1-.62*k),y+.062*k*k,z]}});o.bola(-.016,-.024,.022,.010,.014,.006,{cor:[1,1,1],tipo:T.noturna,b:1,lados:7,voltas:5,linha:0})},
  sNota(o){const p=S([.52,1,.62]);for(const x of [-.045,.050])o.bola(x-.014,-.045+(x>0?.012:0),0,.030,.022,.018,{...p,lados:10,voltas:6});for(const x of [-.045,.050])o.caixa(x+.010,-.045+(x>0?.012:0),0,.011,.125,.016,p);o.em([.012,.082,0],[0,0,.125],()=>o.caixa(0,-.012,0,.112,.028,.018,p))},
  sBrilho(o){const e=(x,y,r,cor)=>{const L=[];for(let i=0;i<8;i++){const g=Math.PI/2-i*TAU/8,k=i%2?r*.30:r;L.push([x+Math.cos(g)*k,y+Math.sin(g)*k])}for(let i=0;i<8;i+=2){const a=L[i],b=L[(i+1)%8],q=L[(i+7)%8];o.facetas([{p:[[x,y,.012],[a[0],a[1],.004],[q[0],q[1],.004]]},{p:[[x,y,.012],[b[0],b[1],.004],[a[0],a[1],.004]]}],{...S(cor),linha:.8})}};e(0,.01,.085,[1,.86,.34]);e(.085,.075,.040,[1,.95,.72]);e(-.080,-.050,.034,[1,.95,.72])},
  sPontos(o){for(let i=0;i<3;i++)o.bola(-.055+i*.055,0,0,.020,.020,.018,{...S([.94,.95,1]),lados:9,voltas:6})}
};
export const opcoesDeMao=Object.fromEntries(Object.keys(coisasDeMao).filter(n=>/^s[A-Z]/.test(n)).map(n=>[n,{semSombra:true}]));opcoesDeMao.vapor={halo:true,semSombra:true,semLinha:true};
