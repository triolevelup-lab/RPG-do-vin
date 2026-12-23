// O estúdio de tevê do plantão: bancada em curva, telão com a cidade em chamas, refletores e a equipe
// atrás das câmeras. Só aparece durante a reportagem; ninguém anda por aqui.
import {novaCena} from './cena.mjs';
import {T,clarear} from '../pecas/obra.mjs';
import {led} from '../pecas/moveis.mjs';
import {escrever} from '../pecas/letreiros.mjs';
const TAU=Math.PI*2,AZUL=[.115,.165,.420],NOITE=[.060,.075,.190],VIVO=[1,.17,.22],CIANO=[.30,.66,1],METAL=[.60,.63,.74],PRETO=[.085,.080,.125],BRANCO=[.93,.94,.98];
// a bancada é um arco em volta de quem apresenta
const ARCO={z:-1.55,a:1.56,b:2.12,abre:.96,y:.90},naBorda=(g,r)=>[Math.sin(g)*r,ARCO.z+Math.cos(g)*r];
export const CAMERAS=[{x:-2.55,z:1.45},{x:2.55,z:1.45}];// onde ficam as duas câmeras e quem filma
export const olhaPara=q=>Math.atan2(q.x,q.z),EQUIPE_TV=['davi','caio','bia'];
const equipe=[...CAMERAS.map((q,i)=>({molde:EQUIPE_TV[i],s:11+i*5,faz:'prepara',x:q.x*1.27,z:q.z*1.27,g:olhaPara(q)+Math.PI,cena:true,mudo:true})),{molde:EQUIPE_TV[2],s:31,faz:'telefone',x:-4.05,z:-.20,g:1.45,cena:true,mudo:true}];

