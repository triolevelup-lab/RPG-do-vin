// Física do corpo: massa, gravidade, força de músculo, equilíbrio e impacto.
// Nada aqui decide a pose; estas contas dizem quanto o corpo cede e onde ele
// consegue ficar em pé.
//
// 1. Músculo: cada parte é puxada para a pose por uma mola com amortecimento
//    CRÍTICO. É o ponto em que ela chega o mais rápido possível sem passar do
//    lugar e voltar. Abaixo disso o corpo treme como gelatina.
// 2. A firmeza vem de força / inércia: braço forte com arma leve quase não cede.
// 3. Passo com atrito: a velocidade muda aos poucos, porque o corpo tem massa e
//    o chão só segura até um limite. No ar, quase não há onde se apoiar.
// 4. Equilíbrio: o centro de massa fica sobre os pés. Quem acelera se inclina o
//    ângulo da conta a/g, para não cair para trás.
// 5. Batida: troca de impulso (massa x velocidade) entre a arma e o alvo.
import {clamp} from '../laboratorio/core/math/math.mjs';

export const G=9.81;
const TAU=Math.PI*2;

// Solução exata da mola crítica: estável em qualquer tamanho de quadro.
export function musculo(m,alvo,freq,dt){
  const w=TAU*freq,d=m.x-alvo,j=m.v+w*d,e=Math.exp(-w*dt);
  m.x=alvo+(d+j*dt)*e;m.v=(m.v-w*j*dt)*e;
  return m.x;
}
export const solto=()=>({x:0,v:0});
// Rapidez com que um músculo de rigidez k (N·m/rad) segura uma inércia I (kg·m²).
export const firmeza=(k,I)=>Math.sqrt(k/I)/TAU;

// Parcela da massa de cada parte do corpo (tabelas de biomecânica) e onde fica o
// centro dela, entre o osso e o próximo.
const partes=[['pelvis','spine',.142,.5],['spine','chest',.139,.5],['chest','neck',.216,.6],['head','head',.081,0],
  ...['R','L'].flatMap(l=>[['arm'+l,'forearm'+l,.028,.44],['forearm'+l,'hand'+l,.022,.55],['thigh'+l,'shin'+l,.100,.43],['shin'+l,'foot'+l,.0465,.43],['foot'+l,'toes'+l,.0145,.5]])];
export const partesDe=rig=>partes.map(([a,b,m,k])=>({p:rig.get(a).world,q:rig.get(b).world,m,k}));
export function centroDeMassa(o,partes,arma,massa,onde){
  let x=0,y=0,z=0,s=0;
  for(let i=0;i<partes.length;i++){
    const {p,q,m,k}=partes[i];
    x+=m*(p[12]+(q[12]-p[12])*k);y+=m*(p[13]+(q[13]-p[13])*k);z+=m*(p[14]+(q[14]-p[14])*k);s+=m;
  }
  if(onde){// a arma também pesa: onde = matriz dela, com o cabo na origem
    const h=onde,m=massa/arma.corpo;
    x+=m*(h[12]+h[8]*arma.meio);y+=m*(h[13]+h[9]*arma.meio);z+=m*(h[14]+h[10]*arma.meio);s+=m;
  }
  o[0]=x/s;o[1]=y/s;o[2]=z/s;
}

// Quem é cada um para a física. meio = distância da mão ao centro da arma.
export const FICHA={
  seypher:{corpo:74,barriga:[.178,.140],tronco:900,braco:1150,arma:{massa:1.5,comprimento:1.0,meio:.30,inercia:.42,corpo:74}},
  beatrix:{corpo:54,barriga:[.145,.120],tronco:640,braco:760,arma:{massa:1.3,comprimento:1.6,meio:.02,inercia:.29,corpo:54}}
};

// Velocidade no chão com inércia. "pede" é a velocidade que o jogador quer.
export const ATRITO=17,NO_AR=3.2;
export function andarComMassa(v,pedeX,pedeZ,noAr,dt){
  const dx=pedeX-v.x,dz=pedeZ-v.z,d=Math.hypot(dx,dz),max=(noAr?NO_AR:ATRITO)*dt,k=d>max?max/d:1;
  v.x+=dx*k;v.z+=dz*k;
}
// Inclinação que equilibra uma aceleração, em radianos.
export const inclinar=(a,limite)=>clamp(Math.atan2(a,G)*.42,-limite,limite);

// Velocidade que o alvo ganha com um golpe: impulso dividido pela massa dele.
export const MASSA_BOING=9;
export const arremesso=(forca,massa=MASSA_BOING)=>19*forca/massa;
