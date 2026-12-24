// A jogadora: corpo, técnica de movimento e molas do Character Engine, sem luta.
// Anda de mãos livres, pula, senta, deita e acorda (encenação por chaves de pose).
import {fk} from '../laboratorio/skeleton/rig.mjs';
import {handState,grasp} from '../laboratorio/animation/grasp.mjs';
import {slerp,mix,clamp,smooth,axis,qmul,X,Y,Z,identity} from '../laboratorio/core/math/math.mjs';
import {junta,desliza,ypr,girarOsso} from '../laboratorio/core/math/contas.mjs';
import {porteDe,apoiar} from '../corpo/porte.mjs';
import {corpo,curto,pose,onde,avancoEm} from '../corpo/corpo.mjs';
import {andarComMassa,solto,musculo} from '../corpo/fisica.mjs';
import {molas} from '../corpo/molas.mjs';
import {alcancar} from '../corpo/alcance.mjs';
import {cadeiasRachel} from './rachel.mjs';

const JUNTO=[-.150,-.02];
const calmo=pose({q:[.004,-.012,0],g:[.05,-.01,0],t:[-.03,-.03,0],c:-.030,h:[-.03,.03,.02],D:[-.295,.705,.165],l:[-.15,.44,.885],f:[-.1,-.8,.5],k:.35,w:.12,E:[.300,.688,.045],G:[-.300,.688,.045],o:.10,b:.26,m:0,s:-.105,pd:[-.092,0,-.02,-.16,0],pe:[.098,0,.05,.22,0]});
export const jeitoRachel={
  calmo,guarda:calmo,fio:1,luz:1,corrida:{ritmo:.88,apoio:[.37,.29],pe:.20,atras:.050,sobe:[.001,.016],quica:.008,quadril:.05,ombro:.02,inclina:.17,curva:.24,braco:.03},
  coluna:{quadril:[.050,.034,.030],peso:[.012,.007,.005],ombros:[.060,.080,.095],depois:[-.012,-.034,-.038],costas:[-.034,-.040,-.045],mola:[.007,.014,.016]},
  bracos:{andar:[[.282,.258],[.690,.712],[-.075,.125]],correr:[[.255,.195],[.800,.925],[-.065,.240]],disparar:[[.255,.190],[.812,.970],[-.090,.262]],cotovelo:[-.03,-.16,.10]},
  largura:.74,rebola:.92,torce:.95,joelho:.85,salto:0,solto:1,semente:1.3,
  carregar(){},
  // Pulo dela: braços abertos como asinhas, joelhos juntos e os pés para trás lá em cima.
  voar(s,{sobe,alto,cai,corre}){
    const O=onde,v=(i,a,b,c)=>a*sobe+b*alto+c*cai,q=1-corre;
    s.set([v(0,.40,.43,.37),v(0,1.02,1.07,1.17),v(0,.12,.05,.04)],O.E);s.set([-v(0,.38,.43,.38),v(0,1.06,1.05,1.19),v(0,.10,.06,.03)],O.G);s[O.o]=.55;s[O.b]=.12;
    s.set([-.075,v(0,.05,.25,.05),v(0,-.05-.10*corre,-.17-.06*corre,.00),-.06,v(0,.95,1.05,.30)],O.pd);
    s.set([.075,v(0,.03+.10*corre,.19+.05*corre,.03),v(0,-.02+.20*corre,-.11*q+.10*corre,.05+.08*corre),.06,v(0,.80*q+.3*corre,1.0*q+.35*corre,.18)],O.pe);
    s[O.t+1]=v(0,-.07,.06,.03);s[O.g+1]=v(0,-.02,.02,.02);s[O.h]=0;s[O.h+1]=v(0,-.12,-.02,.12);s[O.h+2]=.09*alto*q;s[O.c]=v(0,-.07,.02,.01);
  }
};
export const FICHA={corpo:56,barriga:[.150,.125],tronco:640,braco:760,arma:{massa:.01,comprimento:.1,meio:.02,inercia:.29,corpo:56}};
const PREPARO=.09,SALTO=3.05;// pulo: agacha por um instante e sobe perto de meio metro
const ANDA=.55,faixa=(f,a,b,k0,k1)=>k0+(k1-k0)*clamp((f-a)/(b-a),0,1);
export const velDe=(f,correr)=>correr?3.4:f<ANDA?faixa(f,.14,ANDA,.75,1.45):faixa(f,ANDA,.94,2.0,2.7);

