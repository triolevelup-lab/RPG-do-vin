// A Bytelab por dentro: recepção, refeitório, elevador e o nono andar, com as salinhas
// de cada funcionário e a mesa da Rachel.
import {T,clarear,misturar,sorte} from '../pecas/obra.mjs';
import * as K from '../pecas/moveis.mjs';
import {escrever} from '../pecas/letreiros.mjs';
import {comodo,nomeNaPorta} from './interior.mjs';
import {cabineDe} from './predio.mjs';
const C=K.COR,CIANO=[.36,.94,.92],BRANCO=[.92,.93,.99],MARINHO=[.17,.22,.42],AZUL=[.30,.42,.74],ROXO=[.72,.44,1],CINZA=[.60,.63,.78],PELE=[.66,.72,.90];
const base={led:CIANO,parede:[.70,.75,.90],topo:[.12,.15,.27],pisoBrilho:.45,luzCor:[.88,.94,1],luzF:.30};
// setinha: na ida leva ao elevador e à mesa; fora dessa hora, à saída
const guiar=(c,ida,volta)=>{c.guia=e=>{const p=e==='mesa'?ida:volta,q=typeof p==='string'?c.portas.find(k=>k.id===p):p;return q?{x:q.x,z:q.z}:null}};
const fala=(...L)=>async J=>{for(const t of [].concat(L[Math.floor(Math.random()*L.length)]))await J.diz(t)};
const seta=(o,x,y,z,s,cor)=>o.facetas([{p:[[x+s*.16,y,z],[x-s*.05,y+.13,z],[x-s*.05,y+.05,z],[x-s*.18,y+.05,z],[x-s*.18,y-.05,z],[x-s*.05,y-.05,z],[x-s*.05,y-.13,z]]}].map(f=>({p:s>0?f.p:f.p.slice().reverse()})),{cor,tipo:T.neon,b:.9,linha:0});
// moita com pontas: em cada anel uma folha sai e a outra entra, para não parecer bola
const moita=(o,x,y,z,k,cor,s,op={})=>{const n=op.lados??12,f=s*1.7,[rx,ry,rz]=op.r??[.24,.26,.22];o.bola(x,y,z,rx*k,ry*k,rz*k,{cor:p=>clarear(cor,.62+.66*Math.max(0,Math.min(1,(p[1]-y+ry*k)/(2*ry*k)))),tipo:T.folha,s:s&255,lados:n,voltas:op.voltas??6,vento:.06,fn:(P,g,i)=>{const e=1+((Math.round(g*n/Math.PI/2)+i)%2?.13:-.08)+.08*Math.sin(g*3+f+i);return [x+(P[0]-x)*e,y+(P[1]-y)*(1+.09*Math.sin(g*2+f)),z+(P[2]-z)*e]}});
  if(op.flor)for(let q=0;q<4;q++){const g=f+q*1.9;o.bola(x+Math.sin(g)*rx*k*.55,y+ry*k*(.62+.22*(q%2)),z+rz*k*(.35+.35*Math.cos(g)),.042,.034,.042,{cor:q%2?[.80,.60,1]:[.96,.72,.92],lados:6,voltas:4,linha:.4,vento:.06})}};
// planta alta em vaso branco, e parede de folhas
const jardineira=(o,c,x,z,w,d=.5)=>{o.caixa(x,0,z,w,.46,d,{cor:BRANCO,tipo:T.brilho,ch:.03});o.caixa(x,.455,z,w-.09,.012,d-.09,{cor:[.26,.20,.24],linha:.4});K.fita(o,x,.05,z+d/2+.005,w-.1,.025,.015,CIANO);
  const r=sorte(Math.floor(x*13+z*7)+90),v=d>w,l=v?d:w,n=Math.max(2,Math.round(l/.37));for(let i=0;i<n;i++){const u=-l/2+(i+.5)*l/n,e=(r()-.5)*.14,k=.74+.50*r(),t=r(),cor=misturar([.26,.52,.42],[.50,.74,.42],r());moita(o,x+(v?e:u),.50+.13*k,z+(v?u:e),k,cor,i*9+n,{flor:t<.40})}c.bloco(x,z,w,d)};
const muroVerde=(o,x,z,w,y,h)=>{o.caixa(x,y,z+.03,w,h,.05,{cor:[.20,.34,.28]});const r=sorte(Math.floor(x*5)+44),n=Math.round(w/.29),m=Math.round(h/.22);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=.80+.55*r(),t=r();moita(o,x-w/2+Math.min(n-.45,Math.max(.45,i+(j%2?.78:.26)+(r()-.5)*.3))*w/n,y+.02+(j+.5)*h/m+(r()-.5)*.06,z+.08,k,clarear(misturar([.24,.50,.38],[.52,.76,.44],r()),.86+.34*j/m),i*3+j,{lados:8,voltas:4,r:[.15,.12,.10],flor:t<.10})}for(const s of [-1,1])K.fita(o,x+s*(w/2+.04),y-.02,z+.05,.03,h+.04,.04,CIANO)};

