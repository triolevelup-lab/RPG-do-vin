// Os Corrompidos. Três moldes leves para os comuns (cores e estragos mudam pela paleta) e os dois
// chefes da folha de referência, costurados com o mesmo cuidado dos heróis. Pele cinza rachada,
// olhos acesos e o sorriso largo são pintados pelo desenhista de gente (nucleo/tintas.mjs).
import {bodyField,shape,makeHead} from '../laboratorio/modules/body.mjs';
import {surface} from '../laboratorio/geometry/mesh.mjs';
import {bind} from '../laboratorio/deformation/skin.mjs';
import {smooth,mix,clamp} from '../laboratorio/core/math/math.mjs';
import {atelie,curva,peleAVista} from '../corpo/atelie.mjs';
import {cranio,cranioF,raioDe} from '../corpo/medidas.mjs';
import {silhueta,FORMAS} from '../corpo/silhueta.mjs';
import {M} from '../nucleo/tintas.mjs';
import {compactar,peca} from './aparencia.mjs';
import {ferramentas,olhosLeves} from './npcs.mjs';
import {P,k} from './fatias.mjs';
import {jeitoMakoto,fichaMakoto} from './makoto.mjs';
import {jeitoRachel,FICHA as fichaRachel} from './personagem.mjs';
import {mix3,TAU,vezes,curta,longa,cabeleira,maduro,estreito,ao,costura,aba} from './costura.mjs';