// Pose feita junta por junta, em graus: usada para deitar, sentar e gestos.
const G=Math.PI/180,ORDEM=(y=0,p=0,r=0)=>qmul(qmul(axis(Y,y*G),axis(X,p*G)),axis(Z,r*G));
export function poseDeJuntas(p){
  const j={};for(const [n,v] of Object.entries(p.j??{}))j[n]=ORDEM(...v);
  // braço e perna: "E" e "D" são os lados dela; os ossos chamam L e R
  return {raiz:p.raiz??[0,0,0],giro:ORDEM(...(p.giro??[0,0,0])),j,em:p.em??0,fecha:p.fecha??0,mao:p.mao??.3,sorri:p.sorri??0};
}
export function lerPoses(L,t){
  let i=1;while(i<L.length-1&&L[i].em<t)i++;
  if(L.length===1)return L[0];
  const a=L[i-1],b=L[i],k=smooth(0,1,(t-a.em)/Math.max(1e-3,b.em-a.em)),j={},id=[0,0,0,1];
  for(const n of new Set([...Object.keys(a.j),...Object.keys(b.j)]))j[n]=slerp(a.j[n]??id,b.j[n]??id,k);
  return {raiz:a.raiz.map((v,c)=>mix(v,b.raiz[c],k)),giro:slerp(a.giro,b.giro,k),j,fecha:mix(a.fecha,b.fecha,k),mao:mix(a.mao,b.mao,k),sorri:mix(a.sorri,b.sorri,k)};
}
// Mistura duas poses prontas: k=0 é a primeira, k=1 a segunda.
export const cruzarPoses=(a,b,k)=>k>=1?b:k<=0?a:lerPoses([{...a,em:0},{...b,em:1}],acha(k));
const acha=k=>{let a=0,b=1;for(let i=0;i<14;i++){const m=(a+b)/2;if(m*m*(3-2*m)<k)a=m;else b=m}return (a+b)/2};// lerPoses já suaviza; aqui desfaz para não suavizar duas vezes
const DEDOS=/^(index|middle|ring|little|pinky|thumb|finger)/;
// Aplica a pose sobre o esqueleto com peso w (0 = técnica normal, 1 = só a pose). "raiz" conta da
// bacia do molde (.69): é a altura do assento ou da cama. O chão, quem acerta é "apoiar".
export function aplicarPose(rig,P,w){
  const J=P.j,W=junta(P.giro,J.pelvis??identity),t=rig.bacia??=[.5,.5,.5];t[0]=P.raiz[0];t[1]=.69+P.raiz[1];t[2]=P.raiz[2];t[1]+=apoiar(rig,J,W,t);
  for(const b of rig.posaveis??=rig.bones.filter(b=>b.id!=='root'&&!DEDOS.test(b.id))){
    const pelve=b.id==='pelvis',q=pelve?W:J[b.id]??identity,c=b.currentLocal;girarOsso(b,w>=1?q:desliza(c.q,q,w));
    if(pelve){if(w<1)for(let i=0;i<3;i++)t[i]=mix(c.t[i],t[i],w);c.t=t}
  }
}

