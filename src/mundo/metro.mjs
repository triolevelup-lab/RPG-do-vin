// O metrô das duas cidades: saguão com catracas, plataforma do trem que flutua, banheiros e o vagão.
// Uma planta só, com as cores e o nome de cada estação.
import {T,clarear,misturar,sorte} from '../pecas/obra.mjs';
import * as K from '../pecas/moveis.mjs';
import {escrever} from '../pecas/letreiros.mjs';
import {TREM,portasDoTrem} from '../pecas/trem.mjs';
import {comodo} from './interior.mjs';
const C=K.COR,MENTA=[.40,1,.76],AZUL=[.42,.72,1],ROSA=[1,.50,.80],PEROLA=[.68,.70,.84],PRETO=[.095,.088,.14],GRAF=[.20,.19,.30],METAL_DA_VIGA=[.27,.27,.40],AMARELO=[1,.80,.34];
const TEMA={
  1:{cidade:1,nome:'Estação Central',letra:'estNexus',para:'paraNova',neon:[.74,.44,1],outro:AZUL,parede:[.60,.57,.82],topo:[.13,.11,.26],piso:[.47,.44,.66],banco:[.62,.44,.96],rua:'c1z5',luz:[.90,.86,1],gente:['sora','ivo','nina','caio','tina','byteM','marina','gael','byteF','otto']},
  2:{cidade:2,nome:'Estação do Mar',letra:'estNova',para:'paraNexus',neon:[.36,.94,.92],outro:[1,.60,.54],parede:[.62,.76,.90],topo:[.09,.17,.29],piso:[.44,.57,.70],banco:[.30,.76,.80],rua:'c2z1',luz:[.86,.96,1],gente:['mei','gael','lia','davi','vovo','bia','otto','chef','tina','nina']}
};
export const temaDoMetro=TEMA;
const base=t=>({led:t.neon,parede:t.parede,tipoParede:T.piso,painel:9,topo:t.topo,pisoCor:t.piso,pisoTam:3,pisoBrilho:.85,luzCor:t.luz,luzF:.15,ledF:.22});
// banco de vidro são duas peças: a armação e o vidro transparente
const bancoDe=(c,tipo,x,z,cor)=>{c.por(tipo,{x,z,y:0,g:0,cor,a:1});if(tipo==='bancoVidro')c.por('bancoVidroLuz',{x,z,y:0,g:0,cor:[1,1,1],a:1});c.bloco(x,z-.07,2.0,.62)};
const fala=(...L)=>async J=>{for(const t of [].concat(L[Math.floor(Math.random()*L.length)]))await J.diz(t)};
const lavar='lavarMaos';
const sorteia=L=>L[Math.floor(Math.random()*L.length)],semente=()=>Math.floor(Math.random()*9973);
const pronto=(c,t)=>{c.metro=true;c.cidade=t.cidade;c.clima='metro';c.passo='passo';return c};
// ---- desenhos que se repetem
const fio=(o,x0,x1,y,z,cor,h=.026)=>o.caixa((x0+x1)/2,y,z,Math.abs(x1-x0),h,.018,{cor,tipo:T.neon,b:.9});
// boneco dos banheiros: cabeça redonda e corpo de placa acesa
function boneco(o,x,y,z,saia,cor){
  const f=(L)=>o.facetas([{p:L.map(([a,b])=>[x+a,y+b,z])}],{cor,tipo:T.neon,b:.9,linha:0});f(Array.from({length:14},(_,i)=>{const g=i*Math.PI/7;return [Math.cos(g)*.052,.40+Math.sin(g)*.052]}));
  if(saia){f([[-.125,.10],[.125,.10],[.045,.33],[-.045,.33]]);for(const s of [-1,1])f([[s*.045-.018,0],[s*.045+.018,0],[s*.045+.018,.10],[s*.045-.018,.10]])}
  else{f([[-.085,.15],[.085,.15],[.085,.33],[-.085,.33]]);for(const s of [-1,1])f([[s*.042-.026,0],[s*.042+.026,0],[s*.042+.026,.16],[s*.042-.026,.16]])}
}
function jardineira(o,c,x,z,w,cor,s=1){
  o.macia(x,0,z,w,.44,.50,.09,{cor:PEROLA,tipo:T.brilho,n:3});fio(o,x-w/2+.12,x+w/2-.12,.07,z+.252,cor);const r=sorte(s*17+3),n=Math.max(2,Math.round(w/.38));
  o.caixa(x,.436,z,w-.20,.012,.34,{cor:[.26,.20,.24],linha:.4});
  for(let i=0;i<n;i++){const X=x-w/2+(i+.5)*w/n,k=.84+.42*r(),t=r();K.moita(o,X,.47+.14*k,z+(r()-.5)*.10,k,misturar([.24,.52,.44],[.48,.74,.48],r()),i*7+s,{flor:t<.45})}
  c.bloco(x,z,w,.5);
}
// Placa pendurada: fundo escuro, letra acesa e um fio de luz embaixo.
function placa(o,id,x,y,z,w,cor,h=.40){o.caixa(x,y,z,w,h,.06,{cor:PRETO,tipo:T.brilho,ch:.02,sem:''});escrever(o,id,x,y+h/2,z+.035,h*.52,{max:w*.86,b:1});fio(o,x-w/2+.05,x+w/2-.05,y-.01,z+.02,cor,.022)}
// Mapa da linha: as duas estações ligadas por um traço de luz com paradas no caminho.
function mapaDaLinha(o,x,y,z,w,t){
  o.caixa(x,y,z+.02,w,.92,.05,{cor:PRETO,tipo:T.brilho,ch:.02});const P=[];for(let i=0;i<=24;i++){const u=i/24;P.push([x-w*.36+w*.72*u,y+.30+.10*Math.sin(u*9)*Math.sin(u*Math.PI),z+.055])}
  o.tubo(P,.016,{cor:t.neon,tipo:T.neon,b:.9,lados:5});for(let i=0;i<=6;i++){const [a,b]=P[i*4],f=i===0||i===6;o.bola(a,b,z+.06,f?.052:.026,f?.052:.026,.014,{cor:f?[1,.92,.70]:PEROLA,tipo:T.neon,b:f?1:.7,lados:10,voltas:5})}
  escrever(o,'estNexus',x-w*.29,y+.66,z+.048,.24,{max:w*.38,b:1});escrever(o,'estNova',x+w*.29,y+.66,z+.048,.24,{max:w*.38,b:1});fio(o,x-w/2+.06,x+w/2-.06,y-.01,z+.03,t.outro,.02);
}
// Escada que sobe para a rua, dentro de um vão da parede do fundo.
const DEG=7,PISA=.285,SOBE=.168;
const degrau=k=>Math.max(0,Math.min(DEG,k/PISA))*SOBE;
const escadaria=t=>(c,o,x,z,l)=>{
  o.parte({},()=>{
    for(let i=0;i<DEG;i++){const zf=z-i*PISA;o.caixa(x,0,zf-(DEG-i)*PISA/2,l,(i+1)*SOBE,(DEG-i)*PISA,{cor:clarear(t.piso,.66+.04*i),tipo:T.fosco,topo:{cor:clarear(t.piso,1.06+.05*i),tipo:T.fosco}});o.caixa(x,(i+1)*SOBE-.018,zf+.004,l-.16,.016,.010,{cor:t.neon,tipo:T.neon,b:.6})}
    // no alto, a claridade da rua
    const f=z-DEG*PISA,h=DEG*SOBE;o.caixa(x,h-.05,f-.5,l,.05,1.0,{cor:clarear(t.piso,1.5),tipo:T.fosco});o.caixa(x,h,f-.62,l+.3,1.1,.06,{cor:clarear(misturar(t.luz,t.outro,.45),.40),tipo:T.noturna,b:.8});
    for(const s of [-1,1]){o.caixa(x+s*(l/2+.10),0,z-1.3,.2,3.0,2.7,{cor:clarear(t.parede,.62),tipo:T.piso,x:9});o.caixa(x+s*(l/2+.06),0,z+.03,.14,2.58,.14,{cor:C.grafite,tipo:T.metal,ch:.015});
      o.tubo([[x+s*(l/2-.10),.02,z+.42],[x+s*(l/2-.10),.92,z+.42],[x+s*(l/2-.10),.96,z+.10],[x+s*(l/2-.10),.96+h,f+.05]],.028,{cor:PEROLA,tipo:T.metal,lados:7});o.tubo([[x+s*(l/2-.02),.36,z+.05],[x+s*(l/2-.02),.36+h,f]],.016,{cor:t.neon,tipo:T.neon,b:.9,lados:5})}
    o.caixa(x,2.55,z+.03,l+.26,.10,.14,{cor:C.grafite,tipo:T.metal,ch:.015});fio(o,x-l/2,x+l/2,2.54,z+.10,MENTA);
  });
  c.luz(x,z+.5,2.4,t.luz,.8);c.luz(x,z-1,1.8,t.neon,.7);
};

