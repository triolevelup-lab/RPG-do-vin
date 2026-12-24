// Os movimentos do povo, gravados uma vez e tocados pela placa de vídeo: cada linha da
// textura é um quadro com todos os ossos. Assim uma multidão não pesa no processador.
import {fk,socket} from '../laboratorio/skeleton/rig.mjs';
import {porteDe} from '../corpo/porte.mjs';
import {handState,grasp} from '../laboratorio/animation/grasp.mjs';
import {trs,mix,axis,Z} from '../laboratorio/core/math/math.mjs';
import {corpo} from '../corpo/corpo.mjs';
import {jeitoRachel,poseDeJuntas,lerPoses,aplicarPose} from './personagem.mjs';
import {sentadaNaMoto,pontosDaMoto} from './piloto.mjs';
import {alcancar} from '../corpo/alcance.mjs';
const jeitoHomem={...jeitoRachel,largura:.95,rebola:.35,torce:.80,joelho:1,semente:2.1,coluna:{...jeitoRachel.coluna,quadril:[.026,.020,.020],ombros:[.075,.090,.100]},bracos:{...jeitoRachel.bracos,andar:[[.300,.275],[.690,.712],[-.080,.130]]}};
const FICHA={corpo:60,barriga:[.150,.125],tronco:640,braco:760,arma:{massa:.01,comprimento:.1,meio:.02,inercia:.29,corpo:60}};
const J=poseDeJuntas;
// Braço direito segurando uma coisa pequena na frente do peito, e estendido para entregar.
const segura={armR:[42,3,-1],forearmR:[7,-110,0]},estende={armR:[-39,-87,59],forearmR:[23,-22,0]};
// R é o lado direito dela (x negativo). Ângulos: giro, frente/trás, lado.
const gestos={
  // entregar: do peito até o braço esticado (quem usa manda o tempo na mão)
  entrega:[2,[J({em:0,j:{...segura,armL:[0,2,4],forearmL:[0,-14,0],head:[0,4,0],spine:[0,2,0]}}),J({em:1.95,j:{...estende,armL:[0,8,8],forearmL:[0,-20,0],head:[0,2,3],spine:[0,12,0]}})]],
  prepara:[1.6,[J({em:0,j:{armR:[-6,-48,6],forearmR:[8,-46,0],armL:[6,-40,-6],forearmL:[-8,-58,0],head:[4,14,0],spine:[0,5,0]}}),J({em:.5,j:{armR:[-6,-62,6],forearmR:[8,-30,0],armL:[6,-42,-6],forearmL:[-8,-60,0],head:[-3,15,0],spine:[0,7,0]}}),J({em:1.0,j:{armR:[-6,-50,6],forearmR:[8,-48,0],armL:[6,-58,-6],forearmL:[-8,-32,0],head:[6,13,0],spine:[0,6,0]}}),J({em:1.6,j:{armR:[-6,-48,6],forearmR:[8,-46,0],armL:[6,-40,-6],forearmL:[-8,-58,0],head:[4,14,0],spine:[0,5,0]}})]],
  conversa:[4.2,[J({em:0,j:{armR:[0,-14,-6],forearmR:[0,-58,0],head:[4,2,0],armL:[0,2,4],forearmL:[0,-18,0]}}),J({em:1.0,j:{armR:[0,-30,-14],forearmR:[-18,-88,0],head:[-6,-3,4],armL:[0,-6,6],forearmL:[0,-30,0],chest:[4,0,0]}}),J({em:1.8,j:{armR:[0,-20,-22],forearmR:[10,-70,0],head:[2,4,-3],armL:[0,-22,12],forearmL:[12,-72,0],chest:[-3,0,0]}}),J({em:2.8,j:{armR:[0,-26,-12],forearmR:[-10,-92,0],head:[5,-2,3],armL:[0,-24,14],forearmL:[4,-80,0]}}),J({em:4.2,j:{armR:[0,-14,-6],forearmR:[0,-58,0],head:[4,2,0],armL:[0,2,4],forearmL:[0,-18,0]}})]],
  escuta:[4.6,[J({em:0,j:{armR:[0,-22,14],forearmR:[62,-86,0],armL:[0,-22,-14],forearmL:[-62,-94,0],head:[0,2,3]}}),J({em:1.5,j:{armR:[0,-22,14],forearmR:[62,-86,0],armL:[0,-22,-14],forearmL:[-62,-94,0],head:[0,9,3]}}),J({em:2.1,j:{armR:[0,-22,14],forearmR:[62,-86,0],armL:[0,-22,-14],forearmL:[-62,-94,0],head:[0,1,-3],chest:[3,0,0]}}),J({em:3.2,j:{armR:[0,-22,14],forearmR:[62,-86,0],armL:[0,-22,-14],forearmL:[-62,-94,0],head:[-7,4,-4]}}),J({em:4.6,j:{armR:[0,-22,14],forearmR:[62,-86,0],armL:[0,-22,-14],forearmL:[-62,-94,0],head:[0,2,3]}})]],
  telefone:[3.6,[J({em:0,j:{armR:[0,-26,4],forearmR:[14,-104,0],head:[-6,20,0],armL:[0,2,3]}}),J({em:1.8,j:{armR:[0,-27,4],forearmR:[16,-108,0],head:[-9,23,2],armL:[0,2,3],chest:[0,3,0]}}),J({em:3.6,j:{armR:[0,-26,4],forearmR:[14,-104,0],head:[-6,20,0],armL:[0,2,3]}})]],
  acena:[1.6,[J({em:0,j:{armR:[0,-34,-96],forearmR:[0,-62,-34],head:[0,-4,4]}}),J({em:.4,j:{armR:[0,-34,-100],forearmR:[0,-62,6],head:[0,-4,5]}}),J({em:.8,j:{armR:[0,-34,-96],forearmR:[0,-62,-34],head:[0,-4,4]}}),J({em:1.2,j:{armR:[0,-34,-100],forearmR:[0,-62,6],head:[0,-4,5]}}),J({em:1.6,j:{armR:[0,-34,-96],forearmR:[0,-62,-34],head:[0,-4,4]}})]],
  desculpa:[2.0,[[0,0],[.35,1],[1.0,.86],[1.35,1.06],[2.0,0]].map(([em,k],i)=>J({em,j:{armR:[-34*k,-26*k,-30*k-6],forearmR:[-46*k,-86*k,-10*k],armL:[34*k,-26*k,30*k+6],forearmL:[46*k,-86*k,10*k],clavicleR:[0,0,-9*k],clavicleL:[0,0,9*k],head:[(i%2?9:-7)*k,-3*k,(i%2?8:-6)*k],spine:[0,-3*k,0]}}))],
  sentado:[4,[J({em:0,raiz:[0,-.235,0],j:{thighL:[-5,-86,0],thighR:[5,-86,0],shinL:[0,84,0],shinR:[0,84,0],footL:[0,2,0],footR:[0,2,0],armL:[0,-26,4],armR:[0,-26,-4],forearmL:[-12,-46,0],forearmR:[12,-46,0],spine:[0,4,0]}}),J({em:2,raiz:[0,-.235,0],j:{thighL:[-5,-86,0],thighR:[5,-86,0],shinL:[0,80,0],shinR:[0,84,0],footL:[0,2,0],footR:[0,2,0],armL:[0,-26,4],armR:[0,-28,-4],forearmL:[-12,-46,0],forearmR:[12,-48,0],spine:[0,6,0],head:[9,3,2]}}),J({em:4,raiz:[0,-.235,0],j:{thighL:[-5,-86,0],thighR:[5,-86,0],shinL:[0,84,0],shinR:[0,84,0],footL:[0,2,0],footR:[0,2,0],armL:[0,-26,4],armR:[0,-26,-4],forearmL:[-12,-46,0],forearmR:[12,-46,0],spine:[0,4,0]}})]]
};
// Digitando sentado: as mãos alternam no teclado, com uma pausa para ler a tela.
{const L=[],base=(em,d,e,cab)=>J({em,raiz:[0,-.235,0],j:{thighL:[-6,-86,0],thighR:[6,-86,0],shinL:[0,80,0],shinR:[0,86,0],footL:[0,4,0],footR:[0,2,0],armL:[6,-47,6],armR:[-6,-47,-6],forearmL:[-20,-41+e,0],forearmR:[20,-41+d,0],spine:[0,7,0],head:cab}});
  for(let i=0;i<=16;i++){const t=i*.25,p=t>2.4&&t<3.3,k=i%2?1:-1;L.push(base(t,i===16?-4:p?1:-4*k,i===16?4:p?1:4*k,i===16||i===0?[0,2,0]:p?[7,-3,2]:[i%5-2,2+(i%3),0]))}gestos.digita=[4,L];
  const f=(em,c,m)=>J({em,raiz:[0,-.235,0],j:{thighL:[-5,-86,0],thighR:[5,-86,0],shinL:[0,82,0],shinR:[0,86,0],footL:[0,2,0],footR:[0,2,0],armR:[0,-30,2],forearmR:[20,-92+m,0],armL:[0,-22,5],forearmL:[-30,-62,0],spine:[0,8,0],head:c}});gestos.sentaFone=[4,[f(0,[-6,18,0],0),f(1.4,[-8,21,2],-2),f(2.6,[-5,19,-2],2),f(4,[-6,18,0],0)]]}
