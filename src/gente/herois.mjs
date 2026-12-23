// Os três da A.E.G.I.S.: Crane, Reika Seo-jin e Kasumi Rei, cada um pela sua folha de referência.
// Adultos de corpo comum e traje de combate bem fechado. As armas ficam em gente/armas.mjs.
import {shape} from '../laboratorio/modules/body.mjs';
import {smooth,mix,clamp} from '../laboratorio/core/math/math.mjs';
import {atelie,curva} from '../corpo/atelie.mjs';
import {cranio,cranioF,amostra} from '../corpo/medidas.mjs';
import {FORMAS} from '../corpo/silhueta.mjs';
import {M} from '../nucleo/tintas.mjs';
import {compactar,peca} from './aparencia.mjs';
import {jeitoMakoto,fichaMakoto} from './makoto.mjs';
import {jeitoRachel,FICHA as fichaRachel} from './personagem.mjs';
import {mix3,TAU,vezes,curta,longa,cabeleira,maduro,estreito,ao,deFora,costura,presa,aba} from './costura.mjs';

const PRATA=[.76,.77,.82],BRANCO=[.93,.93,.96];
// íris com um anel claro no meio e a borda escura: dá o olho de tecnologia das folhas
const irisAnel=(escuro,claro,anel)=>(u,v)=>{const k=Math.hypot((u-.5)*2.4,(v-.47)*1.9),a=Math.exp(-(((k-.30)/.085)**2));return mix3(mix3(claro,escuro,smooth(.05,.46,k)),anel,a*.75)};

