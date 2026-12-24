// A família do Makoto: pai, mãe e as duas irmãs, cada um pela sua folha de referência. São pessoas
// únicas, com cabelo, roupa e corpo só delas: ficam fora do povo que anda pela cidade.
import {shape} from '../laboratorio/modules/body.mjs';
import {smooth,mix,clamp} from '../laboratorio/core/math/math.mjs';
import {atelie,curva,semente} from '../corpo/atelie.mjs';
import {cranio,cranioF} from '../corpo/medidas.mjs';
import {FORMAS} from '../corpo/silhueta.mjs';
import {M} from '../nucleo/tintas.mjs';
import {compactar,peca} from './aparencia.mjs';
import {jeitoMakoto,fichaMakoto} from './makoto.mjs';
import {jeitoRachel,FICHA as fichaRachel} from './personagem.mjs';
import {mix3,TAU,vezes,naCabeca,noTronco,curta,longa,cabeleira,maduro,estreito,oculos,ao,deFora,costura,presa} from './costura.mjs';

// ================================================================ pai
// Preto da cabeça aos pés menos o jeans: camiseta lisa, óculos quadrados e o cabelo que nunca
// assenta. O cabelo é o do Makoto alguns centímetros mais curto e aberto na testa.
const PELE_PAI=[.990,.822,.715],CASTANHO=[.545,.330,.175];
const preto=k=>[mix(.056,.228,k),mix(.057,.238,k),mix(.070,.262,k)];
const cadeiasPai=()=>[curta('topo',[[0,1.60,-.02],[.01,1.665,-.03],[.01,1.705,-.06]]),curta('frenteE',[[.05,1.55,.15],[.085,1.47,.215],[.100,1.40,.232]]),curta('frenteD',[[-.05,1.55,.15],[-.085,1.47,.215],[-.100,1.40,.232]]),curta('tras',[[0,1.46,-.19],[0,1.34,-.235],[0,1.20,-.215]],.10)];
function cabecaPai(rig,partes){
  const cad=cadeiasPai(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranio,tom:preto,sorte:41}),{r,lado}=C,topo=C.mola('topo'),tras=C.mola('tras'),E=C.mola('frenteE'),D=C.mola('frenteD');
  C.touca(1.500,1.215);
  // nuca aparada em degraus
  for(let i=0;i<11;i++)C.mecha(mix(2.05,TAU-2.05,i/10)+.10*(r()-.5),1.33+.02*r(),1.140+.030*r(),.040,{k:[0,.35],f:.012,solta:.008+.016*r(),vira:.14*lado(),peso:tras});
  for(let i=0;i<13;i++)C.mecha(mix(1.90,TAU-1.90,i/12)+.10*(r()-.5),1.43+.02*r(),1.215+.040*r(),.052,{k:[0,.55],f:.022,solta:.016+.022*r(),vira:.20*lado(),peso:tras});
  for(let i=0;i<13;i++)C.mecha(mix(1.72,TAU-1.72,i/12)+.12*(r()-.5),1.54+.02*r(),1.320+.050*r(),.060,{k:[.02,.75],f:.034,solta:.026+.026*r(),vira:.26*lado(),peso:tras});
  // lados: costeleta curta e tufos por cima da orelha
  for(const s of [-1,1])for(const [g,y0,y1,w,f,so,v] of [[1.08,1.50,1.290,.026,.020,.004,.03],[1.20,1.51,1.315,.034,.028,.014,.10],[1.36,1.52,1.355,.042,.034,.028,.16],[1.54,1.52,1.345,.042,.036,.036,.22],[1.74,1.51,1.300,.042,.032,.036,.18],[1.92,1.47,1.240,.040,.024,.030,.14]])C.mecha(s*g+.03*(r()-.5),y0,y1+.02*(r()-.5),w,{k:[.02,.80],f,solta:so,vira:s*v,peso:tras});
  // alto: volume jogado para os lados a partir da risca
  for(let i=0;i<21;i++){const g=i*TAU/21+.16*r();if(Math.cos(g)<.70)C.mecha(g,1.640,1.430+.070*r(),.042,{k:[0,.70],f:.044,solta:.018+.018*r(),vira:.22*lado(),peso:topo})}
  for(let i=0;i<16;i++){const g=i*TAU/16+.24*r();if(Math.cos(g)<.80)C.mecha(g,1.648,1.500+.060*r(),.034,{k:[.08,1],f:.056,solta:.030+.020*r(),vira:.36*lado(),peso:topo})}
  // frente: os tufos se abrem no meio da testa, com pontas entre as sobrancelhas
  for(const [x,fim,y,w,t] of [[-.62,-.188,1.330,.034,-.016],[-.52,-.160,1.372,.048,-.020],[-.40,-.118,1.404,.050,-.024],[-.22,-.066,1.430,.038,-.026],[.20,.062,1.436,.038,.026],[.36,.112,1.408,.050,.026],[.52,.160,1.376,.048,.020],[.64,.190,1.326,.034,.016]])C.franja(x,fim,y,w,{k:.55,f:.028,arco:t,sobe:.016,peso:x<.05?D:E});
  for(const [x,fim,y,w,t] of [[-.58,-.198,1.352,.024,-.014],[-.44,-.142,1.372,.030,-.030],[-.26,-.036,1.366,.030,-.034],[.02,.004,1.452,.022,.004],[.24,.044,1.378,.030,.030],[.42,.136,1.380,.030,.028],[.60,.200,1.350,.024,.014]])C.franja(x,fim,y,w,{k:1,f:.046,arco:t,sobe:.026,peso:x<.05?D:E});
  // dois fios que sempre escapam no redemoinho
  for(const [x,z,dx,dz,h,w] of [[-.010,-.030,.080,.030,.046,.018],[.012,-.052,-.070,-.020,.034,.015]])a.tubo(curva([[x,1.645,z,w*.9,w*.6],[x+dx*.18,1.668+h*.70,z+dz*.2,w,w*.55],[x+dx*.62,1.670+h,z+dz*.7,w*.72,w*.40],[x+dx*1.05,1.658+h*.55,z+dz*1.1,.001,.001]],4),{lados:6,guia:[0,0,1],mat:M.cabelo,cor:(p,q)=>preto(mix(.05,.75,q[1])),peso:topo});
  oculos(a,shape('base-02'),{w:.070,h:.041,quad:6,cima:.0062,baixo:.0036});
  return compactar(a.pronta(),[peca.cabeca(maduro(partes.cabeca),PELE_PAI),peca.olhos(estreito(partes.olhos,shape('base-02'),.84),CASTANHO)]);
}
const FORMA_PAI={tronco:[[.52,.92,.94],[.64,.89,.92],[.74,.87,.90],[.82,.86,.90],[.92,.88,.92],[1.00,.91,.95],[1.08,.91,.94],[1.15,.86,.90],[1.22,.94,.96],[1.28,1,1]],membro:{thigh:[.90,.83,.82],shin:[.82,.82,.90],arm:[.82,.75,.75],forearm:[.76,.77,.92]},pe:.92};
function trajePai(rig,partes){
  const C=costura(rig,{modelo:'base-02',forma:FORMA_PAI,cadeias:cadeiasPai()}),CAMISA=[.150,.150,.166],JEANS=[.170,.245,.430],BRANCO=[.93,.93,.94],PRETO=[.125,.125,.140];
  C.calca({cor:v=>v[1]<.105?vezes(JEANS,1.35):JEANS,mat:M.pano,folga:.012,boca:.012,barra:.072,junta:.0085,joelho:.0065});
  for(const s of [-1,1]){
    C.costuraPerna(s,[[.46,.700,.018],[.80,.678,.019],[1.18,.632,.019]],.0036,vezes(JEANS,1.55),M.pano);// boca do bolso
    C.costuraPerna(s,[[1.55,.62,.016],[1.55,.45,.015],[1.55,.28,.019],[1.55,.12,.027]],.0030,vezes(JEANS,.72),M.pano);
    C.bolso(s,2.30,3.02,.560,.668,.012,.020,vezes(JEANS,1.18),M.pano);
  }
  C.a.tubo([[...C.frente(0,.690,.018),.0036],[...C.frente(.006,.640,.018),.0036],[...C.frente(0,.606,.016),.0030]],{lados:5,mat:M.pano,cor:vezes(JEANS,.70),peso:'pelvis'});
  C.blusa({cor:CAMISA,barra:v=>.640+.010*Math.cos(v[0]*9),punho:.176,tronco:(x,y)=>.027+.012*Math.exp(-(((y-.68)/.05)**2))+.008*smooth(1.0,.84,y),braco:s=>.018+.026*smooth(.02,.20,s),dobra:1.15});
  C.afinar();
  C.gola([[1.106,.142],[1.122,.136],[1.138,.126],[1.136,.114]],vezes(CAMISA,1.35));
  C.tenis({alto:.142,f:.008,s:.006,cortes:[[v=>.030-v[1],BRANCO],[[v=>v[1]-.030,v=>Math.min(v[2]-.150,.062-v[1])],vezes(PRETO,1.5)],[[v=>v[1]-.030,v=>-Math.min(v[2]-.150,.062-v[1])],PRETO]]});C.cadarco([.30,.30,.33],{n:5});
  return C.pronta(partes,PELE_PAI,(x,y,z)=>C.naManga(x,y)&&ao(x,y)>.158||y>1.06||z>.02&&Math.abs(x)<.10&&y>1.03);
}