// ---- saguão
const PORTOES=[.1,1.22,2.34,3.46],CERCA=.05;
function saguao(n){
  const t=TEMA[n],W=22,D=9.4,Z=-D/2,c=comodo(`m${n}hall`,'Metrô · '+t.nome,W,D,{...base(t),portas:[
    {id:'rua',lado:'n',em:-8.9,larg:2.7,alto:2.55,folha:'nada',desenho:escadaria(t),fundo:DEG*PISA,para:[t.rua,'metro'],nome:'Rua',cor:MENTA},
    {id:'masc',lado:'n',em:-2.7,larg:1.2,para:[`m${n}wcm`,'hall'],nome:'Banheiro masculino',cor:AZUL,so:'makoto'},
    {id:'fem',lado:'n',em:-.2,larg:1.2,para:[`m${n}wcf`,'hall'],nome:'Banheiro feminino',cor:ROSA,so:'rachel'},
    {id:'plataforma',lado:'n',em:6.3,larg:3.2,folha:'portaClara',para:[`m${n}plat`,'hall'],nome:'Plataforma',cor:MENTA}]}),o=c.obra;
  c.chaoEm=(x,z)=>x<-7.4&&z<Z?degrau(Z-z):0;
  // caminhos de luz: da escada às catracas e das catracas à plataforma
  o.parte({semSombra:true,semLinha:true},()=>{const L=(x0,z0,x1,z1,cor)=>o.chao(Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1),.007,{cor,tipo:T.neon,b:.55});
    L(-8.93,Z+.2,-8.87,.97,t.neon);L(-7.87,1.97,1.78,2.03,t.neon);L(1.72,.6,1.78,1.97,t.neon);L(1.72,-1.9,1.78,-.5,MENTA);L(1.78,-1.9,6.33,-1.84,MENTA);L(6.27,Z+.2,6.33,-1.84,MENTA);
    o.chao(-10.9,3.6,10.9,3.66,.007,{cor:t.outro,tipo:T.neon,b:.35});o.chao(4.6,Z+.05,8.0,Z+1.0,.006,{cor:clarear(t.piso,.62),tipo:T.tecido})});
  // bilheterias e o mapa da linha
  for(const x of [-6.55,-5.5]){c.por('bilheteria',{x,z:Z+.30,y:0,g:0});c.bloco(x,Z+.30,.94,.56);c.luz(x,Z+.9,1.3,AZUL,.6)}
  placa(o,'metroV',-6.02,2.08,Z+.05,1.7,t.neon,.44);
  // divisória entre quem já passou e quem ainda não
  const XD=-4.55;o.caixa(XD,0,(Z+CERCA)/2,.16,1.0,CERCA-Z,{cor:clarear(t.topo,2.1),tipo:T.brilho,ch:.02});o.caixa(XD,1.0,(Z+CERCA)/2,.05,.022,CERCA-Z-.1,{cor:t.neon,tipo:T.neon,b:.9});c.bloco(XD,(Z+CERCA)/2,.2,CERCA-Z);
  const vidros=[[XD,PORTOES[0]-.56],[PORTOES[3]+.56,11]];for(const [a,b] of vidros){const q=Math.round((b-a)/2.2),w=(b-a)/q;for(let i=0;i<q;i++){const x=a+(i+.5)*w;c.por('vidroLuz',{x,z:CERCA,y:.10,g:0,sx:w-.12,sy:.92,sz:1,cor:[1,1,1]});o.caixa(a+(i+1)*w,0,CERCA,.07,1.08,.09,{cor:PEROLA,tipo:T.brilho,ch:.012})}
    o.caixa((a+b)/2,0,CERCA,b-a,.10,.12,{cor:GRAF,tipo:T.metal});o.caixa((a+b)/2,1.04,CERCA,b-a,.05,.09,{cor:PEROLA,tipo:T.brilho,ch:.012});fio(o,a+.05,b-.05,1.02,CERCA+.05,t.neon);c.bloco((a+b)/2,CERCA,b-a,.16)}
  // catracas: colunas claras com leitor, e duas asas de luz que se abrem sozinhas
  for(let i=0;i<=PORTOES.length;i++){const x=PORTOES[0]-.56+i*1.12;o.macia(x,0,CERCA,.20,1.0,.86,.06,{cor:PEROLA,tipo:T.brilho,n:3});o.caixa(x,1.0,CERCA+.22,.12,.014,.22,{cor:MENTA,tipo:T.neon,b:.9});o.caixa(x,.26,CERCA+.432,.05,.50,.012,{cor:MENTA,tipo:T.neon,b:.8});c.bloco(x,CERCA,.22,.88)}
  const asas=PORTOES.map(x=>c.por('abaCatraca',{x,z:CERCA,y:0,g:0,fase:0,cor:MENTA,a:1})),aberta=PORTOES.map(()=>0);
  for(const x of PORTOES)o.facetas([{p:[[x-.12,.008,.95],[x,.008,.78],[x+.12,.008,.95],[x+.12,.008,1.03],[x,.008,.86],[x-.12,.008,1.03]].reverse()}],{cor:MENTA,tipo:T.neon,b:.7,linha:0});
  c.atualizar.push((dt,J)=>{PORTOES.forEach((x,i)=>{let q=Math.abs(J.h.x-x)<.52&&Math.abs(J.h.z-CERCA)<1.15?1:0;const eu=q;if(!q)for(const n of c.povo??[])if(!n.oculto&&Math.abs(n.x-x)<.5&&Math.abs(n.z-CERCA)<1.05){q=1;break}if(eu&&!aberta[i])J.som.tocar('catraca');aberta[i]=eu;const f=asas[i];f.fase+=(q*.36-f.fase)*(1-Math.exp(-dt*11))})});
  // placas em cima das portas
  for(const [x,id,s,cor] of [[-2.7,'masc',0,AZUL],[-.2,'fem',1,ROSA]]){placa(o,id,x,2.16,Z+.06,1.55,cor,.36);o.caixa(x+(s?.96:-.96),1.02,Z+.03,.46,.74,.05,{cor:PRETO,tipo:T.brilho,ch:.03});boneco(o,x+(s?.96:-.96),1.17,Z+.062,s,cor);c.luz(x,Z+.8,1.4,cor,.6)}
  placa(o,'plataforma',6.3,2.16,Z+.06,2.7,MENTA,.42);c.por('relogioTrem',{x:3.35,z:Z+.12,y:1.50,g:0,cor:[1,1,1],a:0});mapaDaLinha(o,9.35,1.15,Z,2.3,t);
  // máquinas de bebida e de lanche
  c.por('maquina',{x:1.55,z:Z+.45,y:0,g:0});c.bloco(1.55,Z+.45,.95,.7);c.luz(1.55,Z+1.1,1.3,AZUL,.5);
  // espera: bancos de vidro e plantas
  const X0=-5.2;for(const [tipo,x] of [['bancoVidro',X0],['bancoMetro',X0+2.9],['bancoVidro',7.9]])bancoDe(c,tipo,x,2.62,t.banco);
  jardineira(o,c,X0-1.75,2.55,1.1,t.neon,2);jardineira(o,c,X0+4.75,2.55,1.1,t.outro,5);jardineira(o,c,5.95,2.55,1.3,t.neon,7);jardineira(o,c,9.85,2.55,1.3,t.outro,9);
  for(const x of [-10.5,10.5])K.vaso(o,c,x,4.1,1.25,1,x>0?4:7);
  // o nome da estação no chão, para quem chega
  o.torno(-8.9,.004,2.0,[[0,1.06],[.004,.99]],{cor:t.neon,tipo:T.neon,b:.55,lados:40,fecha:false,linha:0});c.luz(-5.2,1.8,3,t.neon,.45);c.luz(1.8,.6,3,MENTA,.4);c.luz(7.9,1.8,3,t.outro,.4);c.luz(6.3,-3.6,2.8,MENTA,.6);
  // toques
  c.toque(-6.02,Z+1.05,1.0,'Comprar bilhete',async J=>{J.som.tocar('sino');await J.diz(sorteia(['A catraca lê a pulseira. Não preciso de bilhete.','Bilhete de papel virou lembrança de turista.']))});
  c.toque(9.35,Z+.95,1.0,'Olhar o mapa da linha',fala('Uma linha só, de Nexus Prime a Nova Prime. Difícil se perder.','O trem passa de três em três minutos.'));
  c.toque(1.55,Z+1.15,.8,'Usar a máquina',fala('Suco de lichia, chá gelado e uma lata que só diz "surpresa".'));
  for(const [x,b] of [[X0-.45,0],[X0+.45,0],[X0+2.9-.66,1],[X0+2.9,1],[7.45,0],[8.35,0]])c.toque(x,3.25,.62,'Sentar','sentar',{lugar:{x,z:2.62,g:0,y:b?.42:.43,fundo:0},icone:'senta'});
  // gente: quem chega, quem compra, quem espera
  const G=t.gente,g=[...PORTOES];
  c.gentes=[{molde:'guarda',s:4+n,nome:n===1?'Agente Tomé':'Agente Rute',x:4.75,z:.95,g:-.5,faz:'parado',falas:n===1?['Boa viagem. O trem passa de três em três minutos.','Banheiros à esquerda, plataforma à direita. O resto é com você.']:['Bem-vinda à Estação do Mar. Cuidado com o vão, ele brilha mas é fundo.','O trem flutua. Já o meu almoço, não: cai no chão toda vez.']},
    {molde:G[0],s:semente(),x:-6.55,z:Z+1.05,g:Math.PI,faz:'parado',falas:['Um bilhete só de ida, um de volta, e um chocolate. Ah, isto não vende chocolate?']},
    {molde:G[1],s:semente(),x:X0+2.9+.66,z:2.62,y0:.0,g:0,faz:'sentaFone',falas:['Só mais uma fase e eu pego o trem. Eu disse isso três trens atrás.']},
    {molde:G[2],s:semente(),x:-8.9,z:-3,faz:'vai',passo:1.25,vaivem:[[-8.9,1.9],[g[1],1.7],[g[1],-1.7],[5.9,-2.6],[g[2],-1.6],[g[2],1.7],[-8.6,2.0],[-8.9,Z-1.3]],falas:['Se eu correr, pego o de agora. Se eu andar, pego o próximo. Vou andar.']},
    {molde:G[3],s:semente(),x:7,z:-2.4,faz:'vai',passo:1.05,vaivem:[[6.6,-3.0],[g[3],-1.6],[g[3],1.6],[9.4,3.7],[-6,3.8],[g[0],1.7],[g[0],-1.6],[-1.4,-3.2]],falas:['A minha avó vinha para cá de barco. Levava o dia inteiro.']},
    {molde:G[4],s:semente(),x:8.6,z:-2.9,g:2.6,faz:'conversa'},{molde:G[5],s:semente(),x:9.5,z:-3.0,g:-2.6,faz:'conversa'},
    {molde:'robo',s:semente(),x:-3,z:4.0,faz:'vai',passo:.8,vaivem:[[-7,4.05],[8.6,4.05]],falas:['LIMPEZA EM ANDAMENTO. SEU SAPATO FOI REGISTRADO.']}];
  {const a=c.gentes[5],b=c.gentes[6],par={x:9.05,z:-2.95,t:2,vez:0};Object.assign(a,{par,lado:0});Object.assign(b,{par,lado:1})}
  c.nasce=[-6.5,1.6,Math.PI/2];c.guia=e=>{const p=c.portas.find(p=>p.id===(e==='trem'?'plataforma':'rua'));return {x:p.x,z:p.z}};return pronto(c,t);
}