// ================================================================ Crane
// Operador especial, 1,88 m. Cabelo castanho bagunçado com pontas alaranjadas, faixa preta na testa,
// olhos âmbar, jaqueta com gola de fivela, dois cintos e o casaco que se abre em pontas até a canela.
const PELE_CRANE=[.985,.815,.710],LARANJA=[1,.560,.110],TERRA=[.225,.150,.115];
const castanho=k=>k<=1?[mix(.078,.225,k),mix(.052,.140,k),mix(.052,.118,k)]:mix3([.225,.140,.118],[.74,.38,.15],Math.min(1,k-1));
const ABAS=[['abaE1',1.42,.46,.40,[.02,.11]],['abaE2',2.42,.44,.36,[.13,.0]],['abaD1',-1.42,.46,.40,[.11,.02]],['abaD2',-2.42,.44,.36,[.0,.13]]];
const abasCrane=()=>ABAS.map(([nome,g,larg,abre,ponta])=>aba(nome,{g,larg,abre,ponta,y0:.742,y1:Math.abs(g)<2?.300:.262,r:.186,sai:.095,fundo:.80,bico:.8}));
const cadeiasCrane=()=>[curta('topo',[[0,1.60,-.02],[.01,1.665,-.03],[.01,1.715,-.06]]),curta('frenteE',[[.05,1.55,.15],[.090,1.45,.220],[.105,1.34,.240]]),curta('frenteD',[[-.05,1.55,.15],[-.090,1.45,.220],[-.105,1.34,.240]]),curta('tras',[[0,1.46,-.19],[0,1.33,-.240],[0,1.17,-.220]],.12),...abasCrane()];
function cabecaCrane(rig,partes){
  const cad=cadeiasCrane(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranio,tom:castanho,sorte:52}),{r,lado}=C,topo=C.mola('topo'),tras=C.mola('tras'),E=C.mola('frenteE'),D=C.mola('frenteD'),brilho=()=>r()<.17?1.80:r()<.4?1.12:.66;
  C.touca(1.505,1.205);
  // faixa da testa: dá a volta na cabeça por baixo do cabelo
  a.aneis([[1.448,.008],[1.452,.017],[1.512,.017],[1.517,.008]],{lados:40,fecha:false,aberta:true,mat:M.pano,cor:[.105,.100,.115],peso:'head',fn:(q,g,i)=>{const y=[1.448,1.452,1.512,1.517][i]-.016*(1-Math.cos(g))/2,[,rx,rz,z]=amostra(cranio,y),f=[.008,.017,.017,.008][i];return [Math.sin(g)*(rx+f),y,z+Math.cos(g)*(rz+f)]}});
  for(let i=0;i<11;i++)C.mecha(mix(2.00,TAU-2.00,i/10)+.10*(r()-.5),1.34+.02*r(),1.095+.050*r(),.044,{k:[0,.45],f:.014,solta:.020+.032*r(),vira:.22*lado(),peso:tras});
  for(let i=0;i<13;i++)C.mecha(mix(1.90,TAU-1.90,i/12)+.10*(r()-.5),1.44+.02*r(),1.165+.055*r(),.054,{k:[0,brilho()],f:.026,solta:.028+.036*r(),vira:.26*lado(),peso:tras});
  for(let i=0;i<13;i++)C.mecha(mix(1.70,TAU-1.70,i/12)+.12*(r()-.5),1.55+.02*r(),1.275+.070*r(),.062,{k:[.02,brilho()],f:.040,solta:.034+.036*r(),vira:.30*lado(),peso:tras});
  // lados: tufos por cima da orelha e a costeleta comprida na frente dela
  for(const s of [-1,1])for(const [g,y0,y1,w,f,so,v] of [[1.00,1.51,1.225,.026,.030,.006,.03],[1.12,1.51,1.200,.028,.034,.014,-.06],[1.24,1.52,1.275,.037,.038,.026,.12],[1.40,1.53,1.325,.043,.042,.044,.20],[1.58,1.53,1.310,.043,.044,.054,.26],[1.76,1.52,1.255,.043,.040,.052,.22],[1.92,1.48,1.190,.040,.030,.046,.18]])C.mecha(s*g+.03*(r()-.5),y0,y1+.02*(r()-.5),w,{k:[.02,brilho()],f,solta:so,vira:s*v,peso:tras});
  // alto: mechas grossas que se levantam da risca e caem para todo lado
  for(let i=0;i<22;i++){const g=i*TAU/22+.16*r();if(Math.cos(g)<.72)C.mecha(g,1.640,1.405+.080*r(),.042,{k:[0,brilho()],f:.044,solta:.024+.020*r(),vira:.26*lado(),peso:topo})}
  for(let i=0;i<17;i++){const g=i*TAU/17+.24*r();if(Math.cos(g)<.84)C.mecha(g,1.650,1.480+.075*r(),.034,{k:[.08,brilho()],f:.060,solta:.036+.024*r(),vira:.42*lado(),peso:topo})}
  for(const [x,z,dx,dz,h,w] of [[-.010,-.030,.085,.030,.050,.019],[.012,-.052,-.074,-.024,.040,.016],[.030,-.010,.060,.060,.030,.014]])a.tubo(curva([[x,1.645,z,w*.9,w*.6],[x+dx*.18,1.670+h*.70,z+dz*.2,w,w*.55],[x+dx*.62,1.674+h,z+dz*.7,w*.72,w*.40],[x+dx*1.05,1.660+h*.55,z+dz*1.1,.001,.001]],4),{lados:6,guia:[0,0,1],mat:M.cabelo,cor:(p,q)=>castanho(mix(.05,1.2,q[1])),peso:topo});
  // frente: dois lados que se abrem no meio e passam por cima da faixa, um fio entre os olhos
  for(const [x,fim,y,w,t] of [[-.62,-.186,1.262,.034,-.018],[-.50,-.158,1.322,.046,-.022],[-.36,-.112,1.372,.048,-.024],[-.16,-.058,1.398,.040,-.022],[.18,.048,1.404,.038,.022],[.36,.108,1.374,.048,.026],[.50,.158,1.326,.046,.022],[.62,.188,1.258,.034,.016]])C.franja(x,fim,y,w,{k:.62,f:.030,arco:t,sobe:.022,peso:x<.05?D:E});
  for(const [x,fim,y,w,t] of [[-.58,-.200,1.290,.026,-.016],[-.42,-.136,1.330,.030,-.030],[-.24,-.020,1.318,.027,-.036],[-.06,-.084,1.350,.026,.010],[.10,.012,1.352,.022,.016],[.28,.078,1.344,.030,.026],[.46,.140,1.334,.030,.028],[.60,.202,1.286,.026,.016]])C.franja(x,fim,y,w,{k:brilho()*1.1,f:.048,arco:t,sobe:.032,peso:x<.05?D:E});
  return compactar(a.pronta(),[peca.cabeca(maduro(partes.cabeca,{fino:.12,desce:.016}),PELE_CRANE),peca.olhos(estreito(partes.olhos,shape('base-02'),.80),irisAnel([.80,.30,.02],[1,.66,.14],[1,.80,.30]))]);
}
const FORMA_CRANE={tronco:[[.52,.90,.92],[.64,.87,.90],[.74,.84,.88],[.82,.84,.88],[.92,.90,.93],[1.00,.95,.96],[1.08,.94,.95],[1.15,.86,.90],[1.22,.94,.96],[1.28,1,1]],membro:{thigh:[.90,.84,.82],shin:[.82,.82,.90],arm:[.88,.80,.80],forearm:[.80,.80,.94]},pe:.94};
function trajeCrane(rig,partes){
  const C=costura(rig,{modelo:'base-02',forma:FORMA_CRANE,cadeias:cadeiasCrane()}),{a,peso}=C,PRETO=[.118,.114,.128],CALCA=[.150,.144,.156],CINZA=[.44,.44,.48],ACO=[.36,.36,.40],COURO=TERRA;
  C.calca({cor:CALCA,mat:M.pano,folga:.014,boca:.020,barra:.135,junta:.0125,joelho:.0085});
  for(const s of [-1,1]){
    C.costuraPerna(s,[[1.45,.66,.018],[1.45,.52,.017],[1.45,.44,.018]],.0034,vezes(CALCA,1.7),M.pano);
    C.costuraPerna(s,[[.60,.60,.018],[.52,.50,.017],[.46,.44,.018]],.0028,vezes(CALCA,.6),M.pano);
    // joelheira dura com a tira laranja
    C.placa(s,-.78,.86,.315,.450,.010,.034,[.205,.198,.215],{perfil:.22,ponta:.020});C.placa(s,-.46,.54,.345,.425,.030,.042,[.140,.136,.150],{perfil:.20,ponta:.012});
    C.costuraPerna(s,[[-.36,.436,.040],[.05,.444,.044],[.44,.436,.040]],.0034,LARANJA,M.pano);
  }
  // duas cintas com bolsas na coxa direita, uma na esquerda
  C.cintaPerna(-1,.585,.026,.024,COURO,{fivela:{g:.35,w:.15}});C.cintaPerna(-1,.528,.026,.023,COURO,{fivela:{g:.35,w:.15}});
  C.bolso(-1,1.05,1.95,.505,.615,.024,.064,vezes(PRETO,1.25),M.couro);C.bolso(-1,1.00,2.00,.590,.622,.026,.070,vezes(PRETO,1.7),M.couro);C.costuraPerna(-1,[[1.50,.575,.070],[1.50,.535,.068]],.0052,PRATA,M.metal);
  C.cintaPerna(1,.560,.026,.024,COURO,{fivela:{g:.30,w:.15}});C.bolso(1,1.20,1.90,.520,.610,.024,.058,ACO,M.couro);C.costuraPerna(1,[[1.28,.600,.062],[1.82,.600,.062]],.0044,LARANJA,M.pano);
  // camisa escura de zíper, por baixo
  C.regata({cor:[.232,.228,.250],mat:M.pano,barra:.690,folga:.016,gola:1.150,lado:.150});
  C.linha([[0,1.080,.020],[0,.94,.020],[0,.72,.020]],.0036,CINZA,M.metal);for(const s of [-1,1])C.linha([[s*.052,1.070,.019],[s*.060,.95,.019],[s*.050,.74,.019]],.0026,vezes(PRETO,2.0));
  C.afinar();
  a.aneis([[1.096,.110],[1.104,.119],[1.146,.115],[1.153,.105]],{lados:28,fecha:false,aberta:true,mat:M.pano,cor:[.190,.186,.206],peso:[['neck',.75],['chest',.25]],fn:(q,g)=>[q[0],q[1]-.014*Math.cos(g),q[2]+.006]});
  {const P=[['neck',.75],['chest',.25]],q=(x,y)=>[x,y,Math.sqrt(.126**2-x*x)+.004,.0042];a.tubo([q(-.024,1.092),q(.024,1.092),q(.024,1.126),q(-.024,1.126),q(-.024,1.092)],{lados:5,mat:M.metal,cor:PRATA,peso:P});a.tubo([q(-.024,1.109),q(.012,1.109)],{lados:4,mat:M.metal,cor:PRATA,peso:P})}
  // jaqueta aberta até a cintura, manga dobrada no antebraço e debrum cinza
  const abre=y=>.070+.034*smooth(.98,1.10,y)+.012*smooth(.86,.76,y),lado=v=>Math.abs(v[0]),ziper=v=>v[2]>0&&!C.naManga(v[0],v[1])?.0075-(lado(v)-abre(v[1])):-1;
  const ombro=v=>C.naManga(v[0],v[1])?-1:Math.min(v[1]-1.005-.05*Math.abs(v[2]),lado(v)-.115),remendo=v=>{const s=ao(v[0],v[1]);return C.naManga(v[0],v[1])?Math.min(s-.205,.262-s,.05-Math.abs(v[2])):-1};
  C.blusa({barra:v=>.735-.006*Math.cos(v[0]*8),punho:.272,abre,gola:1.140,tronco:(x,y)=>.032+.010*Math.exp(-(((y-.76)/.03)**2)),braco:s=>.024+.014*Math.exp(-(((s-.12)/.07)**2))+.020*Math.exp(-(((s-.245)/.030)**2)),dobra:1.25,
    cortes:[[[ziper],CINZA],[[v=>-ziper(v),ombro],vezes(PRETO,1.55)],[[v=>-ziper(v),v=>-ombro(v),remendo],vezes(PRETO,1.4)],[[v=>-ziper(v),v=>-ombro(v),v=>-remendo(v)],PRETO]]});
  C.afinar();
  for(const s of [-1,1]){
    // debrum cinza no ombro e no peito, punho dobrado, emblema na manga e a tira de cima
    C.tira([[s*.128,1.050,.040],[s*.150,.985,.037],[s*.146,.90,.036]],.0052,CINZA);C.tira([[s*.108,1.052,.040],[s*.128,.985,.037],[s*.126,.90,.036]],.0034,CINZA);
    C.anelBraco(s,.268,.034,.045,vezes(PRETO,1.7),{mat:M.pano});C.anelBraco(s,.200,.016,.036,CINZA,{mat:M.pano,fivela:{t:.9,w:.20,al:.013}});
    C.placaBraco(s,.080,.158,-.62,.62,.030,.044,[.235,.230,.250]);
    C.riscoBraco(s,[[.140,-.36,.047],[.094,0,.048],[.140,.36,.047],[.140,-.36,.047]],.0048,LARANJA);C.riscoBraco(s,[[.128,-.12,.048],[.112,0,.049],[.128,.12,.048]],.0040,LARANJA);
  }
  C.golaAlta({cor:PRETO,dentro:vezes(PRETO,1.7),borda:CINZA,abre:.74,r0:.136,r1:.186,y0:1.058,y1:1.148,cai:.42,fio:.0046});
  // a marca: grande nas costas, pequena no peito
  C.aegis((L,r,cor)=>C.tira(L.map(([x,y])=>[x,y+.950,.040]),r,cor,{costas:true,passos:2}),.082,.0082,[.74,.74,.78]);
  C.aegis((L,r,cor)=>C.tira(L.map(([x,y])=>[x+.108,y+.965,.036]),r,cor,{passos:1}),.024,.0030,[.74,.74,.78]);
  // dois cintos cruzados, tira laranja e bolsas na cintura
  C.cinto(.722,.032,COURO,{f:.030,fivela:{cor:PRATA,tam:[.036,.023]}});C.cinto(.690,.026,vezes(COURO,1.25),{f:.034,cai:.018,fivela:{cor:PRATA,tam:[.026,.017]}});
  C.tira([[.055,.725,.034],[.100,.700,.036],[.150,.640,.034]],.0062,LARANJA);
  C.estojo(1.25,.700,.062,.072,.044,vezes(PRETO,1.3),{f:.036,tampa:vezes(PRETO,1.8)});C.estojo(-1.25,.700,.060,.066,.040,vezes(PRETO,1.3),{f:.036,tampa:vezes(COURO,1.3)});C.estojo(2.65,.712,.074,.058,.040,vezes(PRETO,1.3),{f:.036,tampa:vezes(PRETO,1.8)});
  C.afinar();
  // o casaco cai em quatro pontas, pelos lados e por trás
  for(const [nome] of ABAS)C.aba(nome,{cor:vezes(PRETO,1.12),dentro:[.215,.140,.105],borda:[.30,.30,.33]});
  a.marcar();
  // botas grossas, cinza e pretas, com fivelas e detalhe laranja
  C.tenis({alto:.212,f:.015,s:.014,cano:.026,cortes:[[v=>.030-v[1],[.10,.10,.112]],[[v=>v[1]-.030,v=>Math.max(Math.min(v[2]-.118,.090-v[1]),Math.min(.074-v[1],-.030-v[2]))],[.40,.40,.43]],[[v=>v[1]-.030,v=>-Math.max(Math.min(v[2]-.118,.090-v[1]),Math.min(.074-v[1],-.030-v[2]))],[.185,.180,.195]]]});C.cadarco([.10,.10,.112],{n:3,y0:.006,laco:false});
  for(const s of [-1,1]){C.cintaPerna(s,.186,.024,.034,[.40,.40,.43],{fivela:{g:.9,w:.17}});C.cintaPerna(s,.136,.022,.036,[.12,.12,.134],{fivela:{g:.9,w:.17}});C.placa(s,-.52,.56,.150,.232,.030,.046,[.36,.36,.40],{perfil:.15});C.costuraPerna(s,[[.02,.214,.048],[.02,.176,.048]],.0042,LARANJA,M.neon);
    for(const d of [-1,1])a.tubo([[s*.107+d*.052,.052,.105,.0050],[s*.107+d*.058,.046,.150,.0050]],{lados:4,mat:M.pano,cor:LARANJA,peso:s<0?'footR':'footL'})}
  // luva sem dedos com tira no punho
  for(const s of [-1,1])C.anelBraco(s,.352,.022,.0085,vezes(COURO,.85),{fivela:{t:.2,w:.24,al:.013}});
  return C.pronta(partes,PELE_CRANE,(x,y,z)=>C.naManga(x,y)&&ao(x,y)>.240||y>1.12,{luva:{cor:vezes(COURO,.80),ate:.572,sobe:.716}});
}