// ================================================================ mãe
// Cabelo liso até o quadril, olhos verdes que ficam dourados embaixo e a roupa de quem não para:
// gola alta preta, jaqueta curta aberta com branco e amarelo, calça cargo e tênis grosso.
const PELE_MAE=[1,.850,.765],VERDE=[.250,.600,.205],AMARELO=[1,.790,.130],BRANCO=[.935,.935,.955];
const irisVerde=(u,v)=>mix3(AMARELO,VERDE,smooth(.24,.50,v));
const chocolate=k=>[mix(.072,.262,k),mix(.050,.178,k),mix(.056,.176,k)];
const ANG=[-104,-76,-50,-25,0,25,50,76,104].map(g=>g*Math.PI/180);
const LISO=[[1.45,.206,.205,0],[1.28,.256,.246,-.010],[1.08,.272,.262,-.022],[.90,.276,.266,-.030],[.73,.268,.256,-.034],[.57,.244,.230,-.032]];
const naJuba=(g,i,k=1)=>{const [y,x,b,z]=LISO[i],lado=Math.abs(Math.sin(g));return [Math.sin(g)*x*k,y+.05*lado*smooth(1.2,.6,y),z-Math.cos(g)*b*k-.045*lado*smooth(1.35,1.05,y)]};
const bracos=[-1,1].map(s=>{const l=s<0?'R':'L';return {o:'arm'+l,p:[s*.215,1.0,0],o2:'forearm'+l,p2:[s*.30,.79,0],r:.065,tras:true}});
const cadeiasMae=()=>[
  ...ANG.map((g,i)=>longa('juba'+i,LISO.map((_,k)=>naJuba(g,k)),{leve:true,raio:.045,peso:2.1,bate:[naCabeca,...noTronco,...bracos]})),
  ...[-1,1].map(s=>longa('lado'+s,[[s*.196,1.42,.095],[s*.216,1.26,.118],[s*.212,1.10,.136],[s*.198,.96,.142],[s*.186,.84,.136]],{raio:.026})),
  curta('franja',[[0,1.56,.17],[0,1.44,.225],[0,1.34,.235]])];