// ---- recepção
export function bytelab(){
  const c=comodo('bytelab','Recepção da Bytelab',17,10.4,{...base,alto:7.6,piso:T.marmore,pisoCor:[.50,.55,.76],portas:[{id:'rua',lado:'s',em:0,larg:3.0,para:['c1z6','bytelab'],nome:'Rua',cor:CIANO},{id:'refeitorio',lado:'l',em:.3,larg:2.3,folha:'portaClara',para:['bytelabRefeitorio','recepcao'],nome:'Refeitório',cor:C.quente},{id:'elevador',lado:'o',em:.3,larg:2.3,folha:'portaClara',para:['bytelabElevador','recepcao'],nome:'Elevador',cor:CIANO}]}),o=c.obra,Z=-5.2;
  // caminhos de luz no chão: da entrada ao balcão e às duas portas
  o.parte({semSombra:true,semLinha:true},()=>{for(const s of [-1,1]){o.chao(s*1.15-.03,.34,s*1.15+.03,5.1,.007,{cor:CIANO,tipo:T.neon,b:.5});o.chao(Math.min(s*1.15,s*8.4),.27,Math.max(s*1.15,s*8.4),.33,.0075,{cor:s>0?C.quente:CIANO,tipo:T.neon,b:.5})}o.torno(0,.004,-1.2,[[0,1.96],[.004,1.89]],{cor:CIANO,tipo:T.neon,b:.4,lados:44,fecha:false,linha:0});o.chao(-1.08,1.6,1.08,5.1,.006,{cor:MARINHO,tipo:T.tecido})});
  // parede do nome: painel azul, letras grandes e lâminas brancas
  o.caixa(0,0,Z+.05,7.4,2.7,.10,{cor:MARINHO,tipo:T.brilho,sem:'bn'});for(let i=0;i<9;i++)for(const s of [-1,1])o.caixa(s*(3.86+i*.13),0,Z+.07,.05,2.7,.14,{cor:clarear(BRANCO,.94+.05*(i%2)),tipo:T.brilho,sem:'bn'});
  escrever(o,'byte',0,1.92,Z+.115,.98,{max:5.2,b:1});K.fita(o,0,1.36,Z+.11,5.6,.03,.02,CIANO);K.fita(o,0,2.50,Z+.11,5.6,.03,.02,CIANO);
  {const r=sorte(17);for(let i=0;i<26;i++){const k=.10+.12*r(),s=i%2?1:-1,x=s*(2.3+1.25*r()),y=.25+2.1*r();if(Math.abs(y-1.92)<.5&&Math.abs(x)<2.75)continue;o.caixa(x,y,Z+.11,k,k,.05+.10*r(),{cor:[CIANO,BRANCO,AZUL][i%3],tipo:i%3===0?T.noturna:T.brilho,b:.6,ch:.012,sem:'n'})}}
  // balcão em três lados, com tampo claro e fita de luz
  const lado=(x,z,g,w)=>o.em([x,0,z],g,()=>{o.caixa(0,.0,0,w,1.0,.55,{cor:BRANCO,tipo:T.brilho,ch:.03});o.caixa(0,1.0,-.02,w+.06,.06,.68,{cor:[.80,.84,.95],tipo:T.marmore,ch:.015,b:.6});K.fita(o,0,.86,.285,w-.04,.03,.02,CIANO);K.fita(o,0,.05,.282,w-.06,.03,.02,CIANO);for(let i=0,n=Math.round(w/.42);i<n;i++)o.caixa(-w/2+(i+.5)*w/n,.16,.282,.30,.60,.02,{cor:clarear(MARINHO,1.1+.25*(i%2)),tipo:T.brilho,ch:.01})});
  lado(0,-2.75,0,3.5);lado(-2.18,-3.20,-.72,1.35);lado(2.18,-3.20,.72,1.35);c.bloco(0,-2.75,3.6,.7);c.bloco(-2.2,-3.25,1.2,1.0);c.bloco(2.2,-3.25,1.2,1.0);
  for(const [x,g] of [[-.95,.2],[.95,-.2]])o.em([x,1.06,-2.86],g+Math.PI,()=>{o.caixa(0,0,0,.18,.014,.14,{cor:C.preto});o.caixa(0,.01,.02,.03,.14,.03,{cor:C.preto});o.caixa(0,.10,0,.60,.36,.03,{cor:BRANCO,tipo:T.brilho,ch:.01});o.caixa(0,.24,-.018,.10,.05,.01,{cor:CIANO,tipo:T.neon,b:.8})});
  o.torno(-1.55,1.06,-2.70,[[0,.05],[.10,.07],[.13,.07]],{cor:[.80,.60,.95],tipo:T.brilho,lados:12});for(let i=0;i<6;i++)o.bola(-1.55+Math.sin(i)*.06,1.27+.03*(i%3),-2.70+Math.cos(i)*.06,.05,.05,.05,{cor:[[1,.70,.86],[1,.92,.70],[.86,.76,1]][i%3],lados:7,voltas:5});
  o.caixa(0,.40,-2.455,1.7,.30,.03,{cor:[.08,.10,.22],tipo:T.brilho,ch:.012,sem:'n'});escrever(o,'recepcao',0,.55,-2.432,.27);
  // placas das duas portas, na parede do fundo
  for(const [s,id,cor] of [[-1,'elevador',CIANO],[1,'refeitorio',C.quente]]){const x=s*6.85;o.caixa(x,1.52,Z+.05,2.5,.62,.06,{cor:MARINHO,tipo:T.brilho,ch:.03,sem:'n'});escrever(o,id,x-s*.24,1.83,Z+.085,.36,{max:1.7});seta(o,x+s*.95,1.83,Z+.09,s,cor);K.fita(o,x,1.50,Z+.085,2.4,.022,.01,cor);muroVerde(o,x,Z,2.0,.12,1.12)}
  // sala de espera à direita e escultura à esquerda
  o.caixa(5.4,.004,3.0,4.6,.018,2.9,{cor:[.44,.52,.80],tipo:T.felpudo,ch:.01});K.sofa(o,c,5.4,2.2,2.6,[.28,.36,.66],{led:CIANO});
  const mesa=(x,z,w,d)=>{o.caixa(x,.36,z,w,.03,d,{cor:[.62,.80,.95],tipo:T.vidro,sem:''});for(const s of [-1,1])o.caixa(x+s*(w/2-.10),0,z,.05,.36,d*.7,{cor:C.metal,tipo:T.metal});c.bloco(x,z,w,d)};
  mesa(5.4,3.65,1.3,.6);for(const [x,k] of [[5.1,[.96,.70,.80]],[5.6,CIANO]])o.caixa(x,.39,3.65,.26,.02,.20,{cor:k,ch:.004});
  c.por('cuboByte',{x:-5.6,z:3.0,y:0,g:.4,sx:.78,sy:.72,sz:.78});c.redondo(-5.6,3.0,.85);c.luz(-5.6,3.0,2.6,CIANO,.9);
  jardineira(o,c,-7.6,3.9,1.5);jardineira(o,c,-3.2,4.75,2.2,.42);jardineira(o,c,3.1,4.75,.9,.42);for(const s of [-1,1])K.vaso(o,c,s*3.1,-4.6,1.25,1,s+4);
  // telão da empresa na parede e relógios do mundo
  c.luz(0,-2.2,3.4,[.80,.92,1],.36,{sx:1.3});c.luz(0,-4.6,3.4,CIANO,.42,{sx:1.5,sz:.6});for(const s of [-1,1])c.luz(s*6.9,-4.3,2.4,s>0?C.quente:CIANO,.7);
  c.toque(-5.6,1.7,.95,'Olhar a escultura',fala('Vinte e seis cubinhos e um que fugiu. É o meu favorito.','Dizem que cada cubo guarda uma linha de código de quem já trabalhou aqui.'));
  c.toque(5.0,2.95,.9,'Sentar','sentar',{lugar:{x:5.0,z:2.30,g:0,y:.40,fundo:.0},icone:'senta'});
  const recep=async(J,n)=>{const d=t=>J.ui.falar(n.nome,t,{aoFalar:s=>n.falaT=s+.4});
    if(J.quem!=='rachel'){await d('Bom dia! Visitantes só com hora marcada.');await J.diz('Entendo. Só estava olhando.');return}
    if(J.estado.etapa==='mesa'){await d('Bom dia, Rachel! Crachá verde, café na mão... tudo certo.');await d('O elevador fica à esquerda. O refeitório, à direita. A sua mesa está no nono andar.');J.diz&&await J.diz('Obrigada, Lívia. Até mais tarde!');return}
    await d('Oi, Rachel! De volta à Bytelab?');for(;;){const i=await J.ui.falar(n.nome,'Precisa de alguma coisa?',{opcoes:['Onde fica o refeitório?','E o elevador?','Só passando']});if(i===0)await d('À direita. Siga a linha amarela do chão. Hoje tem lasanha.');else if(i===1)await d('À esquerda, na linha azul. O seu andar é o nono.');else break}await d('Bom trabalho!')};
  c.gentes=[{molde:'recepcao',s:4,nome:'Lívia',x:0,z:-3.75,g:0,faz:'parado',fixo:true,longe:2.1,conversa:recep},{molde:'guarda',s:11,nome:'Segurança Iago',x:-2.7,z:3.4,g:.5,faz:'parado',falas:['Bom dia. Pode passar, eu conheço o seu capacete.','Eu guardo a porta. O café de graça guarda a mim.']},
    {molde:'mei',s:30,x:6.2,z:2.30,g:0,y0:.40-.42,faz:'sentado',falas:['Estou esperando a minha entrevista. Faz quanto tempo que eu estou aqui? Três sofás?']},{molde:'byteM',s:21,x:-6,z:-.6,faz:'vai',passo:1.1,vaivem:[[-7.2,-.4],[7.2,-.3]],falas:['Desço para o café, subo para o código. É a minha academia.']},{molde:'byteG',s:8,x:3.5,z:-.9,g:.6,faz:'telefone',falas:['O servidor caiu, mas caiu com elegância.']}];
  c.nasce=[0,4,Math.PI];c.loja=true;c.passo='passo';c.entrou=J=>{if(J.quem==='rachel')J.historia.chegouNaEmpresa()};guiar(c,'elevador','rua');return c;
}