// ---- banheiros
function banheiro(n,fem){
  const t=TEMA[n],cor=fem?ROSA:AZUL,W=7.4,D=5.2,Z=-D/2,c=comodo(`m${n}wc${fem?'f':'m'}`,fem?'Banheiro feminino':'Banheiro masculino',W,D,{...base(t),led:cor,parede:fem?[.86,.74,.86]:[.66,.76,.92],painel:7,topo:t.topo,pisoCor:fem?[.74,.66,.80]:[.52,.60,.76],pisoBrilho:.9,portas:[{id:'hall',lado:'s',em:-1.4,larg:1.7,para:[`m${n}hall`,fem?'fem':'masc'],nome:'Saguão',cor:MENTA}]}),o=c.obra;
  // bancada com cubas e um espelho comprido aceso
  const xp=-2.0,wp=3.0;K.pia(o,c,xp,Z+.34,wp,{cubas:3,corpo:fem?[.50,.36,.56]:[.24,.28,.44],tampo:C.marmore,torneira:C.metal,led:cor});for(let i=0;i<3;i++)K.espelhoPia(o,c,xp-1+i,1.12,Z,.84,1.05,cor,fem),c.por(fem?'vidroRedondo':'vidroLuz',{x:xp-1+i,z:Z+.045,y:1.15,g:0,sx:.82,sy:1.02,sz:1,cor:[1,1,1]});
  for(let i=0;i<3;i++){o.cilindro(xp-.5+i-.5+.33,.87,Z+.22,.035,.13,{cor:[t.neon,MENTA,ROSA][i],tipo:T.brilho,lados:10});c.toque(xp-1+i,Z+1.0,.55,'Lavar as mãos',lavar)}
  // secador: caixa branca com um jato de luz
  o.caixa(-.10,1.05,Z+.11,.34,.40,.20,{cor:PEROLA,tipo:T.brilho,ch:.04});o.caixa(-.10,1.03,Z+.12,.22,.02,.12,{cor:AZUL,tipo:T.neon,b:1});c.toque(-.10,Z+.95,.42,'Secar as mãos',async J=>{J.som.tocar('elevador');J.ui.aviso('Vento morno, luz azul. Pronto, secas.')});
  // cabines: porta fechada, luz de livre ou ocupado
  const cab=(x,ocup)=>{const w=1.08,f=Z+1.42;for(const s of [-1,1])o.caixa(x+s*w/2,.12,Z+.72,.05,1.95,1.42,{cor:clarear(t.parede,1.05),tipo:T.brilho,ch:.01});o.caixa(x,1.98,f,w+.05,.09,.07,{cor:PEROLA,tipo:T.metal,ch:.01});o.caixa(x,.16,f,w-.12,1.80,.045,{cor:fem?[.78,.56,.80]:[.36,.46,.76],tipo:T.brilho,ch:.015});o.caixa(x,.24,f+.026,w-.30,1.62,.008,{cor:fem?[.86,.66,.88]:[.44,.55,.86],tipo:T.brilho});o.caixa(x+w*.33,1.0,f+.04,.04,.20,.03,{cor:C.metal,tipo:T.metal});
    o.caixa(x,2.0,f+.04,.34,.05,.012,{cor:ocup?[1,.36,.44]:MENTA,tipo:T.neon,b:1});c.bloco(x,Z+.72,w+.05,1.46);if(!ocup)c.toque(x,f+.55,.6,'Abrir a cabine',fala('Limpinho. O robô da limpeza merece um aumento.','Agora não preciso.'));else c.toque(x,f+.55,.6,'Bater na porta',fala(['(Toc, toc.)','— Tem gente!']))};
  const xs=fem?[.95,2.05,3.15]:[2.05,3.15];xs.forEach((x,i)=>cab(x,i===1));
  if(!fem)for(const x of [.52,1.14]){o.macia(x,.42,Z+.20,.36,.72,.32,.10,{cor:PEROLA,tipo:T.brilho,n:3,fn:p=>[p[0],p[1],p[2]-.10*Math.max(0,p[1]-.70)]});o.caixa(x,.60,Z+.362,.20,.26,.012,{cor:[.62,.66,.80],tipo:T.brilho,ch:.005});o.caixa(x,1.26,Z+.05,.12,.12,.03,{cor:C.metal,tipo:T.metal});o.caixa(x,1.31,Z+.07,.05,.02,.01,{cor:AZUL,tipo:T.neon,b:1});o.caixa(x+.31,.40,Z+.20,.03,.90,.36,{cor:[.56,.70,.92],tipo:T.brilho,ch:.01});c.bloco(x,Z+.2,.5,.46)}
  // penteadeira com banquinho no feminino, banco no masculino, e plantas
  if(fem){o.caixa(3.30,.72,.55,.42,.05,1.5,{cor:C.marmore,tipo:T.marmore,ch:.012});o.caixa(3.42,.0,.55,.16,.72,1.3,{cor:[.50,.36,.56],tipo:T.brilho,ch:.02});c.bloco(3.36,.55,.5,1.5);o.torno(2.78,0,.55,[[0,.17],[.03,.17],[.05,.04],[.40,.04],[.42,.20],[.50,.19]],{cor:ROSA,tipo:T.tecido,lados:16});c.redondo(2.78,.55,.20);o.torno(3.28,.77,.10,[[0,.05],[.10,.07],[.16,.05]],{cor:AMARELO,tipo:T.brilho,lados:10});for(let i=0;i<7;i++)o.bola(3.28+Math.sin(i*2)*.07,.98+.04*(i%3),.10+Math.cos(i*2)*.07,.055,.05,.055,{cor:i%2?[1,.70,.84]:[.96,.90,1],lados:7,voltas:5})}
  else bancoDe(c,'bancoMetro',2.4,1.75,t.banco);
  K.vaso(o,c,-3.35,1.9,1.15,1,fem?3:6);o.caixa(-.62,0,Z+.24,.34,.62,.30,{cor:GRAF,tipo:T.brilho,ch:.04});o.caixa(-.62,.60,Z+.24,.24,.03,.18,{cor:PRETO});c.bloco(-.62,Z+.24,.36,.34);
  placa(o,fem?'fem':'masc',1.6,2.30,Z+.05,1.6,cor,.32);o.chao(-3.6,-.03,3.6,.03,.006,{cor,tipo:T.neon,b:.4});
  c.gentes=[{molde:fem?sorteia(['sora','tina','mei']):sorteia(['ivo','gael','caio']),s:semente(),x:xp-1,z:Z+.92,g:Math.PI,faz:'prepara',falas:fem?['Se o espelho é aceso, a culpa da olheira é da luz.']:['Água na temperatura certa. É o melhor banheiro das duas cidades.']},{molde:fem?'lia':'otto',s:semente(),x:1.8,z:.5,g:-.6,faz:'telefone',falas:['Estou esperando uma amiga. Ou ela está me esperando do lado de fora?']}];
  c.nasce=[-1.4,1.2,Math.PI];return pronto(c,t);
}