function cabecaMae(rig,partes){
  const cad=cadeiasMae(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranioF,tom:chocolate,sorte:23}),{r,lado}=C;
  const juba=(g,s)=>{let i=0;while(i<7&&g>ANG[i+1])i++;const f=clamp((g-ANG[i])/(ANG[i+1]-ANG[i]),0,1);return [...a.naMola(cad[i],s).map(([o,w])=>[o,w*(1-f)]),...a.naMola(cad[i+1],s).map(([o,w])=>[o,w*f])]};
  C.touca(1.472,1.200,{k:.08});
  // por dentro, mechas largas e escuras que nascem atrás; por fora, fios que saem da risca, passam
  // pela cabeça e só acabam no quadril, com pontas em alturas diferentes
  const desce=(g,k,larg,fim,k0,k1,sol,risca)=>{
    const d=.05*(r()-.5),n=LISO.length,s=Math.sin(g),c=-Math.cos(g),L=[];
    if(risca)for(const t of [.05,.36,.72,1.08,1.44])L.push(C.cupula(Math.atan2(s,c),t,risca));
    const topo=L.length;LISO.forEach((_,i)=>{if(risca&&!i)return;const u=i/(n-1),p=naJuba(clamp(g+d*u,-1.9,1.9),i,mix(risca?1.02:1,k,smooth(0,.4,u)));L.push([p[0]*(1+sol*u*u),p[1]+fim*smooth(.35,1,u),p[2]-sol*.5*u*u*Math.cos(g)])});
    const u0=(topo-1)/(L.length-1);C.fio(L,larg,{k:[k0,k1],chata:.50,guia:[Math.cos(g),0,Math.sin(g)],forma:risca?[.40,.80,.98,1.04,1.08,1.08,1.04,.96,.80,.50,.02]:[.45,.92,1.06,1.08,1.02,.92,.72,.40,.02],passos:3,peso:(v,q)=>{const t=clamp((q[1]-u0)/(1-u0),-1,1);return t<0?'head':juba(g,clamp(t*1.02,0,1))}})};
  for(let i=0;i<15;i++)desce(mix(-1.72,1.72,i/14),.86,.066,-.02+.05*r(),0,.30,0);
  for(let i=0;i<17;i++)desce(mix(-1.80,1.80,i/16)+.04*(r()-.5),.99+.04*r(),.046+.010*r(),-.05+.13*r(),.04,.60,.05*r(),.026);
  for(let i=0;i<24;i++)desce(mix(-2.06,2.06,i/23)+.05*(r()-.5),1.05+.05*r(),.030+.010*r(),-.02+.18*r(),.14,1,.10*r(),.040);
  for(let i=0;i<10;i++){const g=mix(-2.30,2.30,i/9)+Math.PI;const f=.034+.010*r(),y=Math.PI/2+mix(.2,.75,r());C.fio([.04,.40,.80,1.20,y].map(t=>C.cupula(g+.06*t*lado(),t,f)),.036,{k:[.05,.60],guia:[Math.cos(g),0,-Math.sin(g)],passos:3})}
  // franja repicada que cai entre os olhos
  const F=C.mola('franja');
  for(const [x,fim,y,w,t] of [[-1.05,-.206,1.255,.034,-.006],[-.80,-.168,1.335,.040,-.010],[-.52,-.110,1.368,.044,-.012],[-.20,-.052,1.350,.040,-.010],[.12,.018,1.325,.034,.012],[.42,.082,1.372,.044,.014],[.72,.140,1.356,.042,.012],[1.05,.206,1.255,.034,.006]])C.testa(x,fim,y,w,{k:.55,f:.026,arco:t,peso:F});
  for(const [x,fim,y,w,t] of [[-1.10,-.228,1.285,.022,-.010],[-.66,-.142,1.318,.026,.012],[-.34,-.082,1.330,.026,-.016],[-.02,-.014,1.300,.026,-.018],[.24,.048,1.336,.024,.014],[.58,.116,1.336,.028,-.010],[.90,.182,1.312,.026,.014],[1.12,.230,1.275,.022,.010]])C.testa(x,fim,y,w,{k:1,f:.042,arco:t,peso:F});
  // mechas da frente, dos dois lados do rosto até o peito
  for(const s of [-1,1]){const m=C.mola('lado'+s,1);for(let i=0;i<5;i++){const d=i-2,k=1-.10*r();C.fio([[s*(.176+.004*d),1.50,.082+.018*d],[s*(.206+.006*d),1.36,.086+.022*d],[s*(.214+.008*d),1.22,.118+.014*d],[s*(.208+.010*d),1.06,.136+.008*d],[s*(.196+.012*d),.93,.138],[s*(.184+.016*d),.84-.05*k+.05*Math.sin(i*4),.132]],i%2?.026:.020,{k:[.10,i%2?.85:.5],chata:.6,peso:m,passos:4})}
    // pontas soltas que abrem para fora na altura do queixo
    for(const [y,l] of [[1.33,.05],[1.24,.065]])C.fio([[s*.205,y+.10,.04],[s*.232,y+.03,.045],[s*(.240+l*.6),y-.03,.05],[s*(.238+l*1.4),y-.075,.045]],.013,{k:[.2,.9],peso:'head',passos:3,lados:5})}
  return compactar(a.pronta(),[peca.cabeca(maduro(partes.cabeca,{fino:.07,desce:.008}),PELE_MAE),peca.olhos(estreito(partes.olhos,shape('base-01'),.86),irisVerde)]);
}
const FORMA_MAE={...FORMAS.cheia,tronco:FORMAS.cheia.tronco.map(([y,x,z])=>[y,x+.05*smooth(.80,.70,y),z+.02*smooth(.80,.70,y)]),membro:{...FORMAS.cheia.membro,thigh:[.98,.87,.80]},busto:.030};
function trajeMae(rig,partes){
  const C=costura(rig,{modelo:'base-01',forma:FORMA_MAE,cadeias:cadeiasMae()}),{a,peso}=C,PRETO=[.128,.124,.145],CALCA=[.140,.134,.150],cinza=[.42,.42,.48],BR=BRANCO,AM=[1,.800,.110];
  C.regata({cor:PRETO,barra:.752,folga:.010});
  a.aneis([[1.092,.096],[1.102,.102],[1.130,.101],[1.156,.100],[1.162,.092]],{lados:26,fecha:false,aberta:true,mat:M.preto,cor:vezes(PRETO,1.15),peso:[['neck',.75],['chest',.25]],fn:(q,g)=>[q[0],q[1]-.012*Math.cos(g),q[2]+.004]});
  C.calca({cor:CALCA,folga:.013,boca:.013,joelho:.007,junta:.0095});
  for(const s of [-1,1]){
    C.bolso(s,.95,2.10,.430,.560,.010,.046,vezes(CALCA,1.20));C.bolso(s,.90,2.15,.535,.578,.012,.055,vezes(CALCA,1.45));
    C.bolso(s,1.02,1.28,.515,.566,.050,.061,AM,M.pano);
    C.costuraPerna(s,[[.50,.748,.020],[.80,.706,.021],[1.10,.655,.021]],.0038,vezes(CALCA,1.7));
  }
  // jaqueta curta e aberta: preta, com o painel branco da frente e a faixa branca que desce pela manga
  const abre=y=>.066+.030*smooth(1.0,1.10,y),lado=v=>Math.abs(v[0]),faixa=v=>C.naManga(v[0],v[1])?Math.min(deFora(v[0],v[1]),.030-Math.abs(v[2]+.004),.235-ao(v[0],v[1]),ao(v[0],v[1])-.020,1):-1;
  const painel=v=>C.naManga(v[0],v[1])?-1:Math.min(v[2]-.02,.128-lado(v)-.35*Math.max(0,v[1]-.94),1.010-v[1]);
  const ziper=v=>v[2]>0&&!C.naManga(v[0],v[1])?.0080-(lado(v)-abre(v[1])):-1;
  const baixo=v=>{const s=ao(v[0],v[1]);return C.naManga(v[0],v[1])?Math.min(s-.262,.322-s,v[2]+.010+(s-.262)*.6):-1};
  C.afinar();
  C.blusa({barra:v=>.800-.012*Math.cos(v[0]*8),punho:.352,abre,gola:1.105,tronco:(x,y)=>.030+.010*Math.exp(-(((y-.82)/.03)**2)),braco:s=>.024+.012*Math.exp(-(((s-.13)/.07)**2))+.016*Math.exp(-(((s-.30)/.035)**2)),dobra:1.2,
    cortes:[[[faixa],BR],[[v=>-faixa(v),ziper],cinza],[[v=>-faixa(v),v=>-ziper(v),painel],BR],[[v=>-faixa(v),v=>-ziper(v),v=>-painel(v),baixo],BR],[[v=>-faixa(v),v=>-ziper(v),v=>-painel(v),v=>-baixo(v)],PRETO]]});
  C.afinar();
  for(const s of [-1,1]){const l=s<0?'R':'L';
    a.tubo([[s*.338,.690,.010,.046,.043],[s*.334,.697,.010,.052,.049],[s*.329,.716,.007,.053,.050],[s*.326,.724,.006,.046,.044]],{lados:14,guia:[1,0,0],mat:M.pano,cor:vezes(PRETO,1.25),peso:'forearm'+l});
    // amarelo: contorno do painel, etiqueta no braço e risco no antebraço
    C.linha([[s*.140,1.012,.036],[s*.112,1.010,.040],[s*.086,1.018,.040]],.0052,AM);
    C.fitaBraco(s,[[.085,.0305],[.110,.0325],[.140,.0345]],.0165,AM);C.fitaBraco(s,[[.018,.026,.032],[.10,.031,.032],[.235,.030,.032]],.0040,AM);C.fitaBraco(s,[[.262,.034,.010],[.285,.038,.016],[.322,.034,.022]],.0046,AM);
  }
  // gola em pé, aberta, com forro branco e debrum amarelo
  const golao=(u,v,c)=>{const g=mix(.66,TAU-.66,u),k=1-.35*smooth(.55,1,Math.cos(g)),R=mix(.128,.172,v)-(c?.007:0),y=mix(1.066,1.182*k+1.10*(1-k),v);return [Math.sin(g)*R*1.04,y,Math.cos(g)*R*.96+.002]};
  a.folha(30,4,golao,{mat:M.pano,cor:(v,q)=>Math.hypot(v[0],v[2])<mix(.128,.172,q[1])*.985?BR:PRETO,peso:[['chest',.75],['neck',.25]]});
  {const L=[];for(let i=0;i<=30;i++)L.push([...golao(i/30,1,0),.0050]);a.tubo(L,{lados:5,mat:M.pano,cor:AM,peso:[['chest',.75],['neck',.25]]})}
  C.cinto(.742,.034,[.115,.110,.130],{fivela:{cor:[.72,.73,.78],pino:AM,tam:[.034,.024]}});
  C.tenis({alto:.150,f:.012,s:.012,cortes:[[v=>.034-v[1],BR],[[v=>v[1]-.034,v=>Math.min(.078-v[1]+(v[2]-.05)*.10,.19-v[2],v[2]+.06)],BR],[[v=>v[1]-.034,v=>-Math.min(.078-v[1]+(v[2]-.05)*.10,.19-v[2],v[2]+.06),v=>-.055-v[2]],AM],[[v=>v[1]-.034,v=>-Math.min(.078-v[1]+(v[2]-.05)*.10,.19-v[2],v[2]+.06),v=>v[2]+.055],PRETO]]});C.cadarco(AM,{n:4});
  return C.pronta(partes,PELE_MAE,(x,y)=>y>1.10||Math.abs(x)>.27&&y<.712);
}