// ---- refeitório
export function bytelabRefeitorio(){
  const W=20,D=12.4,Z=-D/2,c=comodo('bytelabRefeitorio','Refeitório',W,D,{...base,led:C.quente,alto:7.4,parede:[.90,.86,.88],topo:[.20,.16,.24],piso:T.madeira,pisoCor:[.80,.68,.60],pisoBrilho:.4,luzCor:[1,.93,.84],portas:[{id:'recepcao',lado:'o',em:.4,larg:2.3,folha:'portaClara',para:['bytelab','refeitorio'],nome:'Recepção',cor:CIANO}]}),o=c.obra;
  // ---- balcão de comida: fornos no fundo, bandejas quentes, vidro na frente
  const x0=-8.6,x1=-.6,xm=(x0+x1)/2,w=x1-x0;o.caixa(xm,0,Z+.03,w+.6,2.7,.05,{cor:[.42,.50,.72],tipo:T.piso,x:22,sem:'n'});
  for(let i=0;i<4;i++){const x=x0+1+i*2;o.caixa(x,.0,Z+.42,1.9,.90,.62,{cor:[.52,.54,.66],tipo:T.metal,ch:.015});if(i%2){o.caixa(x,.20,Z+.74,1.3,.52,.02,{cor:[.10,.09,.13],tipo:T.brilho});o.caixa(x,.26,Z+.755,1.1,.34,.01,{cor:[1,.62,.30],tipo:T.noturna,b:.7})}else for(let q=0;q<3;q++){const X=x-.55+q*.55,k=[[.86,.40,.36],[.62,.66,.78],[.96,.76,.40]][q];o.torno(X,.90,Z+.44,[[0,.165],[.20,.18],[.225,.19],[.225,.165],[.19,.16]],{cor:k,tipo:T.metal,lados:14,topo:{cor:[[.80,.34,.24],[.90,.62,.28],[.72,.50,.30]][q],tipo:T.brilho}});for(const s of [-1,1])o.caixa(X+s*.205,1.06,Z+.44,.07,.03,.10,{cor:C.preto,sem:''});if(q===(i?0:1))o.torno(X,1.125,Z+.44,[[0,.185],[.035,.15],[.05,.035],[.09,.035],[.10,.02]],{cor:clarear(k,1.12),tipo:T.metal,lados:14})}o.caixa(x,1.92,Z+.36,1.8,.13,.66,{cor:[.46,.48,.60],tipo:T.metal,ch:.02});K.fita(o,x,1.905,Z+.70,1.6,.02,.02,[1,.72,.42]);o.caixa(x,2.05,Z+.24,.8,.65,.36,{cor:[.56,.58,.70],tipo:T.metal,ch:.02});for(const y of [2.18,2.27])o.caixa(x,y,Z+.424,.56,.035,.01,{cor:[.30,.30,.40],linha:0})}
  c.bloco(xm,Z+.40,w+.4,.80);
  const zb=Z+2.05;o.caixa(xm,0,zb,w,.86,.86,{cor:[.94,.92,.97],tipo:T.brilho,ch:.025});for(let i=0,n=16;i<n;i++)o.caixa(x0+(i+.5)*w/n,.12,zb+.436,w/n-.06,.60,.014,{cor:i%2?[.96,.72,.44]:[.36,.44,.72],tipo:T.brilho,ch:.006});o.caixa(xm,.86,zb+.02,w+.1,.05,.94,{cor:[.60,.62,.74],tipo:T.metal,ch:.012});K.fita(o,xm,.80,zb+.45,w-.05,.03,.02,C.quente);
  const pratos=[[1,.56,.36],[.62,.80,.46],[.98,.86,.56],[.86,.40,.42],[.98,.96,.98],[.72,.50,.36],[1,.76,.40]];pratos.forEach((k,i)=>{const x=x0+.62+i*1.12;o.caixa(x,.905,zb-.06,.92,.05,.56,{cor:[.74,.76,.86],tipo:T.metal,ch:.012});o.caixa(x,.93,zb-.06,.84,.045,.48,{cor:[.34,.30,.36]});const r=sorte(i+3);for(let q=0;q<9;q++)o.bola(x-.30+(q%3)*.30+(r()-.5)*.08,.985,zb-.20+Math.floor(q/3)*.15,.13,.06+.03*r(),.10,{cor:clarear(k,.86+.3*r()),lados:8,voltas:5,linha:.5})});
  o.caixa(xm,1.42,zb+.24,w,.04,.44,{cor:[.80,.90,1],tipo:T.vidro,sem:''});for(let i=0;i<=5;i++)o.cilindro(x0+.05+i*(w-.1)/5,.90,zb+.42,.016,.54,{cor:C.metal,tipo:T.metal,lados:6});K.fita(o,xm,1.405,zb+.10,w-.1,.02,.05,[1,.80,.54]);c.bloco(xm,zb+.02,w,.95);
  for(const x of [x0+.0,x1+.05])c.bloco(x,Z+1.2,.12,.9,{escuro:0});for(let i=0;i<2;i++)o.caixa(x1+.75,0,zb+.05-i*.0,.0001,.0001,.0001,{});
  {const x=x1+.75;o.caixa(x,0,zb,.62,.84,.62,{cor:[.36,.44,.72],tipo:T.brilho,ch:.02});for(let i=0;i<7;i++)o.caixa(x,.84+i*.025,zb,.54,.018,.40,{cor:[.96,.72,.44],ch:.006,linha:.5});c.bloco(x,zb,.7,.7)}
  o.caixa(xm,2.12,zb-.30,3.6,.50,.06,{cor:[.20,.17,.28],tipo:T.brilho,ch:.02,sem:''});escrever(o,'hoje',xm,2.37,zb-.262,.42);for(const s of [-1,1])o.tubo([[xm+s*1.6,2.62,zb-.3],[xm+s*1.6,2.95,zb-.3]],.012,{cor:C.preto,lados:4});
  for(let i=0;i<4;i++)c.luz(x0+1+i*2,zb+.5,2.2,[1,.80,.52],.5);
  // ---- janela grande com a cidade, máquinas e bancada de café
  K.janelaCidade(o,c,4.6,Z,6.6,1.75,.62,{vaos:4});o.caixa(4.6,0,Z+.34,6.4,.86,.50,{cor:[.94,.92,.97],tipo:T.brilho,ch:.02});o.caixa(4.6,.86,Z+.34,6.5,.05,.56,{cor:C.madeiraC,tipo:T.madeira,ch:.012});K.fita(o,4.6,.80,Z+.60,6.3,.025,.02,CIANO);c.bloco(4.6,Z+.34,6.5,.6);
  o.caixa(2.3,.91,Z+.30,.62,.52,.36,{cor:[.20,.19,.28],tipo:T.metal,ch:.03});o.caixa(2.3,1.20,Z+.485,.40,.14,.01,{cor:CIANO,tipo:T.tela,x:3});for(const s of [-1,1])o.cilindro(2.3+s*.12,.93,Z+.44,.04,.07,{cor:BRANCO,tipo:T.brilho,lados:9});for(let i=0;i<5;i++)o.cilindro(3.1+i*.15,.91,Z+.32,.045,.10,{cor:i%2?CIANO:BRANCO,tipo:T.brilho,lados:9});for(const [x,k] of [[5.4,[1,.62,.44]],[5.9,[1,.84,.40]],[6.4,[.66,.86,.46]]]){o.torno(x,.91,Z+.32,[[0,.12],[.10,.20],[.12,.20]],{cor:BRANCO,tipo:T.brilho,lados:14});for(let q=0;q<5;q++)o.bola(x+Math.sin(q*1.3)*.09,1.06+.04*(q%2),Z+.32+Math.cos(q*1.3)*.08,.065,.06,.065,{cor:k,lados:8,voltas:5})}
  c.por('maquina',{x:9.1,z:Z+.42,y:0,g:0});c.bloco(9.1,Z+.42,1.05,.76);c.luz(9.1,Z+1.4,2.2,[.72,.80,1],.8);
  // ---- mesas compridas com bancos, luminárias e bandejas
  const cor=[[.36,.44,.72],[.96,.72,.44],[.42,.78,.80]];c.assentosLivres=[];
  const mesa=(x,z,k,L)=>{o.caixa(x,.62,z,2.7,.05,.92,{cor:[.96,.95,.99],tipo:T.brilho,ch:.02});o.caixa(x,.595,z,2.6,.03,.84,{cor:cor[k],tipo:T.brilho});for(const s of [-1,1]){o.caixa(x+s*1.0,.03,z,.10,.58,.60,{cor:C.preto,tipo:T.metal,ch:.02});o.caixa(x+s*1.0,0,z,.16,.03,.74,{cor:C.preto})}
    for(const s of [-1,1]){o.macia(x,.36,z+s*.80,2.5,.09,.36,.035,{cor:cor[k],tipo:T.tecido,n:3});for(const e of [-1,1])o.caixa(x+e*1.0,0,z+s*.80,.06,.37,.28,{cor:C.preto,tipo:T.metal})}c.bloco(x,z,2.7,.92);for(const s of [-1,1])c.bloco(x,z+s*.80,2.5,.36,{escuro:.6});
    for(const [dx,s,q] of L){const X=x+dx,Zb=z+s*.20;o.caixa(X,.67,Zb,.44,.018,.32,{cor:q%2?[.96,.72,.44]:[.42,.78,.80],ch:.006});o.torno(X-.06,.688,Zb,[[0,.07],[.018,.12],[.022,.12]],{cor:BRANCO,tipo:T.brilho,lados:14});o.bola(X-.06,.71,Zb,.085,.035,.075,{cor:pratos[q%7],lados:8,voltas:5});o.cilindro(X+.14,.688,Zb-.08,.030,.09,{cor:[[1,.62,.44],[.70,.90,1],[.80,.60,1]][q%3],tipo:T.brilho,lados:8})}
    c.luz(x,z,2.4,[1,.84,.60],.45);o.torno(x+1.12,.67,z,[[0,.045],[.09,.065]],{cor:BRANCO,tipo:T.brilho,lados:11});for(let e=0;e<5;e++)o.bola(x+1.12+Math.sin(e*1.3)*.05,.82+.03*(e%2),z+Math.cos(e*1.3)*.05,.05,.05,.05,{cor:[[1,.70,.80],[1,.90,.60],[.50,.76,.56]][e%3],tipo:T.folha,s:e,lados:7,voltas:5})};
  mesa(-5.2,-.4,0,[[-.8,1,0],[.1,-1,1],[.85,1,2]]);mesa(-.6,-.4,1,[[-.7,-1,3],[.6,1,4]]);mesa(4.2,-.4,2,[[-.6,1,5],[.5,1,6],[.0,-1,1]]);mesa(-5.2,3.4,2,[[.2,1,2]]);mesa(-.6,3.4,0,[[-.7,1,0],[.7,-1,5]]);mesa(4.2,3.4,1,[]);
  for(const [x,z] of [[-.6,3.4],[4.2,3.4],[-5.2,3.4]])c.toque(x-.1,z+.80+.42,.9,'Sentar','sentar',{lugar:{x:x-.1,z:z+.80,g:Math.PI,y:.44,fundo:.0,tras:true},icone:'senta',semGiro:false});
  K.vaso(o,c,-9.4,-1.6,1.3,1,5);K.vaso(o,c,9.3,5.4,1.3,0,7);K.vaso(o,c,-9.3,5.5,1.2,3,9);jardineira(o,c,8.0,3.2,.55,3.4);
  o.caixa(8.9,0,-1.6,1.2,1.1,.5,{cor:[.36,.44,.72],tipo:T.brilho,ch:.03});for(const [i,k] of [[-1,[.46,.80,.56]],[0,[.96,.80,.40]],[1,[.46,.66,.96]]]){o.caixa(8.9+i*.38,.62,-1.345,.28,.20,.02,{cor:C.preto});o.caixa(8.9+i*.38,.90,-1.345,.28,.06,.02,{cor:k,tipo:T.neon,b:.5})}c.bloco(8.9,-1.6,1.2,.5);
  c.toque(8.9,-1.0,.8,'Lixeiras',fala('Orgânico, metal e papel. O difícil é achar onde vai o guardanapo.'));c.toque(9.1,Z+1.3,.9,'Máquina de bebidas',fala('Suco de nébula. Ninguém sabe do que é feito, e todo mundo toma.'));c.toque(2.5,Z+1.0,.9,'Café da empresa',fala('De graça e ruim. A combinação perfeita. O da Luna ganha fácil.'));
  const chef=async(J,n)=>{const d=t=>J.ui.falar(n.nome,t,{aoFalar:s=>n.falaT=s+.4});await d(J.quem==='rachel'?'Rachel! Chegou a minha provadora oficial.':'Visitante? Aqui todo mundo come.');for(;;){const i=await J.ui.falar(n.nome,'O que vai ser?',{opcoes:['Lasanha','Sopa do dia','Só vim dar oi']});if(i===0){await d('Queijo dourado, borda crocante. Cuidado que está quente!');await J.diz('Cheira tão bem que eu esqueci o que vim fazer.')}else if(i===1){await d('Abóbora com gengibre. Conserta gripe, tristeza e código quebrado.')}else break}await d('Volte sempre. A cozinha não fecha.')};
  c.gentes=[{molde:'chef',s:3,nome:'Chef Bruno',x:-4.4,z:Z+1.25,g:0,faz:'parado',fixo:true,longe:2.2,conversa:chef},
    {molde:'byteF',s:12,x:-6.0,z:.40,g:Math.PI,y0:.45-.42,faz:'sentado',dia:true,falas:['Eu almoço cedo para fugir da fila. A fila também.']},{molde:'byteM',s:17,x:-4.35,z:.40,g:Math.PI,y0:.45-.42,faz:'sentado',dia:true,falas:['Lasanha de segunda é a melhor lasanha.']},{molde:'byteG',s:26,x:-5.1,z:-1.2,g:0,y0:.45-.42,faz:'sentado',falas:['Aposto o meu suco que o bug está no arquivo de ontem.']},
    {molde:'byteN',s:33,x:3.6,z:.40,g:Math.PI,y0:.45-.42,faz:'sentado',falas:['Dois anos aqui. Já provei os sete pratos.']},{molde:'byteF',s:41,x:4.7,z:.40,g:Math.PI,y0:.45-.42,faz:'sentado',dia:true},{molde:'byteM',s:44,x:-1.3,z:-1.2,g:0,y0:.45-.42,faz:'sentado',dia:true},
    {molde:'byteG',s:52,x:0,z:1.5,faz:'vai',passo:1.05,vaivem:[[-7.6,1.5],[7.2,1.5],[7.2,-2.6],[-7.2,-2.7]],falas:['Bandeja, bebida, guardanapo... esqueci o garfo.']}];
  c.nasce=[-8.6,.4,Math.PI/2];c.loja=true;guiar(c,'recepcao','recepcao');return c;
}

