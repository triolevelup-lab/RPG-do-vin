// Makoto sobre o Modelo 2 (base masculina) do Character Engine, sem mudar corpo nem rosto.
// Cabelo preto curto e bagunçado com fios na frente dos olhos, óculos redondos finos, camiseta
// larga com faixas verdes, calça cargo preta e tênis branco e verde. Calmo: quase não balança.
import {bodyField,headField} from '../laboratorio/modules/body.mjs';
import {masculine} from '../laboratorio/modules/masculine.mjs';
import {smooth,mix,clamp} from '../laboratorio/core/math/math.mjs';
import {curva,atelie,peleAVista,semente} from '../corpo/atelie.mjs';
import {amostra,raioDe,cranio} from '../corpo/medidas.mjs';
import {silhueta} from '../corpo/silhueta.mjs';
import {pose,onde} from '../corpo/corpo.mjs';
import {M} from '../nucleo/tintas.mjs';
import {compactar,peca} from './aparencia.mjs';

const TAU=Math.PI*2,MODELO='base-02';
const PELE=[1,.850,.765],PRETO=[.118,.116,.130],BRANCO=[.930,.925,.915],ESCURO=[.115,.300,.205],MEDIO=[.330,.560,.265],GRAFITE=[.150,.148,.165];

// ---------------------------------------------------------------- jeito de se mexer
// Quadril quase parado, ombros largos e soltos, pés na largura do quadril e o braço
// balançando para a frente e para trás. Parado, as mãos vão para os bolsos, como na folha.
const calmo=pose({q:[.003,-.010,-.004],g:[.02,-.012,0],t:[-.015,-.018,0],c:-.022,h:[.02,.035,0],D:[-.300,.705,.090],l:[-.15,.44,.885],f:[-.1,-.8,.5],k:.35,w:.60,E:[.205,.700,.060],G:[-.205,.700,.060],o:.60,b:.80,m:0,s:-.105,pd:[-.122,0,.012,-.20,0],pe:[.126,0,-.010,.24,0]});
export const jeitoMakoto={
  calmo,guarda:calmo,fio:1,luz:1,corrida:{ritmo:.86,apoio:[.36,.28],pe:.21,atras:.050,sobe:[.001,.018],quica:.008,quadril:.03,ombro:.012,inclina:.20,curva:.24,braco:.03},
  coluna:{quadril:[.016,.018,.020],peso:[.008,.005,.004],ombros:[.038,.080,.100],depois:[-.008,-.034,-.040],costas:[-.032,-.042,-.048],mola:[.006,.014,.016]},
  bracos:{andar:[[.306,.284],[.692,.715],[-.080,.130]],correr:[[.268,.210],[.800,.930],[-.062,.248]],disparar:[[.266,.204],[.815,.980],[-.086,.266]],cotovelo:[.04,-.12,.10]},
  largura:1.14,rebola:.42,torce:.80,joelho:1,salto:0,solto:1,semente:2.6,
  carregar(){},
  // O pulo dele parece carona no vento: um joelho sobe, a outra perna fica longa e os
  // braços abrem para trás, baixos, como quem se deixa levar.
  voar(s,{sobe,alto,cai,corre}){
    const O=onde,v=(a,b,c)=>a*sobe+b*alto+c*cai,q=1-corre;
    s.set([v(.36,.42,.40),v(.80,.90,1.02),v(-.06,-.10,.02)],O.E);s.set([-v(.36,.42,.40),v(.84,.94,1.00),v(-.02,-.07,.04)],O.G);s[O.o]=.32;s[O.b]=.22;
    s.set([-.110,v(.04,.12,.03),v(-.10-.12*corre,-.20-.05*corre,-.02),-.10,v(1.0,.85,.22)],O.pd);
    s.set([.112,v(.12,.27,.05),v(.10+.12*corre,.13+.06*corre,.06+.08*corre),.10,v(.30,.42,.12)],O.pe);
    s[O.t]=.10*alto*q;s[O.t+1]=v(-.04,.10,.05);s[O.g+1]=v(-.02,.05,.02);s[O.h]=-.08*alto*q;s[O.h+1]=v(-.10,.02,.12);s[O.h+2]=-.03*alto;s[O.c]=v(-.05,.05,.02);
  }
};
export const fichaMakoto={corpo:68,barriga:[.158,.130],tronco:760,braco:900,arma:{massa:.01,comprimento:.1,meio:.02,inercia:.29,corpo:68}};