// ================================================================ as duas irmãs
// A mais velha tem 20 anos e a mais nova tem 17 (na folha de referência as idades estavam trocadas).
// Corpo comum, de linhas retas (FORMAS.menina), e roupa de ficar em casa bem fechada. O que faz cada uma
// ser ela mesma é o cabelo, as cores, os acessórios e o jeito.
const PELE_IRMA=[1,.858,.778],DOURADO=[.930,.640,.160];

// ---- mais velha: rabo de cavalo alto e bagunçado, presilha em X, fone no pescoço, jaqueta branca
// com faixa preta na manga, blusa verde, saia de pregas por cima da calça boca de sino.
const noite=k=>[mix(.054,.205,k),mix(.052,.200,k),mix(.070,.240,k)];
const cadeiasVelha=()=>[
  longa('rabo',[[0,1.610,-.190],[0,1.650,-.285],[0,1.520,-.372],[0,1.330,-.392],[0,1.150,-.372],[0,1.000,-.345]],{firmeza:6.6,solta:3.4,raio:.05,peso:1.7}),
  ...[-1,1].map(s=>longa('lado'+s,[[s*.196,1.42,.095],[s*.214,1.27,.118],[s*.210,1.13,.132],[s*.198,1.01,.136]],{raio:.022})),
  curta('franja',[[0,1.56,.17],[0,1.44,.225],[0,1.34,.235]])];