// ================================================================ os comuns
const zigue=x=>Math.abs((x%1+1)%1*2-1);// vai e volta: a barra rasgada
const rasgo=(g,n,s,a)=>a*(.65*zigue(g*n/TAU+s)+.35*zigue(g*n*2.3/TAU+s*3.1));
const furo=(v,[x,y,rx,ry,frente=1])=>{if(v[2]*frente<0)return 1;const g=Math.atan2(v[1]-y,v[0]-x);return (Math.hypot((v[0]-x)/rx,(v[1]-y)/ry)-1+.22*Math.sin(g*5+x*40))*Math.min(rx,ry)};
// Calça gasta: barra desfiada em cada perna e rasgos no joelho.
function calcaGasta(T,{barra=[.10,.10],furos=[],cor=k(P.baixo),folga=.013,boca=.014,h=.0265}){
  const {a,base}=T;a.roupa(y=>{const f=bodyField(Math.max(y,.10),base),e=folga+boca*smooth(.38,.12,y);return (x,z)=>y<.575?Math.max(f(x,z)-e,.014-Math.abs(x)):f(x,z)-e},[-.27,.02,-.21],[.27,.83,.21],h,{modelo:base.id,mat:M.pano,peso:T.umaPerna,cor,
    corta:v=>{const s=v[0]<0?0:1,g=Math.atan2(v[0]-(s?.105:-.105),v[2]);let m=Math.min(v[1]-barra[s]-rasgo(g,6,s*.37,.055),.778-v[1],.226-Math.abs(v[0]));for(const f of furos)m=Math.min(m,furo(v,f));return m},
    desloca:v=>.0045*Math.sin(v[1]*62+v[0]*30)+.004*Math.exp(-(((v[1]-.37)/.05)**2))*Math.sin(v[1]*120)});
}
// Mão de garra: palma, quatro dedos curvos e a unha preta comprida.
function garras(T,pele=k(P.pele)){
  const {a}=T;for(const s of [-1,1]){const o={lados:5,guia:[0,0,1],mat:M.pele,peso:'hand'+(s<0?'R':'L')},U={...o,lados:4,mat:M.couro,cor:k(0,.14)};
    a.tubo([[s*.334,.704,.010,.029,.029],[s*.343,.674,.012,.036,.024],[s*.352,.642,.016,.040,.022],[s*.357,.618,.020,.036,.020]],{...o,lados:7,cor:pele});
    [[-.018,.548],[.006,.532],[.029,.536],[.050,.552]].forEach(([z,y],i)=>{const q=(i-1.5)*.004;
      a.tubo([[s*.355,.630,.018+z*.8,.0115],[s*(.366+Math.abs(q)),.594,.020+z*1.1,.0110],[s*(.362+Math.abs(q)),y+.018,.026+z*1.2,.0090]],{...o,cor:pele});
      a.tubo([[s*(.363+Math.abs(q)),y+.026,.025+z*1.2,.0094],[s*(.356+Math.abs(q)),y+.004,.030+z*1.25,.0070],[s*(.340+Math.abs(q)),y-.030,.040+z*1.3,.0006]],U)});
    a.tubo([[s*.338,.660,.036,.014],[s*.334,.632,.058,.0125],[s*.330,.612,.068,.010]],{...o,cor:pele});a.tubo([[s*.331,.618,.066,.0095],[s*.326,.600,.074,.0060],[s*.318,.578,.080,.0006]],U)}
}
// Junta roupa, mãos, corpo e rosto num molde só, no corpo já afinado.
function comum(rig,homem,forma,vestir){
  const base=shape(homem?'base-02':'base-01'),T=ferramentas(rig,base,{fino:.94}),visivel=vestir(T);garras(T);
  const afina=silhueta(rig,forma);T.a.afinar(afina);
  const corpo=surface('body',y=>bodyField(y,base),[-.46,.0,-.22],[.46,1.25,.26],.0280);corpo.shapeId=base.id;bind(corpo,rig);
  const vis=peleAVista(corpo,visivel);afina(corpo.positions,corpo.normals,corpo.joints,corpo.weights);
  const cab=maduro(bind(makeHead(.0240,base),rig,'head'),{fino:.16,desce:.014});
  return compactar(T.a.pronta(),[{malha:{...corpo,indices:vis.indices},mat:M.pele,cor:k(0),fatia:P.pele},{malha:cab,mat:M.rosto,cor:k(0),fatia:P.pele},{malha:estreito(olhosLeves(rig,base,8),base,homem?.84:.88),mat:M.olho,cor:k(0),fatia:P.olho}]);
}
const MAGRO={...FORMAS.homem,tronco:[[.52,.86,.88],[.64,.84,.86],[.74,.78,.82],[.82,.74,.80],[.92,.80,.84],[1.00,.84,.88],[1.08,.85,.88],[1.15,.78,.82],[1.22,.92,.94],[1.28,1,1]],membro:{thigh:[.82,.74,.72],shin:[.72,.72,.84],arm:[.68,.60,.62],forearm:[.62,.64,.84]}};
const FORTE={...FORMAS.homem,tronco:[[.52,.96,.97],[.64,.96,.97],[.74,.95,.97],[.82,.96,.98],[.92,1.00,1.01],[1.00,1.03,1.02],[1.08,1.02,1.01],[1.15,.94,.94],[1.22,.97,.98],[1.28,1,1]],membro:{thigh:[.98,.92,.90],shin:[.90,.90,.96],arm:[1.00,.92,.90],forearm:[.90,.90,1.00]}};
const MAGRA={...FORMAS.mulher,tronco:[[.52,.86,.86],[.64,.88,.88],[.70,.88,.88],[.76,.82,.85],[.82,.76,.81],[.87,.73,.79],[.93,.77,.82],[1.00,.83,.88],[1.08,.86,.90],[1.15,.80,.85],[1.22,.95,.97],[1.28,1,1]]};
// tiras soltas de tecido penduradas na barra
function fiapos(T,L,cor){for(const [g,y,comp,w,peso='pelvis'] of L){const r=raioDe(T.base,g,Math.max(.62,y)),x=Math.sin(g),z=Math.cos(g);T.a.tubo([[x*(r+.026),y,z*(r+.026),w,.004],[x*(r+.036),y-comp*.5,z*(r+.036),w*.8,.004],[x*(r+.030),y-comp,z*(r+.030),.002,.002]],{lados:4,guia:[Math.cos(g),0,-Math.sin(g)],mat:M.pano,cor,peso})}}
const COMUNS={
  // o rapaz do moletom: capuz caído, uma manga arrancada, faixa suja no antebraço
  comum1:rig=>comum(rig,true,MAGRO,T=>{const {a,r}=T;
    T.touca(1.500,1.25,.020,.030);
    for(let i=0;i<15;i++)T.mecha(mix(.80,TAU-.80,i/14)+.10*(r()-.5),mix(1.20,1.33,r()),.046,{f:.028,solta:.030+.030*r(),curva:.10*(r()-.5),l:.75+.45*r()});
    for(let i=0;i<10;i++){const g=mix(-1.5,1.5,i/9),h=.030+.045*r();a.tubo(curva([[Math.sin(g)*.030,1.632,.02*Math.cos(g)-.05,.040,.018],[Math.sin(g)*.100,1.648+h*.25,.060*Math.cos(g)-.02,.042,.020],[Math.sin(g)*.152+.016*(r()-.5),1.606+h*.45,.118*Math.cos(g),.030,.015],[Math.sin(g)*.190+.022*(r()-.5),1.560+h*.75,.158*Math.cos(g),.002,.002]],2),{lados:5,mat:M.cabelo,cor:T.C(i%2?1.2:.8),peso:'head'})}
    T.franja([[-.15,-.205,1.285,.8],[-.09,-.135,1.345,1.1],[-.03,-.070,1.300,.8],[.03,.012,1.335,1.2],[.08,.078,1.352,.8],[.13,.150,1.318,1.1],[.17,.208,1.270,.8]],.040,.036);
    // manga esquerda inteira e rasgada no punho; a direita foi arrancada no meio do braço
    T.tronco({manga:.60,barra:.60,folga:.034,franze:.007,barraCor:k(P.cima,.92),limite:v=>{const x=Math.abs(v[0]),y=v[1],g=Math.atan2(v[0],v[2]);if(x>.228)return v[0]>0?y-.735-rasgo(Math.atan2(v[2],y*3),3,.2,.030):y-.905-rasgo(v[2]*30,2,.6,.045);return Math.min(y-.660-rasgo(g,9,.13,.075),furo(v,[-.070,.915,.040,.030]),furo(v,[.045,.800,.034,.024]),furo(v,[.060,.960,.050,.036,-1]))}});
    T.capuz(k(P.cima,.86));for(const s of [-1,1])a.tubo([[...T.frente(s*.040,1.075,.044),.0052],[...T.frente(s*.046,s<0?.90:.985,.046),.0052]],{lados:4,mat:M.pano,cor:k(P.extra,.9),peso:v=>T.peso(v)});
    fiapos(T,[[.5,.70,.10,.012],[1.9,.71,.14,.014],[-1.2,.70,.09,.012],[-2.4,.72,.13,.013],[3.0,.70,.08,.010]],k(P.cima,.8));
    // faixa enrolada no antebraço direito, com a ponta solta
    for(let i=0;i<5;i++)a.tubo([[-.268-.016*i,.842-.034*i,.004,.052-.0022*i,.050-.0022*i],[-.274-.016*i,.826-.034*i,.004,.053-.0022*i,.051-.0022*i]],{lados:9,guia:[0,0,1],mat:M.pano,cor:k(P.extra,i%2?.92:.72),peso:'forearmR'});
    a.tubo([[-.352,.700,.030,.014,.003],[-.362,.630,.052,.012,.003],[-.356,.560,.050,.002,.002]],{lados:4,guia:[0,0,1],mat:M.pano,cor:k(P.extra,.8),peso:'forearmR'});
    calcaGasta(T,{barra:[.16,.10],furos:[[-.105,.375,.040,.050],[.115,.400,.034,.026],[.100,.520,.022,.030]]});T.cinto(.735,.026,k(P.pe,.6),.032);T.sapato({alto:.118,sola:k(0,.62),mat:M.pano});
    return (x,y,z)=>y>1.06||Math.abs(x)>.20&&y<1.00&&y>.30||y<.24&&y>.088||z>0&&y>.33&&y<.55||Math.hypot(x+.07,y-.915)<.10&&z>0||Math.hypot(x-.045,y-.80)<.09&&z>0||Math.hypot(x-.06,y-.96)<.10&&z<0||y<.74&&y>.62}),
  // o operário: capacete partido, colete refletivo em farrapos e as mangas dobradas
  comum2:rig=>comum(rig,true,FORTE,T=>{const {a,r}=T;
    T.touca(1.470,1.22,.012,.0);for(let i=0;i<9;i++)T.mecha(mix(1.15,TAU-1.15,i/8),mix(1.20,1.27,r()),.040,{f:.018,solta:.020,l:.8+.3*r()});for(const [x,f,y] of [[-.13,-.19,1.30],[-.05,-.085,1.355],[.12,.155,1.33]])T.franja([[x,f,y,.9]],.032,.026);
    // capacete com uma lasca faltando na frente e uma rachadura
    const casco=(g,t)=>{const c=Math.cos(g),s=Math.sin(g),R=.262*Math.sin(t),y=1.470+.238*Math.cos(t);return [s*R*.95,y+.012*c,c*R*1.06-.012]};
    a.folha(26,7,(u,v,c)=>{const g=u*TAU,ate=Math.PI*.51-(Math.abs(g-.55)<.42?.42*(1-Math.abs(g-.55)/.42):0)-.05*zigue(g*1.7)*Number(Math.abs(g-.55)<.5),t=mix(.02,ate,v),p=casco(g,t);return c?[p[0]*.94,p[1]-.010,p[2]*.94]:p},{mat:M.couro,cor:(v,q)=>k(P.extra,q[1]>.93?.75:1),peso:'head'});
    a.folha(18,2,(u,v,c)=>{const g=mix(-1.25,1.25,u),p=casco(g,Math.PI*.49),e=.070*v*Math.cos(g*.9)**.7*(1-.65*Number(Math.abs(g-.60)<.28));return [p[0]*(1+e*1.2),p[1]-.018*v-(c?.008:0),p[2]*(1+e*3.2)]},{mat:M.couro,cor:k(P.extra,.82),peso:'head'});
    for(const g of [-.42,0,.42])a.tubo(Array.from({length:7},(_,i)=>{const q=casco(Math.PI+g*.9,mix(-.75,1.35,i/6)*1);return [q[0],q[1]+.006,q[2],.013,.009]}),{lados:5,mat:M.couro,cor:k(P.extra,.88),peso:'head'});
    a.tubo(curva([[.205,1.44,.06,.007],[.228,1.33,.080,.007],[.236,1.22,.110,.007],[.226,1.15,.126,.005]],3),{lados:4,mat:M.pano,cor:k(0,.35),peso:'head'});
    // camisa escura com a manga dobrada e o colete por cima
    T.tronco({manga:.775,barra:.62,folga:.026,franze:.006,cor:k(P.cima),limite:v=>{const x=Math.abs(v[0]),y=v[1];if(x>.228)return y-(v[0]>0?.800:.845)-rasgo(v[2]*26,2,.3,.030);return Math.min(y-.650-rasgo(Math.atan2(v[0],v[2]),8,.5,.050),furo(v,[.075,.790,.036,.030]))}});
    const luz=v=>{const y=v[1],x=Math.abs(v[0]);return Math.abs(y-.795)<.020||Math.abs(y-.890)<.018||x>.088&&x<.122&&y>.90};
    a.roupa(y=>{const f=bodyField(y,T.base);return (x,z)=>f(x,z)-.048},[-.30,.64,-.26],[.30,1.20,.28],.0270,{modelo:'base-02',mat:M.pano,peso:T.semAsa,cor:v=>luz(v)?k(0,1.12):k(P.extra,1.05),
      corta:v=>{const x=Math.abs(v[0]),y=v[1],g=Math.atan2(v[0],v[2]);return Math.min(y-.690-rasgo(g,7,.2,.080),1.135-y-.05*Math.max(0,1-x/.10),.205-x-.05*smooth(.86,.98,y),v[2]>0?x-.026-.030*smooth(.95,1.12,y):1,furo(v,[-.115,.840,.040,.052]),furo(v,[.050,.900,.050,.030,-1]))},desloca:v=>.004*Math.sin(v[1]*50+v[0]*22)});
    fiapos(T,[[.7,.735,.10,.014],[-1.5,.74,.13,.016],[2.6,.73,.12,.014],[-2.7,.74,.09,.013]],k(P.extra,.85));
    calcaGasta(T,{barra:[.075,.14],furos:[[.110,.385,.040,.046],[-.095,.470,.022,.034]],folga:.020,boca:.020});T.cinto(.742,.034,k(0,.26),.036);
    a.bola([.205,.700,.06],[.030,.046,.040],{mat:M.couro,cor:k(0,.30),peso:'pelvis',lados:8,voltas:5});T.sapato({alto:.17,sola:k(0,.5),mat:M.pano});
    return (x,y,z)=>y>1.07||Math.abs(x)>.22&&y<.92&&y>.30||y<.24&&y>.135||z>0&&y>.33&&y<.52||y<.72&&y>.60||Math.hypot(x-.075,y-.79)<.09&&z>0}),
  // a que salta: cabelo claro comprido por cima do rosto, casaco de lã em farrapos
  comum3:rig=>comum(rig,false,MAGRA,T=>{const {a,r}=T;
    T.touca(1.480,1.22,.022,.032);
    for(let i=0;i<19;i++)T.mecha(mix(.72,TAU-.72,i/18)+.08*(r()-.5),mix(.80,1.04,r()),.048,{f:.030,solta:.030+.035*r(),curva:.12*(r()-.5),l:.72+.45*r()});
    for(let i=0;i<9;i++)T.mecha(mix(.95,TAU-.95,(i+.5)/9),mix(.90,1.14,r()),.030,{f:.050,solta:.050,l:1.15});
    // a franja passa por cima de um olho e desce até o queixo
    T.franja([[-.16,-.212,1.225,.8],[-.10,-.160,1.260,1.1],[-.06,-.112,1.205,.85],[-.02,-.060,1.245,1.15],[.04,.030,1.370,.9],[.09,.110,1.352,1.1],[.15,.200,1.262,.8]],.040,.040);
    for(const s of [-1,1])a.tubo(curva([[s*.150,1.56,.105,.022,.014],[s*.205,1.36,.125,.030,.017],[s*.196,1.14,.160,.028,.015],[s*.178,.93,.170,.018,.010],[s*.172,s<0?.76:.84,.160,.002,.002]],3),{lados:5,mat:M.cabelo,cor:(v,q)=>T.C(mix(.75,1.15,q[1])),peso:v=>{const t=smooth(1.20,1.0,v[1]);return [['head',1-t*.7],['chest',t*.7]]}});
    T.tronco({manga:.55,barra:.56,folga:.032,franze:.008,cor:v=>k(P.cima,Math.sin(v[1]*170)>.55?.84:1),limite:v=>{const x=Math.abs(v[0]),y=v[1],g=Math.atan2(v[0],v[2]);if(x>.222)return y-(v[0]>0?.690:.755)-rasgo(v[2]*28,2,.4,.040);return Math.min(y-.600-rasgo(g,10,.31,.090),furo(v,[.085,.805,.032,.026]),furo(v,[-.050,.720,.036,.026]),furo(v,[-.040,.880,.052,.032,-1]))}});
    T.gola(1.070,1.130,.122,.140,k(P.cima,.9),M.pano,.030);
    fiapos(T,[[.3,.65,.11,.013],[1.3,.66,.15,.015],[-.8,.65,.12,.013],[-1.9,.67,.16,.016],[2.6,.66,.12,.014],[-2.9,.65,.10,.012]],k(P.cima,.8));
    a.folha(6,3,(u,v,c)=>T.frente(mix(-.055,.055,u),mix(1.10,1.02,v),c?.004:.010),{mat:M.pano,cor:k(P.extra,.7),peso:v=>T.peso(v)});
    calcaGasta(T,{barra:[.10,.19],furos:[[-.108,.395,.036,.040],[.104,.360,.040,.052],[-.110,.250,.026,.034]],folga:.009,boca:.006});T.sapato({alto:.20,sola:k(0,.4),mat:M.pano});
    return (x,y,z)=>y>1.05||Math.abs(x)>.25&&y<.80&&y>.35||y<.30&&y>.165||z>0&&y>.20&&y<.50||Math.hypot(x-.085,y-.805)<.08&&z>0||Math.hypot(x+.04,y-.88)<.10&&z<0})
};
// paletas: [livre, pele, cabelo, cima, baixo, pé, detalhe, íris]
const VERMELHO=[1,.16,.12],BRASA=[1,.42,.14],GELO=[.86,.92,1],VIOLETA=[.80,.42,1];
export const PALETA_CORROMPIDA=[
  [[1,1,1],[.560,.560,.610],[.115,.100,.130],[.270,.285,.350],[.205,.220,.300],[.300,.290,.310],[.640,.600,.560],VERMELHO],
  [[1,1,1],[.500,.505,.560],[.180,.150,.160],[.270,.265,.310],[.250,.245,.285],[.200,.170,.165],[.960,.500,.130],BRASA],
  [[1,1,1],[.620,.610,.665],[.700,.680,.740],[.420,.250,.300],[.185,.180,.225],[.160,.150,.180],[.560,.540,.600],GELO],
  [[1,1,1],[.525,.535,.570],[.330,.290,.310],[.420,.330,.250],[.260,.250,.270],[.560,.540,.560],[.480,.250,.250],GELO],
  [[1,1,1],[.575,.560,.620],[.080,.075,.095],[.310,.330,.300],[.225,.235,.310],[.240,.200,.180],[.300,.660,.760],VERMELHO],
  [[1,1,1],[.545,.535,.600],[.240,.170,.220],[.300,.300,.440],[.240,.200,.240],[.200,.180,.210],[.440,.420,.520],VIOLETA]
];