// ---------------------------------------------------------------- cabelo
const tufos={frenteE:[[.06,1.52,.17],[.085,1.42,.225],[.090,1.33,.240]],frenteD:[[-.06,1.52,.17],[-.085,1.42,.225],[-.090,1.33,.240]],
  ladoE:[[.17,1.48,.02],[.225,1.36,.03],[.232,1.22,.03]],ladoD:[[-.17,1.48,.02],[-.225,1.36,.03],[-.232,1.22,.03]],
  tras:[[0,1.46,-.19],[0,1.32,-.245],[0,1.16,-.215]],topo:[[0,1.60,-.03],[.01,1.665,-.05],[0,1.705,-.09]]};
export const cadeiasMakoto=()=>Object.entries(tufos).map(([nome,pontos])=>({nome,pai:'head',pontos,firmeza:8.6,solta:6.0,freio:1,peso:.6,inercia:.20,dobra:nome==='topo'?.09:nome.startsWith('frente')?.09:.14,bate:[{o:'head',p:[0,1.37,-.005],r:.200}]}));

export function cabecaMakoto(rig,partes){
  const cad=cadeiasMakoto(),a=atelie(rig,cad),de=n=>cad.find(c=>c.nome===n),r=semente(17),H=M.cabelo;
  // Preto de verdade; cada mecha tem um brilho próprio, senão o cabelo vira um capacete.
  const tom=k=>[mix(.058,.230,k),mix(.060,.246,k),mix(.076,.262,k)];
  a.aneis(Array.from({length:9},(_,i)=>[i/8,1]),{lados:34,mat:H,cor:tom(.0),peso:'head',fn:(q,g,i)=>{
    const c=Math.cos(g),y0=mix(1.490,1.205,smooth(.62,-.30,c)),y=mix(y0,1.622,i/8),[,rx,rz,z]=amostra(cranio,y),k=y>1.61?.4:1,e=i?.016:.004;
    return [Math.sin(g)*(rx+e)*(i===8?.02:1),y+(i===8?.030:.012*i/8),z+c*(rz+e)*(i===8?.02:1)];
  }});
  const molaDe=(g,y)=>{const s=Math.sin(g),c=Math.cos(g);return y>1.58?'topo':c>.62?(s>0?'frenteE':'frenteD'):c<-.60?'tras':s>0?'ladoE':'ladoD'};
  const PERFIL=[.50,.92,1.08,1.00,.74,.40,.02];
  // Uma mecha reta e pontuda: sai da raiz, acompanha a cabeça e a ponta escapa para fora
  // e para um lado ("vira"), numa curva só.
  const mecha=(g,y0,y1,larg,k0,k1,{f=.026,solta=.018,vira=.12,mola,gordo=.50}={})=>{
    const n=6,L=[],br=.80+.45*r();
    for(let i=0;i<=n;i++){
      const u=i/n,alto=y0>1.60,y=mix(y0,y1,u**1.15),yy=clamp(y,1.19,1.62),[,rx,rz,cz]=amostra(cranio,yy),em=alto?mix(.20,1,smooth(0,.60,u)):1,nuca=y<1.25?(1.25-y)*.70*Math.max(0,-Math.cos(g)):0;
      const ff=f*Math.sin(Math.min(1,u*2.0)*Math.PI/2)+solta*u*u-nuca,ang=g+vira*u*u,w=larg*PERFIL[i];
      L.push([Math.sin(ang)*(rx*em+ff),y+(alto?.034*Math.sin(Math.PI*Math.min(1,u*1.5+.10))*(1-u*.6):0),cz+Math.cos(ang)*(rz*em+ff),Math.max(.001,w),Math.max(.001,w*gordo)]);
    }
    const c=de(mola??molaDe(g,(y0+y1)/2));
    a.tubo(curva(L,2),{lados:6,guia:[Math.cos(g),0,-Math.sin(g)],mat:H,cor:(v,q)=>tom(mix(k0,k1,smooth(.12,.90,q[1]))*br),peso:(v,q)=>a.naMola(c,clamp(q[1]*.92,0,1))});
  };
  const lado=()=>r()>.5?1:-1;
  // Nuca: degraus curtos, com as pontas viradas para fora no pescoço.
  for(let i=0;i<11;i++)mecha(mix(2.00,TAU-2.00,i/10)+.10*(r()-.5),1.34+.02*r(),1.105+.045*r(),.044,.0,.35,{f:.014,solta:.018+.030*r(),vira:.20*lado()});
  for(let i=0;i<13;i++)mecha(mix(1.90,TAU-1.90,i/12)+.10*(r()-.5),1.44+.02*r(),1.165+.055*r(),.054,.0,.55,{f:.024,solta:.026+.034*r(),vira:.24*lado()});
  for(let i=0;i<13;i++)mecha(mix(1.70,TAU-1.70,i/12)+.12*(r()-.5),1.55+.02*r(),1.265+.070*r(),.062,.02,.75,{f:.036,solta:.030+.036*r(),vira:.28*lado()});
  // Lados: tufos que abrem para fora por cima da orelha e pontas compridas à frente dela.
  for(const s of [-1,1]){
    for(const [g,y0,y1,w,f,so,v] of [[1.00,1.51,1.262,.026,.030,.006,.03],[1.13,1.51,1.232,.028,.032,.012,-.05],[1.24,1.52,1.285,.036,.036,.024,.12],[1.40,1.53,1.330,.042,.040,.040,.20],[1.58,1.53,1.318,.042,.042,.050,.26],[1.76,1.52,1.265,.042,.038,.050,.22],[1.92,1.48,1.200,.040,.028,.044,.18]])mecha(s*g+.03*(r()-.5),y0,y1+.02*(r()-.5),w,.02,.80,{f,solta:so,vira:s*v});
  }
  // Alto: mechas largas que nascem no redemoinho e caem para todo lado, em duas alturas.
  for(let i=0;i<22;i++){const g=i*TAU/22+.16*r();if(Math.cos(g)<.72)mecha(g,1.632,1.400+.080*r(),.040,.0,.70,{f:.036,solta:.022+.02*r(),vira:.24*lado(),mola:'topo'})}
  for(let i=0;i<17;i++){const g=i*TAU/17+.24*r();if(Math.cos(g)<.86)mecha(g,1.636,1.470+.075*r(),.032,.08,1,{f:.046,solta:.030+.022*r(),vira:.40*lado(),mola:'topo'})}
  // Fios soltos que quebram o contorno.
  for(let i=0;i<22;i++){
    const g=i*TAU/22+.16*r(),s=Math.sin(g),c=Math.cos(g),y=mix(1.24,1.60,r()),[,rx,rz,cz]=amostra(cranio,y),l=lado(),L=.030+.034*r();
    if(c>.42)continue;
    const e=(f,dy,t,w)=>[s*(rx+.034+f)+c*t*l,y+dy,cz+c*(rz+.034+f)-s*t*l,w,w*.6];
    a.tubo(curva([e(-.03,.050,-.03,.012),e(.004,.026,-.006,.0150),e(.018+L*.4,-.006,.016,.0110),e(.026+L*.8,-.030,.032,.0060),e(.028+L,-.052,.044,.001)],2),{lados:5,guia:[c,0,-s],mat:H,cor:(p,q)=>tom(mix(.10,.85,q[1])),peso:(p,q)=>a.naMola(de(molaDe(g,y)),clamp(.35+q[1]*.6,0,1))});
  }
  // O redemoinho que nunca abaixa: um fio maior deitado para um lado e um menor atrás.
  for(const [x,z,dx,dz,h,w] of [[.006,-.040,.088,.004,.050,.018],[.024,-.058,.066,-.046,.024,.014]])a.tubo(curva([[x,1.640,z,w*.9,w*.6],[x+dx*.18,1.660+h*.70,z+dz*.2,w,w*.55],[x+dx*.62,1.664+h,z+dz*.7,w*.72,w*.40],[x+dx*1.05,1.652+h*.55,z+dz*1.1,.001,.001]],4),{lados:6,guia:[0,0,1],mat:H,cor:(p,q)=>tom(mix(.05,.75,q[1])),peso:(p,q)=>a.naMola(de('topo'),clamp(q[1],0,1))});
  // Franja: tufos pontudos que cruzam a testa em diagonal, com a pele aparecendo nos vãos.
  // Um deles desce entre os olhos; nenhum tapa a íris.
  const z=(X,Y,f)=>{const [,rx,rz,c]=amostra(cranio,Y);return c+Math.sqrt(Math.max(.02,1-(X/(rx+f))**2))*(rz+f-.009)};
  const franja=(x0,fim,y,w,k,f,arco)=>{
    const m=(x0+fim)>0?'frenteE':'frenteD',L=[],br=.80+.45*r(),n=7;
    for(let i=0;i<=n;i++){
      const u=i/n,X0=x0*.15,yy=u<.30?mix(1.656-4.6*X0*X0,1.560,(u/.30)**1.4):mix(1.560,y,(u-.30)/.70),X=mix(X0,fim,u**.80)+arco*Math.sin(Math.PI*u),zz=u<.12?z(X,1.60,f)-.085:z(X,Math.min(1.60,yy),f)+(u<.30?-.030*(1-(u-.12)/.18):.010+.006*u);
      const q=w*[.55,.90,1.05,1.08,.96,.72,.38,.02][i];L.push([X,yy,zz,Math.max(.001,q),Math.max(.001,q*.46)]);
    }
    a.tubo(curva(L,2),{lados:7,mat:H,cor:(v,q)=>tom(mix(.0,k,smooth(.15,.85,q[1]))*br),peso:(v,q)=>a.naMola(de(m),clamp(q[1]*.9,0,1))});
  };
  for(const [x,fim,y,w,t] of [[-.52,-.178,1.300,.036,-.018],[-.40,-.142,1.330,.044,-.016],[-.22,-.098,1.362,.046,-.012],[-.05,-.040,1.350,.044,.010],[.14,.030,1.372,.042,.012],[.30,.092,1.352,.047,.012],[.42,.142,1.334,.044,.016],[.52,.178,1.296,.036,.018]])franja(x,fim,y,w,.55,.024,t);
  for(const [x,fim,y,w,t] of [[-.48,-.188,1.270,.020,-.010],[-.10,-.122,1.340,.030,.012],[-.16,-.012,1.282,.029,-.016],[.24,.060,1.338,.028,.014],[.20,.128,1.346,.027,-.010],[.48,.188,1.266,.020,.010],[.34,.010,1.364,.026,.022]])franja(x,fim,y,w,1,.040,t);
  oculos(a);
  return compactar(a.pronta(),[peca.cabeca(partes.cabeca,PELE),peca.olhos(partes.olhos,iris)]);
}
// Íris verde com o centro dourado: a cor muda do meio para a borda da placa do olho.
const VERDE=[.300,.640,.290],OURO=[1.0,.690,.150];
const iris=(u,v)=>{const k=smooth(.10,.42,Math.hypot((u-.5)*2.6,(v-.47)*2.0));return OURO.map((c,i)=>mix(c,VERDE[i],k))};