function cabecaVelha(rig,partes){
  const cad=cadeiasVelha(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranioF,tom:noite,sorte:61}),{r,lado}=C,rabo=C.mola('rabo',1),NO=[0,1.606,-.200];
  C.touca(1.474,1.205,{k:.05});presa(C,a,noite,NO);
  // rabo de cavalo: sobe do elástico, cai pelas costas e termina em pontas desencontradas
  for(let i=0;i<22;i++){
    const g=i*TAU/22+.2*r(),q=.35+.65*(i%3)/2,x=Math.sin(g)*q,z=Math.cos(g)*q,fim=.12*r(),ab=.8+.5*r();
    C.fio([[x*.022,1.608+z*.014,-.196],[x*.052,1.668+z*.034,-.268-.02*q],[x*.082*ab,1.585+z*.030,-.352+z*.030],[x*.094*ab,1.420,-.390+z*.056],[x*.092*ab+.02*lado()*r(),1.250,-.388+z*.054],[x*.078*ab+.03*lado()*r(),1.110+fim*.5,-.366+z*.046],[x*.070*ab+.045*lado()*r(),.985+fim,-.340+z*.040]],.036-.010*(i%2),{k:[i%2?.10:.02,i%2?1:.55],chata:.55,peso:rabo,passos:3,lados:6});
  }
  for(let i=0;i<7;i++){const g=mix(-1.2,1.2,i/6);C.fio([[Math.sin(g)*.03,1.620,-.205],[Math.sin(g)*.085,1.700+.02*r(),-.235],[Math.sin(g)*.150,1.690-.03*Math.abs(g),-.290],[Math.sin(g)*.190,1.620-.05*Math.abs(g),-.330]],.014,{k:[.2,.9],peso:rabo,passos:3,lados:5})}
  a.aneis([[-.016,.040],[-.008,.050],[.008,.050],[.016,.040]],{lados:12,mat:M.pano,cor:[.90,.90,.94],peso:'head',fn:q=>[q[0],1.606+q[2]*.86+q[1]*.45,-.206-q[1]*.90+q[2]*.45]});
  // franja repicada, mechas compridas na frente da orelha e fios soltos na nuca
  const F=C.mola('franja');
  for(const [x,fim,y,w,t] of [[-1.05,-.206,1.262,.032,-.006],[-.80,-.166,1.340,.040,-.010],[-.52,-.112,1.374,.044,-.012],[-.22,-.054,1.360,.042,-.010],[.10,.010,1.340,.036,.010],[.40,.074,1.374,.044,.014],[.70,.134,1.366,.042,.012],[1.05,.206,1.262,.032,.006]])C.testa(x,fim,y,w,{k:.55,f:.026,arco:t,peso:F});
  for(const [x,fim,y,w,t] of [[-1.10,-.226,1.300,.022,-.010],[-.66,-.146,1.336,.026,.012],[-.36,-.092,1.330,.026,-.016],[-.06,-.022,1.312,.026,-.018],[.24,.044,1.346,.024,.014],[.56,.108,1.336,.028,-.010],[.88,.176,1.322,.026,.014],[1.12,.230,1.292,.022,.010]])C.testa(x,fim,y,w,{k:1,f:.043,arco:t,peso:F});
  for(const s of [-1,1]){const m=C.mola('lado'+s,1);for(let i=0;i<5;i++){const d=i-2;C.fio([[s*(.176+.004*d),1.50,.078+.018*d],[s*(.206+.006*d),1.37,.088+.022*d],[s*(.212+.008*d),1.25,.114+.014*d],[s*(.206+.010*d),1.12,.130+.008*d],[s*(.196+.014*d),1.03+.05*Math.sin(i*4),.132]],i%2?.024:.019,{k:[.10,i%2?.9:.5],chata:.6,peso:m})}}
  for(let i=0;i<9;i++)C.mecha(Math.PI+mix(-.95,.95,i/8),1.27,1.075+.05*r(),.022,{k:[.05,.6],f:.012,solta:.022,vira:.18*lado(),nuca:.35});
  // presilha dourada em X
  {const [x,y,z]=C.em(.80,1.500,.066);for(const [dx,dy] of [[.052,.038],[-.044,.046]])a.tubo([[x-dx*.72,y-dy,z+dx*.70,.0068],[x+dx*.72,y+dy,z-dx*.70,.0068]],{lados:6,mat:M.metal,cor:[1,.760,.300],peso:'head'})}
  return compactar(a.pronta(),[peca.cabeca(partes.cabeca,PELE_IRMA),peca.olhos(estreito(partes.olhos,shape('base-01'),.94),irisVerde)]);
}
function trajeVelha(rig,partes){
  const C=costura(rig,{modelo:'base-01',forma:FORMAS.menina,cadeias:cadeiasVelha()}),{a,peso,T}=C,VERDEB=[.245,.440,.200],BR=[.930,.925,.960],PRETO=[.125,.122,.142],SAIA=[.135,.132,.152],LUZ=[.36,1,.42];
  C.regata({cor:VERDEB,mat:M.pano,barra:.745,folga:.014,gola:1.112});C.gola([[1.082,.112],[1.098,.116],[1.120,.110],[1.124,.098]],vezes(VERDEB,.80),{frente:.014});
  C.calca({cor:[.140,.138,.156],folga:.010,barra:.062,boca:y=>.044*smooth(.42,.10,y),joelho:.004,junta:.0032});
  C.afinar();
  // saia curta por cima da calça
  T.pano({de:.775,ate:.560,abre:.075,pregas:18,cor:(v,q)=>vezes(SAIA,1+.22*Math.cos(q[0]*TAU*18)),mat:M.pano,folga:.022,lados:72,anel:5});
  const abre=y=>.074+.030*smooth(1.0,1.10,y),lado=v=>Math.abs(v[0]),faixa=v=>C.naManga(v[0],v[1])?Math.min(deFora(v[0],v[1]),.021-Math.abs(v[2]+.004)):Math.min(.021-Math.abs(v[2]+.004),lado(v)-.12,v[1]-1.0);
  const bloco=v=>C.naManga(v[0],v[1])?-1:Math.min(v[2]-.0,.150-lado(v),.770-v[1],v[1]-.712),ziper=v=>v[2]>0&&!C.naManga(v[0],v[1])?.0085-(lado(v)-abre(v[1])):-1;
  C.blusa({barra:v=>.690+.006*Math.cos(v[0]*9),punho:.352,abre,gola:1.098,tronco:(x,y)=>.036+.012*Math.exp(-(((y-.715)/.03)**2)),braco:s=>.027+.014*Math.exp(-(((s-.14)/.08)**2))+.018*Math.exp(-(((s-.30)/.036)**2)),dobra:1.3,
    cortes:[[[faixa],PRETO],[[v=>-faixa(v),bloco],PRETO],[[v=>-faixa(v),v=>-bloco(v),ziper],[.60,.60,.68]],[[v=>-faixa(v),v=>-bloco(v),v=>-ziper(v)],BR]]});
  C.afinar();
  for(const s of [-1,1]){const l=s<0?'R':'L';a.tubo([[s*.339,.688,.010,.048,.045],[s*.334,.696,.010,.055,.052],[s*.329,.716,.007,.056,.053],[s*.326,.724,.006,.048,.046]],{lados:14,guia:[1,0,0],mat:M.pano,cor:vezes(BR,.90),peso:'forearm'+l});}
  C.capuz({cor:BR,dentro:vezes(BR,.86),abre:.80});
  // fones no pescoço: arco por trás e uma concha de cada lado, com o anel de luz verde
  {const L=[];for(let i=0;i<=16;i++){const g=mix(.86,TAU-.86,i/16),t=Math.cos(g);L.push([Math.sin(g)*.150,1.142+.020*(1-Math.abs(t)),t*.150+.010,.014,.010])}a.tubo(L,{lados:6,guia:[0,1,0],mat:M.couro,cor:[.13,.13,.15],peso:[['chest',.8],['neck',.2]]})}
  for(const s of [-1,1]){
    const o=[s*.112,1.098,.150],ex=[s*.80,.05,.60],l=Math.hypot(...ex),e=ex.map(v=>v/l),u=[-e[2]*s,0,e[0]*s],h=Math.hypot(...u),U=u.map(v=>v/h),V=[e[1]*U[2]-e[2]*U[1],e[2]*U[0]-e[0]*U[2],e[0]*U[1]-e[1]*U[0]];
    const disco=(L,cor,mat)=>a.aneis(L,{lados:18,mat,cor,peso:[['chest',.8],['neck',.2]],fn:q=>[0,1,2].map(i=>o[i]+e[i]*q[1]+U[i]*q[0]+V[i]*q[2])});
    disco([[-.034,.030],[-.030,.050],[-.010,.054],[-.004,.048]],[.10,.10,.115],M.couro);disco([[-.006,.046],[.004,.050],[.014,.046],[.018,.036]],[.60,.62,.68],M.metal);disco([[.014,.040],[.022,.034],[.024,.004]],[.105,.105,.12],M.couro);
    const anel=[];for(let i=0;i<=18;i++){const g=i/18*TAU;anel.push([...[0,1,2].map(j=>o[j]+e[j]*.023+U[j]*Math.sin(g)*.027+V[j]*Math.cos(g)*.027),.0036])}a.tubo(anel,{lados:4,mat:M.neon,cor:LUZ,peso:[['chest',.8],['neck',.2]]});
  }
  C.tenis({alto:.140,f:.012,s:.012,cortes:[[v=>.034-v[1],BR],[[v=>v[1]-.034,v=>Math.min(.066-v[1],v[2]-.12)],BR],[[v=>v[1]-.034,v=>-Math.min(.066-v[1],v[2]-.12),v=>-.040-v[2]],VERDEB],[[v=>v[1]-.034,v=>-Math.min(.066-v[1],v[2]-.12),v=>v[2]+.040],PRETO]]});C.cadarco(BR,{n:4});
  return C.pronta(partes,PELE_IRMA,(x,y)=>y>1.09||Math.abs(x)>.27&&y<.712);
}