function camera(o,{x,z}){// a gente vê as costas: visor aceso, manoplas e a luz vermelha de "no ar"
  o.em([x,0,z],olhaPara({x,z}),()=>{
    o.torno(0,0,0,[[0,.36],[.05,.36],[.09,.16],[.14,.10]],{cor:PRETO,tipo:T.brilho,lados:22});for(let i=0;i<3;i++){const g=i*TAU/3+.4;o.bola(Math.sin(g)*.33,.045,Math.cos(g)*.33,.050,.045,.050,{cor:[.16,.15,.22],lados:9,voltas:5})}
    o.cilindro(0,.12,0,.070,.52,{cor:METAL,tipo:T.metal,lados:12});o.cilindro(0,.62,0,.048,.50,{cor:clarear(METAL,1.2),tipo:T.metal,lados:12});o.caixa(0,1.10,0,.22,.10,.28,{cor:PRETO,tipo:T.metal,ch:.02});
    o.macia(0,1.19,-.02,.32,.36,.64,.045,{cor:[.155,.150,.220],tipo:T.brilho,n:2});o.caixa(.163,1.25,-.02,.012,.24,.46,{cor:[.25,.24,.34],ch:.004});o.caixa(-.163,1.25,-.02,.012,.24,.46,{cor:[.25,.24,.34],ch:.004});
    o.tubo([[0,1.38,-.33],[0,1.38,-.70]],u=>.105+.020*u,{cor:PRETO,tipo:T.brilho,lados:16});o.caixa(0,1.23,-.80,.36,.30,.20,{cor:[.12,.115,.17],tipo:T.fosco,ch:.02});
    o.em([0,1.565,.16],[0,-.10,0],()=>{o.caixa(0,0,0,.40,.27,.07,{cor:PRETO,tipo:T.brilho,ch:.012});o.placa([-.175,.025,.037],[.175,.025,.037],.215,{tipo:T.tela,x:9,s:16,cor:VIVO})});
    o.caixa(0,1.56,-.20,.13,.055,.10,{cor:VIVO,tipo:T.neon,b:1});for(const s of [-1,1]){o.tubo([[s*.10,1.14,.10],[s*.22,1.10,.32],[s*.25,1.13,.56]],.017,{cor:METAL,tipo:T.metal,lados:7});o.tubo([[s*.245,1.125,.48],[s*.252,1.135,.60]],.028,{cor:PRETO,lados:8})}
    o.tubo([[.12,1.20,.24],[.20,.70,.30],[.16,.10,.34],[.46,.022,.80],[1.0,.022,1.5]],.020,{cor:PRETO,lados:6});
  });
}
function refletor(o,x,z,alvo=[0,0]){// caixa de luz num tripé
  o.em([x,0,z],Math.atan2(alvo[0]-x,alvo[1]-z),()=>{for(let i=0;i<3;i++){const g=i*TAU/3;o.tubo([[0,.62,0],[Math.sin(g)*.42,.02,Math.cos(g)*.42]],.016,{cor:PRETO,tipo:T.metal,lados:6})}o.tubo([[0,.4,0],[0,2.02,0]],.022,{cor:METAL,tipo:T.metal,lados:8});
    o.em([0,2.18,0],[0,.32,0],()=>{o.fatias([[-.24,.10,.08],[.10,.44,.32],[.14,.45,.33]].map(([z,a,b])=>[[-a,-b],[a,-b],[a,b],[-a,b]].map(([X,Y])=>[X,Y,z])),{cor:PRETO,tipo:T.tecido});o.placa([-.42,-.30,.146],[.42,-.30,.146],.60,{cor:[1,.96,.88],tipo:T.noturna,b:1})})});
}
export function tv(){
  const c=novaCena('tv','',{x0:-6.4,x1:6.4,z0:-2.4,z1:3.6},{dentro:true,semSalvar:true,alto:5,fundo:[.018,.020,.050],passo:'passoMadeira',clima:'tv'}),o=c.obra;
  // luz de palco: branca e firme em quem apresenta, azul no resto
  c.luzPropria=L=>{L.noite=1;L.acesa=1;const p=(a,x,y,z)=>{a[0]=x;a[1]=y;a[2]=z};L.solCor=[.92,.90,.94];L.sombraCor=[.40,.42,.66];p(L.ceuAlto,.08,.10,.24);p(L.ceuBaixo,.20,.24,.46)};
  o.parte({semSombra:true,semLinha:true},()=>{o.chao(-9,-2.7,9,7,0,{cor:[.115,.135,.290],tipo:T.piso,x:3,b:.9,uv:[[-9,7],[9,7],[9,-2.7],[-9,-2.7]]})});
  // ---- tablado redondo e os aros de luz no chão
  const aro=(r,w,cor,y=.012,b=.9)=>o.torno(0,0,-.05,[[0,r-w],[y,r-w],[y,r],[0,r]],{cor,tipo:T.neon,b,lados:64,fecha:false,linha:0});
  o.cilindro(0,.0,-.05,2.72,.016,{cor:[.10,.12,.28],tipo:T.brilho,lados:64,topo:{cor:[.150,.185,.420],tipo:T.brilho}});aro(2.78,.055,CIANO,.024);aro(3.55,.030,[.42,.30,1],.010,.7);aro(1.42,.022,CIANO,.022,.6);
  for(let i=0;i<24;i++){const g=(i+.5)*TAU/24;o.em([Math.sin(g)*3.16,0,-.05+Math.cos(g)*3.16],g,()=>o.caixa(0,.0,0,.030,.010,.34,{cor:[.42,.30,1],tipo:T.neon,b:.55,linha:0}))}
  // cortina escura no fundo, em pregas
  {const F=[],n=72;for(let i=0;i<n;i++){const X=u=>-9+18*u/n,Z=u=>-2.55+.11*Math.sin(u*1.9)+.04*Math.sin(u*4.7);F.push({p:[[X(i),0,Z(i)],[X(i+1),0,Z(i+1)],[X(i+1),4.9,Z(i+1)],[X(i),4.9,Z(i)]]})}o.facetas(F,{cor:p=>clarear([.085,.075,.190],1.25-.16*p[1]),tipo:T.tecido,linha:0})}
  // ---- telão no meio e dois painéis virados para dentro
  const painel=(w,h,tela)=>{o.caixa(0,0,-.10,w+.26,h+.36,.18,{cor:PRETO,tipo:T.brilho,ch:.03});o.caixa(0,.13,.0,w+.12,h+.12,.05,{cor:METAL,tipo:T.metal,ch:.012});o.placa([-w/2,.19,.028],[w/2,.19,.028],h,{tipo:T.tela,cor:CIANO,...tela});led(o,[-w/2-.10,.08,.03],[w/2+.10,.08,.03],CIANO,.020);led(o,[-w/2-.10,h+.30,.03],[w/2+.10,h+.30,.03],CIANO,.020)};
  o.em([0,0,-1.62],0,()=>painel(4.5,2.40,{x:9,s:19}));
  for(const s of [-1,1]){o.em([s*3.72,0,-1.06],-s*.62,()=>painel(2.35,2.40,{x:2,s:s>0?4:7,cor:[1,.34,.34]}));o.em([s*5.42,0,.42],-s*1.05,()=>{o.caixa(0,0,0,1.9,2.7,.12,{cor:NOITE,tipo:T.brilho,ch:.03});for(let i=0;i<6;i++)led(o,[-.75+i*.30,.18,.075],[-.75+i*.30,2.5,.075],i%2?CIANO:[.42,.30,1],.014)})}
  // a placa vermelha pendurada
  for(const s of [-1,1])o.tubo([[s*.62,3.02,-1.30],[s*.62,3.42,-1.30]],.012,{cor:METAL,tipo:T.metal,lados:5});o.caixa(0,2.86,-1.32,1.78,.36,.12,{cor:[.80,.09,.13],tipo:T.brilho,ch:.03});o.caixa(0,2.84,-1.33,1.86,.40,.10,{cor:PRETO,tipo:T.brilho,ch:.02});escrever(o,'aovivo',0,3.04,-1.252,.26,{max:1.5});
  // treliça com refletores
  for(const y of [3.42,3.66])o.tubo([[-6,y,-.95],[6,y,-.95]],.026,{cor:METAL,tipo:T.metal,lados:7});for(let i=0;i<30;i++){const x=-5.8+i*.4;o.tubo([[x,i%2?3.42:3.66,-.95],[x+.4,i%2?3.66:3.42,-.95]],.013,{cor:METAL,tipo:T.metal,lados:5})}
  for(const x of [-3.6,-1.9,1.9,3.6])o.em([x,3.30,-.90],[-Math.atan2(x,3)*.8,.55,0],()=>{o.tubo([[0,0,-.20],[0,0,.16]],u=>.10+.05*u,{cor:PRETO,tipo:T.brilho,lados:12});o.cilindro(0,.10,-.02,.02,.10,{cor:METAL,lados:6});o.em([0,0,.165],[0,Math.PI/2,0],()=>o.cilindro(0,0,0,.135,.012,{cor:[1,.97,.88],tipo:T.neon,b:1,lados:14}))});
  // ---- bancada: tampo claro com a beira acesa, frente azul em gomos e o nome do programa
  {const n=18,{a,b,abre,y}=ARCO,G=i=>-abre+2*abre*i/n,topo=[],frente=[],dentro=[],pe=[],pt=(g,r,y)=>{const [x,z]=naBorda(g,r);return [x,y,z]};
    for(let i=0;i<n;i++){const g=G(i),h=G(i+1);topo.push({p:[pt(g,a,y),pt(g,b,y),pt(h,b,y),pt(h,a,y)]});frente.push({p:[pt(g,b,y-.055),pt(h,b,y-.055),pt(h,b,y),pt(g,b,y)]});pe.push({p:[pt(g,b-.16,0),pt(h,b-.16,0),pt(h,b-.10,y-.055),pt(g,b-.10,y-.055)]})}
    o.facetas(topo,{cor:[.86,.90,1],tipo:T.marmore,b:.7,linha:0});o.facetas(frente,{cor:BRANCO,tipo:T.brilho,linha:0});o.facetas(pe,{cor:p=>clarear(AZUL,.55+.75*Math.min(1,p[1]/.8)),tipo:T.brilho,linha:0});
    for(let i=0;i<=n;i+=1)o.tubo([pt(G(i),b-.155,.02),pt(G(i),b-.095,y-.06)],.011,{cor:i%3?[.20,.28,.62]:CIANO,tipo:i%3?T.metal:T.neon,b:.7,lados:5,linha:0});
    const fio=(r,yy,cor,k,tipo=T.neon)=>{const L=[];for(let i=0;i<=n;i++)L.push(pt(G(i),r,yy));o.tubo(L,k,{cor,tipo,b:.95,lados:6})};fio(b+.004,y-.030,CIANO,.013);fio(b-.165,.030,CIANO,.020);fio(a,y-.004,METAL,.010,T.metal);
    for(const s of [-1,1])o.facetas([{p:s<0?[pt(-abre,a+.10,0),pt(-abre,b-.14,0),pt(-abre,b-.05,y),pt(-abre,a,y)]:[pt(abre,b-.14,0),pt(abre,a+.10,0),pt(abre,a,y),pt(abre,b-.05,y)]}],{cor:clarear(AZUL,.7),tipo:T.brilho});
    o.caixa(0,.30,ARCO.z+b-.10,1.26,.34,.05,{cor:[.80,.09,.13],tipo:T.brilho,ch:.02});escrever(o,'plantao',0,.47,ARCO.z+b-.070,.24,{max:1.1});
    // em cima dela: papéis, caneca com vapor nenhum (esfriou faz tempo) e um visor deitado
    o.em([-.62,y+.004,-.10],-.42,()=>{for(let i=0;i<3;i++)o.caixa(.012*i,.003*i,-.010*i,.21,.003,.29,{cor:[.97,.97,1],linha:.5})});o.em([.58,y+.010,-.06],[.35,-.35,0],()=>{o.caixa(0,0,0,.34,.018,.24,{cor:PRETO,tipo:T.brilho,ch:.006});o.em([0,.0195,.115],[0,-Math.PI/2,0],()=>o.placa([-.155,.012,.0],[.155,.012,.0],.205,{tipo:T.tela,x:3,s:3,cor:CIANO}))});
    o.torno(1.02,y,-.38,[[0,.040],[.10,.044],[.10,.037],[.02,.033]],{cor:VIVO,tipo:T.brilho,lados:16,fecha:false});o.tubo([[1.062,y+.078,-.38],[1.092,y+.066,-.38],[1.090,y+.036,-.38],[1.060,y+.026,-.38]],.008,{cor:VIVO,tipo:T.brilho,lados:6});o.cilindro(1.02,y+.082,-.38,.036,.003,{cor:[.22,.12,.08],tipo:T.brilho,lados:14,linha:0});
  }
  for(const q of CAMERAS)camera(o,q);refletor(o,-4.35,1.15,[0,0]);refletor(o,4.35,1.15,[0,0]);
  for(const s of [-1,1])o.tubo([[s*4.35,.02,1.15],[s*4.9,.022,2.0],[s*4.3,.022,2.9],[s*5.6,.022,3.9]],.022,{cor:PRETO,lados:6});
  c.luz(0,.2,2.6,[1,.95,.90],.55);c.luz(0,-1.1,3.0,[1,.42,.26],.50,{sx:1.5,sz:.6});for(const s of [-1,1]){c.luz(s*3.4,-.5,1.7,[1,.30,.34],.40);c.luz(s*2.9,1.4,1.9,CIANO,.42)}c.luz(0,1.7,2.4,CIANO,.40,{sx:1.5,sz:.7});
  c.gentes=equipe;c.nasce=[0,0,0];return c;
}