// Óculos redondos de aro fino, apoiados no nariz e presos atrás da orelha.
function oculos(a){
  const [cx,cy]=masculine.eye,o={mat:M.metal,cor:[.120,.115,.130],peso:'head'},R=.0690,y0=cy-.010;
  const face=(x,y,f)=>{const F=headField(y,masculine);let p=0,q=.30;for(let i=0;i<14;i++){const m=(p+q)/2;if(F(x,m)<0)p=m;else q=m}return q+f};
  for(const s of [-1,1]){
    // cada aro é um círculo num plano só, levemente virado para acompanhar o rosto
    const zi=face(s*(cx-R),y0,.030),ze=face(s*(cx+R),y0,.020),L=[];
    for(let i=0;i<=26;i++){const g=i/26*TAU,dx=Math.cos(g)*R;L.push([s*(cx+dx),y0+Math.sin(g)*R*1.02,mix(zi,ze,(dx/R+1)/2),.0040])}
    a.tubo(L,{...o,lados:5});
    a.tubo(curva([[s*(cx+R),y0+.020,ze-.002,.0044],[s*.178,y0+.026,ze-.030,.0044],[s*.206,y0+.022,.045,.0046],[s*.212,y0+.012,-.030,.0042]],2),{...o,lados:4});
  }
  const zp=face(0,y0+.018,.028);
  a.tubo(curva([[-(cx-R),y0+.010,face(cx-R,y0,.030),.0042],[0,y0+.024,zp+.006,.0042],[cx-R,y0+.010,face(cx-R,y0,.030),.0042]],3),{...o,lados:5});
}

