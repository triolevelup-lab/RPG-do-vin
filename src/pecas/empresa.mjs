// Peças da Bytelab: a escultura de cubos da entrada e a cadeira de escritório que gira.
import {T,clarear,sorte} from './obra.mjs';
const TAU=Math.PI*2,PRETO=[.095,.088,.14],GRAF=[.20,.19,.30],METAL=[.62,.63,.75],BRANCO=[.92,.93,.99],AZUL=[.24,.34,.66],CIANO=[.36,.94,.92],LUZ=[.10,.74,.80];// LUZ é o ciano que não vira branco à noite
export const empresa={
  cuboByte(o){// um cubo feito de cubinhos, em pé na ponta, girando devagar
    o.torno(0,0,0,[[0,1.02],[.10,1.06],[.24,.94],[.32,.66],[.36,.62]],{cor:BRANCO,tipo:T.brilho,lados:24});o.torno(0,.255,0,[[0,.93],[.03,.92]],{cor:LUZ,tipo:T.neon,b:.8,lados:24,fecha:false});o.torno(0,.365,0,[[0,.40],[.02,.40]],{cor:LUZ,tipo:T.neon,b:.4,lados:20});
    const r=sorte(23),P=.47,cubo=(x,y,z,k,c)=>o.caixa(x,y-k/2,z,k,k,k,{cor:c<.40?BRANCO:c<.70?AZUL:CIANO,tipo:c<.70?T.brilho:T.noturna,x:1,b:.34,ch:.035,sem:'',parte:5});
    o.em([0,1.86,0],[0,.615,.785],()=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){if(i===1&&j===1&&k>-1||i===1&&k===1&&j===0)continue;if(!i&&!j&&!k)continue;cubo(i*P,j*P,k*P,.44,r())}
      cubo(1.55*P,1.6*P,.5*P,.26,.1);cubo(1.1*P,2.15*P,1.3*P,.20,.9);cubo(2.1*P,1.2*P,1.5*P,.15,.5)});
  },
  cadeiraBase(o){for(let i=0;i<5;i++){const a=i*TAU/5+.3;o.tubo([[0,.10,0],[Math.sin(a)*.27,.055,Math.cos(a)*.27]],.022,{cor:METAL,tipo:T.metal,lados:5});o.bola(Math.sin(a)*.27,.032,Math.cos(a)*.27,.032,.032,.032,{cor:PRETO,lados:6,voltas:4})}o.cilindro(0,.09,0,.030,.23,{cor:METAL,tipo:T.metal,lados:8})},
  cadeiraByte(o){// o assento: a cópia inteira gira
    const N=[.17,.20,.34],a={cor:[1,1,1],parte:9};
    o.macia(0,.33,.02,.50,.11,.48,.048,{cor:N,tipo:T.tecido,n:2});o.caixa(0,.305,.02,.44,.035,.42,{cor:PRETO,tipo:T.metal,ch:.01});
    const enc=p=>[p[0]*(1-.16*Math.max(0,p[1]-.92)),p[1],p[2]-.12*(p[1]-.5)+.10*(p[0]*p[0])];
    o.macia(0,.46,-.215,.46,.60,.085,.040,{cor:N,tipo:T.tecido,n:4,fn:enc});o.macia(0,.54,-.262,.34,.40,.035,.016,{...a,tipo:T.tecido,n:3,fn:enc});o.macia(0,1.01,-.245,.28,.13,.075,.032,{...a,tipo:T.tecido,n:2,fn:enc});
    o.tubo([[0,.35,-.18],[0,.43,-.26],[0,.57,-.275]],.022,{cor:PRETO,tipo:T.metal,lados:6});
    for(const s of [-1,1]){o.tubo([[s*.20,.33,.0],[s*.275,.36,-.01],[s*.280,.53,-.01]],.016,{cor:PRETO,tipo:T.metal,lados:6});o.macia(s*.28,.525,.02,.065,.035,.27,.014,{cor:PRETO,n:2})}
  },
  cadeiraRachel(o){// a dela tem encosto baixo, para o cabelo cair por cima
    const N=[.20,.17,.33],a={cor:[1,1,1],parte:9};
    o.macia(0,.33,.02,.50,.11,.48,.048,{cor:N,tipo:T.tecido,n:3});o.macia(0,.425,.05,.34,.028,.30,.014,{...a,tipo:T.tecido,n:2});o.caixa(0,.305,.02,.44,.035,.42,{cor:PRETO,tipo:T.metal,ch:.01});
    const enc=p=>[p[0],p[1],p[2]-.10*(p[1]-.5)+.34*(p[0]*p[0])];
    o.macia(0,.46,-.205,.45,.36,.075,.036,{cor:N,tipo:T.tecido,n:4,fn:enc});o.macia(0,.53,-.248,.31,.20,.030,.014,{...a,tipo:T.tecido,n:3,fn:enc});
    o.tubo([[0,.35,-.18],[0,.43,-.25],[0,.57,-.255]],.022,{cor:PRETO,tipo:T.metal,lados:6});
    for(const s of [-1,1]){o.tubo([[s*.20,.33,.0],[s*.275,.36,-.01],[s*.280,.53,-.01]],.016,{cor:PRETO,tipo:T.metal,lados:6});o.macia(s*.28,.525,.02,.065,.035,.27,.014,{cor:PRETO,n:2})}
  },
  catraca(o){// passagem de vidro com luz verde
    for(const s of [-1,1]){o.caixa(s*.46,0,0,.16,.94,.70,{cor:BRANCO,tipo:T.brilho,ch:.04});o.caixa(s*.46,.945,.18,.10,.012,.16,{cor:CIANO,tipo:T.neon,b:.9});o.caixa(s*.46,.30,.352,.05,.42,.012,{cor:CIANO,tipo:T.neon,b:.7})}
  }
};
