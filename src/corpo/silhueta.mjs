// A forma de cada corpo. Os modelos do laboratório não mudam: aqui entra uma cópia dos pontos
// deles, levada para mais perto (ou mais longe) do eixo de cada osso. Pele e roupa passam pela
// mesma conta, então o tecido acompanha. O comprimento dos ossos é assunto do porte.mjs.
import {clamp,mix,smooth} from '../laboratorio/core/math/math.mjs';

// tronco: altura, largura, profundidade (1 = igual ao modelo). membro: quanto sobra da grossura no
// começo, no meio e no fim do osso. busto: volume a mais no peito, em metros, só para adultas.
export const FORMAS={
  mulher:{tronco:[[.52,.88,.88],[.64,.92,.91],[.70,.92,.91],[.76,.84,.87],[.82,.74,.82],[.87,.71,.80],[.93,.78,.85],[1.00,.85,.91],[1.08,.88,.92],[1.15,.84,.88],[1.22,.95,.97],[1.28,1,1]],
    membro:{thigh:[.86,.78,.76],shin:[.76,.76,.84],arm:[.74,.65,.68],forearm:[.68,.72,.92]},pe:.90},
  // cintura marcada, quadril e busto mais cheios: Rachel e a mãe do Makoto
  cheia:{tronco:[[.52,.92,.92],[.64,.98,.96],[.70,.98,.97],[.76,.87,.90],[.82,.72,.82],[.87,.66,.79],[.93,.76,.86],[1.00,.86,.93],[1.08,.87,.92],[1.15,.82,.87],[1.22,.95,.97],[1.28,1,1]],
    membro:{thigh:[.92,.82,.78],shin:[.77,.77,.84],arm:[.80,.70,.72],forearm:[.72,.75,.92]},pe:.90,busto:.026},
  // adolescente: linhas retas, sem marcar nada
  menina:{tronco:[[.52,.84,.84],[.64,.84,.86],[.70,.83,.86],[.76,.79,.84],[.82,.75,.81],[.87,.73,.78],[.93,.75,.76],[1.00,.80,.80],[1.08,.85,.88],[1.15,.82,.86],[1.22,.95,.97],[1.28,1,1]],
    membro:{thigh:[.78,.73,.74],shin:[.74,.74,.84],arm:[.76,.68,.70],forearm:[.70,.74,.92]},pe:.90},
  homem:{tronco:[[.52,.90,.92],[.64,.90,.92],[.74,.86,.90],[.82,.84,.88],[.92,.84,.88],[1.00,.86,.90],[1.08,.86,.90],[1.15,.84,.88],[1.22,.94,.96],[1.28,1,1]],
    membro:{thigh:[.90,.82,.80],shin:[.80,.80,.88],arm:[.70,.62,.65],forearm:[.66,.70,.90]},pe:.90}
};
const SEIO=[.066,.950,.060,.062];// centro (x, y) e alcance do volume no peito

export function silhueta(rig,medidas=FORMAS.mulher){
  const {tronco,membro,pe,busto=0}=medidas;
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
      if(!busto||p[2]<=0||p[1]<.80||p[1]>1.10)return {p:[p[0]*kx,p[1],p[2]*kz],n:n=>[n[0]/kx,n[1],n[2]/kz]};
      // um relevo redondo que nasce do meio do peito e some antes da axila e da cintura
      const [cx,cy,ax,ay]=SEIO,l=p[0]<0?-1:1,u=(Math.abs(p[0])-cx)/ax,w=(p[1]-cy)/ay,f=busto*Math.exp(-u*u-w*w),z=smooth(0,.07,p[2]),fx=-2*u/ax*l*f*z,fy=-2*w/ay*f*z;
      return {p:[p[0]*kx+l*f*z*.16,p[1]-f*z*.10,p[2]*kz+f*z],n:n=>{const m=n[2]/kz;return [n[0]/kx-fx*m,n[1]-fy*m,m]}};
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