// ---------------------------------------------------------------- roupa
// Alto e magro: o modelo é forte demais para ele, então braços, pernas e tronco afinam.
const MAGRO={tronco:[[.52,.94,.94],[.64,.93,.93],[.74,.91,.91],[.82,.88,.90],[.92,.86,.90],[1.00,.87,.92],[1.08,.89,.94],[1.15,.84,.88],[1.22,.94,.96],[1.28,1,1]],membro:{thigh:[.92,.88,.88],shin:[.86,.88,.94],arm:[.80,.74,.74],forearm:[.74,.76,.94]},pe:.92};
export function trajeMakoto(rig,partes){
  const cad=cadeiasMakoto(),a=atelie(rig,cad),fino=silhueta(rig,MAGRO),corpoPeso=a.pesoDoCorpo(MODELO),nome=o=>rig.bones[o].id,onda=(x,k)=>Math.sin(x)*k;
  const noBraco=(x,y)=>x>.222-(y-.8)*.18,naManga=(x,y)=>y<1.02&&x>.222-(y-.8)*.18+.0075*smooth(.86,.80,y);
  const semAsa=(v,lista)=>{const x=Math.abs(v[0]),y=v[1],k=smooth(.985,.930,y),nb=noBraco(x,y),l=lista.map(([o,w])=>[o,w*(/^(arm|forearm|hand|clavicle)/.test(nome(o))===nb?1:1-k)]);return l.reduce((s,q)=>s+q[1],0)>.02?l:[['chest',1]]};
  const umaPerna=(v,lista)=>{const k=smooth(.60,.555,v[1]),outro=v[0]<0?/^(thigh|shin|foot|toes)L$/:/^(thigh|shin|foot|toes)R$/,l=lista.map(([o,w])=>[o,outro.test(nome(o))?w*(1-k):w]).filter(([o])=>!/^(arm|forearm|hand|clavicle)/.test(nome(o)));return l.reduce((s,q)=>s+q[1],0)>.02?l:[[v[0]<0?'thighR':'thighL',1]]};

  // ---- calça cargo: larga, com bolso dos lados e a barra juntando no tornozelo
  a.roupa(y=>{const f=bodyField(Math.max(y,.10),masculine),e=.016+.010*smooth(.60,.40,y)+.014*smooth(.34,.20,y)-.018*smooth(.165,.130,y)+.004*smooth(.60,.74,y);return (x,z)=>y<.575?Math.max(f(x,z)-e,.016-Math.abs(x)):f(x,z)-e},[-.26,.03,-.20],[.26,.82,.20],.0145,{modelo:MODELO,mat:M.preto,peso:umaPerna,cor:v=>PRETO.map(c=>c*(v[1]<.150?1.25:1)),
    corta:v=>Math.min(v[1]-.122,.708-v[1],.226-Math.abs(v[0])),
    desloca:v=>{const x=Math.abs(v[0])-.105,y=v[1],g=Math.atan2(x,v[2]);
      return smooth(.32,.19,y)*smooth(.135,.170,y)*onda(y*90+g*1.6+Math.sin(g*2),.0090)+Math.exp(-(((y-.375)/.060)**2))*onda(y*92+g*1.3,.0060)+smooth(.56,.68,y)*onda(y*40+Math.abs(x)*60,.0028)+.0050*Math.exp(-((g/.16)**2))*smooth(.70,.60,y)*smooth(.14,.25,y)}});
  const naPerna=(s,g,y,f)=>{const cx=s*.102,ra=Math.min(.15,raioDe(masculine,g*s,y,cx,-.005));return [cx+Math.sin(g*s)*(ra+f),y,-.005+Math.cos(g*s)*(ra+f)]};
  for(const s of [-1,1]){
    const P=v=>umaPerna(v,corpoPeso([clamp(v[0],-.18,.18),v[1],v[2]*.7]));
    const bolso=(g0,g1,y0,y1,f0,f1,k)=>a.folha(8,6,(u,v,c)=>{const g=mix(g0,g1,u),y=mix(y1,y0,v),e=c?f0:f1*(1-.30*(2*u-1)**6-.30*(2*v-1)**6);return naPerna(s,g,y,e)},{mat:M.preto,cor:PRETO.map(c=>c*k),peso:P});
    bolso(1.02,2.16,.415,.545,.014,.050,1.14);bolso(.98,2.20,.518,.562,.016,.059,1.36);
    for(const g of [1.28,1.86]){const p=naPerna(s,g,.534,.061);a.bola(p,[.0055,.0055,.0055],{mat:M.metal,cor:[.40,.40,.44],lados:6,voltas:4,peso:P(p)})}
    // abertura do bolso da frente, na diagonal
    a.tubo(curva([[.62,.742],[.92,.700],[1.16,.640]].map(([g,y])=>[...naPerna(s,g,y,.026),.0042]),3),{lados:5,mat:M.preto,cor:PRETO.map(c=>c*1.55),peso:P});
  }

  // ---- camiseta: branco gelo, larga, manga no cotovelo e três faixas verdes no peito,
  // nas costas e nas mangas. Cada cor é um corte da mesma superfície, para a emenda sair reta.
  const barra=x=>.640+.008*Math.cos(x*9),faixa=v=>{const x=Math.abs(v[0]),y=v[1];return naManga(x,y)?((x-.205)*.40+(1.026-y)*.916)-.092:.952-y};
  const campo=y=>{
    const f=bodyField(y,masculine),papo=.010*Math.exp(-(((y-.70)/.05)**2)),divisa=.222-(y-.8)*.18,vao=y<.965?.0170*smooth(.968,.940,y):-1,boca=.030*smooth(1.0,.84,y);
    return (x,z)=>{const u=Math.abs(x),d=f(x,z)-(u>.238?.026+boca:.032+papo+.014*smooth(1.0,.84,y));const e=vao-Math.abs(u-divisa),q=Math.max(.016-Math.abs(d-e),0);return Math.max(d,e)+q*q/.064};
  };
  const dobra=v=>{const x=Math.abs(v[0]),y=v[1],b=smooth(.225,.25,x),g=Math.atan2(v[2],x-.27);
    return b*(onda(y*70+g*2.0,.0042)+onda(y*38-g*3,.0030))+(1-b)*(onda(y*38+x*26+v[2]*22,.0052)*smooth(1.0,.84,y)+onda(y*74-x*34,.0036)*smooth(.80,.70,y)+.0040*onda(x*52+v[2]*30,1)*smooth(.86,.74,y))};
  const decote=v=>1.112+.030*smooth(.02,.11,Math.abs(v[0]))-.026*smooth(.03,.12,v[2])-v[1];
  const D=.0235,B=.0125,cortes=[[-9,0,BRANCO],[0,D,ESCURO],[D,D+B,BRANCO],[D+B,2*D+B,MEDIO],[2*D+B,2*D+2*B,BRANCO],[2*D+2*B,3*D+2*B,ESCURO],[3*D+2*B,9,BRANCO]];
  const fim=v=>{const x=Math.abs(v[0]),manga=naManga(x,v[1]);return Math.min(manga?.216-((x-.205)*.40+(1.026-v[1])*.916):v[1]-barra(v[0]),decote(v))};
  a.roupa(campo,[-.46,.60,-.23],[.46,1.17,.25],.0135,{modelo:MODELO,mat:M.pano,peso:semAsa,desloca:dobra,cortes:cortes.map(([u0,u1,cor])=>[[fim,v=>faixa(v)-u0,v=>u1-faixa(v)],cor])});
  a.afinar(fino);
  // gola: viés branco por fora e o verde escuro da camiseta de baixo aparecendo por dentro
  const gola=(r0,r1,y0,y1,cor,f)=>a.aneis([[y0,r0],[(y0+y1)/2,(r0+r1)/2+.004],[y1,r1],[y1-.004,r1-.012]],{lados:30,fecha:false,aberta:true,mat:M.pano,cor,peso:[['neck',.30],['chest',.70]],fn:(q,g)=>[q[0]*1.06,q[1]-.026*Math.max(0,Math.cos(g))**1.2+f,q[2]+.006+.010*Math.max(0,Math.cos(g))]});
  gola(.150,.128,1.112,1.142,BRANCO.map(c=>c*.97),0);gola(.128,.110,1.112,1.146,ESCURO,.002);

  // ---- tênis: branco com biqueira, lateral, calcanhar e cano verdes, cadarço preto
  const pe=(x,y,z,f,sola)=>{const u=Math.abs(x)-.106-.09*z,o=(b,c,A,B2,C)=>(Math.sqrt((u/A)**2+((y-b)/B2)**2+((z-c)/C)**2)-1)*Math.min(A,B2,C),m=(p,q,k)=>{const h=Math.max(k-Math.abs(p-q),0);return Math.min(p,q)-h*h/(4*k)};
    const s=Math.max(m(o(0,-.004,.088+sola,.060,.096+sola),o(0,.112,.094+sola,.056,.150+sola),.03),y-.030,-y-.004);
    return m(Math.max(-y,m(m(o(.062,-.004,.082,.082,.084),o(.048,.070,.088,.066,.124),.03),o(.040,.162,.078,.052,.102),.03)-f),s,.004)};
  // verde: aro da biqueira, faixa inclinada do lado, calcanhar e cano; o resto é branco
  const verde=v=>{const u=Math.abs(Math.abs(v[0])-.106-.09*v[2]),[,y,z]=v;return Math.max(Math.min(.064-y,z-.112),Math.min(-.046-z,.140-y),y-.128,Math.min(.049-u,u-.030,z-.03,.158-z,y-.060),Math.min(.0125-Math.abs(y-.050-(.095-z)*.40),u-.040,.118-z))};
  a.roupa(y=>{const l=bodyField(Math.max(.06,y),masculine);return (x,z)=>Math.max(Math.min(pe(x,y,z,.008,.006),y>.09?l(x,z)-.018:9),.010-Math.abs(x))},[-.240,-.03,-.14],[.240,.185,.32],.0108,{modelo:MODELO,mat:M.couro,
    cortes:[[v=>.011-v[1],ESCURO],[[v=>v[1]-.011,v=>.032-v[1]],BRANCO],[[v=>v[1]-.032,v=>.152-v[1],verde],ESCURO],[[v=>v[1]-.032,v=>.152-v[1],v=>-verde(v)],BRANCO]],
    peso:v=>{const l=v[0]<0?'R':'L',k=smooth(.095,.15,v[2]),c=smooth(.10,.16,v[1]);return [['foot'+l,(1-k)*(1-c)],['toes'+l,k*(1-c)],['shin'+l,c]]}});
  for(const s of [-1,1]){
    const P=s<0?'footR':'footL',X=.107*s;
    const alto=z=>Math.max(.048+.068*Math.sqrt(Math.max(0,1-((z-.070)/.132)**2)),.040+.054*Math.sqrt(Math.max(0,1-((z-.162)/.110)**2)),z<.075?.150-(z-.030)*.62:0)+.0105;
    for(let i=0;i<6;i++){const z0=.072+i*.0180,y=alto(z0),w=.030-i*.0012;a.tubo([[X-w,y-.010,z0-.003,.0040],[X-w*.5,y-.001,z0+.001,.0046],[X+w*.5,y-.001,z0+.001,.0046],[X+w,y-.010,z0-.003,.0040]],{lados:5,mat:M.couro,cor:PRETO,peso:P});
      if(i<5){const z1=z0+.0180,y1=alto(z1);for(const d of [-1,1])a.tubo([[X-d*w*.9,y-.006,z0,.0034],[X+d*w*.9,y1-.006,z1,.0034]],{lados:4,mat:M.couro,cor:PRETO,peso:P})}}
    for(const d of [-1,1]){const y=alto(.080)+.003;a.tubo(curva([[X,y,.082,.0040],[X+d*.022,y+.008,.090,.0046],[X+d*.040,y-.008,.096,.0046],[X+d*.022,y-.010,.090,.0040],[X,y-.002,.084,.0036]],3),{lados:5,mat:M.couro,cor:PRETO,peso:P});a.tubo(curva([[X,y,.084,.0038],[X+d*.020,y-.004,.104,.0038],[X+d*.036,y-.020,.116,.0036]],3),{lados:5,mat:M.couro,cor:PRETO,peso:P})}
  }
  a.afinar(fino);
  const modelo=partes.corpo,corpo={...modelo,positions:modelo.positions.slice(),normals:modelo.normals.slice()};fino(corpo.positions,corpo.normals,corpo.joints,corpo.weights);
  const vis=peleAVista(modelo,(x,y,z)=>(Math.abs(x)>.225&&y<.832)||y>1.06||(z>.02&&Math.abs(x)<.10&&y>1.03));
  return compactar(a.pronta(),[peca.corpo({...corpo,indices:vis.indices},PELE)]);
}
