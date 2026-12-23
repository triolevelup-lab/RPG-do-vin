// Afina o corpo da Beatrix só dentro deste cenário. O Modelo 1 do laboratório não
// muda: aqui entra uma cópia dos pontos dele, levada para mais perto do eixo de cada
// osso. Altura, cabeça, mãos e o lugar das juntas ficam iguais, então andar, bater e
// segurar o cajado continuam valendo.
import {clamp,mix,smooth} from '../laboratorio/core/math/math.mjs';

// Tronco: altura, largura, profundidade (1 = igual ao modelo).
const TRONCO=[[.52,.86,.88],[.64,.87,.90],[.74,.84,.88],[.80,.80,.85],[.86,.76,.83],[.92,.80,.86],[1.00,.87,.92],[1.08,.90,.94],[1.15,.86,.90],[1.22,.95,.97],[1.28,1,1]];
// Membros: quanto sobra da grossura no começo, no meio e no fim do osso.
const MEMBRO={thigh:[.82,.77,.78],shin:[.78,.77,.86],arm:[.84,.76,.78],forearm:[.78,.80,.95]};
const PE=.88;

export function silhueta(rig,medidas={}){
  const {tronco=TRONCO,membro=MEMBRO,pe=PE}=medidas;
  const fim={thigh:'shin',shin:'foot',arm:'forearm',forearm:'hand'};
  const regra=rig.bones.map(b=>{
    const [,nome,lado]=/^(.*?)([LR]?)$/.exec(b.id);
    if(membro[nome]){
      const a=b.at,c=rig.get(fim[nome]+lado).at,d=[0,1,2].map(i=>c[i]-a[i]),L=Math.hypot(...d),u=d.map(x=>x/L),[i,m,f]=membro[nome];
      return p=>{const w=[0,1,2].map(i=>p[i]-a[i]),t=w[0]*u[0]+w[1]*u[1]+w[2]*u[2],s=clamp(t/L,0,1),k=s<.5?mix(i,m,smooth(0,.5,s)):mix(m,f,smooth(.5,1,s));
        return {p:w.map((x,i)=>a[i]+u[i]*t+(x-u[i]*t)*k),n:n=>{const q=n[0]*u[0]+n[1]*u[1]+n[2]*u[2];return n.map((x,i)=>u[i]*q+(x-u[i]*q)/k)}}};
    }
    if(nome==='foot'||nome==='toes')return p=>({p:[b.at[0]+(p[0]-b.at[0])*pe,p[1],p[2]],n:n=>[n[0]/pe,n[1],n[2]]});
    if(['pelvis','spine','chest','neck','clavicle'].includes(nome))return p=>{
      let i=1;while(i<tronco.length-1&&tronco[i][0]<p[1])i++;
      const a=tronco[i-1],c=tronco[i],s=smooth(a[0],c[0],p[1]),kx=mix(a[1],c[1],s),kz=mix(a[2],c[2],s);
      return {p:[p[0]*kx,p[1],p[2]*kz],n:n=>[n[0]/kx,n[1],n[2]/kz]};
    };
    return null;// cabeça, mãos, dedos
  });
  // Pontos presos a molas (cabelo, saia) e à arma ficam como estão.
  return function afinar(P,N,J,W,de=0,ate=P.length/3){
    for(let v=de;v<ate;v++){
      const p=[P[v*3],P[v*3+1],P[v*3+2]],n=[N[v*3],N[v*3+1],N[v*3+2]],q=[0,0,0],m=[0,0,0];
      for(let k=0;k<4;k++){
        const w=W[v*4+k];if(!w)continue;
        const r=regra[J[v*4+k]]?.(p),a=r?r.p:p,b=r?r.n(n):n;
        for(let i=0;i<3;i++){q[i]+=a[i]*w;m[i]+=b[i]*w}
      }
      const l=Math.hypot(...m)||1;for(let i=0;i<3;i++){P[v*3+i]=q[i];N[v*3+i]=m[i]/l}
    }
  };
}