// ================================================================ os chefes
// Capuz levantado: um túnel de pano em volta da cabeça. u corre pela beirada (de um lado, por cima, ao
// outro) e v vai da frente até a nuca. A frente fica recuada, para o rosto aparecer visto de cima.
const CAPUZ={v:[0,.16,.42,.68,.87,1],z:[.176,.128,-.020,-.168,-.246,-.272],w:[.240,.264,.284,.250,.158,0],h:[.268,.296,.308,.266,.176,.060],bx:[.112,.140,.176,.150,.090,0],bz:[.158,.110,-.012,-.120,-.160,-.172]};
const deCurva=(L,v)=>{const X=CAPUZ.v;let i=1;while(i<X.length-1&&X[i]<v)i++;const t=clamp((v-X[i-1])/(X[i]-X[i-1]),0,1),a=L[Math.max(0,i-2)],b=L[i-1],c=L[i],d=L[Math.min(X.length-1,i+1)];return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))};
function pontoCapuz(u,v,dentro,{sobe=0,baixo=1.085,bico=.020}){
  const s=2*u-1,q=Math.abs(s),l=s<0?-1:1,z=deCurva(CAPUZ.z,v),w=deCurva(CAPUZ.w,v),h=deCurva(CAPUZ.h,v),C=1.425+sobe*.3;let p;
  if(q<.60){const t=q/.60*Math.PI/2,o=1+.018*Math.sin(t*5+v*9)*v;p=[l*w*Math.sin(t)**.92*o,C+h*Math.cos(t)*o+bico*Math.exp(-((q/.16)**2))*(1-v),z+.034*Math.cos(t)*(1-v)]}
  else{const e=(q-.60)/.40,k2=smooth(0,1,e),dobra=.012*Math.sin(e*Math.PI)*Math.sin(v*16+1);p=[l*(mix(w,deCurva(CAPUZ.bx,v),e**1.35)+dobra),mix(C,baixo+sobe,e),mix(z,deCurva(CAPUZ.bz,v),k2)]}
  if(!dentro)return p;const m=[0,clamp(p[1],1.20,1.44),-.04],d=p.map((x,i)=>x-m[i]),n=Math.hypot(...d)||1;return p.map((x,i)=>x-d[i]/n*.0095);
}
function capuzAlto(a,{cor,dentro,borda,fio=.0050,sobe=0,baixo,bico}){
  const op={sobe,baixo,bico},peso=v=>{const t=smooth(1.27,1.10,v[1]);return [['head',1-t],['neck',t*.30],['chest',t*.70]]};
  // o lado de dentro é reconhecido pela distância: fica um dedo para dentro
  a.folha(34,15,(u,v,c)=>pontoCapuz(u,v,c,op),{mat:M.pano,peso,cor:(v,q,i)=>i>=35*16?dentro:mix3(cor,vezes(cor,1.45),.5+.5*Math.sin(q[0]*19+q[1]*7))});
  if(borda){const L=[];for(let i=0;i<=44;i++)L.push([...pontoCapuz(i/44,0,0,op),fio]);a.tubo(L,{lados:5,mat:M.pano,cor:borda,peso})}
}
const metade=(m,s)=>{const I=[];for(let i=0;i<m.indices.length;i+=3)if(m.positions[m.indices[i]*3]*s>0)I.push(m.indices[i],m.indices[i+1],m.indices[i+2]);return {...m,indices:new Uint32Array(I)}};
// une a malha do rosto e a da roupa: as duas usam a mesma lista de molas
function unir(a,b){
  const dados=new Uint8Array(a.dados.length+b.dados.length),n=a.pontos,I=new (n+b.pontos<65536?Uint16Array:Uint32Array)(a.indices.length+b.indices.length);
  dados.set(a.dados);dados.set(b.dados,a.dados.length);I.set(a.indices);b.indices.forEach((v,i)=>{I[a.indices.length+i]=v+n});return {dados,indices:I,pontos:n+b.pontos,soltos:b.soltos};
}
// ---- o casaco comprido dos dois: seis panos na barra, cada um com a mola dele
const PANOS=[['casE1',.80,.46,.50],['casE2',1.70,.52,.54],['casE3',2.66,.54,.58],['casD1',-.80,.46,.50],['casD2',-1.70,.52,.54],['casD3',-2.66,.54,.58]];
const barraDoCasaco=(y1,frente)=>PANOS.map(([nome,g,larg,abre],i)=>{const n=i%3,lado=g>0?0:1,ponta=n===0?[lado?0:frente,lado?frente:0]:[0,0];return aba(nome,{g,larg,abre,ponta,bico:1.6,y0:.738,y1:y1+(n===0?0:.012),r:n===1?.196:.190,sai:n===2?.110:.095,fundo:.84},{peso:3.6})});