// ================================================================ Reika Seo-jin
// Agente especial, 1,78 m. Rabo de cavalo preto-arroxeado até o quadril, olhos roxos com anel, traje
// preto acetinado fechado até a gola, arreios de couro e módulos que acendem em roxo.
const PELE_REIKA=[1,.862,.800],ROXO=[.520,.300,.980],LUZ_ROXA=[.560,.270,1];
const ameixa=k=>[mix(.050,.235,k),mix(.044,.178,k),mix(.070,.330,k)];
const RABO=[[0,1.612,-.190],[0,1.675,-.300],[0,1.540,-.398],[0,1.330,-.424],[0,1.110,-.408],[0,.910,-.384],[0,.730,-.360],[0,.585,-.336]];
const cadeiasReika=()=>[
  longa('rabo',RABO,{firmeza:5.6,solta:2.6,raio:.050,peso:1.9,dobra:.11,inercia:.20}),
  ...[-1,1].map(s=>longa('lado'+s,[[s*.196,1.42,.095],[s*.216,1.26,.122],[s*.212,1.10,.140],[s*.200,.96,.146],[s*.190,.85,.140]],{raio:.022})),
  curta('franja',[[0,1.56,.17],[0,1.44,.225],[0,1.32,.238]])];
function cabecaReika(rig,partes){
  const cad=cadeiasReika(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranioF,tom:ameixa,sorte:88}),{r,lado}=C,rabo=C.mola('rabo',1),NO=[0,1.610,-.202];
  C.touca(1.474,1.205,{k:.05});presa(C,a,ameixa,NO,{n:32,k:[.08,.85]});
  // o rabo sobe do laço, abre um pouco e desce liso até o quadril
  for(let i=0;i<30;i++){
    const g=i*TAU/30+.2*r(),q=.35+.65*(i%3)/2,x=Math.sin(g)*q,z=Math.cos(g)*q,fim=.20*r(),ab=.8+.4*r(),l=lado()*r();
    C.fio(RABO.map(([,y,zz],j)=>{const u=j/7,w=[.020,.052,.082,.092,.094,.088,.076,.066][j]*(j>1?ab:1);return [x*w+.030*l*u*u,y+(j<2?z*.016+(j===1?.022*(.5+.5*z):0):fim*u*u),zz+z*w*.62]}),.036-.011*(i%2),{k:[i%2?.12:.02,i%2?1:.55],chata:.52,peso:rabo,passos:3,lados:6,forma:[.60,1,1.10,1.12,1.10,1.04,.92,.62,.02]});
  }
  // laço roxo
  a.aneis([[-.020,.040],[-.011,.052],[.011,.052],[.020,.040]],{lados:14,mat:M.pano,cor:[.40,.22,.74],peso:'head',fn:q=>[q[0],1.610+q[2]*.86+q[1]*.45,-.210-q[1]*.90+q[2]*.45]});
  for(const s of [-1,1])C.fio([[s*.020,1.612,-.232],[s*.070,1.640,-.268],[s*.110,1.570,-.300],[s*.118,1.470,-.316]],.012,{k:[.3,1],peso:rabo,passos:3,lados:5});
  // franja comprida em pontas, com o fio que desce entre os olhos
  const F=C.mola('franja');
  for(const [x,fim,y,w,t] of [[-1.05,-.206,1.238,.034,-.006],[-.80,-.166,1.318,.040,-.010],[-.52,-.112,1.350,.044,-.012],[-.22,-.056,1.340,.040,-.010],[.08,.006,1.296,.034,.010],[.40,.074,1.348,.043,.014],[.70,.134,1.340,.042,.012],[1.05,.206,1.238,.034,.006]])C.testa(x,fim,y,w,{k:.55,f:.026,arco:t,peso:F});
  for(const [x,fim,y,w,t] of [[-1.10,-.226,1.268,.022,-.010],[-.66,-.144,1.304,.026,.012],[-.36,-.092,1.300,.026,-.016],[-.08,-.024,1.262,.025,-.018],[.22,.040,1.312,.024,.014],[.56,.106,1.306,.027,-.010],[.88,.176,1.292,.026,.014],[1.12,.230,1.262,.022,.010]])C.testa(x,fim,y,w,{k:1,f:.043,arco:t,peso:F});
  for(const s of [-1,1]){const m=C.mola('lado'+s,1);for(let i=0;i<6;i++){const d=i-2.5;C.fio([[s*(.176+.004*d),1.50,.080+.016*d],[s*(.206+.006*d),1.36,.086+.020*d],[s*(.214+.008*d),1.22,.120+.012*d],[s*(.208+.010*d),1.07,.140+.007*d],[s*(.198+.012*d),.94+.03*Math.sin(i*4),.144],[s*(.190+.014*d),.85+.06*Math.sin(i*4),.138]],i%2?.025:.019,{k:[.10,i%2?.9:.5],chata:.6,peso:m,passos:4})}}
  for(let i=0;i<9;i++)C.mecha(Math.PI+mix(-.95,.95,i/8),1.27,1.070+.06*r(),.022,{k:[.05,.7],f:.012,solta:.022,vira:.18*lado(),nuca:.35});
  // trança fina na têmpora esquerda, que vai até o laço
  for(const f of [0,1,2])a.tubo(curva(Array.from({length:15},(_,i)=>{const u=i/14,g=mix(.92,2.75,u),y=mix(1.470,1.592,smooth(0,1,u)),p=C.em(g,Math.min(1.60,y),.040+.010*Math.sin(u*Math.PI)),h=u*21+f*TAU/3;return [p[0]+Math.cos(g)*.0*h,p[1]+Math.sin(h)*.012,p[2]+Math.cos(h)*.007,.0125,.0105]}),2),{lados:5,mat:M.cabelo,cor:ameixa(f===1?1.2:.75),peso:'head'});
  // brincos pequenos
  for(const s of [-1,1]){a.bola([s*.212,1.236,.020],[.0085,.0085,.0085],{mat:M.metal,cor:PRATA,peso:'head',lados:8,voltas:5});a.bola([s*.216,1.212,.022],[.0065,.0110,.0065],{mat:M.metal,cor:[.66,.50,1],peso:'head',lados:8,voltas:5})}
  return compactar(a.pronta(),[peca.cabeca(maduro(partes.cabeca,{fino:.08,desce:.010}),PELE_REIKA),peca.olhos(estreito(partes.olhos,shape('base-01'),.84),irisAnel([.33,.16,.70],[.66,.44,1],[.86,.74,1]))]);
}
const FORMA_REIKA={...FORMAS.mulher,tronco:[[.52,.90,.90],[.64,.95,.93],[.70,.95,.94],[.76,.85,.88],[.82,.73,.82],[.87,.69,.80],[.93,.78,.86],[1.00,.87,.92],[1.08,.89,.93],[1.15,.83,.88],[1.22,.95,.97],[1.28,1,1]],membro:{thigh:[.92,.84,.80],shin:[.80,.80,.86],arm:[.80,.70,.72],forearm:[.72,.75,.92]},busto:.020};
function trajeReika(rig,partes){
  const C=costura(rig,{modelo:'base-01',forma:FORMA_REIKA,cadeias:cadeiasReika()}),{a}=C,NEGRO=[.108,.100,.126],PLACA=[.150,.142,.172],TIRA=[.092,.086,.108],VIOLETA=[.36,.24,.62],LUZ=LUZ_ROXA;
  // macacão acetinado em painéis, fechado do pescoço à bota
  C.calca({cor:NEGRO,mat:M.couro,folga:.0075,boca:.001,barra:.20,junta:.0012,joelho:.0018,topo:.775});
  const faixa=v=>C.naManga(v[0],v[1])?Math.min(deFora(v[0],v[1]),.016-Math.abs(v[2]+.004)):-1,lateral=v=>C.naManga(v[0],v[1])?-1:Math.min(Math.abs(v[0])-(.118+.10*Math.abs(v[1]-.87)),1.0-v[1]);
  C.blusa({barra:.745,punho:.366,gola:1.112,mat:M.couro,tronco:()=>.0105,braco:()=>.0095,dobra:.22,cai:.010,cortes:[[[faixa],PLACA],[[v=>-faixa(v),lateral],PLACA],[[v=>-faixa(v),v=>-lateral(v)],NEGRO]]});
  for(const s of [-1,1]){
    C.costuraPerna(s,[[1.52,.755,.0095],[1.50,.62,.0090],[1.46,.46,.0090],[1.30,.30,.0085]],.0030,VIOLETA,M.pano);C.costuraPerna(s,[[.35,.72,.0090],[.62,.60,.0085],[.55,.46,.0085]],.0024,PLACA.map(c=>c*1.7),M.couro);
    C.costuraPerna(s,[[2.45,.70,.0090],[2.70,.55,.0085],[2.75,.44,.0085]],.0024,PLACA.map(c=>c*1.7),M.couro);
  }
  C.afinar();
  // zíper branco da gola ao cinto e costuras do peito
  C.linha([[0,1.075,.013],[0,.96,.013],[0,.86,.013],[0,.765,.013]],.0034,[.80,.80,.86],M.metal);
  for(const s of [-1,1]){C.linha([[s*.016,1.070,.0125],[s*.050,.985,.0125],[s*.094,.895,.0125],[s*.080,.800,.0125]],.0026,PLACA.map(c=>c*1.8),M.couro);
    // arreio dos ombros: sobe pela frente, passa e desce pelas costas, com a borda roxa
    C.tira([[s*.088,1.066,.016],[s*.112,1.010,.016],[s*.134,.930,.015],[s*.138,.860,.015]],.0150,TIRA,{mat:M.couro,chata:.30});C.tira([[s*.105,1.060,.020],[s*.128,1.005,.020],[s*.149,.930,.019]],.0030,ROXO);
    C.tira([[s*.084,1.066,.016],[s*.104,1.000,.016],[s*.110,.920,.015],[s*.128,.840,.015]],.0150,TIRA,{mat:M.couro,chata:.30,costas:true});C.tira([[s*.100,1.060,.020],[s*.121,1.000,.020],[s*.127,.920,.019]],.0030,ROXO,{costas:true});
  }
  C.tira([[-.112,.985,.016],[0,.972,.016],[.112,.985,.016]],.0120,TIRA,{mat:M.couro,chata:.32,costas:true});
  C.cinto(.862,.020,TIRA,{f:.0165});
  a.aneis([[1.078,.104],[1.086,.112],[1.150,.109],[1.182,.108],[1.188,.098]],{lados:30,fecha:false,aberta:true,mat:M.couro,cor:PLACA,peso:[['neck',.75],['chest',.25]],fn:(q,g)=>[q[0],q[1]-.012*Math.cos(g),q[2]+.004]});
  {const P=[['neck',.75],['chest',.25]],z=y=>.1165-.02*Math.max(0,y-1.15);a.tubo([[0,1.080,z(1.08),.0034],[0,1.168,z(1.168),.0034]],{lados:5,mat:M.metal,cor:PRATA,peso:P});a.tubo([[0,1.120,z(1.12)+.006,.0070,.0030],[0,1.092,z(1.09)+.008,.0085,.0034]],{lados:6,mat:M.metal,cor:[.95,.95,1],peso:P});
    for(const s of [-1,1]){const g=s*.62;a.tubo([1.100,1.160].map(y=>[Math.sin(g)*.1165,y-.012*Math.cos(g),Math.cos(g)*.1165+.004,.0072,.0030]),{lados:5,mat:M.couro,cor:TIRA.map(c=>c*.8),peso:P})}}
  // marca nas costas e nas mangas
  C.aegis((L,r,cor)=>C.tira(L.map(([x,y])=>[x,y+.925,.0175]),r,cor,{costas:true,passos:2}),.050,.0052,BRANCO);
  for(const s of [-1,1]){
    C.aegis((L,r,cor)=>C.riscoBraco(s,L.map(([x,y])=>[.070-y,x*9,.0125]),r,cor),.026,.0030,BRANCO);
    C.anelBraco(s,.124,.018,.0165,TIRA,{fivela:{t:1.2,w:.26,al:.012}});C.anelBraco(s,.156,.018,.0165,TIRA,{fivela:{t:1.2,w:.26,al:.012}});C.placaBraco(s,.112,.170,-.62,.34,.012,.026,PLACA);C.riscoBraco(s,[[.126,-.36,.0275],[.156,-.36,.0275]],.0034,LUZ,M.neon);
    // módulo do punho: caixa dura com a luz em V
    C.anelBraco(s,.300,.030,.0190,PLACA);C.anelBraco(s,.342,.026,.0190,PLACA);C.placaBraco(s,.282,.356,-.85,.85,.014,.036,vezes(PLACA,1.25));
    C.riscoBraco(s,[[.296,-.40,.0385],[.334,0,.0390],[.296,.40,.0385]],.0046,LUZ,M.neon);C.riscoBraco(s,[[.350,-.50,.0360],[.350,.50,.0360]],.0032,LUZ,M.neon);
  }
  // cinto de fivela quadrada e cintas da coxa com estojos de luz roxa
  C.cinto(.735,.032,TIRA,{f:.0200,fivela:{cor:PRATA,tam:[.028,.026]}});C.estojo(1.35,.706,.050,.060,.030,PLACA,{f:.018,tampa:vezes(PLACA,1.4)});C.estojo(-1.35,.706,.050,.060,.030,PLACA,{f:.018,tampa:vezes(PLACA,1.4)});
  for(const s of [-1,1]){
    C.cintaPerna(s,.600,.024,.0165,TIRA,{fivela:{g:.55,w:.15}});C.cintaPerna(s,.532,.024,.0165,TIRA,{fivela:{g:.55,w:.15}});
    C.placa(s,1.10,2.05,.500,.632,.014,.046,PLACA);C.placa(s,1.28,1.87,.512,.560,.044,.054,vezes(PLACA,1.35));C.costuraPerna(s,[[1.18,.618,.0490],[1.18,.575,.0490]],.0036,LUZ,M.neon);C.costuraPerna(s,[[1.96,.618,.0480],[1.96,.575,.0480]],.0036,LUZ,M.neon);
    // joelheira com luz e a caneleira
    C.placa(s,-.85,.95,.322,.452,.008,.030,PLACA,{perfil:.24,ponta:.018});C.placa(s,-.50,.58,.350,.424,.026,.037,vezes(PLACA,1.35),{perfil:.2,ponta:.012});C.costuraPerna(s,[[.72,.442,.0310],[.84,.395,.0300]],.0040,LUZ,M.neon);C.costuraPerna(s,[[-.62,.442,.0310],[-.72,.395,.0300]],.0040,LUZ,M.neon);
  }
  C.afinar();
  // bota grossa de três fivelas
  C.tenis({alto:.232,f:.015,s:.014,cano:.021,cortes:[[v=>.036-v[1],[.080,.076,.094]],[[v=>v[1]-.036,v=>Math.min(v[2]-.125,.082-v[1])],vezes(PLACA,1.35)],[[v=>v[1]-.036,v=>-Math.min(v[2]-.125,.082-v[1])],vezes(NEGRO,1.1)]]});C.cadarco([.075,.070,.090],{n:3,y0:.006,laco:false});
  for(const s of [-1,1]){for(const [y,f] of [[.212,.030],[.172,.030],[.132,.032]])C.cintaPerna(s,y,.022,f,vezes(PLACA,1.15),{fivela:{g:.75,w:.17}});C.placa(s,-.30,.34,.140,.245,.026,.040,vezes(PLACA,1.3),{perfil:.1});C.costuraPerna(s,[[.02,.232,.0415],[.02,.196,.0415]],.0048,LUZ,M.neon);C.costuraPerna(s,[[2.6,.232,.0330],[2.6,.160,.0340]],.0044,LUZ,M.neon)}
  return C.pronta(partes,PELE_REIKA,(x,y)=>y>1.13||Math.abs(x)>.27&&y<.712,{luva:{cor:[.098,.090,.116],sobe:.72}});
}

