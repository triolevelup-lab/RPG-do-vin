// Os movimentos do povo, gravados uma vez e tocados pela placa de vídeo: cada linha da
// textura é um quadro com todos os ossos. Assim uma multidão não pesa no processador.
import {makeRig,fk} from '../laboratorio/skeleton/rig.mjs';
import {handState,grasp} from '../laboratorio/animation/grasp.mjs';
import {trs,mix,smooth} from '../laboratorio/core/math/math.mjs';
import {corpo} from '../corpo/corpo.mjs';
import {jeitoRachel,poseDeJuntas,lerPoses,aplicarPose} from './personagem.mjs';
const jeitoHomem={...jeitoRachel,largura:.95,rebola:.35,torce:.80,joelho:1,semente:2.1,coluna:{...jeitoRachel.coluna,quadril:[.026,.020,.020],ombros:[.075,.090,.100]},bracos:{...jeitoRachel.bracos,andar:[[.300,.275],[.690,.712],[-.080,.130]]}};
const FICHA={corpo:60,barriga:[.150,.125],tronco:640,braco:760,arma:{massa:.01,comprimento:.1,meio:.02,inercia:.29,corpo:60}};
const J=poseDeJuntas;
// R é o lado direito dela (x negativo). Ângulos: giro, frente/trás, lado.
const gestos={
  conversa:[4.2,[J({em:0,j:{armR:[0,-14,-6],forearmR:[0,-58,0],head:[4,2,0],armL:[0,2,4],forearmL:[0,-18,0]}}),J({em:1.0,j:{armR:[0,-30,-14],forearmR:[-18,-88,0],head:[-6,-3,4],armL:[0,-6,6],forearmL:[0,-30,0],chest:[4,0,0]}}),J({em:1.8,j:{armR:[0,-20,-22],forearmR:[10,-70,0],head:[2,4,-3],armL:[0,-22,12],forearmL:[12,-72,0],chest:[-3,0,0]}}),J({em:2.8,j:{armR:[0,-26,-12],forearmR:[-10,-92,0],head:[5,-2,3],armL:[0,-24,14],forearmL:[4,-80,0]}}),J({em:4.2,j:{armR:[0,-14,-6],forearmR:[0,-58,0],head:[4,2,0],armL:[0,2,4],forearmL:[0,-18,0]}})]],
  escuta:[4.6,[J({em:0,j:{armR:[0,-22,14],forearmR:[62,-86,0],armL:[0,-22,-14],forearmL:[-62,-94,0],head:[0,2,3]}}),J({em:1.5,j:{armR:[0,-22,14],forearmR:[62,-86,0],armL:[0,-22,-14],forearmL:[-62,-94,0],head:[0,9,3]}}),J({em:2.1,j:{armR:[0,-22,14],forearmR:[62,-86,0],armL:[0,-22,-14],forearmL:[-62,-94,0],head:[0,1,-3],chest:[3,0,0]}}),J({em:3.2,j:{armR:[0,-22,14],forearmR:[62,-86,0],armL:[0,-22,-14],forearmL:[-62,-94,0],head:[-7,4,-4]}}),J({em:4.6,j:{armR:[0,-22,14],forearmR:[62,-86,0],armL:[0,-22,-14],forearmL:[-62,-94,0],head:[0,2,3]}})]],
  telefone:[3.6,[J({em:0,j:{armR:[0,-26,4],forearmR:[14,-104,0],head:[-6,20,0],armL:[0,2,3]}}),J({em:1.8,j:{armR:[0,-27,4],forearmR:[16,-108,0],head:[-9,23,2],armL:[0,2,3],chest:[0,3,0]}}),J({em:3.6,j:{armR:[0,-26,4],forearmR:[14,-104,0],head:[-6,20,0],armL:[0,2,3]}})]],
  acena:[1.6,[J({em:0,j:{armR:[0,-34,-96],forearmR:[0,-62,-34],head:[0,-4,4]}}),J({em:.4,j:{armR:[0,-34,-100],forearmR:[0,-62,6],head:[0,-4,5]}}),J({em:.8,j:{armR:[0,-34,-96],forearmR:[0,-62,-34],head:[0,-4,4]}}),J({em:1.2,j:{armR:[0,-34,-100],forearmR:[0,-62,6],head:[0,-4,5]}}),J({em:1.6,j:{armR:[0,-34,-96],forearmR:[0,-62,-34],head:[0,-4,4]}})]],
  sentado:[4,[J({em:0,raiz:[0,-.235,0],j:{thighL:[-5,-86,0],thighR:[5,-86,0],shinL:[0,84,0],shinR:[0,84,0],footL:[0,2,0],footR:[0,2,0],armL:[0,-26,4],armR:[0,-26,-4],forearmL:[-12,-46,0],forearmR:[12,-46,0],spine:[0,4,0]}}),J({em:2,raiz:[0,-.235,0],j:{thighL:[-5,-86,0],thighR:[5,-86,0],shinL:[0,80,0],shinR:[0,84,0],footL:[0,2,0],footR:[0,2,0],armL:[0,-26,4],armR:[0,-28,-4],forearmL:[-12,-46,0],forearmR:[12,-48,0],spine:[0,6,0],head:[9,3,2]}}),J({em:4,raiz:[0,-.235,0],j:{thighL:[-5,-86,0],thighR:[5,-86,0],shinL:[0,84,0],shinR:[0,84,0],footL:[0,2,0],footR:[0,2,0],armL:[0,-26,4],armR:[0,-26,-4],forearmL:[-12,-46,0],forearmR:[12,-46,0],spine:[0,4,0]}})]]
};
// Devolve {dados,linhas,total,trechos}: trechos[nome]={de,n,dura,passo} (passo = metros por ciclo)
export function gravar(homem){
  const rig=makeRig(),maos={R:handState(),L:handState()};grasp(maos.R,'hold','sword',true);
  const total=rig.bones.length+1,L=[],trechos={},id=[1,0,0,0,0,1,0,0,0,0,1,0];
  const guardar=()=>{const l=new Float32Array(total*12);rig.bones.forEach((b,i)=>{const m=b.skin;l.set([m[0],m[4],m[8],m[12],m[1],m[5],m[9],m[13],m[2],m[6],m[10],m[14]],i*12)});l.set(id,(total-1)*12);return l};
  const novo=()=>corpo(rig,homem?jeitoHomem:jeitoRachel,maos,FICHA,null);
  const mover=(t,dt,vel)=>{t.mover(dt,{armado:0,saca:0,estica:0,palma:0,aFrente:0,aLado:0,ar:false,vel,curva:0,vy:0,guarda:false,pousou:false,impacto:0,trilha:false});t.posar(dt,{trilha:null,ar:false,olhar:null,altura:0})};
  for(const [nome,vel,n] of [['anda',homem?1.32:1.22,24],['corre',2.9,18]]){
    const t=novo(),dt=1/150;for(let i=0;i<260;i++)mover(t,dt,vel);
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
    for(let i=0;i<extra;i++){const w=1-(i+1)/(extra+1);Q[i]=Q[i].map((v,j)=>mix(v,Q[n+i][j],w))}
    trechos[nome]={de:L.length,n,dura,passo:0};for(let i=0;i<n;i++)L.push(Q[i]);
  };
  parado('parado',3.2,null,24);
  for(const [nome,[dura,poses]] of Object.entries(gestos)){
    // os gestos partem da pose viva: só as juntas citadas mudam
    const t=novo(),dt=1/24;for(let i=0;i<30;i++)mover(t,dt,0);const n=Math.round(dura*8);trechos[nome]={de:L.length,n,dura,passo:0};
    for(let i=0;i<n;i++){for(let j=0;j<3;j++)mover(t,dt,0);const p=lerPoses(poses,dura*i/n);aplicarParcial(rig,p,nome==='sentado');fk(rig,trs([0,0,0]));L.push(guardar())}
  }
  const dados=new Float32Array(L.length*total*12);L.forEach((l,i)=>dados.set(l,i*total*12));
  return {dados,linhas:L.length,total,trechos};
}
function aplicarParcial(rig,p,tudo){
  if(tudo)return aplicarPose(rig,p,1);
  const guarda=new Map(rig.bones.map(b=>[b.id,b.currentLocal]));aplicarPose(rig,p,1);
  for(const b of rig.bones)if(!(b.id in p.j)&&b.id!=='head')b.currentLocal=guarda.get(b.id);
}
