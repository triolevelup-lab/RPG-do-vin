// O que acompanha quem a gente controla: poeira do pulo, xícara, celular e a setinha.
// As cópias nascem escondidas em cada mapa, então aparecer e sumir não custa nada.
import {socket} from '../laboratorio/skeleton/rig.mjs';
const FORA={x:0,y:-9,z:0,g:0,oculto:true};
// Leva um ponto do corpo (de frente para +Z) para o mundo.
export const doCorpo=(h,[x,y,z])=>{const s=Math.sin(h.g??h.giro),k=Math.cos(h.g??h.giro);return [h.x+k*x+s*z,(h.y??0)+y,h.z+k*z-s*x]};
export function objetos(J){
  const o={};let bolas=[],vez=0,xicara=null,dentro=null,fone=null,seta=null,vapor=0,t=0,giroSeta=null;
  o.preparar=c=>{
    bolas=Array.from({length:14},()=>c.por('poeira',{...FORA,cor:[1,1,1]}));xicara=c.por('xicara',{...FORA,fase:0});dentro=c.por('cafeDentro',{...FORA,fase:0});fone=c.por('celular',{...FORA,fase:0});seta=c.por('setinha',{...FORA});o.xicara=xicara;o.celular=fone;giroSeta=null;
  };
  const bola=(x,y,z,vx,vy,vz,vida,k,cor)=>{const b=bolas[vez++%bolas.length];Object.assign(b,{x,y,z,vx,vy,vz,vida,idade:0,k,cor,oculto:false,sx:.01,sy:.01})};
  o.poeira=(h,n=8,f=1)=>{const y=(h.chao??0)+.04,dentro=J.cena.dentro;for(let i=0;i<n;i++){const g=i*Math.PI*2/n+.3;bola(h.x+Math.sin(g)*.10,y,h.z+Math.cos(g)*.10,Math.sin(g)*1.15*f,.42+.25*(i%2),Math.cos(g)*.95*f,.42+.10*(i%3),.95+.40*(i%2),dentro?[.90,.86,.98]:[.88,.86,.95])}};
  // xícara e celular: "onde" pode ser a mão dela, a mão de outra pessoa ou um lugar fixo
  const mao=(h,lado='handR')=>{const m=socket(h.rig,lado);return doCorpo(h,[m[12],m[13],m[14]])};
  o.maoDe=mao;
  o.passo=dt=>{
    t+=dt;const h=J.h;
    for(const b of bolas){if(b.oculto)continue;b.idade+=dt;const u=b.idade/b.vida;if(u>=1){b.oculto=true;continue}b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const f=Math.exp(-dt*4.5);b.vx*=f;b.vz*=f;b.vy*=f;b.sx=b.sy=b.k*Math.sin(Math.PI*Math.min(1,u*1.0)**.55)}
    // ---- xícara
    const X=o.cafe;xicara.oculto=!X;dentro.oculto=!X||X.resta<=.02;
    if(X){
      let p,tomba=0,g=h.giro;if(X.em)p=X.em;else{p=mao(h);p[1]-=.030;tomba=-(h.gole??0)*(.30+.75*(1-X.resta));g=h.giro+.15}
      xicara.x=dentro.x=p[0];xicara.y=p[1];xicara.z=dentro.z=p[2];xicara.g=dentro.g=g;xicara.fase=dentro.fase=tomba;dentro.y=p[1]+.018+.034*X.resta;dentro.sx=.70+.30*X.resta;
      vapor-=dt;if(vapor<0&&X.resta>.15){vapor=.42;bola(p[0]+(Math.random()-.5)*.03,p[1]+.09,p[2],0,.34,0,.9,.22+.1*Math.random(),[1,.99,1])}
    }
    // ---- celular
    fone.oculto=!o.fone;if(o.fone){const p=mao(h);fone.x=p[0];fone.y=p[1]+.03;fone.z=p[2];fone.g=h.giro;fone.fase=.55}
    // ---- setinha acima da cabeça: vira devagar para onde é preciso ir
    const a=o.alvo?.();seta.oculto=!a||J.travado||!!J.montada;
    if(a){const dx=a.x-h.x,dz=a.z-h.z,g=Math.atan2(dx,dz);if(giroSeta===null)giroSeta=g;giroSeta+=Math.atan2(Math.sin(g-giroSeta),Math.cos(g-giroSeta))*(1-Math.exp(-dt*9));const q=.05*Math.sin(t*4.2);seta.x=h.x+Math.sin(giroSeta)*q;seta.z=h.z+Math.cos(giroSeta)*q;seta.y=h.y+1.86+.02*Math.sin(t*2.6);seta.g=giroSeta;if(Math.hypot(dx,dz)<.9)seta.oculto=true}
  };
  return o;
}