// ================================================================ Kasumi Rei
// KSR-001, 1,63 m. Cabelo castanho bagunçado no ombro com duas presilhas de prata, olhos cinza, blusa
// de gola alta por dentro da calça, jaqueta curta de tiras prateadas, calça cargo e a aljava no quadril.
const PELE_KASUMI=[1,.850,.775];
const cacau=k=>[mix(.110,.420,k),mix(.070,.262,k),mix(.062,.212,k)];
const cadeiasKasumi=()=>[
  ...[-1,1].map(s=>longa('lado'+s,[[s*.196,1.42,.080],[s*.226,1.28,.105],[s*.222,1.16,.120],[s*.210,1.05,.122]],{raio:.022,firmeza:7.2,solta:4.8})),
  ...[-1,0,1].map(s=>longa('nuca'+s,[[s*.130,1.40,-.170],[s*.170,1.24,-.200+.05*Math.abs(s)],[s*.180,1.11,-.196+.06*Math.abs(s)],[s*.184,1.02,-.190+.07*Math.abs(s)]],{raio:.030,firmeza:7.0,solta:4.4,peso:1.4})),
  curta('franja',[[0,1.56,.17],[0,1.44,.225],[0,1.32,.238]]),curta('topo',[[0,1.60,-.02],[.01,1.665,-.03],[.01,1.705,-.06]])];