// ---- elevador do saguão
export function bytelabElevador(){
  const c=comodo('bytelabElevador','Elevador da Bytelab',8.4,5.2,{...base,alto:6.2,piso:T.marmore,pisoCor:[.50,.55,.76],portas:[{id:'recepcao',lado:'l',em:.6,larg:2.3,folha:'portaClara',para:['bytelab','elevador'],nome:'Recepção',cor:CIANO},{id:'cabine',lado:'n',em:-.2,larg:1.9,folha:'elevador',nome:'',cor:CIANO,cabine:true}]}),o=c.obra;
  K.tapete(o,-.2,.3,3.4,2.5,[.22,.30,.54],{tipo:T.tecido,borda:CIANO});cabineDe(o,c,-.2,-2.6,CIANO);nomeNaPorta(o,'elevador',-.2,-2.6,.26);
  for(const [x,j,s] of [[-3.0,2,4],[2.7,5,9]]){o.caixa(x,.78,-2.57,1.7,1.14,.05,{cor:MARINHO,tipo:T.brilho,ch:.02,sem:'n'});o.placa([x-.78,.84,-2.535],[x+.78,.84,-2.535],1.02,{tipo:T.tela,x:j,s,cor:CIANO});c.luz(x,-1.8,1.8,CIANO,.6)}
  jardineira(o,c,-3.0,-2.2,1.6);jardineira(o,c,2.7,-2.2,1.6);o.caixa(-3.55,.10,.5,.60,.28,1.7,{cor:[.34,.44,.74],tipo:T.tecido,ch:.04});for(const z of [-.15,1.15])o.caixa(-3.55,0,z,.4,.10,.06,{cor:C.metal,tipo:T.metal});c.bloco(-3.55,.5,.62,1.7);
  c.toque(-.2,-1.75,1.0,'Entrar no elevador','elevadorByte',{icone:'porta'});c.gentes=[{molde:'byteN',s:14,x:-2.4,z:.9,g:1.9,faz:'telefone',falas:['Estou esperando o elevador. Ou ele está me esperando? Bom, alguém aqui vai ter que apertar o botão.']}];
  c.nasce=[2.6,.6,-Math.PI/2];c.loja=true;guiar(c,'cabine','recepcao');return c;
}