// ---- plataforma
export const TRILHO=-3.20,BORDA=-1.70,PORTAS=[-8.2,-2.9,2.9,8.2],PORTAL=12.15;
function plataforma(n){
  const t=TEMA[n],W=27,D=9.6,X=W/2,Z=-D/2,c=comodo(`m${n}plat`,'Plataforma · '+t.nome,W,D,{...base(t),vala:BORDA,rodape:false,portas:[{id:'hall',lado:'s',em:-6.0,larg:3.2,para:[`m${n}hall`,'plataforma'],nome:'Saguão',cor:MENTA}]}),o=c.obra,FD=-.95;
  // ---- vala: fundo escuro, viga magnética acesa e parede de baixo
  o.chao(-X,Z,X,BORDA,FD,{cor:[.12,.11,.20],tipo:T.metal});o.caixa(0,FD,Z-.07,W,-FD,.14,{cor:clarear(t.parede,.42),tipo:T.fosco});o.caixa(0,-.16,BORDA+.05,W,.16,.14,{cor:PEROLA,tipo:T.brilho});fio(o,-PORTAL,PORTAL,-.02,BORDA-.03,t.neon,.04);
  o.caixa(0,FD,TRILHO,W,.24,1.10,{cor:GRAF,tipo:T.metal,ch:.05});for(const s of [-1,1]){o.caixa(0,FD+.24,TRILHO+s*.40,W,.035,.09,{cor:t.outro,tipo:T.neon,b:.9});fio(o,-X,X,FD+.10,TRILHO+.56,t.neon,.03)}
  for(let x=-X+.8;x<X;x+=1.6)o.caixa(x,FD+.24,TRILHO,.34,.05,.56,{cor:METAL_DA_VIGA,tipo:T.metal,ch:.01});for(let x=-X+1.2;x<X;x+=2.4)o.caixa(x,FD,Z+.10,.10,-FD,.16,{cor:clarear(t.topo,1.4),tipo:T.metal});
  // ---- parede do fundo: nome da estação, telões e uma onda de luz
  for(const x of [-5.55,5.55]){o.caixa(x,.95,Z+.04,4.4,1.05,.06,{cor:PRETO,tipo:T.brilho,ch:.03});escrever(o,t.letra,x,1.48,Z+.075,.80,{max:3.9,b:1});fio(o,x-2.2,x+2.2,.93,Z+.06,t.outro)}
  for(const [x,j] of [[0,4],[-10.4,1],[10.4,5]])K.televisao(o,null,x,.62,Z+.02,x?2.6:4.6,1.45,{aura:t.neon,s:3+Math.abs(j),jeito:j});
  {const P=[];for(let i=0;i<=54;i++){const u=i/54;P.push([-X+W*u,.42+.16*Math.sin(u*18),Z+.05])}o.tubo(P,.022,{cor:t.neon,tipo:T.neon,b:.85,lados:5});o.tubo(P.map(([x,y,z],i)=>[x,.42-.16*Math.sin(i/54*18),z+.01]),.016,{cor:t.outro,tipo:T.neon,b:.7,lados:5})}
  // ---- bocas do túnel: escondem o trem quando ele chega e quando vai embora
  for(const s of [-1,1]){const w=X+2.6-PORTAL,x=s*(PORTAL+w/2);o.caixa(x,FD,(Z+BORDA)/2-.03,w,3.12-FD,BORDA-Z+.02,{cor:clarear(t.topo,1.7),tipo:T.fosco,topo:{cor:t.topo,tipo:T.fosco},sem:''});o.caixa(s*(PORTAL+.09),FD,BORDA-.01,.18,3.12-FD,.10,{cor:PEROLA,tipo:T.brilho,ch:.02});o.caixa(s*(PORTAL+.09),3.10,(Z+BORDA)/2,.18,.05,BORDA-Z,{cor:PEROLA,tipo:T.brilho});o.caixa(s*(PORTAL+.09),0,BORDA+.05,.045,3.05,.02,{cor:t.neon,tipo:T.neon,b:1});o.caixa(s*(PORTAL+.09),3.155,(Z+BORDA)/2,.045,.02,BORDA-Z-.1,{cor:t.neon,tipo:T.neon,b:1});
    o.caixa(s*(PORTAL+.80),1.94,BORDA+.01,.98,1.10,.05,{cor:PRETO,tipo:T.brilho,ch:.02});o.placa([s*(PORTAL+.80)-.43,1.99,BORDA+.04],[s*(PORTAL+.80)+.43,1.99,BORDA+.04],1.00,{tipo:T.tela,x:s>0?4:5,s:5,cor:t.neon});c.bloco(x,BORDA-.2,w,.7)}
  // ---- mureta de vidro na beirada, com portões que abrem junto com o trem
  const M=BORDA+.12;let k=-PORTAL;for(const d of [...PORTAS,null]){const b=d===null?PORTAL:d-.80,w=b-k,x=(k+b)/2;c.por('vidroLuz',{x,z:M,y:.08,g:0,sx:w-.1,sy:.98,sz:1});o.caixa(x,0,M,w,.09,.14,{cor:GRAF,tipo:T.metal,ch:.015});o.caixa(x,1.06,M,w,.05,.10,{cor:PEROLA,tipo:T.brilho,ch:.015});fio(o,k+.06,b-.06,1.035,M+.055,t.neon);const q=Math.max(1,Math.round(w/1.9));for(let i=0;i<=q;i++)o.caixa(k+.05+(w-.1)*i/q,0,M,i%q?.05:.11,1.10,.12,{cor:PEROLA,tipo:T.brilho,ch:.012});c.bloco(x,M,w,.2);if(d!==null)k=d+.80}
  c.portoes=PORTAS.map(x=>({x,folha:c.por('portinhaTrem',{x,z:M,y:0,g:0,fase:0}),barra:c.bloco(x,M,1.6,.2,{escuro:0}),sai:c.saida(x-.72,-90,x+.72,-80,[`m${n}trem`,x<0?'p1':'p2'],{trem:true})}));
  for(const x of PORTAS)for(const s of [-1,1])c.bloco(x+s*.88,(TRILHO+M)/2,.14,M-TRILHO,{escuro:0});c.bloco(0,TRILHO-.1,2*PORTAL,.3,{escuro:0});
  // ---- chão: faixa tátil amarela e onde esperar cada porta
  o.parte({semSombra:true,semLinha:true},()=>{o.chao(-PORTAL,BORDA+.52,PORTAL,BORDA+.80,.006,{cor:[.93,.74,.34],tipo:T.faixa});for(let i=0;i<96;i++)o.chao(-PORTAL+.10+i*.2528,BORDA+.57,-PORTAL+.20+i*.2528,BORDA+.75,.0085,{cor:[1,.86,.48],tipo:T.faixa});
    for(const x of PORTAS){for(const s of [-1,1]){o.chao(x+s*.80-.02,BORDA+.86,x+s*.80+.02,BORDA+1.9,.007,{cor:MENTA,tipo:T.neon,b:.7});for(let q=0;q<3;q++)o.facetas([{p:[[x+s*1.10-.13,.008,BORDA+1.30+q*.22],[x+s*1.10,.008,BORDA+1.14+q*.22],[x+s*1.10+.13,.008,BORDA+1.30+q*.22],[x+s*1.10+.13,.008,BORDA+1.38+q*.22],[x+s*1.10,.008,BORDA+1.22+q*.22],[x+s*1.10-.13,.008,BORDA+1.38+q*.22]].reverse()}],{cor:t.outro,tipo:T.neon,b:.6,linha:0})}
      for(let q=0;q<3;q++)o.facetas([{p:[[x-.17,.008,BORDA+1.02+q*.26],[x,.008,BORDA+1.20+q*.26],[x+.17,.008,BORDA+1.02+q*.26],[x+.17,.008,BORDA+1.11+q*.26],[x,.008,BORDA+1.29+q*.26],[x-.17,.008,BORDA+1.11+q*.26]]}],{cor:MENTA,tipo:T.neon,b:.7,linha:0})}
    o.chao(-X,2.95,X,3.0,.007,{cor:t.neon,tipo:T.neon,b:.4});o.chao(-7.6,3.9,-4.4,4.75,.006,{cor:clarear(t.piso,.62),tipo:T.tecido})});
  // ---- colunas com anel de luz e o relógio do próximo trem
  c.relogios=[];for(const x of [-5.55,5.55]){o.torno(x,0,.10,[[0,.40],[.06,.42],[.14,.30],[2.7,.27],[2.95,.44],[3.0,.46]],{cor:PEROLA,tipo:T.brilho,lados:22});for(const [y,cor] of [[.24,t.neon],[1.18,t.outro],[2.62,t.neon]])o.torno(x,y,.10,[[0,.315],[.045,.315]],{cor,tipo:T.neon,b:.9,lados:22,fecha:false});c.redondo(x,.10,.42);c.relogios.push(c.por('relogioTrem',{x,z:.52,y:1.52,g:0,cor:[1,1,1],a:60}));c.luz(x,.9,2.2,t.neon,.7)}
  // ---- bancos, plantas, máquinas
  c.bancos=[['bancoVidro',0],['bancoMetro',-10.6],['bancoVidro',10.9],['bancoMetro',5.55]].map(([tipo,x])=>{bancoDe(c,tipo,x,1.62,t.banco);return {x,vidro:tipo==='bancoVidro'}});
  c.assentosDoTrem=c.bancos.flatMap(b=>b.vidro?[{x:b.x-.45,z:1.62},{x:b.x+.45,z:1.62}]:[{x:b.x-.66,z:1.62},{x:b.x,z:1.62},{x:b.x+.66,z:1.62}]);
  for(const s of c.assentosDoTrem)s.toque=c.toque(s.x,2.25,.60,'Sentar','sentar',{lugar:{x:s.x,z:s.z,g:0,y:.43,fundo:0},icone:'senta',quando:()=>!s.dono});
  jardineira(o,c,1.75,1.52,1.0,t.neon,3);jardineira(o,c,-1.75,1.52,1.0,t.outro,4);jardineira(o,c,9.38,1.52,.85,t.neon,6);jardineira(o,c,-9.12,1.52,.85,t.outro,8);for(const x of [-12.9,12.9])K.vaso(o,c,x,4.2,1.25,1,x>0?5:2);
  c.por('maquina',{x:12.75,z:-1.15,y:0,g:0});c.bloco(12.75,-1.2,.95,.7);c.luz(12.75,-.5,1.3,AZUL,.5);c.toque(12.55,-.35,.8,'Usar a máquina',fala('Chá gelado. O barulho da latinha caindo ecoa no túnel inteiro.'));
  c.por('lixeira',{x:-12.85,z:-1.15,y:0,g:0});c.bloco(-12.85,-1.15,.5,.45);
  for(const x of [-9,-3,3,9])c.luz(x,.9,3.4,t.luz,.36);c.luz(0,TRILHO-.4,6,t.neon,.20,{sx:2.4,sz:.5});for(const x of PORTAS)c.luz(x,BORDA+.8,1.6,MENTA,.36);c.luz(-6,4.2,2.4,MENTA,.5);
  // ---- o trem: nasce escondido; quem o traz é o relógio, em src/jogo/trem.mjs
  c.trem={corpo:c.por('trem',{x:0,y:0,z:TRILHO,g:0,cor:t.neon,a:1,oculto:true}),vidro:c.por('tremVidro',{x:0,y:0,z:TRILHO,g:0,cor:[1,1,1],a:1,oculto:true}),portas:portasDoTrem.map(x=>({x,p:c.por('tremPorta',{x,y:0,z:TRILHO+1.352,g:0,cor:[1,1,1],a:1,fase:0,oculto:true})})),farol:c.por('facho',{x:0,y:FD+.42,z:TRILHO,g:Math.PI/2,sx:.8,sz:1.2,cor:[1,.96,.86],a:1,oculto:true}),brilho:Array.from({length:8},(_,i)=>c.por('poca',{x:(i-3.5)*4.6,y:FD+.30,z:TRILHO+.75,g:0,sx:3.1,sz:1.0,cor:t.outro,a:.8,oculto:true}))};
  // enquanto ele não vem, pulsos de luz correm pela viga
  c.pulsos=Array.from({length:3},(_,i)=>c.por('brilhoFaixa',{x:-20+i*5,y:FD+.29,z:TRILHO,g:Math.PI/2,sx:1.5,sz:4.5,cor:t.outro,a:1}));
  c.gentes=[];const G=t.gente;for(let i=0;i<12;i++)c.gentes.push({molde:i===11?'robo':G[i%G.length],s:semente(),x:0,z:3,faz:'parado',oculto:true});
  c.estacao=n;c.nasce=[-6,3.0,Math.PI];return pronto(c,t);
}