// quem: {jeito,ficha,cadeias,homem,salto} troca a Rachel por outra pessoa no mesmo motor.
export function jogadora(x,z,giro=0,quem={}){
  const {jeito=jeitoRachel,ficha=FICHA,cadeias=cadeiasRachel,homem=false,ritmo=1,k:tamanho=1}=quem;
  const porte=porteDe(homem),rig=porte.rig(),maos={R:handState(),L:handState()};grasp(maos.R,'hold','sword',true);
  const cad=cadeias().map(porte.cadeia);let n=rig.bones.length;for(const c of cad){c.primeiro=n;n+=c.pontos.length-1}
  const total=n+1,tec=corpo(rig,jeito,maos,ficha,null),fios=molas(rig,cad,total);
  const v={x:0,z:0},vira=solto(),linhas=new Float32Array(total*12);
  const h={rig,jeito,cabo:tec.cabo,trilha:null,quando:0,avanca:0,impulso:null,guarda:false,armado:0,rumo:null,rapidez:1,x,z,y:0,chao:0,giro,yaw:giro,total,tec,ossos:linhas,vel:0,altura:0,vy:0,noAr:false,encena:null,w:0,pisca:0,sorri:0,livre:true,pisou:false,olhar:null,prepara:0,agacha:0,pulou:false,homem,mao:null,maoW:0,gole:0,pega:[0,0],raiz:null,firmes:null,extra:null,rosto:null,k:tamanho};
  let curvaS=0,aF=0,aL=0,vx=0,vz=0,relogio=0,piscar=2,k=1.45,impacto=0,fala=0;
  h.levar=(a,b,g)=>{h.x=a;h.z=b;if(g!==undefined){h.giro=h.yaw=g;vira.x=vira.v=0}v.x=v.z=vx=vz=0;h.vel=0;h.altura=h.vy=h.prepara=h.agacha=0;h.noAr=false;fios.soltar()};
  // Guiado de fora (moto): muda de lugar e de direção sem perder o balanço do cabelo.
  h.por=(a,b,g)=>{h.x=a;h.z=b;h.giro=h.yaw=g;vira.x=vira.v=0;v.x=v.z=vx=vz=0;h.vel=0};
  // Troca a raiz sem mexer no corpo: quem chama corrige a pose no mesmo quadro.
  h.mudarRaiz=(a,b,g)=>{fios.mudarRaiz(a,b,g);h.por(a,b,g)};
  // toca uma lista de poses; "fim" recebe o aviso quando acaba. segura = fica na última.
  // Se já havia uma encenação, a nova parte da pose em que o corpo está, sem passar por "em pé".
  let ultima=null;const pega=[0,0],corpoVai={armado:0,saca:0,estica:0,palma:0,aFrente:0,aLado:0,ar:false,vel:0,curva:0,vy:0,guarda:false,pousou:false,impacto:0,trilha:false},corpoPosa={trilha:null,quando:0,ar:false,olhar:null,altura:0,agacha:0,pega},fiosVao={x:0,z:0,giro:0,altura:0,vento:0,tempo:0,arma:null};
  h.encenar=(poses,{entra=.25,sai=.45,segura=false,ritmo=1}={})=>new Promise(ok=>{const v=h.encena;h.encena={L:poses,t:0,entra,sai,segura,ritmo,ok,dura:poses.at(-1).em,de:v&&ultima&&h.w>.01?{P:ultima,w:h.w}:null};v?.ok?.();v?.ok2?.()});
  h.soltarPose=()=>new Promise(ok=>{if(!h.encena)return ok();h.encena.segura=false;h.encena.t=Math.max(h.encena.t,h.encena.dura);h.encena.ok2=ok});
  h.falar=t=>{fala=t};
  // Braço ocupado por cima de qualquer movimento: {j} é a pose de segurar e {gole} a de levar à boca.
  // Só as juntas citadas mudam, então dá para andar, sentar e pular segurando a xícara.
  let maoVelha=null;h.segurar=p=>{h.mao=p;if(p)maoVelha=p};
  h.passo=(entrada,dt,colisor,chaoEm)=>{
    const {x:ex=0,z:ez=0,forca=1,correr=false,pular=false}=entrada,anda=h.livre&&!h.encena&&!!(ex||ez)&&forca>.12,de={x:h.x,z:h.z};
    if(anda){k+=(velDe(forca,correr)*ritmo-k)*(1-Math.exp(-dt*10));h.yaw=Math.atan2(ex,ez)}
    const alvo=anda?k*h.rapidez:0;h.vel+=clamp(alvo-h.vel,-11*dt,8*dt);
    andarComMassa(v,Math.sin(h.yaw)*h.vel,Math.cos(h.yaw)*h.vel,h.noAr,dt);
    h.x+=v.x*dt;h.z+=v.z*dt;
    // No golpe quem leva o corpo é a trilha ("avanca", para a frente); tranco e esquiva entram em "impulso".
    if(h.trilha&&!h.noAr){v.x*=Math.exp(-dt*16);v.z*=Math.exp(-dt*16)}
    if(h.avanca){h.x+=Math.sin(h.yaw)*h.avanca;h.z+=Math.cos(h.yaw)*h.avanca;h.avanca=0}
    const I=h.impulso;if(I){h.x+=I.x*dt;h.z+=I.z*dt;const q=Math.exp(-dt*(I.freio??7));I.x*=q;I.z*=q;if(Math.abs(I.x)+Math.abs(I.z)<.08)h.impulso=null}
    const forcado=!!(h.trilha||I);
    if(colisor)colisor.resolver(h,de,.21);
    // Pulo: um instante agachada para pegar impulso e aí sai do chão.
    let pousou=false;h.pulou=false;
    if(pular&&!h.noAr&&!(h.prepara>0)&&h.livre&&!h.encena)h.prepara=PREPARO;
    if(h.prepara>0){h.prepara-=dt;if(h.prepara<=0){h.prepara=0;h.vy=SALTO;h.noAr=h.pulou=true;tec.trocar(.05)}}
    h.agacha+=((h.prepara>0?1:0)-h.agacha)*(1-Math.exp(-dt*34));
    if(h.noAr){h.vy-=(h.vy>0?9.4:11.5)*dt;h.altura+=h.vy*dt;if(h.altura<=0&&h.vy<0){impacto=h.vy;h.altura=0;h.vy=0;h.noAr=false;pousou=true;tec.trocar(.06)}}
    // Bater em algo só tira velocidade: quem é empurrado para fora de um objeto não sai deslizando.
    let nx=(h.x-de.x)/dt,nz=(h.z-de.z)/dt;const quis=Math.hypot(v.x,v.z)+.2,foi=Math.hypot(nx,nz);if(foi>quis){nx*=quis/foi;nz*=quis/foi}
    const s=Math.sin(h.giro),c=Math.cos(h.giro),ax=(nx-vx)/dt,az=(nz-vz)/dt;
    aF=forcado?0:clamp(s*ax+c*az,-17,17);aL=forcado?0:clamp(c*ax-s*az,-17,17);vx=v.x=nx;vz=v.z=nz;
    const g0=h.giro,andou=Math.hypot(h.x-de.x,h.z-de.z);
    if(forcado)v.x=v.z=vx=vz=0;if(h.rumo!==null&&!anda)h.yaw=h.rumo;
    vira.x=curto(h.giro-h.yaw);musculo(vira,0,h.trilha?7:3.6,dt);h.giro=h.yaw+vira.x;
    curvaS+=(clamp(curto(h.giro-g0)/dt,-7,7)-curvaS)*(1-Math.exp(-dt*14));
    const f0=tec.estado.fase;
    const o=corpoVai;o.armado=h.armado;o.aFrente=aF;o.aLado=aL;o.ar=h.noAr;o.vel=h.trilha?0:Math.min(h.vel,andou/dt+.2)/tamanho;o.curva=curvaS;o.vy=h.vy;o.guarda=h.guarda;o.pousou=pousou;o.impacto=impacto;o.trilha=!!h.trilha;tec.mover(dt,o);
    const f1=tec.estado.fase;h.pisou=!h.noAr&&h.vel>.3&&(f1<f0||(f0<.5&&f1>=.5));h.pousou=pousou;
    const y=chaoEm?chaoEm(h.x,h.z):0;h.chao+=(y-h.chao)*(1-Math.exp(-dt*18));
    return andou;
  };
  // O corpo e o cabelo andam no máximo 1/20 s por quadro, para as molas não estalarem; a encenação, a fala e o
  // piscar seguem o relógio de verdade.
  h.posar=(tempo,vento=.35)=>{
    const dt=Math.min(tempo,.05);relogio+=tempo;let olhar=null;
    if(h.olhar&&!h.encena&&h.olhar!==h){const a=curto(Math.atan2(h.olhar.x-h.x,h.olhar.z-h.z)-h.giro);if(Math.abs(a)<1.7)olhar=a}
    h.maoW+=((h.mao?1:0)-h.maoW)*(1-Math.exp(-dt*11));if(h.maoW<.004&&!h.mao)h.maoW=0;
    const o=corpoPosa;o.trilha=h.trilha;o.quando=h.quando;o.ar=h.noAr&&!h.trilha;o.olhar=olhar;o.agacha=h.agacha;pega[0]=Math.max(h.pega[0],h.maoW*(maoVelha?.pega?.[0]??1));pega[1]=Math.max(h.pega[1],h.maoW*(maoVelha?.pega?.[1]??0));tec.posar(dt,o);
    const e=h.encena;let P=null;
    if(e){
      // Chegou na última pose: ela é a mesma até o fim, então não é refeita a cada quadro.
      e.t+=tempo*e.ritmo;P=e.ficou??lerPoses(e.L,Math.min(e.t,e.dura));if(e.t>=e.dura)e.ficou=P;
      if(e.t>=e.dura&&e.ok){e.ok();e.ok=null}
      const entrou=smooth(0,1,e.entra?e.t/e.entra:1);if(e.de)P=cruzarPoses(e.de.P,P,entrou);
      const w=(e.de?mix(e.de.w,1,entrou):entrou)*(e.segura?1:1-smooth(e.dura,e.dura+e.sai,e.t));h.w=w;ultima=P;
      if(w>0)aplicarPose(rig,P,w);
      if(!e.segura&&e.t>e.dura+e.sai){h.encena=null;e.ok2?.()}
    }else{h.w=0;ultima=null}
    if(h.maoW>0&&maoVelha){const g=smooth(0,1,h.gole),A=maoVelha.j,B=maoVelha.gole??A;
      for(const b of rig.bones){const a=A[b.id],q=B[b.id];if(!a&&!q)continue;const c=b.currentLocal,alvo=a&&q?desliza(a,q,g):a?a:desliza(c.q,q,g);girarOsso(b,desliza(c.q,alvo,h.maoW))}}
    // giros por cima da pose, em graus: cabeça que acompanha alguém, peito que respira, pé que balança
    const V=h.extra;if(V)for(const id in V){const b=rig.get(id),v=V[id];if(v[0]||v[1]||v[2])girarOsso(b,junta(b.currentLocal.q,ypr((v[0]??0)*G,(v[1]??0)*G,(v[2]??0)*G)))}
    const F=h.firmes;if(F){fk(rig);for(const f of F)alcancar(rig,f)}
    if(e||F||V||h.maoW>0||h.raiz)fk(rig,h.raiz??undefined);
    // a cama ou o sofá seguram o cabelo: "piso" sobe junto
    const s=fiosVao;s.x=h.x;s.z=h.z;s.giro=h.giro;s.altura=-(h.piso??0);s.vento=vento;s.tempo=relogio;fios.passo(dt,s);
    const m=fios.pele;for(let i=0;i<total;i++){const o=i*16,q=i*12;linhas[q]=m[o];linhas[q+1]=m[o+4];linhas[q+2]=m[o+8];linhas[q+3]=m[o+12];linhas[q+4]=m[o+1];linhas[q+5]=m[o+5];linhas[q+6]=m[o+9];linhas[q+7]=m[o+13];linhas[q+8]=m[o+2];linhas[q+9]=m[o+6];linhas[q+10]=m[o+10];linhas[q+11]=m[o+14]}
    piscar-=tempo;if(piscar<-.16)piscar=2+3.2*Math.abs(Math.sin(relogio*3.7));
    const pi=piscar<0?Math.sin(clamp(-piscar/.16,0,1)*Math.PI):0;h.pisca=Math.max(pi,P?P.fecha*h.w:0,h.rosto?.fecha??0);
    fala=Math.max(0,fala-tempo);const abre=fala>0?.35+.35*Math.sin(relogio*17)*Math.sin(relogio*7.3):0,ira=Math.min(1,h.rosto?.brava??0);
    h.sorri=ira>.02?-(Math.round(10*Math.min(1,abre*(.45+.85*(h.rosto.grito??0))))+ira*.98):abre?abre:Math.max(P?P.sorri*h.w:0,h.noAr?.75:0,h.rosto?.sorri??0);
    h.y=h.chao+h.altura;
  };
  return h;
}
