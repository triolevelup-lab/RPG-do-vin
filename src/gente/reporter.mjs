// O repórter do plantão: terno azul bem passado, gravata vermelha, bigode aparado e um topete que não
// sai do lugar nem quando ele perde a paciência com a equipe.
import {shape} from '../laboratorio/modules/body.mjs';
import {smooth,mix} from '../laboratorio/core/math/math.mjs';
import {atelie,curva} from '../corpo/atelie.mjs';
import {cranio,amostra} from '../corpo/medidas.mjs';
import {M} from '../nucleo/tintas.mjs';
import {compactar,peca} from './aparencia.mjs';
import {jeitoMakoto,fichaMakoto} from './makoto.mjs';
import {TAU,vezes,curta,cabeleira,maduro,estreito,noRosto,costura,ao} from './costura.mjs';
const PELE=[1,.835,.725],AZUL=[.150,.225,.500],BRANCO=[.95,.95,.98],VERMELHO=[.860,.130,.170],OURO=[.93,.74,.34];
const dourado=k=>[mix(.500,.945,k),mix(.290,.690,k),mix(.100,.285,k)];
const cadeias=()=>[curta('topete',[[.02,1.52,.17],[.01,1.63,.20],[-.05,1.70,.13]],.05),curta('topo',[[0,1.60,-.02],[-.02,1.665,-.03],[-.06,1.700,-.06]],.05),curta('tras',[[0,1.46,-.19],[0,1.34,-.235],[0,1.20,-.215]],.06)];
function cabeca(rig,partes){
  const cad=cadeias(),a=atelie(rig,cad),C=cabeleira(a,cad,{osso:cranio,tom:dourado,sorte:77}),{r}=C,base=shape('base-02'),frente=C.mola('topete'),topo=C.mola('topo'),tras=C.mola('tras');
  // altura da cabeça em cima do ponto (x,z), com o cabelo afastado "f"
  const alto=(x,z,f)=>{let p=1.30,q=1.625;const dentro=y=>{const [,rx,rz,cz]=amostra(cranio,y);return (x/(rx+f))**2+((z-cz)/(rz+f))**2<1};if(dentro(q))return q+f*.55;for(let i=0;i<14;i++){const m=(p+q)/2;if(dentro(m))p=m;else q=m}return p+f*.35};
  C.touca(1.505,1.195,{k:.22,f:.013});
  // nuca e lados penteados para trás, em camadas lisas
  for(let i=0;i<13;i++)C.mecha(mix(2.05,TAU-2.05,i/12),1.36,1.135+.018*r(),.042,{k:[.05,.45],f:.012,solta:.006,vira:0,peso:tras});
  for(const s of [-1,1])for(let i=0;i<9;i++){const y=1.560-.032*i,g=1.00+.030*i;C.fio([C.em(s*g,y,.006),C.em(s*(g+.28),y+.010,.020),C.em(s*(g+.66),y-.004,.024),C.em(s*(g+1.10),y-.040,.022),C.em(s*(g+1.58),y-.085,.018),C.em(s*Math.min(3.10,g+2.05),y-.125,.010)],.032,{k:[.22,.74-.03*i],chata:.27,passos:3,peso:'head',guia:[0,1,0]})}
  // de trás do alto até a nuca
  for(let j=0;j<3;j++)for(let i=0;i<11;i++){const g=mix(1.95,TAU-1.95,i/10)+.05*(r()-.5);C.mecha(g,1.648-.085*j,1.40-.105*j+.02*r(),.050-.004*j,{k:[.16,.66+.2*r()],f:.030-.006*j,solta:.004,vira:.03*(r()-.5),peso:j?'head':topo,gordo:.34})}
  for(const s of [-1,1])C.mecha(s*1.12,1.45,1.285,.018,{k:[.1,.4],f:.008,solta:0,vira:0});// costeleta
  // do repartido (lado esquerdo dele) o cabelo passa por cima e desce do outro lado
  for(let i=0;i<15;i++){const z=mix(.135,-.150,i/14),q=1-i/14,L=[];for(let j=0;j<=6;j++){const u=j/6,x=mix(.098,-.190,u**.94),zz=z-.055*u*u,e=.004+(.034+.040*q)*Math.sin(Math.PI*Math.min(1,u*1.05+.12))**.8;L.push([x,alto(x,zz,.018)+e,zz])}C.fio(L,.036,{k:[.18,.72+.28*r()],chata:.40,passos:3,peso:topo,guia:[0,0,1],forma:[.55,.95,1.08,1.08,1.0,.80,.10]})}
  for(let i=0;i<8;i++){const z=mix(.125,-.140,i/7),L=[];for(let j=0;j<=5;j++){const u=j/5,x=mix(.100,.208,u),zz=z-.06*u;L.push([x,alto(Math.min(.198,x),zz,.020)+.016*Math.sin(Math.PI*Math.min(1,u*1.3))-.030*u,zz])}C.fio(L,.030,{k:[.12,.62],chata:.40,passos:3,peso:'head',guia:[0,0,1]})}
  // topete: sobe da testa, faz a onda e deita para trás
  for(const [x0,x1,s,w,k] of [[.088,-.010,.050,.036,.80],[.052,-.060,.066,.040,.98],[.012,-.105,.070,.041,.86],[-.034,-.146,.062,.040,1],[-.082,-.178,.046,.037,.78],[-.126,-.200,.028,.031,.90]]){const [,rx,rz,cz]=amostra(cranio,1.50),z=cz+Math.sqrt(Math.max(.05,1-(x0/rx)**2))*rz;
    C.fio([[x0,1.500,z+.002],[x0-.004,1.555,z+.020+s*.35],[mix(x0,x1,.28),1.612+s*.55,z+.004+s*.20],[mix(x0,x1,.58),1.640+s,z-.070],[mix(x0,x1,.84),1.640+s*.55,z-.140],[x1,1.625,z-.200]],w,{k:[.10,k],chata:.58,passos:4,peso:frente,guia:[1,0,0],forma:[.62,1.02,1.12,1.10,.88,.55,.03]})}
  // bigode aparado e o ponto eletrônico com o fio enrolado
  for(const s of [-1,1])a.tubo(curva([[s*.003,1.2375,noRosto(base,.003,1.2375,.004),.0072,.0050],[s*.020,1.2385,noRosto(base,.020,1.2385,.004),.0082,.0050],[s*.040,1.2330,noRosto(base,.040,1.2330,.003),.0062,.0040],[s*.054,1.2255,noRosto(base,.054,1.2255,.002),.0012,.0010]],3),{lados:6,mat:M.cabelo,cor:dourado(.12),peso:'head'});
  {a.tubo(curva([[-.216,1.285,-.004,.0030],[-.214,1.245,-.022,.0030],[-.198,1.205,-.034,.0030],[-.176,1.160,-.040,.0030],[-.158,1.110,-.042,.0030]],4),{lados:4,mat:M.couro,cor:[.90,.92,.96],peso:v=>{const k=smooth(1.24,1.14,v[1]);return [['head',1-k],['neck',k]]}});a.bola([-.214,1.300,.004],[.013,.017,.015],{lados:8,voltas:6,mat:M.couro,cor:[.90,.92,.96],peso:'head'})}
  return compactar(a.pronta(),[peca.cabeca(maduro(partes.cabeca,{fino:.05,desce:.010}),PELE),peca.olhos(estreito(partes.olhos,base,.84),[.160,.520,.860])]);
}
const FORMA={tronco:[[.52,.92,.94],[.64,.90,.93],[.74,.87,.91],[.82,.87,.91],[.92,.92,.95],[1.00,.96,.97],[1.08,.95,.96],[1.15,.87,.91],[1.22,.94,.96],[1.28,1,1]],membro:{thigh:[.90,.84,.82],shin:[.82,.82,.90],arm:[.86,.78,.78],forearm:[.78,.78,.94]},pe:.93};
function traje(rig,partes){
  const C=costura(rig,{modelo:'base-02',forma:FORMA,cadeias:cadeias()}),{a,peso}=C,ESCURO=vezes(AZUL,.72),CETIM=vezes(AZUL,.56);
  C.calca({cor:vezes(AZUL,.94),mat:M.pano,folga:.014,boca:.012,barra:.070,junta:.0065,joelho:.0050});
  for(const s of [-1,1])C.costuraPerna(s,[[.02,.66,.017],[.02,.46,.016],[.02,.26,.020],[.02,.11,.026]],.0030,vezes(AZUL,1.30),M.pano);// vinco
  // camisa branca, colarinho dobrado e gravata
  C.regata({cor:BRANCO,mat:M.pano,barra:.690,folga:.013,gola:1.150,lado:.108});
  C.afinar();
  C.gola([[1.076,.118],[1.098,.116],[1.136,.101],[1.143,.092]],BRANCO,{lados:30,frente:.024});
  for(const s of [-1,1])a.folha(4,4,(u,v,c)=>{const g=s*mix(.10,1.15,u),R=.106+.024*v-(c?.006:0),y=1.150-.018*Math.cos(g)-v*mix(.070,.028,u);return [Math.sin(g)*R*1.05,y,Math.cos(g)*R+.012]},{mat:M.pano,cor:vezes(BRANCO,.985),peso:[['neck',.45],['chest',.55]]});
  const z=(x,y,f)=>C.frente(x,y,f),larga=y=>mix(.016,.034,smooth(1.07,.86,y));
  a.folha(4,9,(u,v,c)=>{const y=mix(1.082,.866,v),x=mix(-1,1,u)*larga(y);return z(x,y,.026+.006*(1-(2*u-1)**2)-(c?.007:0))},{mat:M.pano,cor:(v,q)=>Math.abs(((v[1]*22+v[0]*16)%1+1)%1-.5)<.13?vezes(VERMELHO,1.32):VERMELHO,peso:v=>peso(v)});
  a.folha(3,3,(u,v,c)=>{const y=mix(1.122,1.078,v),x=mix(-1,1,u)*mix(.027,.016,v);return z(x,y,mix(.030,.036,v)+.007*(1-(2*u-1)**2)-(c?.008:0))},{mat:M.pano,cor:vezes(VERMELHO,.88),peso:v=>peso(v)});
  // paletó: abre em V até o botão e fecha embaixo, com a barra arredondada
  const abre=y=>y>.868?.100*smooth(.868,1.120,y):-.01+.046*smooth(.700,.600,y),lado=v=>Math.abs(v[0]);
  C.blusa({cor:AZUL,barra:v=>.600+.016*smooth(.09,.0,lado(v))*(v[2]>0?1:0),punho:.345,abre,gola:1.140,tronco:(x,y)=>.031+.010*smooth(.74,.62,y),braco:s=>.024+.012*Math.exp(-(((s-.12)/.07)**2)),dobra:.62});
  C.afinar();
  // lapela larga com o corte do colarinho, gola de trás e pesponto claro
  for(const s of [-1,1]){
    a.folha(4,12,(u,v,c)=>{const y=mix(1.075,.868,v),w=mix(.066,.012,v**1.5)*(v<.16?.74+1.6*v:1),x=abre(y)-.004+w*u;return z(s*x,y+.016*u*(1-v),.043-.006*u-(c?.008:0))},{mat:M.couro,cor:ESCURO,peso:v=>peso(v)});
    a.folha(3,5,(u,v,c)=>{const y=mix(1.150,1.082,v),x=abre(Math.min(1.12,y))-.010+mix(.030,.052,v)*u;return z(s*x,y+.006*u,.046-.005*u-(c?.008:0))},{mat:M.couro,cor:CETIM,peso:v=>peso(v)});
    C.tira([[s*.092,.735,.040],[s*.150,.728,.040]],.0060,ESCURO);C.tira([[s*.092,.722,.041],[s*.150,.715,.041]],.0036,vezes(AZUL,.55));// tampa do bolso
    C.anelBraco(s,.349,.022,.014,BRANCO,{mat:M.pano});for(let i=0;i<3;i++)a.bola(C.voltaBraco(s,.326-i*.013,-1.15,.030),[.0044,.0044,.0044],{lados:6,voltas:4,mat:M.metal,cor:OURO,peso:'forearm'+(s<0?'R':'L')});
  }
  C.tira([[.009,.866,.036],[.010,.780,.036],[.012,.700,.037],[.030,.625,.039]],.0032,ESCURO,{chata:.6});
  for(const y of [.852,.782])a.bola(z(-.012,y,.040),[.0088,.0088,.0050],{lados:9,voltas:5,mat:M.metal,cor:OURO,peso:peso(z(-.012,y,.03))});
  // lenço no bolso do peito e o broche da emissora
  C.tira([[.088,.968,.042],[.140,.976,.041]],.0062,ESCURO);for(const [x,h] of [[.098,.020],[.114,.030],[.130,.018]])a.tubo([[...z(x,.966,.042),.0095,.0045],[...z(x+.003,.976+h*.5,.046),.0072,.0036],[...z(x+.005,.976+h,.045),.0012,.0010]],{lados:5,mat:M.pano,cor:BRANCO,peso:v=>peso(v)});
  a.bola(z(-.112,.992,.047),[.0135,.0135,.0055],{lados:12,voltas:5,mat:M.metal,cor:OURO,peso:peso(z(-.112,.992,.03))});a.bola(z(-.112,.992,.052),[.0085,.0085,.0040],{lados:10,voltas:5,mat:M.neon,cor:[1,.22,.26],peso:peso(z(-.112,.992,.03))});
  C.anelBraco(1,.366,.014,.0095,OURO,{mat:M.metal});// relógio
  C.tenis({alto:.098,f:.004,s:.004,cano:.012,cortes:[[v=>.024-v[1],[.10,.075,.070]],[v=>v[1]-.024,[.300,.150,.090]]]});C.cadarco([.17,.09,.06],{n:4,y0:-.004,laco:false});
  return C.pronta(partes,PELE,(x,y)=>C.naManga(x,y)&&ao(x,y)>.325||y>1.10);
}
export const REPORTER={reporter:{nome:'Repórter',modelo:'base-02',homem:1,k:1,cadeias,cabeca,traje,jeito:{...jeitoMakoto,semente:5.3},ficha:{...fichaMakoto,corpo:74}}};
