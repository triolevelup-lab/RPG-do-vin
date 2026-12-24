// Molas do cabelo, da saia e da ponta do chapéu. Cada mecha é uma corrente de
// pontos com peso (freio 1 = para sem quicar): tem inércia, volta para o desenho de repouso, cai com a
// gravidade e desvia da cabeça, do tronco e das pernas.
import {unit,sub,dot,len,clamp,cross,axis,X,Y} from '../laboratorio/core/math/math.mjs';
import {quebrados} from '../laboratorio/core/math/contas.mjs';

// cadeia: {pai, pontos:[repouso], firmeza, solta, freio, peso, bate:[esferas ou cápsulas]}
export function molas(rig,cadeias,total,saia=null,pontas=null){
  const base=rig.bones.length,mundo=new Float32Array((total-base)*16);
  const pele=new Float32Array(total*16);
  const estado=cadeias.map(c=>{
    const pai=rig.get(c.pai),n=c.pontos.length;
    return {...c,osso:pai,n,rep:c.pontos.map((p,i)=>sub(p,i?c.pontos[i-1]:pai.at)),
      comp:c.pontos.map((p,i)=>i?len(sub(p,c.pontos[i-1])):0),
      x:c.pontos.map(quebrados),v:c.pontos.map(()=>quebrados([0,0,0])),aberto:c.pontos.map(()=>0),q:c.pontos.map(()=>quebrados([0,0,0,1]))};
  });
  // Onde o cabelo bate: esfera {o,p,r} ou cápsula {o,p,o2,p2,r}, com pontos em repouso. Várias
  // mechas dividem a mesma forma, então cada uma é levada para a pose uma vez por quadro.
  const formas=new Map();for(const e of estado)e.formas=(e.bate??[]).map(b=>{if(!formas.has(b))formas.set(b,{b,osso:rig.get(b.o),osso2:b.p2?rig.get(b.o2??b.o):null,A:[0,0,0],B:b.p2?[0,0,0]:null,r:b.r,tras:b.tras});return formas.get(b)});
  const listaFormas=[...formas.values()],alvo=[.5,.5,.5],q=[.5,.5,.5,.5],q0=[.5,.5,.5,.5];
  let pronto=false,ax=0,az=0,ag=0,ah=0;
  const giroDe=(o,m)=>{// quatérnio do osso a partir da matriz (sem escala), escrito em "o"
    const s=Math.sqrt(m[0]*m[0]+m[1]*m[1]+m[2]*m[2])||1,a=m[0]/s,b=m[1]/s,c=m[2]/s,d=m[4],e=m[5],f=m[6],s2=Math.sqrt(d*d+e*e+f*f)||1,g=m[8],h=m[9],i=m[10],s3=Math.sqrt(g*g+h*h+i*i)||1;
    const m11=e/s2,m22=i/s3,t=a+m11+m22;let x,y,z,w;
    if(t>0){const r=Math.sqrt(t+1)*2;x=(f/s2-h/s3)/r;y=(g/s3-c)/r;z=(b-d/s2)/r;w=r/4}
    else if(a>m11&&a>m22){const r=Math.sqrt(1+a-m11-m22)*2;x=r/4;y=(d/s2+b)/r;z=(g/s3+c)/r;w=(f/s2-h/s3)/r}
    else if(m11>m22){const r=Math.sqrt(1+m11-a-m22)*2;x=(d/s2+b)/r;y=r/4;z=(h/s3+f/s2)/r;w=(g/s3-c)/r}
    else{const r=Math.sqrt(1+m22-a-m11)*2;x=(g/s3+c)/r;y=(h/s3+f/s2)/r;z=r/4;w=(b-d/s2)/r}
    const k=1/(Math.sqrt(x*x+y*y+z*z+w*w)||1);o[0]=x*k;o[1]=y*k;o[2]=z*k;o[3]=w*k;
  };
  const ponto=(o,m,p)=>{const x=p[0],y=p[1],z=p[2];o[0]=m[0]*x+m[4]*y+m[8]*z+m[12];o[1]=m[1]*x+m[5]*y+m[9]*z+m[13];o[2]=m[2]*x+m[6]*y+m[10]*z+m[14];return o};

  // Tudo acontece no espaço do personagem. O deslocamento dele no campo entra
  // como um empurrão contrário, então o cabelo fica para trás ao arrancar.
  function passo(dt,{x,z,giro,altura=0,vento=0,tempo=0,arma}){
    dt=Math.max(dt,1e-4);// quadro repetido: só regrava, sem dividir por zero
    let dx=x-ax,dz=z-az,dg=Math.atan2(Math.sin(giro-ag),Math.cos(giro-ag)),dy=altura-ah;
    ax=x;az=z;ag=giro;ah=altura;
    if(!pronto||Math.sqrt(dx*dx+dz*dz)>.6){dx=dz=dg=dy=0}
    saia?.preparar(arma,pontas,altura);
    const s=Math.sin(giro),c=Math.cos(giro),lx=c*dx-s*dz,lz=s*dx+c*dz;
    for(const f of listaFormas){ponto(f.A,f.osso.skin,f.b.p);if(f.B)ponto(f.B,f.osso2.skin,f.b.p2)}
    const passos=Math.min(4,Math.max(1,Math.ceil(dt*110))),h=dt/passos;
    const fecha=Math.exp(-h*9);
    for(const e of estado){
      const pele0=e.osso.skin;giroDe(q0,e.osso.world);
      if(!pronto)for(let i=0;i<e.n;i++)ponto(e.x[i],pele0,e.pontos[i]);
      const segue=e.inercia??.62;
      for(let i=1;i<e.n;i++){// inércia do passeio e do giro
        const p=e.x[i],k=segue*(e.leve?.6+.4*i/(e.n-1):1);
        const cg=Math.cos(dg*k),sg=Math.sin(dg*k),px=p[0]-lx*k,pz=p[2]-lz*k;
        p[0]=cg*px-sg*pz;p[2]=sg*px+cg*pz;
        const v=e.v[i],vx=v[0],vz=v[2];
        v[0]=cg*vx-sg*vz;v[2]=sg*vx+cg*vz;
      }
      ponto(e.x[0],pele0,e.pontos[0]);
      for(let u=0;u<passos;u++){
        q[0]=q0[0];q[1]=q0[1];q[2]=q0[2];q[3]=q0[3];
        for(let i=1;i<e.n;i++){
          const p=e.x[i],v=e.v[i],de=e.x[i-1],f=i/(e.n-1);
          {// alvo = q · rep · q*
            const x=q[0],y=q[1],z=q[2],w=q[3],r=e.rep[i],a=r[0],b=r[1],c=r[2],k=w*a+y*c-z*b,l=w*b+z*a-x*c,m=w*c+x*b-y*a,n=-x*a-y*b-z*c;
            alvo[0]=k*w-n*x-l*z+m*y;alvo[1]=l*w-n*y-m*x+k*z;alvo[2]=m*w-n*z-k*y+l*x;
          }
          const w=Math.PI*2*(e.firmeza+(e.solta-e.firmeza)*f),am=Math.exp(-h*2*(e.freio??.9)*w);
          const g=e.peso??2.2,ar=vento*(.35+.65*f)*(Math.sin(tempo*2.1+de[0]*3+i*.7)+.5*Math.sin(tempo*3.7+i))*.55;
          const ox=p[0],oy=p[1],oz=p[2];
          v[0]=(v[0]+((de[0]+alvo[0]-p[0])*w*w+ar)*h)*am;
          v[1]=(v[1]+((de[1]+alvo[1]-p[1])*w*w-g)*h)*am;
          v[2]=(v[2]+((de[2]+alvo[2]-p[2])*w*w+ar*.4)*h)*am;
          p[0]+=v[0]*h;p[1]+=v[1]*h;p[2]+=v[2]*h;
          // Cada elo dobra até um limite: o cabelo acompanha o golpe sem virar
          // um chicote e a saia abre sem levantar.
          if(e.dobra){
            const l=e.comp[i],n=Math.sqrt(alvo[0]*alvo[0]+alvo[1]*alvo[1]+alvo[2]*alvo[2])||1,ax=alvo[0]/n,ay=alvo[1]/n,az=alvo[2]/n;
            let x=p[0]-de[0],y=p[1]-de[1],z=p[2]-de[2];const m=Math.sqrt(x*x+y*y+z*z)||1;x/=m;y/=m;z/=m;
            const co=x*ax+y*ay+z*az,lim=e.dobra*2.4,an=Math.acos(clamp(co,-1,1));
            if(an>e.dobra){// aperta aos poucos, para não bater numa parede
              let novo=e.dobra+(lim-e.dobra)*(1-Math.exp(-(an-e.dobra)/(lim-e.dobra)));
              if(e.veste)novo=Math.max(novo,Math.min(an,e.aberto[i]));// o que a perna abriu volta aos poucos, sem estalar
              const ox=x-ax*co,oy=y-ay*co,oz=z-az*co,s=Math.sqrt(ox*ox+oy*oy+oz*oz)||1,c1=Math.cos(novo),s1=Math.sin(novo)/s;
              p[0]=de[0]+l*(ax*c1+ox*s1);p[1]=de[1]+l*(ay*c1+oy*s1);p[2]=de[2]+l*(az*c1+oz*s1);
            }
          }
          for(let nf=0;nf<e.formas.length;nf++){
            const F=e.formas[nf];let cx=F.A[0],cy=F.A[1],cz=F.A[2];
            if(F.B){
              const bx=F.B[0]-cx,by=F.B[1]-cy,bz=F.B[2]-cz,k=clamp(((p[0]-cx)*bx+(p[1]-cy)*by+(p[2]-cz)*bz)/(bx*bx+by*by+bz*bz),0,1);
              cx+=bx*k;cy+=by*k;cz+=bz*k;
            }
            const rx=p[0]-cx,ry=p[1]-cy,rz=p[2]-cz,d=Math.sqrt(rx*rx+ry*ry+rz*rz),r=F.r+(e.raio??0);
            if(F.tras){// o cabelo passa por trás do braço; ao lado dele o limite afrouxa aos poucos
              const l=Math.sqrt(rx*rx+ry*ry),z=l<r?-Math.sqrt(r*r-l*l):(l-r)*1.3;
              if(rz>z)p[2]=cz+z;
            }else if(d<r&&d>1e-5){const k=r/d;p[0]=cx+rx*k;p[1]=cy+ry*k;p[2]=cz+rz*k}
          }
          let ex=0,ez=0;
          if(e.veste){// joelho e cajado empurram o tecido
            ex=p[0];ez=p[2];saia.empurrar(p);ex=p[0]-ex;ez=p[2]-ez;e.aberto[i]*=fecha;
            if(ex*ex+ez*ez>1e-8)e.aberto[i]=Math.max(e.aberto[i],Math.min(.45,Math.acos(clamp(dot(unit(alvo),unit(sub(p,de))),-1,1))));
          }
          // Comprimento fixo: a mecha dobra, não estica.
          const rx=p[0]-de[0],ry=p[1]-de[1],rz=p[2]-de[2],k=e.comp[i]/(Math.sqrt(rx*rx+ry*ry+rz*rz)||1);
          p[0]=de[0]+rx*k;p[1]=de[1]+ry*k;p[2]=de[2]+rz*k;
          if(p[1]<.03-altura)p[1]=.03-altura;
          // A batida não quica: o pano encosta e acompanha a perna, sem ser arremessado.
          v[0]=(p[0]-ox)/h;v[1]=(p[1]-oy)/h;v[2]=(p[2]-oz)/h;
          const forca=ex*ex+ez*ez,sai=forca>1e-12?(v[0]*ex+v[2]*ez)/forca:0;
          if(sai>0){v[0]-=.8*sai*ex;v[2]-=.8*sai*ez}
          const lim=9,sp=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]);if(sp>lim){v[0]*=lim/sp;v[1]*=lim/sp;v[2]*=lim/sp}
          girar(p,de);const t=e.q[i];t[0]=q[0];t[1]=q[1];t[2]=q[2];t[3]=q[3];
        }
      }
    }
    pronto=true;
    gravar();
    const m=arma??maoR.skin,o=(total-1)*16;for(let k=0;k<16;k++)pele[o+k]=m[k];
  }
  // q = (giro que leva "alvo" até a direção de "de" para "p") · q
  function girar(P,de){
    const x=P[0]-de[0],y=P[1]-de[1],z=P[2]-de[2],la=Math.sqrt(alvo[0]*alvo[0]+alvo[1]*alvo[1]+alvo[2]*alvo[2]),lb=Math.sqrt(x*x+y*y+z*z),ka=1/(la||1),kb=1/(lb||1),a=alvo[0]*ka,b=alvo[1]*ka,c=alvo[2]*ka,d=x*kb,e=y*kb,f=z*kb,co=a*d+b*e+c*f;
    let gx,gy,gz,gw;
    if(co<-.9999999){const r=axis(cross([a,b,c],Math.abs(a)<.8?X:Y),Math.PI);gx=r[0];gy=r[1];gz=r[2];gw=r[3]}
    else{gx=b*f-c*e;gy=c*d-a*f;gz=a*e-b*d;gw=1+co;const k=1/(Math.sqrt(gx*gx+gy*gy+gz*gz+gw*gw)||1);gx*=k;gy*=k;gz*=k;gw*=k}
    const h=q[0],i=q[1],j=q[2],l=q[3],m=gw*h+gx*l+gy*j-gz*i,n=gw*i+gy*l+gz*h-gx*j,o=gw*j+gz*l+gx*i-gy*h,p=gw*l-gx*h-gy*i-gz*j,k=1/(Math.sqrt(m*m+n*n+o*o+p*p)||1);
    q[0]=m*k;q[1]=n*k;q[2]=o*k;q[3]=p*k;
  }
  const maoR=rig.get('handR');
  function gravar(){
    const L=rig.bones;for(let i=0;i<L.length;i++){const m=L[i].skin,o=i*16;for(let k=0;k<16;k++)pele[o+k]=m[k]}
    for(const e of estado)for(let i=1;i<e.n;i++){
      const t=e.q[i],x=t[0],y=t[1],z=t[2],w=t[3],o=(e.primeiro+i-1)*16,p=e.x[i-1],r=e.pontos[i-1];
      const a=1-2*(y*y+z*z),b=2*(x*y+w*z),c=2*(x*z-w*y),d=2*(x*y-w*z),f=1-2*(x*x+z*z),g=2*(y*z+w*x),h=2*(x*z+w*y),k=2*(y*z-w*x),l=1-2*(x*x+y*y);
      pele[o]=a;pele[o+1]=b;pele[o+2]=c;pele[o+3]=0;pele[o+4]=d;pele[o+5]=f;pele[o+6]=g;pele[o+7]=0;pele[o+8]=h;pele[o+9]=k;pele[o+10]=l;pele[o+11]=0;
      pele[o+12]=p[0]-(a*r[0]+d*r[1]+h*r[2]);pele[o+13]=p[1]-(b*r[0]+f*r[1]+k*r[2]);pele[o+14]=p[2]-(c*r[0]+g*r[1]+l*r[2]);pele[o+15]=1;
    }
  }
  // A raiz do personagem mudou de lugar sem o corpo se mexer (sentou na moto): leva os pontos junto.
  function mudarRaiz(x,z,g){
    const s0=Math.sin(ag),c0=Math.cos(ag),s=Math.sin(g),c=Math.cos(g),vai=(p,mv)=>{const wx=c0*p[0]+s0*p[2]+(mv?ax-x:0),wz=c0*p[2]-s0*p[0]+(mv?az-z:0);p[0]=c*wx-s*wz;p[2]=s*wx+c*wz};
    for(const e of estado){for(const p of e.x)vai(p,true);for(const v of e.v)vai(v,false)}ax=x;az=z;ag=g;
  }
  return {passo,pele,estado,soltar(){pronto=false},mudarRaiz};
}
