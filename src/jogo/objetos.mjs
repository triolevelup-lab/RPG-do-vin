// O que acompanha quem a gente controla: poeira do pulo, xícara, celular e a setinha.
// As cópias nascem escondidas em cada mapa, então aparecer e sumir não custa nada.
import {socket} from '../laboratorio/skeleton/rig.mjs';
const XICARA=1.65;// um pouco maior que a de verdade, senão some na tela do celular
const FORA={x:0,y:-9,z:0,g:0,oculto:true};
// Leva um ponto do corpo (de frente para +Z) para o mundo.
export const doCorpo=(h,[x,y,z])=>{const q=h.rig?h.k??1:1,s=Math.sin(h.g??h.giro),k=Math.cos(h.g??h.giro);x*=q;y*=q;z*=q;return [h.x+k*x+s*z,(h.y??0)+y,h.z+k*z-s*x]};
export function objetos(J){
  const o={};let bolas=[],vez=0,xicara=null,dentro=null,fone=null,luzFone=null,seta=null,vapor=0,t=0,giroSeta=null;
  o.preparar=c=>{
    bolas=Array.from({length:14},()=>c.por('poeira',{...FORA,cor:[1,1,1]}));xicara=c.por('xicara',{...FORA,fase:0});dentro=c.por('cafeDentro',{...FORA,fase:0});fone=c.por('celular',{...FORA,fase:0});luzFone=c.por('poca',{...FORA,cor:[.50,.80,1],a:.5});seta=c.por('setinha',{...FORA});o.xicara=xicara;o.celular=fone;giroSeta=null;
  };
  const bola=(x,y,z,vx,vy,vz,vida,k,cor)=>{const b=bolas[vez++%bolas.length];Object.assign(b,{x,y,z,vx,vy,vz,vida,idade:0,k,cor,oculto:false,sx:.01,sy:.01})};
  o.poeira=(h,n=8,f=1)=>{const y=(h.chao??0)+.04,dentro=J.cena.dentro;for(let i=0;i<n;i++){const g=i*Math.PI*2/n+.3;bola(h.x+Math.sin(g)*.10,y,h.z+Math.cos(g)*.10,Math.sin(g)*1.15*f,.42+.25*(i%2),Math.cos(g)*.95*f,.42+.10*(i%3),.95+.40*(i%2),dentro?[.90,.86,.98]:[.88,.86,.95])}};
  // xícara e celular: "onde" pode ser a mão dela, a mão de outra pessoa ou um lugar fixo
  const mao=(h,lado='handR')=>{const m=socket(h.rig,lado);return doCorpo(h,[m[12],m[13],m[14]])};
  o.maoDe=mao;o.naMao=(h,p=mao(h))=>{const g=h.g??h.giro;return [p[0]+Math.sin(g)*.035,p[1]-.028,p[2]+Math.cos(g)*.035]};o.fumaca=(x,y,z)=>bola(x,y,z,(Math.random()-.5)*.1,.5,(Math.random()-.5)*.1,.7,.55+.4*Math.random(),[1,.99,1]);
  o.passo=dt=>{
    t+=dt;const h=J.h;
    for(const b of bolas){if(b.oculto)continue;b.idade+=dt;const u=b.idade/b.vida;if(u>=1){b.oculto=true;continue}b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const f=Math.exp(-dt*4.5);b.vx*=f;b.vz*=f;b.vy*=f;b.sx=b.sy=b.k*Math.sin(Math.PI*Math.min(1,u*1.0)**.55)}
    // ---- xícara
    const X=o.cafe;xicara.oculto=!X;dentro.oculto=!X||X.resta<=.02;
    if(X){
      if(o.seguir)X.em=o.seguir();
      let p,tomba=0,g=h.giro;if(X.em)p=X.em;else{p=o.naMao(h);tomba=-(h.gole??0)*(.30+.75*(1-X.resta));g=h.giro+.15}
      const K=XICARA;xicara.x=dentro.x=p[0];xicara.y=p[1];xicara.z=dentro.z=p[2];xicara.g=dentro.g=g;xicara.fase=dentro.fase=tomba;xicara.sx=xicara.sy=xicara.sz=K;
      // o café dentro acompanha a inclinação da xícara
      const a=(.018+.036*X.resta)*K,s=Math.sin(tomba),q=Math.cos(tomba);dentro.y=p[1]+a*q;dentro.x-=Math.sin(g)*-s*a;dentro.z-=Math.cos(g)*-s*a;dentro.sx=dentro.sz=K*(.72+.28*X.resta);dentro.sy=K;
      vapor-=dt;if(vapor<0&&X.resta>.15){vapor=.36;bola(p[0]+(Math.random()-.5)*.05,p[1]+.15,p[2],0,.42,0,1.0,.42+.2*Math.random(),[1,.99,1])}
    }
    // ---- celular
    // entre as duas mãos, com a tela virada para o rosto; a luz dela clareia as mãos e a roupa
    fone.oculto=luzFone.oculto=!o.fone;if(o.fone){const a=mao(h),b=mao(h,'handL'),g=h.giro,s=Math.sin(g),k=Math.cos(g),f=o.fone.f??.035;fone.x=(a[0]+b[0])/2+s*f;fone.y=(a[1]+b[1])/2+(o.fone.y??.045);fone.z=(a[2]+b[2])/2+k*f;fone.g=g;fone.fase=o.fone.fase??1.22;fone.sx=fone.sy=fone.sz=o.fone.k??1.95;luzFone.x=fone.x;luzFone.z=fone.z-k*.03;luzFone.y=fone.y+.03;luzFone.sx=.42;luzFone.sz=.34;luzFone.a=.24+.04*Math.sin(t*7)}
    // ---- setinha acima da cabeça: vira devagar para onde é preciso ir
    const a=o.alvo?.();seta.oculto=!a||J.travado;
    if(a){const dx=a.x-h.x,dz=a.z-h.z,g=Math.atan2(dx,dz);if(giroSeta===null)giroSeta=g;giroSeta+=Math.atan2(Math.sin(g-giroSeta),Math.cos(g-giroSeta))*(1-Math.exp(-dt*9));const q=.05*Math.sin(t*4.2);seta.x=h.x+Math.sin(giroSeta)*q;seta.z=h.z+Math.cos(giroSeta)*q;seta.y=h.y+1.86+.02*Math.sin(t*2.6);seta.g=giroSeta;if(Math.hypot(dx,dz)<.9)seta.oculto=true}
  };
  return o;
}