export const SENTADOS=new Set(['sentado','digita','sentaFone']);
// Devolve {dados,linhas,total,trechos}: trechos[nome]={de,n,dura,passo} (passo = metros por ciclo)
export function gravar(homem){
  const rig=porteDe(homem).rig(),maos={R:handState(),L:handState()};grasp(maos.R,'hold','sword',true);
  const total=rig.bones.length+1,L=[],trechos={},maosD=[],id=[1,0,0,0,0,1,0,0,0,0,1,0];
  // maosD: onde a mão direita está em cada quadro, para prender xícara, celular ou bandeja nela
  const guardar=()=>{const h=socket(rig,'handR'),l=new Float32Array(total*12);rig.bones.forEach((b,i)=>{const m=b.skin;l.set([m[0],m[4],m[8],m[12],m[1],m[5],m[9],m[13],m[2],m[6],m[10],m[14]],i*12)});l.set(id,(total-1)*12);l.mao=[h[12],h[13],h[14]];return l};
  const novo=()=>corpo(rig,homem?jeitoHomem:jeitoRachel,maos,FICHA,null);
  const mexer=(t,dt,vel)=>{t.mover(dt,{armado:0,saca:0,estica:0,palma:0,aFrente:0,aLado:0,ar:false,vel,curva:0,vy:0,guarda:false,pousou:false,impacto:0,trilha:false});t.posar(dt,{trilha:null,ar:false,olhar:null,altura:0})},mover=mexer;
  for(const [nome,vel,n,braco] of [['anda',homem?1.32:1.22,24],['corre',2.9,18],['leva',1.15,20,J({j:segura})]]){
    const t=novo(),dt=1/150,mover=(t,dt,vel)=>{mexer(t,dt,vel);if(braco){aplicarParcial(rig,braco,false,true);fk(rig,trs([0,0,0]))}};for(let i=0;i<260;i++)mover(t,dt,vel);
    // um ciclo inteiro, do zero da fase até o próximo zero
    let f=t.estado.fase,g=0;while(g++<2000){mover(t,dt,vel);const q=t.estado.fase;if(q<f)break;f=q}
    const Q=[];let tempo=0;f=t.estado.fase;Q.push([f,guardar()]);while(tempo<4){mover(t,dt,vel);tempo+=dt;const q=t.estado.fase;if(q<f)break;f=q;Q.push([q,guardar()])}
    trechos[nome]={de:L.length,n,dura:tempo,passo:tempo*vel};
    for(let i=0;i<n;i++){const alvo=i/n;let b=Q[0];for(const q of Q)if(Math.abs(q[0]-alvo)<Math.abs(b[0]-alvo))b=q;L.push(b[1])}
  }
  const parado=(nome,dura,poses,n)=>{
    const t=novo(),dt=1/30;for(let i=0;i<40;i++)mover(t,dt,0);const extra=8,Q=[];
    for(let i=0;i<n+extra;i++){const q=dura*i/n;for(let j=0;j<Math.round(dura/n/dt);j++)mover(t,dt,0);if(poses){aplicarPose(rig,lerPoses(poses,q%dura),1);fk(rig,trs([0,0,0]))}Q.push(guardar())}
    // o fim se mistura com o começo para repetir sem tranco
    for(let i=0;i<extra;i++){const w=1-(i+1)/(extra+1),m=Q[i].mao;Q[i]=Q[i].map((v,j)=>mix(v,Q[n+i][j],w));Q[i].mao=m}
    trechos[nome]={de:L.length,n,dura,passo:0};for(let i=0;i<n;i++)L.push(Q[i]);
  };
  parado('parado',3.2,null,24);
  for(const [nome,[dura,poses]] of Object.entries(gestos)){
    // os gestos partem da pose viva: só as juntas citadas mudam
    const t=novo(),dt=1/24;for(let i=0;i<30;i++)mover(t,dt,0);const n=Math.round(dura*8);trechos[nome]={de:L.length,n,dura,passo:0};
    for(let i=0;i<n;i++){for(let j=0;j<3;j++)mover(t,dt,0);const p=lerPoses(poses,dura*i/n);aplicarParcial(rig,p,SENTADOS.has(nome));fk(rig,trs([0,0,0]));L.push(guardar())}
  }
  if(homem){// pilotando moto: da curva para a esquerda à curva para a direita, e parado com o pé no chão
    const t=novo();for(let i=0;i<30;i++)mover(t,1/24,0);trechos.pilota={de:L.length,n:10,dura:1,passo:0};
    for(let i=0;i<10;i++){const pe=i===9?1:0,inc=pe?-.06:-.4+i*.1,anda=1-pe;mover(t,1/24,0);
      aplicarPose(rig,sentadaNaMoto(0,{raiz:[.045*pe,-.028*pe-.010*anda,-.025*anda],giro:[0,6*anda,-inc*14],j:{spine:[0,8+6*anda,-inc*12],head:[0,-15-12*anda,-inc*22]}}),1);fk(rig,trs([0,0,0]));for(const q of pontosDaMoto(0,pe))alcancar(rig,q);fk(rig,trs([0,0,0],axis(Z,inc)));L.push(guardar())}
  }
  const dados=new Float32Array(L.length*total*12);L.forEach((l,i)=>{dados.set(l,i*total*12);maosD.push(l.mao)});
  return {dados,linhas:L.length,total,trechos,maos:maosD};
}
function aplicarParcial(rig,p,tudo,soCitadas){
  if(tudo)return aplicarPose(rig,p,1);
  const guarda=new Map(rig.bones.map(({id,currentLocal:c})=>[id,{t:c.t.slice(),q:c.q.slice(),s:c.s}]));aplicarPose(rig,p,1);
  for(const b of rig.bones)if(!(b.id in p.j)&&(soCitadas||b.id!=='head'))b.currentLocal=guarda.get(b.id);
}
