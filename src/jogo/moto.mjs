// A moto da Rachel: onde está parada, a animação de subir e descer e a pilotagem.
import {medidasMoto as M} from '../pecas/motos.mjs';
import {sentadaNaMoto,pontosDaMoto,naPose,subida,descida,pesosDaSubida as pesos,LADO,ATRAS,PARADA} from '../gente/piloto.mjs';
import {trs,axis,Z} from '../laboratorio/core/math/math.mjs';
import {espera} from './interface.mjs';
const curto=a=>Math.atan2(Math.sin(a),Math.cos(a)),lim=(v,a,b)=>Math.max(a,Math.min(b,v)),suave=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const TOPO=6.8;// metros por segundo: o dobro de quem corre a pé
const RAIO=.33,MEIO=.56;// dois círculos de colisão
const FIM=descida.at(-1).em;
export function motoDaRachel(J){
  const m={montada:false,ocupada:false,v:0,vira:0,inc:PARADA,chao:1,roda:0,lugar:null,copias:null,preso:0,ligada:0};const E=J.estado;
  const casa=()=>E.moto,aqui=()=>J.cena&&casa()?.cena===J.cena.id&&casa().x!==null;
  Object.defineProperty(J,'montada',{get:()=>m.montada});
  // Cada mapa recebe as peças só quando a moto está nele (ou chegando com ela).
  m.preparar=c=>{
    m.copias=null;const e=casa();if(c.vagaDela&&e&&e.cena===c.id&&e.x===null)Object.assign(e,c.vagaDela);
    if(!(m.montada||e?.cena===c.id&&e.x!==null))return;const f=()=>({x:-999,y:0,z:-999,g:0,a:1,fase:0});
    m.copias={corpo:c.por('motoRachel',f()),frente:c.por('motoRachelF',f()),rf:c.por('rodaRachel',f()),rt:c.por('rodaRachel',{...f(),sx:1.15}),facho:c.por('facho',{...f(),y:.03,sx:.72,sz:1.0,cor:[1,.96,.90],a:0}),brasa:c.por('poca',{...f(),y:.03,sx:.7,sz:.6,cor:[1,.16,.30],a:0}),anel:c.por('poca',{...f(),y:.028,sx:1.0,sz:1.0,cor:[.62,.36,1],a:0})};
    if(!m.montada){m.inc=PARADA;m.vira=.30;m.ligada=0;m.v=0}
    c.toques.push(m.toque={r:1.5,nome:'Subir na moto',icone:'moto',acao:()=>m.montar(),quando:()=>aqui()&&!m.montada&&J.quem==='rachel',x:-999,z:-999,semGiro:true});colocar();
  };
  function lugar(){return m.montada||m.ocupada&&m.livre?{x:J.h.x,z:J.h.z,g:J.h.giro}:casa()}
  function colocar(){
    const q=m.copias;if(!q)return;const e=m.montada?{x:J.h.x,z:J.h.z,g:J.h.giro,y:J.h.chao}:{...casa(),y:J.cena?.chaoEm?.(casa().x,casa().z)??m.y??0};m.y=e.y;
    const g=e.g,s=Math.sin(g),c=Math.cos(g),v=m.vira,a=1+m.inc,ex=e.x+s*M.eixo,ez=e.z+c*M.eixo,w=M.f-M.eixo,pe=m.montada||m.recolhe?1:0,o=(k,x,z,gg)=>{k.x=x;k.z=z;k.g=gg;k.a=a;k.y=e.y};
    o(q.corpo,e.x,e.z,g);q.corpo.fase=pe;o(q.frente,ex,ez,g+v);o(q.rf,ex+Math.sin(g+v)*w,ez+Math.cos(g+v)*w,g+v);q.rf.fase=m.roda;o(q.rt,e.x+s*M.t,e.z+c*M.t,g);q.rt.fase=m.roda;
    const L=m.ligada;q.facho.x=e.x+s*.92;q.facho.z=e.z+c*.92;q.facho.g=g+v*.6;q.facho.a=.62*L;q.brasa.x=e.x-s*1.05;q.brasa.z=e.z-c*1.05;q.brasa.g=g;q.brasa.a=(m.freia?.85:.4)*L;q.anel.x=e.x;q.anel.z=e.z;q.anel.g=g;q.anel.a=.5*L;for(const k of [q.facho,q.brasa,q.anel])k.y=e.y+.03;
    if(m.toque){m.toque.x=e.x;m.toque.z=e.z}
  }
  const paraPose=(L,x,z)=>L.map(p=>({...p,raiz:[p.raiz[0]-x,p.raiz[1],p.raiz[2]-z]}));
  const doLado=(e,l=LADO,t=ATRAS)=>[e.x+Math.cos(e.g)*l+Math.sin(e.g)*t,e.z-Math.sin(e.g)*l+Math.cos(e.g)*t];
  m.montar=async()=>{
    if(m.montada||m.ocupada||!aqui())return;const h=J.h,e=casa();m.ocupada=true;J.travar(true);
    if(J.objetos.cafe){await J.diz('Primeiro termino o café. Pilotar com uma mão só, nem pensar.');J.beberTudo=true;await J.beber.terminar();J.beberTudo=false}
    const [px,pz]=doLado(e);J.semColisao=!J.cena.colisor.livre(px,pz,.2);await J.andarAte(px,pz,{perto:.05,max:3.5});J.semColisao=true;await J.virarPara(e.g);h.por(px,pz,e.g);
    const foco=J.foco;J.foco={x:e.x,z:e.z,y:.75,alto:6.2};
    // a animação começa com ela em pé do lado; no meio do caminho a raiz passa para o centro da moto
    const L=paraPose(subida,LADO,ATRAS);h.firmes=pontosDaMoto(m.vira,1,pesos(0));const fim=h.encenar(L,{entra:.22,segura:true});let trocou=false;const enc=h.encena;
    m.cena=t=>{
      h.firmes=pontosDaMoto(m.vira,m.chao,pesos(t));if(!trocou){for(const p of h.firmes)p.alvo=[p.alvo[0]-LADO,p.alvo[1],p.alvo[2]-ATRAS]}h.pega=[pesos(t).maoR,pesos(t).maoL];
      if(!trocou&&h.w>=1){trocou=true;enc.L=subida;h.mudarRaiz(e.x,e.z,e.g);h.firmes=pontosDaMoto(m.vira,m.chao,pesos(t))}
      m.recolhe=t>1.75;m.inc=PARADA+(PARADA*-.35)*suave(1.4,2.2,t);h.raiz=trocou?trs([0,0,0],axis(Z,m.inc*suave(1.3,1.8,t))):null;
      m.vira=.30*(1-suave(1.5,2.1,t));if(t>2.0&&!m.ligada){m.ligada=.01;J.som.tocar('partida');J.som.motor(true)}if(m.ligada)m.ligada=Math.min(1,m.ligada+.05);
    };
    m.enc=enc;await fim;m.cena=null;m.montada=true;m.ocupada=false;m.recolhe=false;m.v=0;m.chao=1;J.semColisao=false;J.foco=foco??null;h.pega=[1,1];J.travar(false);J.ui.acao('');
    if(!E.viu.moto){E.viu.moto=true;J.ui.aviso('Direcional pilota. Pare devagar e use o botão para descer.',4600)}
    await J.historia.montou();J.salvar();
  };
  m.desmontar=async()=>{
    if(!m.montada||m.ocupada)return;const h=J.h,c=J.cena,e={x:h.x,z:h.z,g:h.giro},[px,pz]=doLado(e);
    if(c.naRua?.(h.x,h.z,.2))return J.ui.aviso('Aqui passa carro. Estacione na calçada ou numa vaga.');
    if(!c.colisor.livre(px,pz,.22)||c.naRua?.(px,pz,0))return J.ui.aviso('Está apertado deste lado. Vá um pouco mais para o meio.');
    m.ocupada=true;J.travar(true);m.v=0;Object.assign(casa(),{cena:c.id,...e});h.encenar(descida,{entra:.16,segura:true});const enc=h.encena;let trocou=false;m.montada=false;m.livre=true;J.semColisao=true;J.som.motor(false);J.som.tocar('desliga');
    m.cena=t=>{
      const q=(FIM-t)/.92;h.firmes=pontosDaMoto(m.vira,m.chao,pesos(q));h.pega=[pesos(q).maoR,pesos(q).maoL];m.recolhe=t<.25;m.ligada=Math.max(0,m.ligada-.06);m.inc=PARADA*.65+(PARADA*.35)*suave(.2,.9,t);h.raiz=trs([0,0,0],axis(Z,m.inc*(1-suave(FIM-1.7,FIM-1.2,t))));m.vira=.30*suave(.3,.9,t);
      if(!trocou&&t>FIM-.25){trocou=true;enc.L=paraPose(descida,LADO,ATRAS);h.mudarRaiz(px,pz,e.g)}
      if(trocou)for(const p of h.firmes)p.alvo=[p.alvo[0]-LADO,p.alvo[1],p.alvo[2]-ATRAS];
    };
    await espera(FIM*1000+40);while(!trocou)await espera(16);m.cena=null;m.livre=false;h.firmes=null;h.raiz=null;h.pega=[0,0];m.vira=.30;m.inc=PARADA;m.ligada=0;await h.soltarPose();m.ocupada=false;J.semColisao=false;J.travar(false);J.salvar();
  };
  // Já aparece montada (partida salva em cima da moto).
  m.jaMontada=()=>{const h=J.h;m.montada=true;m.chao=1;m.inc=PARADA*.65;m.vira=0;m.ligada=1;h.encenar([sentadaNaMoto(0,naPose),sentadaNaMoto(9,naPose)],{entra:0,segura:true});h.pega=[1,1];h.firmes=pontosDaMoto(0,1);J.som.motor(true)};
  // ---- pilotar: o direcional diz para onde ir e a moto faz a curva até lá
  const p1={x:0,z:0},p2={x:0,z:0};
  m.pilotar=(en,dt,col,chaoEm)=>{
    const h=J.h,g0=h.giro;let g=g0,{x:ex=0,z:ez=0,forca=0}=en;const quer=(ex||ez)&&forca>.12&&!J.travado,alvo=quer?Math.atan2(ex,ez):g,erro=curto(alvo-g),ab=Math.abs(erro);
    // força do direcional vira velocidade; em curva fechada ela alivia
    let vmax=quer?TOPO*lim((forca-.05)/.80,.25,1)*(1-.66*suave(.5,2.3,ab)):0;
    for(const n of J.viva.gente?.()??[]){if(n.oculto||n.piloto)continue;const dx=n.x-h.x,dz=n.z-h.z,f=Math.sin(g)*dx+Math.cos(g)*dz,l=Math.abs(Math.cos(g)*dx-Math.sin(g)*dz);if(f>.2&&f<1.1+m.v*.7&&l<.62)vmax=Math.min(vmax,Math.max(0,(f-1.25)*2.6))}
    m.freia=vmax<m.v-.25;const sobe=4.6-2.0*m.v/TOPO,desce=quer?7.5:4.2;m.v+=lim(vmax-m.v,-desce*dt,sobe*dt);if(m.v<.03&&!quer)m.v=0;
    const wmax=Math.min(3.1,.55+m.v/.95)*(m.preso>.3?1.7:1),w=quer?lim(erro*5.2,-wmax,wmax):0;m.w=(m.w??0)+(w-(m.w??0))*(1-Math.exp(-dt*12));g+=m.w*dt;
    const s=Math.sin(g),c=Math.cos(g),de={x:h.x,z:h.z};let x=h.x+s*m.v*dt,z=h.z+c*m.v*dt;
    if(col){
      const a0={x:de.x+Math.sin(g0)*MEIO,z:de.z+Math.cos(g0)*MEIO},b0={x:de.x-Math.sin(g0)*MEIO,z:de.z-Math.cos(g0)*MEIO};p1.x=x+s*MEIO;p1.z=z+c*MEIO;p2.x=x-s*MEIO;p2.z=z-c*MEIO;
      const a=col.resolver(p1,a0,RAIO),b=col.resolver(p2,b0,RAIO);
      if(a||b){const nx=(p1.x+p2.x)/2,nz=(p1.z+p2.z)/2,gn=Math.atan2(p1.x-p2.x,p1.z-p2.z);g=g0+lim(curto(gn-g0),-4*dt,4*dt);x=nx;z=nz;const andou=((x-de.x)*s+(z-de.z)*c)/dt;if(andou<m.v-.6){if(m.v>2.6)J.som.tocar('batida');m.v=Math.max(0,Math.min(m.v,andou+.4))}}
    }
    const andou=Math.hypot(x-de.x,z-de.z);m.preso=quer&&andou<.25*dt*Math.max(1,vmax)?m.preso+dt:Math.max(0,m.preso-dt*2);
    h.por(x,z,g);h.vel=0;const y=chaoEm?chaoEm(x,z):0;h.chao+=(y-h.chao)*(1-Math.exp(-dt*14));m.roda+=((x-de.x)*s+(z-de.z)*c)/M.r;
    // inclina para dentro da curva; parada, encosta no pé esquerdo
    const wr=curto(g-g0)/dt,parada=1-suave(.15,.9,m.v+(quer?.35:0)),alvoI=lim(-wr*m.v*.052,-.40,.40)*(1-parada)+PARADA*.65*parada;m.inc+=(alvoI-m.inc)*(1-Math.exp(-dt*6));m.chao+=(parada-m.chao)*(1-Math.exp(-dt*7));
    const alvoV=lim(quer?erro*.55:0,-.5,.5)*(1-.72*suave(0,4,m.v));m.vira+=(alvoV-m.vira)*(1-Math.exp(-dt*9));
    const abaixa=suave(1.5,TOPO,m.v),r=J.tempo,sop=Math.sin(r*2.2)*.6;
    const k=m.chao,pose=sentadaNaMoto(0,{raiz:[.045*k,-.028*k-.012*abaixa+.004*Math.sin(r*31)*m.v/TOPO,-.03*abaixa],giro:[-m.vira*8,7*abaixa+sop*.3,-m.inc*14],sorri:abaixa>.6?.5:0,j:{spine:[-m.vira*6,8+6*abaixa+sop,-m.inc*12],head:[lim(erro,-.9,.9)*26,-15-13*abaixa-sop,-m.inc*22]}});
    const e=h.encena;if(e){e.L=[pose,{...pose,em:1}];e.t=.5;e.segura=true;e.entra=0;e.de=null}
    h.firmes=pontosDaMoto(m.vira,m.chao);h.raiz=trs([0,0,0],axis(Z,m.inc));J.som.motor(true,m.v/TOPO,quer?1:0);
  };
  m.passo=dt=>{
    if(m.cena&&J.h.encena)m.cena(J.h.encena.t);
    if(m.montada&&!m.ocupada){Object.assign(casa(),{cena:J.cena.id,x:J.h.x,z:J.h.z,g:J.h.giro})}
    const v=m.montada||m.ocupada;if(v!==m.naTela){m.naTela=v;document.getElementById('hud').classList.toggle('montada',v)}
    colocar();
  };
  // parada, ela também ocupa lugar: ninguém atravessa
  m.barrar=()=>{if(m.montada||m.ocupada||!aqui()||!m.copias)return;const e=casa(),L=J.cena.colisor.moveis,s=Math.sin(e.g),c=Math.cos(e.g);for(const k of [-.62,-.2,.2,.62])L.push({x:e.x+s*k,z:e.z+c*k,r:.20})};
  m.parar=()=>{m.v=0;m.w=0;m.vira=0;m.chao=1;m.inc=PARADA*.65;m.preso=0;J.h.vel=0};
  m.pertoDeParar=()=>m.montada&&!m.ocupada&&m.v<1.3;
  return m;
}
