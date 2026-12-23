// Carros e motos parados: corpo, rodas e colisão de uma vez só.
import {medidasCarro as MC} from '../pecas/carros.mjs';
import {medidasMoto,medidasScooter} from '../pecas/motos.mjs';
import {T} from '../pecas/obra.mjs';
// L: [tipo, x, z, giro, cor]. y: altura do chão (na rua é a calçada).
export function parados(c,L,y=.12){
  for(const [t,x,z,g,cor] of L){const m=MC[t],s=Math.sin(g),k=Math.cos(g),v=Math.abs(s)>.7;c.por(t,{x,z,y,g,cor});
    for(const e of [m.f,m.t])for(const b of [-1,1])c.por('roda',{x:x+s*e+k*b*m.b,z:z+k*e-s*b*m.b,y:y+m.r,g,sx:m.r/.325*.9*b,sy:m.r/.325,sz:m.r/.325});
    c.bloco(x,z,v?m.c:m.w,v?m.w:m.c)}
}
// Moto ou lambreta no descanso, inclinada para a esquerda.
export function motoParada(c,x,z,g=0,{tipo='moto',cor=[.30,.52,.92],y=.12,inc=-.10}={}){
  const M=tipo==='scooter'?medidasScooter:medidasMoto,s=Math.sin(g),k=Math.cos(g),r=M.r/.30,a=1+inc;c.por(tipo,{x,z,y,g,a,cor,fase:0});
  for(const e of [M.f,M.t])c.por('rodaMoto',{x:x+s*e,z:z+k*e,y,g,a,sx:r,sy:r,sz:r,fase:0});for(const e of [-.62,-.2,.2,.62])c.redondo(x+s*e,z+k*e,.22,{escuro:Math.abs(e)<.3?1:0});
}
// Bolsão de motos na rua: chão pintado, vagas estreitas e as motos lado a lado (1,3 m cada).
export function bolsaoDeMotos(Z,x,z,L,g=0,neon=[.70,.50,1]){
  const {o,c}=Z,n=L.length,p=1.32,w=n*p,v=Math.abs(Math.sin(g))>.7,X=(a,b)=>v?[Z.X(x)+b,Z.W(z)+a]:[Z.X(x)+a,Z.W(z)+b],faixa=(a0,b0,a1,b1,y,cor)=>{const [i,j]=X(a0,b0),[k,l]=X(a1,b1);o.chao(Math.min(i,k),Math.min(j,l),Math.max(i,k),Math.max(j,l),y,{cor,tipo:cor===neon?T.neon:T.faixa,b:.5})};
  o.parte({semSombra:true,semLinha:true},()=>{const [i,j]=X(-w/2,-1.15),[k,l]=X(w/2,1.15);o.chao(Math.min(i,k),Math.min(j,l),Math.max(i,k),Math.max(j,l),.130,{cor:[.40,.37,.52],tipo:T.asfalto});for(let q=0;q<=n;q++)faixa(-w/2+q*p-.04,-1.12,-w/2+q*p+.04,1.12,.136,[.92,.90,.98]);faixa(-w/2,-1.17,w/2,-1.09,.137,neon)});
  L.forEach(([tipo,cor],i)=>{if(!tipo)return;const [a,b]=X(-w/2+(i+.5)*p,.02);motoParada(c,a,b,g,{tipo,cor})});c.luz(Z.X(x),Z.W(z),1.2+w*.45,neon,.4);
}