const PRETO=[.112,.108,.124],RUBRO=[.800,.075,.090],ROXO=[.440,.250,.780],ACO=[.62,.62,.68];
// ================================================================ Corrompido A
const PELE_A=[.585,.572,.615],breu=t=>[mix(.040,.200,t),mix(.034,.165,t),mix(.050,.225,t)];
const cadeiasA=()=>[curta('frenteE',[[.05,1.55,.15],[.092,1.44,.222],[.110,1.32,.236]]),curta('frenteD',[[-.05,1.55,.15],[-.092,1.44,.222],[-.110,1.32,.236]]),...barraDoCasaco(.262,.050)];
const FORMA_A={tronco:[[.52,.88,.90],[.64,.86,.89],[.74,.83,.87],[.82,.82,.86],[.92,.88,.90],[1.00,.93,.94],[1.08,.93,.94],[1.15,.86,.90],[1.22,.94,.96],[1.28,1,1]],membro:{thigh:[.88,.80,.78],shin:[.78,.78,.88],arm:[.86,.78,.78],forearm:[.78,.78,.92]},pe:.96};
function chefeA(rig,partes){
  const cad=cadeiasA(),cd=cadeiasA(),a0=atelie(rig,cd),H=cabeleira(a0,cd,{osso:cranio,tom:breu,sorte:71}),E=H.mola('frenteE'),D=H.mola('frenteD'),{r,lado}=H;
  // só o cabelo que escapa do capuz: franja bagunçada caindo nos olhos e os lados
  H.touca(1.475,1.24,{f:.012,alto:.018});
  for(const [x,fim,y,w,t] of [[-.62,-.182,1.248,.032,-.016],[-.48,-.148,1.296,.042,-.022],[-.32,-.104,1.330,.044,-.020],[-.14,-.052,1.352,.038,-.012],[.06,.004,1.268,.032,.016],[.24,.062,1.350,.040,.018],[.40,.112,1.322,.044,.022],[.54,.154,1.290,.040,.020],[.66,.186,1.240,.030,.014]])H.franja(x,fim,y,w,{k:.60,f:.026,arco:t,sobe:.004,peso:x<.05?D:E});
  for(const [x,fim,y,w,t] of [[-.56,-.194,1.300,.022,-.020],[-.38,-.128,1.286,.024,-.030],[-.20,-.078,1.300,.024,.012],[-.02,-.030,1.286,.022,-.020],[.14,.036,1.310,.022,.020],[.32,.090,1.284,.024,-.012],[.50,.140,1.300,.024,.026],[.62,.198,1.292,.020,.014]])H.franja(x,fim,y,w,{k:1.15*(.8+.4*r()),f:.040,arco:t,sobe:.010,peso:x<.05?D:E});
  for(const s of [-1,1])for(const [g,y0,y1,w] of [[.96,1.50,1.195,.026],[1.10,1.51,1.175,.030],[1.26,1.52,1.215,.032]])H.mecha(s*g+.03*(r()-.5),y0,y1+.02*r(),w,{k:[.02,.9],f:.024,solta:.010,vira:s*.05,peso:'head'});
  const o=estreito(partes.olhos,shape('base-02'),.80);
  const rosto=compactar(a0.pronta(),[peca.cabeca(maduro(partes.cabeca,{fino:.15,desce:.018}),PELE_A),peca.olhos(metade(o,-1),[.93,.93,1]),peca.olhos(metade(o,1),[1,.10,.08])]);
  // ---- roupa
  const C=costura(rig,{modelo:'base-02',forma:FORMA_A,cadeias:cad}),{a,peso}=C,CALCA=[.128,.124,.140],CAMISA=[.150,.146,.162],COURO=[.100,.096,.108];
  C.calca({cor:CALCA,folga:.015,boca:.020,barra:.150,junta:.0130,joelho:.0090,mat:M.pano});
  for(const s of [-1,1]){C.costuraPerna(s,[[1.45,.66,.019],[1.45,.52,.018],[1.45,.40,.018]],.0034,vezes(CALCA,1.9),M.pano);C.bolso(s,1.0,2.05,.430,.560,.014,.050,vezes(CALCA,1.18),M.pano);C.bolso(s,.95,2.10,.530,.576,.016,.058,vezes(CALCA,1.45),M.pano);C.placa(s,-.70,.78,.330,.440,.012,.032,[.170,.164,.184],{perfil:.2,ponta:.016})}
  // tiras: duas na coxa direita, uma vermelha pendurada na esquerda
  C.cintaPerna(-1,.585,.026,.026,COURO,{fivela:{g:.30,w:.15}});C.cintaPerna(-1,.520,.024,.025,COURO,{fivela:{g:.30,w:.15}});C.bolso(-1,1.15,1.95,.470,.610,.026,.062,vezes(PRETO,1.3),M.couro);
  C.cintaPerna(1,.560,.024,.025,COURO,{fivela:{g:.40,w:.15}});C.costuraPerna(1,[[.20,.640,.030],[.26,.560,.034],[.12,.470,.034]],.0062,RUBRO,M.pano);C.costuraPerna(1,[[.42,.610,.030],[.46,.540,.034]],.0048,RUBRO,M.pano);
  // camisa preta de gola alta com recortes
  C.regata({cor:CAMISA,mat:M.pano,barra:.690,folga:.016,gola:1.150,lado:.150});
  for(const s of [-1,1]){C.linha([[s*.030,1.060,.019],[s*.052,.980,.019],[s*.048,.80,.019]],.0030,vezes(PRETO,2.3));C.linha([[s*.090,1.030,.019],[s*.072,.960,.019],[s*.086,.86,.019]],.0026,vezes(PRETO,2.0))}C.linha([[0,1.075,.019],[0,.90,.019],[0,.74,.019]],.0030,vezes(PRETO,2.4));
  C.afinar();
  a.aneis([[1.094,.112],[1.104,.122],[1.130,.120],[1.160,.121],[1.184,.116],[1.192,.106]],{lados:28,fecha:false,aberta:true,mat:M.pano,cor:[.176,.170,.190],peso:[['neck',.80],['chest',.20]],fn:(q,g)=>[q[0]*1.03,q[1]-.012*Math.cos(g),q[2]+.006+.020*Math.max(0,Math.cos(g))]});
  a.aneis([[1.128,.1215],[1.133,.1250],[1.138,.1215]],{lados:28,fecha:false,aberta:true,mat:M.pano,cor:vezes(PRETO,1.0),peso:[['neck',.80],['chest',.20]],fn:(q,g)=>[q[0]*1.03,q[1]-.012*Math.cos(g),q[2]+.006+.020*Math.max(0,Math.cos(g))]});
  // casaco aberto, com a fita vermelha dos dois lados do zíper
  const abre=y=>.066+.050*smooth(.94,1.10,y)+.012*smooth(.86,.74,y),fita=v=>v[2]>0&&!C.naManga(v[0],v[1])?.0135-(Math.abs(v[0])-abre(v[1])):-1,punho=v=>C.naManga(v[0],v[1])?ao(v[0],v[1])-.296:-1;
  const ombro=v=>C.naManga(v[0],v[1])?-1:Math.min(v[1]-1.030-.04*Math.abs(v[2]),Math.abs(v[0])-.120);
  C.blusa({barra:v=>.722,punho:.338,abre,gola:1.135,tronco:(x,y)=>.036+.010*Math.exp(-(((y-.76)/.03)**2)),braco:s=>.030+.016*Math.exp(-(((s-.12)/.07)**2))+.020*Math.exp(-(((s-.27)/.045)**2)),dobra:1.40,
    cortes:[[[fita],RUBRO],[[v=>-fita(v),ombro],vezes(PRETO,1.5)],[[v=>-fita(v),v=>-ombro(v),punho],vezes(PRETO,1.55)],[[v=>-fita(v),v=>-ombro(v),v=>-punho(v)],PRETO]]});
  C.afinar();
  for(const s of [-1,1]){
    C.tira([[s*.150,1.020,.044],[s*.164,.94,.042],[s*.158,.80,.042]],.0046,vezes(PRETO,2.1));C.anelBraco(s,.262,.020,.050,COURO,{fivela:{t:.7,w:.22,al:.013}});
    C.tira([[s*.120,.800,.046],[s*.150,.780,.046]],.0060,vezes(PRETO,2.0),{chata:.4});
  }
  // braço esquerdo: duas tiras vermelhas com fivela e a etiqueta; no peito, a presilha vermelha
  for(const s of [.094,.140])C.anelBraco(1,s,.022,.052,RUBRO,{mat:M.pano,fivela:{t:.15,w:.22,al:.015,cor:[.20,.19,.22]}});C.placaBraco(1,.082,.152,-.42,.42,.050,.060,vezes(PRETO,1.2));C.riscoBraco(1,[[.096,-.30,.063],[.140,-.30,.063]],.0036,RUBRO);C.riscoBraco(1,[[.096,.30,.063],[.140,.30,.063]],.0036,RUBRO);
  C.anelBraco(-1,.112,.020,.050,vezes(RUBRO,.85),{mat:M.pano});
  C.tira([[.128,.985,.048],[.128,.905,.046]],.0085,RUBRO,{chata:.4});C.tira([[.112,.962,.050],[.146,.962,.050]],.0050,RUBRO,{chata:.5});C.tira([[.128,.905,.050],[.124,.872,.050]],.0050,ACO,{mat:M.metal,chata:.5});
  // o V das costas
  {const q=(L,r)=>C.tira(L.map(([x,y])=>[x,y+.885,.0455]),r,RUBRO,{costas:true,passos:2,chata:.35});for(const s of [-1,1]){q([[s*.092,.100],[s*.060,.018],[0,-.112]],.0100);q([[s*.056,.092],[s*.036,.030],[0,-.052]],.0072);q([[s*.092,.100],[s*.052,.062]],.0058)}q([[0,.118],[0,.050]],.0078);q([[0,.026],[0,-.020]],.0058)}
  C.cinto(.712,.036,COURO,{f:.030,fivela:{cor:ACO,tam:[.036,.026]}});for(const s of [-1,1])C.tira([[s*.075,.752,.034],[s*.078,.700,.036]],.0075,vezes(COURO,1.5),{chata:.4});
  C.estojo(.85,.672,.050,.120,.034,vezes(PRETO,1.25),{f:.040});C.estojo(-1.25,.690,.062,.070,.040,vezes(PRETO,1.3),{f:.038,tampa:vezes(PRETO,1.9)});C.estojo(2.7,.700,.076,.060,.040,vezes(PRETO,1.25),{f:.038,tampa:vezes(PRETO,1.8)});
  C.afinar();
  C.golaAlta({cor:RUBRO,dentro:vezes(PRETO,1.3),borda:vezes(PRETO,1.5),abre:.70,r0:.138,r1:.214,y0:1.050,y1:1.128,cai:.55,fio:.0046});
  capuzAlto(a,{cor:vezes(PRETO,1.05),dentro:vezes(RUBRO,.72),borda:vezes(PRETO,1.8),sobe:.018,baixo:1.080});
  for(const [nome,g] of PANOS)C.aba(nome,{cor:vezes(PRETO,Math.abs(g)>1&&Math.abs(g)<2?1.12:1.0),dentro:vezes(RUBRO,.72),borda:Math.abs(g)<1?RUBRO:vezes(PRETO,1.9),fio:Math.abs(g)<1?.0056:.0040});
  a.marcar();
  // botas de sola vermelha
  C.tenis({alto:.236,f:.016,s:.015,cano:.028,cortes:[[v=>.026-v[1],RUBRO],[[v=>v[1]-.026,v=>.040-v[1]],[.085,.082,.094]],[[v=>v[1]-.040,v=>Math.min(v[2]-.124,.086-v[1])],[.180,.174,.194]],[[v=>v[1]-.040,v=>-Math.min(v[2]-.124,.086-v[1])],[.120,.116,.130]]]});C.cadarco([.24,.24,.27],{n:4,y0:.007,laco:false});
  for(const s of [-1,1]){C.cintaPerna(s,.214,.024,.037,COURO,{fivela:{g:.9,w:.17}});C.cintaPerna(s,.166,.022,.037,COURO,{fivela:{g:.9,w:.17}});C.costuraPerna(s,[[2.3,.222,.041],[2.3,.120,.040]],.0044,RUBRO,M.pano)}
  for(const s of [-1,1])C.anelBraco(s,.352,.024,.0090,COURO,{fivela:{t:.2,w:.24,al:.013}});
  return unir(rosto,C.pronta(partes,PELE_A,(x,y,z)=>C.naManga(x,y)&&ao(x,y)>.305||y>1.186,{luva:{cor:[.112,.106,.120],ate:.572,sobe:.716}}));
}