function cabecaKasumi(rig,partes){
  const cad=cadeiasKasumi(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranioF,tom:cacau,sorte:19}),{r,lado}=C,topo=C.mola('topo');
  C.touca(1.474,1.195,{k:.10});
  // atrás: três camadas que descem até o ombro, com as pontas viradas para fora
  const qual=g=>{const s=Math.sin(g);return Math.cos(g)>-.05?'lado'+(s>0?1:-1):Math.abs(s)<.45?'nuca0':'nuca'+(s>0?1:-1)};
  const cai=(g,y0,y1,w,f,solta,k,vira)=>{const L=[],br=vira*lado(),n=7;for(let i=0;i<=n;i++){const u=i/n,y=mix(y0,y1,u),yc=clamp(y,1.225,1.62),[x,,z]=C.em(g+br*u*u,yc,f*Math.min(1,.35+u*2)+solta*u*u*u+.012*smooth(1.24,1.05,y));L.push([x,y,z])}
    C.fio(L,w,{k,chata:.52,guia:[Math.cos(g),0,-Math.sin(g)],peso:(v,q)=>q[1]<.25?'head':a.naMola(cad.find(c=>c.nome===qual(g)),clamp((q[1]-.25)/.72,0,1)),passos:3,lados:6,forma:[.55,1,1.08,1.06,1,.84,.52,.02]})};
  for(let i=0;i<15;i++)cai(mix(1.10,TAU-1.10,i/14)+.08*(r()-.5),1.46,1.075+.03*r(),.056,.018,.03,[0,.40],.10);
  for(let i=0;i<17;i++)cai(mix(1.02,TAU-1.02,i/16)+.10*(r()-.5),1.54,1.085+.075*r(),.046,.034,.045+.04*r(),[.04,.70],.18);
  for(let i=0;i<17;i++)cai(mix(.98,TAU-.98,i/16)+.12*(r()-.5),1.58,1.130+.110*r(),.034,.050,.055+.055*r(),[.12,1],.30);
  for(let i=0;i<22;i++){const g=i*TAU/22+.16*r();if(Math.cos(g)<.72)C.mecha(g,1.640,1.400+.090*r(),.042,{k:[0,.75],f:.036,solta:.026+.024*r(),vira:.28*lado(),peso:topo})}
  for(let i=0;i<16;i++){const g=i*TAU/16+.24*r();if(Math.cos(g)<.82)C.mecha(g,1.648,1.470+.075*r(),.032,{k:[.08,1],f:.050,solta:.034+.024*r(),vira:.44*lado(),peso:topo})}
  for(const [x,z,dx,dz,h,w] of [[-.010,-.010,-.080,.020,.034,.015],[.010,-.030,.074,-.010,.028,.013]])a.tubo(curva([[x,1.645,z,w*.9,w*.6],[x+dx*.18,1.662+h*.70,z+dz*.2,w,w*.55],[x+dx*.62,1.664+h,z+dz*.7,w*.72,w*.40],[x+dx*1.05,1.650+h*.5,z+dz*1.1,.001,.001]],4),{lados:6,guia:[0,0,1],mat:M.cabelo,cor:(p,q)=>cacau(mix(.05,1,q[1])),peso:topo});
  // franja que cruza a testa em diagonal, com pontas sobre o nariz
  const F=C.mola('franja');
  for(const [x,fim,y,w,t] of [[-1.05,-.206,1.255,.034,-.006],[-.78,-.158,1.316,.042,-.004],[-.50,-.100,1.336,.046,.006],[-.18,-.030,1.322,.042,.018],[.16,.044,1.348,.040,.020],[.46,.104,1.366,.044,.020],[.76,.158,1.336,.042,.012],[1.05,.208,1.255,.034,.006]])C.testa(x,fim,y,w,{k:.6,f:.026,arco:t,peso:F});
  for(const [x,fim,y,w,t] of [[-1.10,-.228,1.278,.024,-.010],[-.70,-.120,1.288,.028,.020],[-.42,-.046,1.268,.028,.026],[-.10,.014,1.300,.026,.024],[.24,.066,1.310,.026,.022],[.56,.124,1.326,.028,-.010],[.88,.182,1.300,.027,.014],[1.12,.232,1.270,.024,.010]])C.testa(x,fim,y,w,{k:1.05,f:.045,arco:t,peso:F});
  for(const s of [-1,1]){const m=C.mola('lado'+s,1);for(let i=0;i<5;i++){const d=i-2;C.fio([[s*(.176+.004*d),1.50,.080+.018*d],[s*(.210+.006*d),1.36,.088+.022*d],[s*(.220+.010*d),1.23,.114+.014*d],[s*(.220+.018*d),1.12+.03*Math.sin(i*4),.124+.006*d],[s*(.236+.022*d),1.055+.05*Math.sin(i*4),.116]],i%2?.026:.020,{k:[.10,i%2?1:.55],chata:.6,peso:m})}}
  // duas presilhas de prata em losango, do lado esquerdo
  for(const [g,y,v] of [[.86,1.520,.20],[.98,1.462,.10]]){const [x,yy,z]=C.em(g,y,.068),n=[Math.sin(g),.10,Math.cos(g)],t=[Math.cos(g),v,-Math.sin(g)],q=(u,w,f=0)=>[0,1,2].map(i=>[x,yy,z][i]+t[i]*u+[0,1,0][i]*w+n[i]*f),L=[[-.040,0],[0,.017],[.040,0],[0,-.017]],P=[...L.map(([u,w])=>q(u,w)),...L.map(([u,w])=>q(u*.56,w*.50,.009)),...L.map(([u,w])=>q(u*.30,w*.24,.002))],T=[];
    for(let i=0;i<4;i++){const j=(i+1)%4;T.push(i,j,4+j,i,4+j,4+i,4+i,4+j,8+j,4+i,8+j,8+i)}T.push(8,9,10,8,10,11);a.malha({p:P,t:T},{mat:M.metal,cor:[.84,.85,.90],peso:'head',facetada:true,aberta:true})}
  return compactar(a.pronta(),[peca.cabeca(partes.cabeca,PELE_KASUMI),peca.olhos(estreito(partes.olhos,shape('base-01'),.90),irisAnel([.36,.38,.44],[.76,.79,.85],[.90,.93,.98]))]);
}
const FORMA_KASUMI={...FORMAS.mulher,tronco:[[.52,.90,.90],[.64,.95,.93],[.70,.95,.94],[.76,.86,.89],[.82,.75,.83],[.87,.71,.81],[.93,.78,.86],[1.00,.86,.92],[1.08,.88,.92],[1.15,.83,.88],[1.22,.95,.97],[1.28,1,1]],membro:{thigh:[.92,.84,.80],shin:[.80,.80,.86],arm:[.80,.70,.72],forearm:[.72,.75,.92]},busto:.020};
function trajeKasumi(rig,partes){
  const C=costura(rig,{modelo:'base-01',forma:FORMA_KASUMI,cadeias:cadeiasKasumi()}),{a,peso}=C,PRETO=[.118,.116,.130],CINZA=[.455,.455,.485],TIRA=[.70,.71,.76],CALCA=[.138,.135,.148];
  // blusa cinza de gola alta, por dentro da calça
  C.regata({cor:CINZA,mat:M.pano,barra:.735,folga:.011,gola:1.128});
  for(const s of [-1,1])C.linha([[s*.082,.900,.0125],[s*.070,.840,.0125],[s*.084,.780,.0125]],.0022,vezes(CINZA,.72));
  a.aneis([[1.078,.104],[1.088,.113],[1.124,.113],[1.154,.114],[1.161,.104]],{lados:28,fecha:false,aberta:true,mat:M.pano,cor:vezes(CINZA,.96),peso:[['neck',.75],['chest',.25]],fn:(q,g)=>[q[0],q[1]-.012*Math.cos(g),q[2]+.004]});
  // calça cargo larga, presa no tornozelo, com o vivo cinza do lado
  C.calca({cor:CALCA,mat:M.pano,folga:.016,boca:.024,barra:.120,junta:.0125,joelho:.0085});
  for(const s of [-1,1]){
    C.costuraPerna(s,[[1.18,.735,.0205],[1.22,.62,.0195],[1.24,.44,.0215]],.0042,vezes(TIRA,.86),M.pano);C.costuraPerna(s,[[1.24,.40,.0230],[1.22,.28,.0330],[1.10,.17,.0420]],.0050,vezes(TIRA,.86),M.pano);C.costuraPerna(s,[[1.52,.39,.0230],[1.56,.28,.0330],[1.48,.17,.0420]],.0040,vezes(TIRA,.86),M.pano);
    C.costuraPerna(s,[[.50,.735,.0205],[.82,.695,.0215],[1.10,.645,.0215]],.0036,vezes(CALCA,1.8),M.pano);
    // bolso grande da coxa, preso por cinta
    C.bolso(s,.98,2.14,.418,.560,.012,.054,vezes(CALCA,1.18),M.pano);C.bolso(s,.93,2.19,.530,.578,.014,.064,vezes(CALCA,1.45),M.pano);C.cintaPerna(s,.596,.024,.0250,[.105,.103,.116],{fivela:{g:.72,w:.15}});C.costuraPerna(s,[[1.56,.566,.066],[1.56,.470,.060]],.0060,[.105,.103,.116],M.couro);
    C.costuraPerna(s,[[1.56,.532,.071],[1.56,.514,.069]],.0070,TIRA,M.metal);
  }
  C.afinar();
  // jaqueta curta, aberta, com tiras prateadas nas mangas
  const abre=y=>.088+.032*smooth(.98,1.10,y),lado=v=>Math.abs(v[0]),fora=v=>C.naManga(v[0],v[1]),z=v=>v[2]+.004;
  const ziper=v=>v[2]>0&&!fora(v)?.0090-(lado(v)-abre(v[1])):-1,s_=v=>ao(v[0],v[1]);
  const tiras=v=>fora(v)?Math.max(Math.min(deFora(v[0],v[1]),.0055-Math.abs(Math.abs(z(v))-.018),s_(v)-.030,.226-s_(v)),Math.min(.0062-Math.abs(s_(v)-.232),1)):-1,barraV=v=>fora(v)?-1:.0085-(v[1]-(.842-.010*Math.cos(v[0]*8)));
  C.blusa({barra:v=>.842-.010*Math.cos(v[0]*8),punho:.330,abre,gola:1.105,tronco:(x,y)=>.036+.012*Math.exp(-(((y-.865)/.03)**2)),braco:s=>.028+.016*Math.exp(-(((s-.13)/.075)**2))+.024*Math.exp(-(((s-.285)/.036)**2)),dobra:1.35,
    cortes:[[[tiras],TIRA],[[v=>-tiras(v),ziper],TIRA],[[v=>-tiras(v),v=>-ziper(v),barraV],vezes(PRETO,1.9)],[[v=>-tiras(v),v=>-ziper(v),v=>-barraV(v)],PRETO]]});
  C.afinar();
  for(const s of [-1,1]){const l=s<0?'R':'L';
    a.tubo([[s*.332,.704,.008,.047,.044],[s*.327,.716,.007,.054,.051],[s*.321,.734,.005,.054,.051],[s*.317,.744,.004,.046,.044]],{lados:14,guia:[1,0,0],mat:M.pano,cor:vezes(PRETO,1.5),peso:'forearm'+l});
    // cintas com fivela de prata no braço e o emblema do olho
    C.anelBraco(s,.182,.020,.0450,[.100,.098,.112],{fivela:{t:.35,w:.24,al:.014}});C.anelBraco(s,.258,.018,.0520,TIRA,{mat:M.pano});
    const em=L=>L.map(([x,y])=>[.098-y,x*7.5,.0445]);C.riscoBraco(s,em([[-.050,0],[-.022,.016],[0,.021],[.022,.016],[.050,0]]),.0036,BRANCO);C.riscoBraco(s,em([[-.050,0],[-.022,-.016],[0,-.021],[.022,-.016],[.050,0]]),.0036,BRANCO);C.riscoBraco(s,em([[-.010,0],[0,.009],[.010,0],[0,-.009],[-.010,0]]),.0036,BRANCO);C.riscoBraco(s,em([[-.040,-.024],[0,-.036],[.040,-.024]]),.0032,BRANCO);
    // tiras do peito com argola
    C.tira([[s*.150,.995,.044],[s*.146,.930,.042],[s*.140,.875,.042]],.0072,vezes(PRETO,1.9),{chata:.4});C.tira([[s*.150,.905,.048],[s*.146,.880,.048]],.0085,TIRA,{mat:M.metal,chata:.4});
  }
  C.golaAlta({cor:PRETO,dentro:vezes(PRETO,1.6),borda:TIRA,abre:.72,r0:.132,r1:.196,y0:1.062,y1:1.176,cai:.30,fio:.0046});
  // águia nas costas: duas asas de três penas e o corpo em ponta
  {const q=(L,r)=>C.tira(L.map(([x,y])=>[x,y+.948,.0445]),r,BRANCO,{costas:true,passos:2});for(const s of [-1,1]){q([[s*.012,-.006],[s*.040,.014],[s*.078,.052]],.0070);q([[s*.012,-.018],[s*.038,-.004],[s*.068,.024]],.0062);q([[s*.012,-.030],[s*.032,-.020],[s*.054,.000]],.0054);q([[s*.004,.016],[s*.016,.004],[s*.004,-.052]],.0052)}q([[0,.026],[0,.004]],.0050)}
  // cintos com tiras soltas
  C.cinto(.745,.034,[.110,.108,.122],{f:.0290,fivela:{cor:PRATA,tam:[.030,.024]}});C.cinto(.712,.018,TIRA,{mat:M.pano,f:.0300,cai:.012});
  for(const s of [-1,1])C.tira([[s*.060,.742,.034],[s*.100,.706,.036],[s*.140,.650,.034]],.0070,TIRA,{chata:.4});
  // aljava presa atrás do quadril direito, com quatro flechas de pena azul
  {const o=[-.150,.735,-.175],e=[-.34,.90,-.27],n=Math.hypot(...e),d=e.map(v=>v/n),P=[['pelvis',.7],['spine',.3]],em=(t,x=0,zz=0)=>[o[0]+d[0]*t+x*.94,o[1]+d[1]*t+x*.34,o[2]+d[2]*t+zz];
    a.tubo([[...em(-.165),.026,.020],[...em(-.150),.040,.030],[...em(.10),.046,.034],[...em(.155),.050,.037],[...em(.165),.042,.030]],{lados:10,mat:M.couro,cor:[.110,.108,.120],peso:P});for(const t of [-.10,.03,.135])a.tubo([[...em(t-.010),.049,.037],[...em(t+.010),.050,.038]],{lados:10,mat:M.couro,cor:t>.1?TIRA:[.190,.186,.205],peso:P});
    a.tubo([[...em(-.170),.012],[...em(-.196),.018],[...em(-.206),.010]],{lados:8,mat:M.metal,cor:PRATA,peso:P});
    for(const [x,zz,h] of [[-.022,.010,.27],[.004,-.012,.29],[.024,.012,.26],[-.004,.018,.30]]){a.tubo([[...em(.10,x,zz),.0036],[...em(h,x,zz),.0036]],{lados:5,mat:M.metal,cor:[.20,.20,.24],peso:P});for(const g of [0,2.1,4.2]){const u=Math.cos(g)*.016,w=Math.sin(g)*.016;a.tubo([[...em(h-.066,x+u*.2,zz+w*.2),.0016,.0070],[...em(h-.040,x+u,zz+w),.0018,.0120],[...em(h-.010,x+u,zz+w),.0018,.0110],[...em(h,x+u*.6,zz+w*.6),.0010,.0040]],{lados:4,guia:[w,0,-u],mat:M.pano,cor:[.56,.72,.98],peso:P})}}}
  C.afinar();
  // bota preta de cadarço com sola cinza
  C.tenis({alto:.196,f:.015,s:.014,cano:.022,cortes:[[v=>.040-v[1],[.46,.46,.50]],[[v=>v[1]-.040,v=>Math.min(v[2]-.128,.080-v[1])],[.190,.187,.205]],[[v=>v[1]-.040,v=>-Math.min(v[2]-.128,.080-v[1])],[.112,.110,.124]]]});C.cadarco([.34,.34,.38],{n:5,y0:.006});
  for(const s of [-1,1]){C.cintaPerna(s,.188,.020,.0310,[.170,.167,.184],{fivela:{g:1.1,w:.16}});C.anelBraco(s,.350,.026,.0090,[.105,.103,.116],{fivela:{t:.2,w:.26,al:.013}})}
  return C.pronta(partes,PELE_KASUMI,(x,y)=>y>1.13||Math.abs(x)>.27&&y<.722,{luva:{cor:[.105,.103,.116],ate:.566,sobe:.72}});
}

const REIKA_ANDA={...jeitoRachel,largura:.80,rebola:.60,semente:6.1},KASUMI_ANDA={...jeitoRachel,largura:.84,rebola:.55,semente:2.7};
export const HEROIS={
  crane:{nome:'Crane',modelo:'base-02',homem:1,k:1.050,cadeias:cadeiasCrane,cabeca:cabecaCrane,traje:trajeCrane,jeito:{...jeitoMakoto,largura:1.22,semente:3.9},ficha:{...fichaMakoto,corpo:84}},
  reika:{nome:'Reika',modelo:'base-01',homem:0,k:1.045,cadeias:cadeiasReika,cabeca:cabecaReika,traje:trajeReika,jeito:REIKA_ANDA,ficha:{...fichaRachel,corpo:66}},
  kasumi:{nome:'Kasumi',modelo:'base-01',homem:0,k:.957,cadeias:cadeiasKasumi,cabeca:cabecaKasumi,traje:trajeKasumi,jeito:KASUMI_ANDA,ficha:{...fichaRachel,corpo:55}}
};