// ---- vagão: corredor estreito, janelas correndo e bancos de tecido
function vagao(n){
  const t=TEMA[n],W=15.6,D=3.0,X=W/2,Z=-D/2,c=comodo(`m${n}trem`,'Dentro do trem',W,D,{...base(t),alto:5.2,parede:PEROLA,tipoParede:T.brilho,rodape:false,piso:T.piso,pisoTam:6,pisoCor:[.36,.34,.54],portas:[-1,1].map(s=>({id:s<0?'p1':'p2',lado:'s',em:s*4.2,larg:1.6,para:[`m${n}plat`,()=>[s*2.9,TRILHO+.55,0,s*2.9,-.35]],nome:'Plataforma',cor:MENTA}))}),o=c.obra,F=Z+.02;
  // janelas: uma faixa contínua de paisagem, com molduras por cima
  const J=[[-7.5,-5.15],[-3.25,-1.12],[-1.02,1.02],[1.12,3.25],[5.15,7.5]],Y0=1.00,HJ=1.02;
  for(const [a,b] of [...J,[-4.62,-4.24],[-4.16,-3.78],[3.78,4.16],[4.24,4.62]])o.facetas([{p:[[a,Y0,F],[b,Y0,F],[b,Y0+HJ,F],[a,Y0+HJ,F]],uv:[[a,0],[b,0],[b,1],[a,1]]}],{tipo:T.viagem,linha:0});
  for(const [a,b] of J){for(const y of [Y0-.05,Y0+HJ])o.caixa((a+b)/2,y,F+.02,b-a+.10,.05,.06,{cor:PRETO,tipo:T.metal,ch:.01});for(const x of [a-.025,b+.025])o.caixa(x,Y0-.05,F+.02,.05,HJ+.10,.06,{cor:PRETO,tipo:T.metal,ch:.01})}
  for(const s of [-1,1]){const x=s*4.2;for(const e of [-1,1]){o.caixa(x+e*.47,0,F+.02,.10,2.16,.07,{cor:PEROLA,tipo:T.brilho,ch:.015});o.caixa(x+e*.23,0,F+.01,.40,Y0-.02,.05,{cor:PEROLA,tipo:T.brilho,ch:.015});o.caixa(x+e*.055,.30,F+.05,.022,1.6,.02,{cor:MENTA,tipo:T.neon,b:.9});o.caixa(x+e*.23,.60,F+.04,.38,.12,.012,{cor:t.banco,tipo:T.brilho})}o.caixa(x,Y0+HJ,F+.02,1.04,.14,.07,{cor:PEROLA,tipo:T.brilho,ch:.015});o.caixa(x,2.20,F+.02,1.2,.16,.09,{cor:PRETO,tipo:T.brilho,ch:.02});for(const e of [-1,1]){const p=[[x+e*.40,2.285,F+.068],[x+e*.27,2.34,F+.068],[x+e*.27,2.23,F+.068]];o.facetas([{p:e>0?p:p.reverse()}],{cor:MENTA,tipo:T.neon,b:.9,linha:0});o.caixa(x+e*.15,2.27,F+.066,.25,.03,.006,{cor:MENTA,tipo:T.neon,b:.9});o.caixa(x+e*.022,2.23,F+.066,.018,.11,.006,{cor:[1,1,1],tipo:T.neon,b:.6})}fio(o,x-.5,x+.5,2.19,F+.07,MENTA)}
  // painel de cima: linha do trem com as duas estações, telas e a fita de luz do teto
  o.caixa(0,2.16,F+.02,6.3,.38,.05,{cor:PRETO,tipo:T.brilho,ch:.02});{const P=[];for(let i=0;i<=24;i++){const u=i/24;P.push([-1.55+3.1*u,2.35+.05*Math.sin(u*9)*Math.sin(u*Math.PI),F+.055])}o.tubo(P,.012,{cor:t.neon,tipo:T.neon,b:.9,lados:5});for(let i=0;i<=8;i++){const [a,b]=P[i*3],f=i%8===0;o.bola(a,b,F+.06,f?.042:.02,f?.042:.02,.012,{cor:f?[1,.92,.70]:PEROLA,tipo:T.neon,b:f?1:.7,lados:10,voltas:5})}}
  escrever(o,'estNexus',-2.38,2.35,F+.048,.22,{max:1.4,b:1});escrever(o,'estNova',2.38,2.35,F+.048,.22,{max:1.4,b:1});
  for(const [x,j] of [[-6.32,3],[6.32,1]]){o.caixa(x,2.14,F+.02,2.3,.42,.05,{cor:PRETO,tipo:T.brilho,ch:.02});o.placa([x-1.09,2.17,F+.05],[x+1.09,2.17,F+.05],.36,{tipo:T.tela,x:j,s:6+j,cor:t.outro})}
  o.caixa(0,2.62,F+.05,W-.3,.05,.09,{cor:[.95,.97,1],tipo:T.neon,b:1});fio(o,-X+.1,X-.1,2.08,F+.02,t.outro,.018);
  // bancos corridos: assento e encosto de tecido com gomos, luz por baixo
  c.lugares=[];const banco=(a,b)=>{const m=Math.round((b-a)/.66),w=(b-a)/m;o.caixa((a+b)/2,.0,Z+.24,b-a,.30,.36,{cor:GRAF,tipo:T.metal,ch:.02});fio(o,a+.05,b-.05,.04,Z+.43,t.neon,.03);
    for(let i=0;i<m;i++){const x=a+(i+.5)*w,k=i%2?1:.90;o.macia(x,.29,Z+.30,w-.02,.14,.52,.05,{cor:clarear(t.banco,k*.78),tipo:T.tecido,n:2});o.macia(x,.42,Z+.09,w-.02,.50,.13,.05,{cor:clarear(t.banco,k*.88),tipo:T.tecido,n:2});c.lugares.push({x,z:Z+.36})}
    for(const x of [a-.03,b+.03]){o.caixa(x,.0,Z+.28,.05,.98,.50,{cor:PEROLA,tipo:T.brilho,ch:.02});o.caixa(x,.98,Z+.28,.03,.016,.44,{cor:t.neon,tipo:T.neon,b:.8})}c.bloco((a+b)/2,Z+.28,b-a+.1,.58)};
  banco(-7.55,-5.10);banco(-3.30,3.30);banco(5.10,7.55);
  // barras de apoio e alças que balançam
  for(const x of [-5.0,-3.35,-1.15,1.15,3.35,5.0]){o.tubo([[x,.0,Z+.86],[x,2.66,Z+.86]],.022,{cor:MENTA,tipo:T.metal,lados:8});o.cilindro(x,0,Z+.86,.06,.03,{cor:C.metal,tipo:T.metal,lados:12});c.redondo(x,Z+.86,.05)}
  o.tubo([[-X+.05,2.34,Z+.86],[X-.05,2.34,Z+.86]],.018,{cor:C.metal,tipo:T.metal,lados:7});
  c.alcas=[];for(let i=0;i<14;i++){const x=-7+i*1.077;if([-5,-3.35,-1.15,1.15,3.35,5].some(p=>Math.abs(p-x)<.22))continue;c.alcas.push(c.por('alca',{x,z:Z+.86,y:2.34,g:0,cor:t.outro,fase:0}))}
  // chão: tapete de entrada nas portas, trilhas de luz e clarões que passam correndo
  o.parte({semSombra:true,semLinha:true},()=>{for(const s of [-1,1]){o.chao(s*4.2-.72,-.05,s*4.2+.72,1.42,.006,{cor:[.30,.26,.44],tipo:T.tecido});for(let i=0;i<9;i++)o.chao(s*4.2-.70+i*.158,1.24,s*4.2-.62+i*.158,1.40,.009,{cor:AMARELO,tipo:T.faixa})}
    for(const [a,b] of [[-X+.1,-5.0],[-3.4,3.4],[5.0,X-.1]])o.chao(a,1.02,b,1.06,.007,{cor:t.neon,tipo:T.neon,b:.6})});
  c.clarao=[];for(let i=0;i<5;i++)c.clarao.push(c.por('poca',{x:i*4-8,z:.35,y:.012,g:0,sx:1.9,sz:.95,cor:i%2?t.outro:[1,.90,.72],a:i%2?.30:.22}));
  for(const x of [-6,-2,2,6])c.luz(x,-.3,3.0,t.luz,.62);for(const s of [-1,1])c.luz(s*4.2,1.0,1.7,MENTA,.6);
  // passageiros: alguns lugares ficam sempre livres
  const G=t.gente,ocupa=[1,3,5,8,12,15,17],L=c.lugares;c.gentes=ocupa.filter(i=>L[i]).map((i,k)=>({molde:G[(k+2)%G.length],s:semente(),x:L[i].x,z:L[i].z,g:0,y0:.0,faz:k%3===1?'sentado':'sentaFone',falas:sorteia([['A cidade fica bonita quando passa depressa.'],['Eu sempre sento do lado da janela. Aqui, todo lado é da janela.'],['Desço na próxima. Só existe a próxima, na verdade.'],['Se eu dormir, me acorda na estação?'],['Dizem que ele flutua. Eu digo que ele desliza com estilo.']])}));
  c.gentes.push({molde:G[1],s:semente(),x:5.35,z:.10,g:-.5,faz:'telefone',falas:['Pode sentar, eu prefiro ir em pé.']});
  L.forEach((p,i)=>{if(!ocupa.includes(i))c.toque(p.x,Z+1.12,.52,'Sentar','sentarNoTrem',{lugar:{x:p.x,z:p.z,g:0,y:.44,fundo:0},icone:'senta'})});
  c.atualizar.push((dt,J)=>{const q=J.tempo;for(const k of c.clarao){k.x-=dt*(10+(k.a>.25?0:3));if(k.x<-X-1.5){k.x=X+1+Math.random()*5}}c.alcas.forEach((a,i)=>{a.fase=.16*Math.sin(q*2.1+i*.6)+.05*Math.sin(q*5.3+i)})});
  c.nasce=[0,.5,0];c.guia=e=>{const q=c.toques.filter(q=>q.nome==='Sentar'),s=q[Math.floor(q.length/2)];return e==='trem'?{x:s.x,z:Z+.8}:{x:4.2,z:1.5}};c.vagao=true;return pronto(c,t);
}

export const metro={};
for(const n of [1,2])Object.assign(metro,{[`m${n}hall`]:()=>saguao(n),[`m${n}plat`]:()=>plataforma(n),[`m${n}trem`]:()=>vagao(n),[`m${n}wcm`]:()=>banheiro(n,false),[`m${n}wcf`]:()=>banheiro(n,true)});