// ================================================================ Corrompida B
// Casaco com violeta, blusa de gola que entra no cinto, bermuda por cima da meia-calça grossa e botas altas.
const PELE_B=[.655,.640,.690],neve=t=>[mix(.560,.900,t),mix(.535,.890,t),mix(.640,.960,t)];
const cadeiasB=()=>[...[-1,1].map(s=>longa('lado'+s,[[s*.176,1.44,.120],[s*.206,1.27,.150],[s*.196,1.10,.172],[s*.182,.94,.172],[s*.172,.79,.156]],{raio:.026,firmeza:5.4})),curta('franja',[[0,1.56,.17],[0,1.44,.225],[0,1.31,.238]]),...barraDoCasaco(.330,.085).map(c=>({...c,forma:{...c.forma,r:c.forma.r-.004}}))];
const FORMA_B={...FORMAS.mulher,tronco:[[.52,.90,.90],[.64,.94,.93],[.70,.94,.94],[.76,.86,.89],[.82,.77,.83],[.87,.74,.81],[.93,.80,.86],[1.00,.86,.92],[1.08,.89,.93],[1.15,.83,.88],[1.22,.95,.97],[1.28,1,1]],membro:{thigh:[.90,.80,.78],shin:[.78,.78,.86],arm:[.80,.70,.72],forearm:[.72,.75,.92]}};
function chefeB(rig,partes){
  const cad=cadeiasB(),cd=cadeiasB(),a0=atelie(rig,cd),H=cabeleira(a0,cd,{osso:cranioF,tom:neve,sorte:64}),{r}=H,F=H.mola('franja');
  H.touca(1.478,1.22,{f:.012,alto:.012,k:.25});
  for(const [x,fim,y,w,t] of [[-1.05,-.204,1.232,.034,-.004],[-.78,-.160,1.300,.040,-.010],[-.50,-.108,1.336,.042,-.012],[-.22,-.054,1.330,.038,-.010],[.08,.006,1.262,.032,.012],[.40,.070,1.338,.042,.012],[.70,.128,1.324,.042,.012],[1.05,.202,1.234,.034,.006]])H.testa(x,fim,y,w,{k:.70,f:.022,arco:t,peso:F});
  for(const [x,fim,y,w,t] of [[-1.10,-.222,1.262,.022,-.008],[-.64,-.140,1.288,.024,.012],[-.34,-.086,1.276,.024,-.014],[-.06,-.026,1.300,.022,-.016],[.22,.036,1.302,.022,.012],[.54,.100,1.286,.026,-.010],[.88,.172,1.278,.024,.012],[1.12,.224,1.258,.020,.008]])H.testa(x,fim,y,w,{k:1,f:.038,arco:t,peso:F});
  // duas cascatas saem do capuz e descem pela frente do casaco
  for(const s of [-1,1]){const m=H.mola('lado'+s,1);for(let i=0;i<11;i++){const d=(i-5)/5,q=(i%3-1)*.012,fim=.79+.075*Math.sin(i*2.7+s);H.fio([[s*(.160+.012*d),1.520,.090+.026*d],[s*(.196+.014*d),1.380,.118+.030*d+q],[s*(.206+.020*d),1.230,.156+.022*d+q],[s*(.200+.024*d),1.070,.180+.012*d+q],[s*(.190+.026*d),.930,.182+q],[s*(.180+.028*d+.012*Math.sin(i*3)),fim,.164+q]],i%2?.030:.022,{k:[i%2?.10:.45,i%2?.75:1.05],chata:.52,peso:m,passos:4})}}
  for(let i=0;i<4;i++)for(const s of [-1,1])H.mecha(s*(1.05+.16*i),1.50,1.12+.04*r(),.030,{k:[.2,.8],f:.020,solta:.010,vira:s*.03,peso:'head'});
  const rosto=compactar(a0.pronta(),[peca.cabeca(maduro(partes.cabeca,{fino:.09,desce:.011}),PELE_B),peca.olhos(estreito(partes.olhos,shape('base-01'),.86),[.95,.92,1])]);
  // ---- roupa
  const C=costura(rig,{modelo:'base-01',forma:FORMA_B,cadeias:cad}),{a}=C,MEIA=[.150,.142,.168],TOPO=[.135,.128,.148],COURO=[.100,.094,.110],BERMUDA=[.118,.112,.130];
  C.calca({cor:MEIA,folga:.006,boca:.0,barra:.150,topo:.760,junta:.0020,joelho:.0018,mat:M.preto});
  // bermuda até o meio da coxa, com a barra dobrada
  C.calca({cor:BERMUDA,folga:.017,boca:0,barra:.505,topo:.772,junta:0,joelho:0,mat:M.pano,h:.0138});
  for(const s of [-1,1]){C.cintaPerna(s,.514,.026,.0225,vezes(BERMUDA,1.7),{mat:M.pano});C.costuraPerna(s,[[.55,.735,.022],[.95,.690,.023],[1.20,.660,.023]],.0032,vezes(BERMUDA,2.2),M.pano)}
  C.cintaPerna(-1,.440,.028,.0110,COURO,{fivela:{g:.45,w:.17}});C.bolso(-1,1.10,1.95,.400,.485,.012,.040,vezes(PRETO,1.3),M.couro);C.costuraPerna(-1,[[1.05,.500,.026],[1.00,.462,.018]],.0062,COURO,M.couro);
  C.regata({cor:TOPO,mat:M.pano,barra:.735,folga:.011,gola:1.128,lado:.150});
  for(const s of [-1,1])C.linha([[s*.082,1.035,.014],[s*.070,.960,.014],[s*.060,.860,.014],[s*.066,.775,.014]],.0028,vezes(TOPO,2.0));C.linha([[-.070,.905,.014],[0,.893,.014],[.070,.905,.014]],.0028,vezes(TOPO,2.0));
  C.afinar();
  a.aneis([[1.072,.098],[1.082,.107],[1.110,.104],[1.140,.104],[1.160,.100],[1.166,.091]],{lados:26,fecha:false,aberta:true,mat:M.pano,cor:[.168,.160,.184],peso:[['neck',.80],['chest',.20]],fn:(q,g)=>[q[0],q[1]-.010*Math.cos(g),q[2]+.004]});
  // casaco largo com os ombros e os punhos violeta
  const abre=y=>.080+.052*smooth(.94,1.08,y)+.010*smooth(.86,.76,y),fita=v=>v[2]>0&&!C.naManga(v[0],v[1])?.0120-(Math.abs(v[0])-abre(v[1])):-1,s_=v=>C.naManga(v[0],v[1])?ao(v[0],v[1]):-9;
  const punho=v=>s_(v)-.286,vivo=v=>.0050-Math.abs(s_(v)-.262),ombro=v=>C.naManga(v[0],v[1])?-1:Math.min(v[1]-1.030-.04*Math.abs(v[2]),Math.abs(v[0])-.112,.030-Math.abs(v[2]+.002));
  C.blusa({barra:v=>.748,punho:.344,abre,gola:1.112,tronco:(x,y)=>.038+.010*Math.exp(-(((y-.79)/.03)**2)),braco:s=>.034+.022*Math.exp(-(((s-.13)/.075)**2))+.030*Math.exp(-(((s-.27)/.045)**2)),dobra:1.45,
    cortes:[[[fita],ROXO],[[v=>-fita(v),punho],ROXO],[[v=>-fita(v),v=>-punho(v),vivo],vezes(ROXO,1.2)],[[v=>-fita(v),v=>-punho(v),v=>-vivo(v),ombro],ROXO],[[v=>-fita(v),v=>-punho(v),v=>-vivo(v),v=>-ombro(v)],PRETO]]});
  C.afinar();
  // braço esquerdo: duas cintas e o emblema violeta; no peito a presilha
  for(const s of [.080,.128])C.anelBraco(1,s,.018,.056,COURO,{fivela:{t:.35,w:.22,al:.013}});C.placaBraco(1,.150,.214,-.50,.50,.052,.064,ROXO);C.riscoBraco(1,[[.166,-.26,.067],[.200,-.26,.067],[.200,.10,.067]],.0042,[.88,.84,.96]);C.riscoBraco(1,[[.166,.02,.067],[.166,.26,.067],[.186,.26,.067]],.0042,[.88,.84,.96]);
  C.anelBraco(-1,.108,.018,.056,COURO,{fivela:{t:.35,w:.22,al:.013}});
  for(const s of [-1,1]){C.tira([[s*.132,1.000,.046],[s*.146,.93,.044],[s*.142,.83,.044]],.0042,vezes(ROXO,.95));C.tira([[s*.118,.850,.048],[s*.146,.835,.048]],.0056,vezes(PRETO,2.2),{chata:.4})}
  C.tira([[-.118,.965,.050],[-.118,.900,.048]],.0072,ROXO,{chata:.4});C.tira([[-.118,.898,.050],[-.114,.868,.050]],.0046,ACO,{mat:M.metal,chata:.5});
  // nas costas, a marca em violeta
  {const q=(L,r)=>C.tira(L.map(([x,y])=>[x,y+.900,.0475]),r,ROXO,{costas:true,passos:2,chata:.35});for(const s of [-1,1]){q([[s*.078,.086],[s*.050,.016],[0,-.096]],.0086);q([[s*.046,.078],[s*.030,.026],[0,-.044]],.0062)}q([[0,.100],[0,.042]],.0066)}
  C.cinto(.742,.034,COURO,{f:.026,fivela:{cor:ACO,tam:[.032,.024]}});C.cinto(.704,.022,vezes(COURO,1.5),{f:.032,cai:-.020,fivela:{cor:ACO,tam:[.022,.015]}});
  C.estojo(-1.05,.660,.046,.104,.034,vezes(PRETO,1.25),{f:.036});C.estojo(1.30,.700,.058,.062,.036,vezes(PRETO,1.3),{f:.036,tampa:vezes(ROXO,.8)});
  C.afinar();
  C.golaAlta({cor:vezes(PRETO,1.1),dentro:vezes(ROXO,.85),borda:ROXO,abre:.74,r0:.128,r1:.202,y0:1.040,y1:1.118,cai:.50,fio:.0046});
  capuzAlto(a,{cor:vezes(PRETO,1.05),dentro:vezes(ROXO,.62),borda:ROXO,fio:.0062,sobe:.004,baixo:1.062});
  for(const [nome,g] of PANOS)C.aba(nome,{cor:vezes(PRETO,Math.abs(g)>1&&Math.abs(g)<2?1.12:1.0),dentro:vezes(ROXO,.62),borda:ROXO,fio:Math.abs(g)<1?.0056:.0046});
  a.marcar();
  // botas de cano alto cheias de fivelas
  C.tenis({alto:.300,f:.013,s:.016,cano:.019,cortes:[[v=>.036-v[1],[.150,.144,.165]],[[v=>v[1]-.036,v=>Math.min(v[2]-.122,.082-v[1])],[.178,.170,.194]],[[v=>v[1]-.036,v=>-Math.min(v[2]-.122,.082-v[1])],[.112,.106,.122]]]});C.cadarco([.30,.29,.34],{n:4,y0:.006,laco:false});
  for(const s of [-1,1])for(const [y,h] of [[.284,.022],[.240,.022],[.196,.022],[.150,.020]])C.cintaPerna(s,y,h,.0275,vezes(COURO,1.25),{fivela:{g:.75,w:.20}});
  for(const s of [-1,1])C.anelBraco(s,.354,.022,.0085,COURO,{fivela:{t:.2,w:.24,al:.012}});
  return unir(rosto,C.pronta(partes,PELE_B,(x,y)=>y>1.13||Math.abs(x)>.27&&y<.730,{luva:{cor:[.112,.104,.122],ate:.566,sobe:.72}}));
}