// ---- nono andar: onze salinhas, duas ruas de carpete e a mesa da Rachel no canto
export const MESA={x:8.25,z:-5.42};// onde a cadeira dela fica
export function bytelabAndar(){
  const W=21,D=13.4,Z=-D/2,L=3.3,c=comodo('bytelabAndar','Bytelab, 9º andar',W,D,{...base,alto:7.2,piso:T.tecido,pisoCor:[.42,.47,.68],portas:[{id:'cabine',lado:'n',em:-8.9,larg:1.9,folha:'elevador',nome:'',cor:CIANO,cabine:true}]}),o=c.obra,r=sorte(77);
  cabineDe(o,c,-8.9,Z,CIANO);nomeNaPorta(o,'andar9',-8.9,Z,.32);c.toque(-8.9,Z+.95,.95,'Entrar no elevador','elevadorByte',{icone:'porta'});
  // corredores claros
  o.parte({semSombra:true,semLinha:true},()=>{const k={cor:[.62,.67,.86],tipo:T.piso,x:14,b:.6};o.chao(-W/2,-3.55,W/2,-1.25,.006,k);o.chao(-W/2,1.85,W/2,4.0,.006,k);o.chao(-W/2,Z,-7.4,4.0,.0055,k);for(const z of [-3.55,-1.25,1.85,4.0])o.chao(z<-3||z>2?-7.4:-W/2,z-.025,W/2,z+.025,.0075,{cor:CIANO,tipo:T.neon,b:.35})});
  c.cadeiras=[];
  const PAINEL=[.80,.84,.95],tecido=[.50,.57,.80];
  // divisória: placa macia com moldura clara
  const div=(x0,z0,x1,z1,h=1.14)=>{const v=Math.abs(z1-z0)>Math.abs(x1-x0),w=v?.07:x1-x0,d=v?z1-z0:.07,x=(x0+x1)/2,z=(z0+z1)/2;o.caixa(x,.06,z,w,h-.06,d,{cor:tecido,tipo:T.tecido,ch:.015});o.caixa(x,h-.03,z,w+.03,.05,d+.03,{cor:PAINEL,tipo:T.brilho,ch:.012});o.caixa(x,0,z,w+.02,.07,d+.02,{cor:PAINEL,tipo:T.brilho});c.bloco(x,z,w,d)};
  // tela virada para quem senta (olha para +Z)
  const tela=(x,y,z,g,w,h,j,s,cor)=>o.em([x,y,z],g,()=>{o.cilindro(0,0,0,.10,.012,{cor:C.preto,tipo:T.metal,lados:14});o.caixa(0,0,-.02,.04,.20,.03,{cor:C.preto,tipo:T.metal});o.caixa(0,.12,0,w,h,.035,{cor:C.preto,tipo:T.brilho,ch:.008});o.placa([-w/2+.02,.14,.020],[w/2-.02,.14,.020],h-.04,{tipo:T.tela,x:j,s,cor})});
  // uma salinha: mesa em L, telas, teclado, gaveteiro e as coisas de cada um
  function salinha(i,x,zf,dela){
    const zm=zf+.40,cor=dela?ROXO:CIANO;o.caixa(x,.61,zm,L-.22,.05,.70,{cor:dela?C.madeiraC:[.90,.91,.98],tipo:dela?T.madeira:T.brilho,ch:.012});o.caixa(x+L/2-.42,.61,zm+.78,.62,.05,.90,{cor:dela?C.madeiraC:[.90,.91,.98],tipo:dela?T.madeira:T.brilho,ch:.012});K.led(o,[x-L/2+.13,.60,zm+.352],[x+L/2-.75,.60,zm+.352],cor,.010);
    o.caixa(x-L/2+.38,0,zm,.46,.60,.60,{cor:CINZA,tipo:T.brilho,ch:.015});for(const y of [.05,.235,.42])o.caixa(x-L/2+.38,y,zm+.305,.40,.165,.014,{cor:clarear(CINZA,1.18),tipo:T.brilho,ch:.006});o.caixa(x+L/2-.16,0,zm+1.18,.05,.61,.05,{cor:C.metal,tipo:T.metal});o.caixa(x+L/2-.70,0,zm+1.18,.05,.61,.05,{cor:C.metal,tipo:T.metal});
    c.bloco(x,zm,L-.2,.70);c.bloco(x+L/2-.42,zm+.78,.62,.90);c.luz(x,zm+.8,1.9,cor,.55);
    const j=[3,2,3,0,3,1,5,3,2,3,3][i%11];if(dela){tela(x-.40,.66,zm-.12,.12,.80,.48,3,9,[.76,.56,1]);tela(x+.44,.66,zm-.12,-.12,.80,.48,0,4,ROXO)}else if(i%3===1)tela(x,.66,zm-.10,0,1.22,.46,j,i*7,CIANO);else{tela(x-.38,.66,zm-.12,.12,.70,.42,j,i*7,CIANO);tela(x+.38,.66,zm-.12,-.12,.70,.42,[2,3,5][i%3],i*5+1,[.60,.66,1])}
    o.caixa(x,.66,zm+.20,.46,.018,.15,{cor:dela?[.22,.17,.34]:BRANCO,tipo:T.brilho,ch:.006});if(dela)for(let q=0;q<3;q++)K.fita(o,x,.678,zm+.155+q*.042,.42,.004,.024,[C.neon,C.azul,C.rosa][q]);else o.caixa(x,.678,zm+.20,.42,.003,.11,{cor:[.70,.74,.88],linha:.4});o.macia(x+.36,.66,zm+.21,.065,.032,.10,.015,{cor:dela?[.22,.17,.34]:BRANCO,n:2});
    const b=c.por('cadeiraBase',{x,z:zf+1.28,y:0,g:i});const q=c.por(dela?'cadeiraRachel':'cadeiraByte',{x,z:zf+1.28,y:0,g:dela?Math.PI:Math.PI+(r()-.5)*.3,cor:dela?ROXO:CIANO});q.base=b;c.cadeiras.push(q);c.redondo(x,zf+1.28,.27);
    // enfeites da mesa
    if(!dela){const k=[[1,.62,.70],[1,.82,.46],[.56,.84,.66],[.70,.60,1]][i%4];o.cilindro(x-L/2+.30,.66,zm+.10,.042,.10,{cor:k,tipo:T.brilho,lados:11});if(i%2){o.torno(x+L/2-.38,.66,zm+.55,[[0,.05],[.10,.075]],{cor:BRANCO,tipo:T.brilho,lados:11});for(let e=0;e<5;e++)o.bola(x+L/2-.38+Math.sin(e*1.3)*.05,.82+.03*(e%2),zm+.55+Math.cos(e*1.3)*.05,.055,.06,.055,{cor:[.40,.68,.48],tipo:T.folha,s:e,lados:7,voltas:5})}else{for(let e=0;e<3;e++)o.caixa(x+L/2-.40,.66+e*.035,zm+.62,.26,.032,.20,{cor:[k,BRANCO,AZUL][e],ch:.004,linha:.5})}
      for(let e=0;e<4;e++)o.em(i<5?[x-.62+e*.42,1.24+.05*(e%2),zf+.045]:[x+[-1.38,-1.22,1.2,1.36][e],.83+.05*(e%2),zf+.012],0,()=>o.caixa(0,-.05,0,.10,.10,.006,{cor:[[1,.90,.46],[1,.66,.80],[.60,.92,.90],[.80,.72,1]][(e+i)%4],linha:.4}))}
    return q;
  }
  // ---- fila do fundo: encostada nas janelas
  for(let i=0;i<5;i++){const x=-4.95+i*L,dela=i===4;div(x-L/2,Z+.02,x-L/2,Z+3.0);K.janelaCidade(o,null,x,Z,2.5,.98,1.46,{vaos:2});c.luz(x,Z+1.2,2.2,[.60,.70,1],.35);const q=salinha(i,x,Z+.02,dela);if(dela)c.cadeiraDela=q}
  // ---- fila da frente: divisória baixa atrás das telas
  for(let i=0;i<6;i++){const x=-8.25+i*L;div(x-L/2,-1.05,x-L/2,1.55,1.0);div(x-L/2,-1.05,x+L/2,-1.05,1.0);salinha(5+i,x,-1.02,false)}div(9.9,-1.05,9.9,1.55,1.0);
  // ---- a salinha dela: luz roxa, gatinho, fotos, capacete reserva e plantinha
  {const x=8.25,zm=Z+.42;K.gatoPelucia(o,x+1.22,.66,zm+.72,.62);o.torno(x+1.28,.66,zm+.42,[[0,.05],[.10,.075]],{cor:[.72,.52,.96],tipo:T.brilho,lados:12});for(let e=0;e<7;e++)o.bola(x+1.28+Math.sin(e*.9)*.06,.83+.04*(e%3),zm+.42+Math.cos(e*.9)*.05,.05,.06,.05,{cor:e%3?[.46,.72,.50]:[1,.72,.88],tipo:T.folha,s:e,lados:7,voltas:5});
    K.led(o,[x-1.55,1.38,Z+.05],[x+1.55,1.38,Z+.05],ROXO,.016);for(const s of [-1,1])K.led(o,[x+s*1.42,1.40,Z+.05],[x+s*1.42,2.55,Z+.05],ROXO,.014);K.quadro(o,x-1.62+.62,1.02,Z+.0,.34,.26,0,ROXO,3);
    o.macia(x-1.27,.65,zm+.06,.26,.24,.28,.11,{cor:[.44,.28,.66],tipo:T.brilho,n:5});o.caixa(x-1.27,.73,zm+.195,.18,.075,.02,{cor:[.12,.10,.20],tipo:T.vidro,ch:.01});o.caixa(x-1.27,.83,zm+.19,.02,.05,.02,{cor:C.ouro,tipo:T.metal});
    o.parte({semSombra:true,semLinha:true},()=>o.torno(x,.010,Z+1.30,[[0,.91],[.004,.85]],{cor:ROXO,tipo:T.neon,b:.4,lados:36,fecha:false,linha:0}));c.luz(x,Z+1.3,2.0,ROXO,.9)}
  // ---- frente: mesa de ideias, sofá, café e plantas baixas
  o.caixa(-3.4,.60,5.3,3.6,.06,1.15,{cor:[.94,.95,1],tipo:T.brilho,ch:.02});for(const s of [-1,1])o.caixa(-3.4+s*1.3,0,5.3,.12,.60,.7,{cor:C.preto,tipo:T.metal,ch:.02});o.parte({semSombra:true},()=>o.chao(-4.6,4.95,-2.2,5.65,.667,{tipo:T.tela,x:2,s:3,cor:CIANO,uv:[[0,0],[1,0],[1,1],[0,1]]}));c.bloco(-3.4,5.3,3.6,1.15);c.luz(-3.4,5.0,2.4,CIANO,.8);
  for(const x of [-4.6,-3.4,-2.2]){c.por('cadeiraBase',{x,z:4.38,y:0,g:x});c.por('cadeiraByte',{x,z:4.38,y:0,g:.0+(x+3.4)*.15,cor:CIANO});c.redondo(x,4.38,.26)}
  K.sofa(o,c,5.2,4.75,2.7,[.34,.44,.76],{led:CIANO});K.mesaCentro(o,c,5.2,6.05,1.1,.5,[.30,.36,.60]);jardineira(o,c,1.4,6.1,3.4,.5);jardineira(o,c,-8.4,6.1,3.0,.5);K.vaso(o,c,9.7,6.0,1.2,1,3);K.vaso(o,c,9.9,3.2,1.1,0,8);
  o.caixa(-9.9,0,1.0,.62,.9,1.5,{cor:[.94,.95,1],tipo:T.brilho,ch:.02});c.bloco(-9.9,1.0,.62,1.5);o.caixa(-9.95,.9,.7,.36,.44,.40,{cor:[.22,.22,.32],tipo:T.metal,ch:.03});for(let e=0;e<4;e++)o.cilindro(-9.9+.1*(e%2),.9,1.2+e*.11,.040,.09,{cor:e%2?CIANO:BRANCO,tipo:T.brilho,lados:9});
  c.toque(-9.3,1.0,.8,'Café do andar',fala('O terceiro café do dia. Mentira: o quarto.'));c.toque(5.2,5.45,.8,'Sentar','sentar',{lugar:{x:5.2,z:4.85,g:0,y:.40,fundo:.0},icone:'senta'});
  // ---- gente
  const F=['Compilando... ou seja, café.','Funciona na minha máquina. Sempre funciona na minha máquina.','Eu não apaguei nada. Eu só... movi para lugar nenhum.','Shh. Achei o bug. Ele ainda não me viu.','Rachel, você viu o meu carregador?','Se perguntarem, eu estou em reunião.','Fechei uma aba. Me sinto mais leve.','Hoje eu comentei o código. Alguém anote a data.'],M=['byteF','byteM','byteG','byteN'];
  const senta=(i,x,zf,k)=>({molde:M[k%4],s:k*7+3,x,z:zf+1.24,g:Math.PI,y0:.44-.42,faz:'digita',dia:i%5!==1,cadeira:c.cadeiras.find(q=>Math.hypot(q.x-x,q.z-zf-1.28)<.1),falas:[F[i%F.length]]});
  c.gentes=[...[0,1,3].map((i,k)=>senta(k,-4.95+i*L,Z+.02,k)),...[0,1,2,4,5].map((i,k)=>senta(k+3,-8.25+i*L,-1.02,k+3)),{molde:'byteG',s:71,x:-6,z:-2.4,faz:'vai',passo:1.05,vaivem:[[-7.8,-2.5],[8.4,-2.4],[8.6,2.9],[-7.6,2.9]],falas:['Eu só penso andando. Já dei três voltas neste problema.']},{molde:'byteM',s:80,x:-1.4,z:5.0,g:-1.6,faz:'parado',dia:true,falas:['Sala de ideias: entra uma pergunta, saem quatro planilhas.']}];
  c.mesa={x:MESA.x,z:MESA.z+.95};c.toque(c.mesa.x,c.mesa.z-.1,1.05,'Sentar para trabalhar','trabalhar',{icone:'senta',semGiro:false,quando:()=>globalThis.HORIZONTE?.quem==='rachel'});c.nasce=[-8.9,Z+1.4,0];c.loja=true;guiar(c,c.mesa,'cabine');return c;
}