// ---- mais nova: rabo de cavalo curto com argola dourada, óculos de meio aro, olhos cor de âmbar,
// blusa de gola alta, jaqueta com capuz de forro branco, saia de pregas no joelho e tênis de cano alto.
const castanho=k=>[mix(.088,.310,k),mix(.060,.208,k),mix(.062,.190,k)],AMBAR=[.900,.480,.090];
const NOVA_NO=[.078,1.584,-.186];
const cadeiasNova=()=>[
  longa('rabo',[NOVA_NO,[.128,1.640,-.262],[.166,1.540,-.332],[.178,1.400,-.342],[.172,1.270,-.322]],{firmeza:7.4,solta:4.4,raio:.045,peso:1.3,inercia:.17}),
  ...[-1,1].map(s=>longa('lado'+s,[[s*.196,1.42,.095],[s*.212,1.29,.116],[s*.206,1.17,.126]],{raio:.020,firmeza:7.4})),
  curta('franja',[[0,1.56,.17],[0,1.44,.225],[0,1.35,.235]])];
function cabecaNova(rig,partes){
  const cad=cadeiasNova(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranioF,tom:castanho,sorte:77}),{r,lado}=C,rabo=C.mola('rabo',1),N=NOVA_NO;
  C.touca(1.474,1.215,{k:.08});presa(C,a,castanho,N,{f:.024,n:28,larg:.036});
  for(let i=0;i<24;i++){
    const g=i*TAU/24+.2*r(),q=.35+.65*(i%3)/2,x=Math.sin(g)*q,z=Math.cos(g)*q,fim=.13*r(),ab=.9+.5*r();
    C.fio([[N[0]+x*.018,N[1]+.006+z*.012,N[2]-.006],[N[0]+.044+x*.050,N[1]+.062+z*.030,N[2]-.070],[N[0]+.080+x*.092*ab,N[1]-.020+z*.034,N[2]-.140+z*.044],[N[0]+.098+x*.112*ab,N[1]-.150,N[2]-.156+z*.070],[N[0]+.096+x*.120*ab,N[1]-.270+fim*.6,N[2]-.140+z*.076],[N[0]+.092+x*.140*ab,N[1]-.360+fim,N[2]-.120+z*.086]],.036-.010*(i%2),{k:[i%2?.12:.03,i%2?1:.6],chata:.55,peso:rabo,passos:3,lados:6});
  }
  a.aneis([[-.020,.036],[-.012,.048],[.012,.048],[.020,.036]],{lados:14,mat:M.metal,cor:DOURADO,peso:'head',fn:q=>[N[0]+.008+q[0]*.86+q[1]*.46,N[1]+.006+q[2]*.80+q[1]*.52,N[2]-.010-q[1]*.72+q[2]*.50-q[0]*.30]});
  const F=C.mola('franja');
  for(const [x,fim,y,w,t] of [[-1.05,-.206,1.270,.032,-.006],[-.80,-.170,1.356,.040,-.010],[-.52,-.118,1.392,.044,-.012],[-.24,-.062,1.384,.042,-.010],[.06,.000,1.372,.036,.010],[.36,.064,1.390,.044,.014],[.66,.126,1.388,.042,.012],[1.05,.206,1.270,.032,.006]])C.testa(x,fim,y,w,{k:.6,f:.026,arco:t,peso:F});
  for(const [x,fim,y,w,t] of [[-1.10,-.226,1.310,.022,-.010],[-.66,-.150,1.362,.026,.012],[-.38,-.098,1.366,.026,-.014],[-.08,-.030,1.352,.025,-.016],[.20,.036,1.366,.024,.012],[.52,.100,1.366,.027,-.010],[.86,.176,1.344,.026,.014],[1.12,.230,1.300,.022,.010]])C.testa(x,fim,y,w,{k:1,f:.043,arco:t,peso:F});
  for(const s of [-1,1]){const m=C.mola('lado'+s,1);for(let i=0;i<5;i++){const d=i-2;C.fio([[s*(.176+.004*d),1.50,.078+.018*d],[s*(.206+.006*d),1.38,.088+.020*d],[s*(.210+.008*d),1.27,.110+.012*d],[s*(.202+.012*d),1.165+.035*Math.sin(i*4),.120]],i%2?.024:.019,{k:[.12,i%2?.95:.55],chata:.6,peso:m})}}
  for(let i=0;i<10;i++)C.mecha(Math.PI+mix(-1.05,1.05,i/9),1.27,1.105+.045*r(),.022,{k:[.05,.7],f:.012,solta:.026,vira:.20*lado(),nuca:.35});
  oculos(a,shape('base-01'),{w:.074,h:.044,quad:3.2,cima:0,baixo:.0046,desce:.010,cor:[.12,.11,.13]});
  return compactar(a.pronta(),[peca.cabeca(partes.cabeca,PELE_IRMA),peca.olhos(partes.olhos,AMBAR)]);
}
function trajeNova(rig,partes){
  const C=costura(rig,{modelo:'base-01',forma:FORMAS.menina,cadeias:cadeiasNova()}),{a,T}=C,PRETO=[.140,.134,.152],SAIA=[.150,.142,.160],BR=[.930,.925,.950];
  C.regata({cor:PRETO,barra:.745,folga:.012});
  a.aneis([[1.092,.096],[1.102,.102],[1.130,.101],[1.158,.100],[1.164,.092]],{lados:26,fecha:false,aberta:true,mat:M.preto,cor:vezes(PRETO,1.15),peso:[['neck',.75],['chest',.25]],fn:(q,g)=>[q[0],q[1]-.012*Math.cos(g),q[2]+.004]});
  C.calca({cor:[.130,.122,.142],folga:.004,boca:0,joelho:0,junta:0,barra:.542});// só o short por baixo da saia
  C.afinar();
  // os dois triângulos do peito: um cinza, um dourado
  for(const [s,cor] of [[-1,[.55,.55,.60]],[1,DOURADO]]){const q=(x,y)=>[...C.frente(s*x,y,.020),.0044];a.tubo([q(.020,.992),q(.052,.992),q(.038,1.014),q(.020,.992)],{lados:4,mat:M.pano,cor,peso:v=>C.peso(v)})}
  T.pano({de:.775,ate:.375,abre:.104,pregas:16,cor:(v,q)=>q[1]>.84&&q[1]<.915?DOURADO:vezes(SAIA,1+.20*Math.cos(q[0]*TAU*16)),mat:M.pano,folga:.020,lados:80,anel:24,colo:[.60,.71,.88,.60]});
  const abre=y=>.078+.030*smooth(1.0,1.10,y),risco=v=>C.naManga(v[0],v[1])?Math.min(deFora(v[0],v[1]),.0105-Math.abs(v[2]+.004)):-1,borda=v=>v[2]>0&&!C.naManga(v[0],v[1])?Math.abs(v[0])-abre(v[1]):9;
  C.blusa({barra:v=>.730+.006*Math.cos(v[0]*9),punho:.350,abre,gola:1.098,tronco:(x,y)=>.034+.014*Math.exp(-(((y-.755)/.03)**2)),braco:s=>.028+.014*Math.exp(-(((s-.14)/.08)**2))+.022*Math.exp(-(((s-.29)/.040)**2)),dobra:1.35,cortes:[[[risco],DOURADO],[[v=>-risco(v),v=>.0135-borda(v)],BR],[[v=>-risco(v),v=>borda(v)-.0135,v=>.0255-borda(v)],DOURADO],[[v=>-risco(v),v=>borda(v)-.0255],PRETO]]});
  C.afinar();
  for(const s of [-1,1]){const l=s<0?'R':'L';a.tubo([[s*.342,.676,.011,.047,.044],[s*.335,.692,.010,.054,.051],[s*.329,.714,.007,.056,.053],[s*.326,.724,.006,.048,.046]],{lados:14,guia:[1,0,0],mat:M.pano,cor:vezes(PRETO,1.35),peso:'forearm'+l});}
  C.capuz({cor:PRETO,dentro:BR,borda:DOURADO,abre:.80});
  C.cinto(.748,.032,[.120,.114,.132],{f:.030,fivela:{cor:[.80,.80,.86],pino:DOURADO,tam:[.028,.021]}});
  // tênis de cano alto, grosso, com tira dourada
  C.tenis({alto:.205,f:.014,s:.014,cano:.022,cortes:[[v=>.036-v[1],BR],[[v=>v[1]-.036,v=>Math.min(.074-v[1]+(.10-v[2])*.10,.20-v[2])],BR],[[v=>v[1]-.036,v=>-Math.min(.074-v[1]+(.10-v[2])*.10,.20-v[2]),v=>.0095-Math.abs(v[1]-.172)],DOURADO],[[v=>v[1]-.036,v=>-Math.min(.074-v[1]+(.10-v[2])*.10,.20-v[2]),v=>Math.abs(v[1]-.172)-.0095],PRETO]]});C.cadarco(DOURADO,{n:4});
  return C.pronta(partes,PELE_IRMA,(x,y)=>y>1.10||Math.abs(x)>.27&&y<.706||Math.abs(x)<.27&&y>.150&&y<(Math.abs(x)<.030?.505:.572));
}

export const FAMILIA={
  pai:{nome:'Pai',modelo:'base-02',homem:1,k:1.005,cadeias:cadeiasPai,cabeca:cabecaPai,traje:trajePai,jeito:{...jeitoMakoto,largura:1.20,semente:4.4},ficha:{...fichaMakoto,corpo:76}},
  mae:{nome:'Mãe',modelo:'base-01',homem:0,k:.99,cadeias:cadeiasMae,cabeca:cabecaMae,traje:trajeMae,jeito:{...jeitoRachel,semente:3.3},ficha:fichaRachel},
  velha:{nome:'Irmã mais velha',modelo:'base-01',homem:0,k:.967,cadeias:cadeiasVelha,cabeca:cabecaVelha,traje:trajeVelha,jeito:{...jeitoRachel,rebola:.50,largura:.85,semente:5.1},ficha:fichaRachel},
  nova:{nome:'Irmã mais nova',modelo:'base-01',homem:0,k:.875,cadeias:cadeiasNova,cabeca:cabecaNova,traje:trajeNova,jeito:{...jeitoRachel,rebola:.50,largura:.80,semente:6.7},ficha:fichaRachel}
};