// ================================================================ quem é quem
const TORTO={largura:1.28,rebola:.70,torce:1.25,joelho:.92,coluna:{quadril:[.030,.026,.026],peso:[.020,.014,.010],ombros:[.080,.110,.130],depois:[-.020,-.050,-.050],costas:[-.050,-.055,-.060],mola:[.012,.018,.020]}};
const mau=(semente,mais)=>({...jeitoMakoto,...TORTO,semente,...mais}),ma=(semente,mais)=>({...jeitoRachel,...TORTO,largura:1.0,semente,...mais});
export const CORROMPIDOS={
  comum1:{nome:'Corrompido',tipo:'garra',homem:true,k:1.00,modelo:'base-02',molde:COMUNS.comum1,cadeias:()=>[],jeito:mau(4.1),ficha:{...fichaMakoto,corpo:70},postura:'morto'},
  comum2:{nome:'Corrompido',tipo:'cano',homem:true,k:1.07,modelo:'base-02',molde:COMUNS.comum2,cadeias:()=>[],jeito:mau(5.3),ficha:{...fichaMakoto,corpo:92},postura:'morto',armas:{perto:{arma:'cano',postura:'cano',pega:[0,0,0]}}},
  comum3:{nome:'Corrompida',tipo:'bote',homem:false,k:1.00,modelo:'base-01',molde:COMUNS.comum3,cadeias:()=>[],jeito:ma(6.7),ficha:{...fichaRachel,corpo:58},postura:'morto'},
  chefeA:{nome:'Corrompido',tipo:'chefeA',chefe:true,homem:true,k:1.10,modelo:'base-02',molde:chefeA,cadeias:cadeiasA,jeito:{...jeitoMakoto,largura:1.20,semente:7.7},ficha:{...fichaMakoto,corpo:86},postura:'chefeA',
    armas:{longe:{arma:'fuzil',postura:'chefeA',pega:[0,0,0],guarda:{osso:'chest',p:[-.03,.00,-.215],z:[.05,-.18,-.98],y:[.62,.78,-.10]}},perto:{arma:'machadinhaA',postura:'chefeAm',pega:[0,0,0],guarda:{osso:'pelvis',p:[.185,.060,-.050],z:[.06,.96,-.26],y:[-.10,-.26,-.96]}}}},
  chefeB:{nome:'Corrompida',tipo:'chefeB',chefe:true,homem:false,k:1.02,modelo:'base-01',molde:chefeB,cadeias:cadeiasB,jeito:{...jeitoRachel,largura:.92,rebola:.72,semente:8.9},ficha:{...fichaRachel,corpo:62},postura:'chefeB',
    armas:{longe:{arma:'pistolaB',postura:'chefeB',pega:[0,0,0],guarda:{osso:'thighR',p:[-.100,-.10,.012],z:[0,.98,-.17],y:[0,.17,.98]}},perto:{arma:'machadinhaB',postura:'chefeAm',pega:[0,0,0],guarda:{osso:'pelvis',p:[.170,.050,-.060],z:[.06,.96,-.26],y:[-.10,-.26,-.96]}}}}
};
