// O cenário reage à luta: o que quebra, o que voa, o fogo, a fumaça, as cinzas e as faíscas da rua.
// As peças e os lugares vêm da cena (mundo/ruinas.mjs); aqui fica só o movimento delas.
const {sin,cos,min,max,abs,hypot,round,PI}=Math,TAU=PI*2,R=Math.random,acaso=(a,b)=>a+(b-a)*R(),mix=(a,b,t)=>a+(b-a)*t,resto=(a,b)=>((a%b)+b)%b;
const FOGO={cor:[1,.44,.10],nucleo:[1,.94,.70],escuro:[.24,.06,.04]};
// Quanto aguenta, onde lasca, que som faz e o que sobra no chão quando se parte.
const FEITIO={
  caixote:{vida:3.4,alto:.40,som:'quebraCaixa',cai:[['lasca',7],['chapa',1]]},barril:{vida:3.8,alto:.45,som:'quebraMetal',cai:[['chapa',3]]},barrilX:{vida:1.5,alto:.45,som:'explosao',cai:[['chapa',3]],estoura:2.4},
  barreira:{vida:9,alto:.45,som:'quebraPedra',cai:[['pedrinha',9]]},cavalete:{vida:1.2,alto:.60,som:'quebraCaixa',cai:[['tabua',4]]},pedacao:{vida:5.5,alto:.35,som:'quebraPedra',cai:[['pedrinha',9]]}};
// Em que altura e em que posição cada peça solta descansa.
const DEITA={};for(const [k,...v] of [['pedrinha',.055,0,0],['lasca',.016,PI,0],['tabua',.018,PI,0],['chapa',.030,PI,0],['coneS',0,0,0],['pneu',.10,PI,PI/2]])DEITA[k]=Float64Array.from(v);

export function destrocos(L,c){
  const vivos=c.quebraveis??[],soltos=[...(c.soltos??[]),...Object.values(c.reserva??{}).flat()],fogos=c.fogos??[],fumacas=c.fumacas??[],faiscas=c.faiscas??[];let t=R()*40;
  for(const n of vivos){n.vida=FEITIO[n.tipo].vida;n.cheia=n.vida;n.treme=0;n.dx=0;n.dz=1;n.fora=false}
  fogos.forEach((f,i)=>{f.s=i*1.7+R();f.sopro=0});fumacas.forEach((f,i)=>f.s=i*.31+R());faiscas.forEach(f=>f.em=acaso(.4,2.5));
  const O={gasto:0,duro:0,clima:0,frente:.02,u0:0,u1:1,a1:NaN,gasto1:NaN},op=(gasto=0,duro=0,clima=0,frente=.02)=>{O.gasto=gasto;O.duro=duro;O.clima=clima;O.frente=frente;return O};

  // ---------------------------------------------------------------- quebrar
  function voa(tipo,x,y,z,vx,vy,vz,k=1){
    const r=c.reserva?.[tipo];if(!r?.length)return;r.vez=((r.vez??-1)+1)%r.length;const s=r[r.vez],q=s.q;q.oculto=false;q.x=x;q.y=y;q.z=z;q.g=R()*TAU;q.a=1+R()*TAU;q.fase=R()*TAU;q.sx=q.sy=k;q.sz=k;
    s.vx=vx;s.vy=vy;s.vz=vz;s.va=acaso(-13,13);s.vf=acaso(-13,13);s.vg=acaso(-6,6);s.para=false;s.k=k;
  }
  function empurra(s,vx,vy,vz){if(s.q.oculto)return;s.para=false;s.vx+=vx;s.vy=max(s.vy,vy);s.vz+=vz;s.va+=acaso(-9,9);s.vf+=acaso(-9,9);s.vg+=acaso(-5,5)}
  function bater(n,x,z,forca,de){
    const F=FEITIO[n.tipo];let dx=n.x-x,dz=n.z-z;const l=hypot(dx,dz);if(l>.05){dx/=l;dz/=l}else{dx=0;dz=-1}
    n.vida-=forca;n.treme=min(1.3,.6+forca*.25);n.dx=dx;n.dz=dz;
    if(n.vida<=0)return quebrar(n,dx,dz,forca,de);
    L.fx.lascou(n.tipo,n.x-dx*.25,F.alto,n.z-dz*.25,dx,dz,forca);L.som('racha');
    if(n.meio&&n.meio.oculto&&n.vida<n.cheia*.55){n.q.oculto=true;n.meio.oculto=false;for(let i=0;i<4;i++)voa('pedrinha',n.x+acaso(-.4,.4),.5,n.z,dx*acaso(1,3)+acaso(-1,1),acaso(2,4),dz*acaso(1,3)+acaso(-1,1),acaso(.6,1.1));L.fx.quebrou(n.tipo,n.x,.4,n.z,dx,dz,.6)}
  }
  function quebrar(n,dx,dz,forca,de){
    const F=FEITIO[n.tipo],v=1.4+min(2.2,forca*.7);n.fora=true;n.q.oculto=true;if(n.meio)n.meio.oculto=true;for(const q of n.cols)q.r=-9;
    for(const [tipo,q] of F.cai)for(let i=0;i<q;i++){const a=R()*TAU,e=acaso(.4,1.6),d=n.cols[i%n.cols.length];voa(tipo,d.x+acaso(-.2,.2),acaso(.15,.75),d.z+acaso(-.15,.15),dx*v+sin(a)*e,acaso(2.2,4.8),dz*v+cos(a)*e,acaso(.75,1.25))}
    L.fx.quebrou(n.tipo,n.x,F.alto,n.z,dx,dz,1);L.som(F.som);L.tremer(.07);
    if(F.estoura){L.depois(.07,()=>{L.fx.explosao(FOGO,n.x,.45,n.z,F.estoura,1.1);L.tremer(.22);if(de)L.emVolta(de,n.x,n.z,F.estoura,{k:3.4,forca:2.4,empurra:6,derruba:true,tipo:'poder',cai:.45})})}
  }
  // Um golpe naquele círculo. Diz se bateu em alguma coisa dura.
  function golpe(x,z,r,forca=1,visto=null,de=null){
    let bateu=false;
    for(const n of vivos){if(n.fora||visto?.has(n))continue;if(abs(n.x-x)>r+1.6||abs(n.z-z)>r+1.6)continue;let perto=false;for(const q of n.cols)if(hypot(q.x-x,q.z-z)<r+q.r){perto=true;break}if(!perto)continue;visto?.add(n);bateu=true;bater(n,x,z,forca,de)}
    const grande=r>1.05,al=r+(grande?.9:.1);
    for(let i=0;i<soltos.length;i++){const s=soltos[i],q=s.q;if(q.oculto||!s.para&&s.vy>.5)continue;const dx=q.x-x,dz=q.z-z;if(dx>al||dx<-al||dz>al||dz<-al)continue;const d=hypot(dx,dz);if(d>al)continue;const k=(1-.6*d/al)*(grande?1:.55)*min(1.6,.5+forca*.35),e=max(.12,d);empurra(s,dx/e*4.2*k+acaso(-.6,.6),(grande?4.6:2.6)*k*acaso(.7,1.2),dz/e*4.2*k+acaso(-.6,.6))}
    if(grande)for(const f of fogos){const d=hypot(f.x-x,(f.lz??f.z)-z);if(d<r+2.5)f.sopro=1}
    return bateu;
  }

  // ---------------------------------------------------------------- mover
  function passo(dt){
    t+=dt;
    for(const n of vivos){if(n.fora||n.treme<=0)continue;n.treme=max(0,n.treme-dt*3.4);const q=n.meio&&!n.meio.oculto?n.meio:n.q,s=sin(n.g),k=cos(n.g),v=n.treme*n.treme*.15*cos(n.treme*26);q.a=1-(k*n.dx-s*n.dz)*v;q.fase=(s*n.dx+k*n.dz)*v}
    // quem passa correndo chuta o que está no caminho
    for(const f of L.lutadores){if(f.fora){continue}const x=f.x,z=f.z,de=f.deOnde??=new Float64Array([x,z]),vx=(x-de[0])/dt,vz=(z-de[1])/dt;de[0]=x;de[1]=z;const v=vx*vx+vz*vz;if(v<1.6||v>900||f.h.y>.5)continue;
      for(let i=0;i<soltos.length;i++){const s=soltos[i],q=s.q;if(q.oculto||!s.para)continue;const dx=q.x-x,dz=q.z-z;if(dx*dx+dz*dz<.075&&dx*vx+dz*vz>0){const k=min(1.3,Math.sqrt(v)*.22);empurra(s,vx*.35+dx*4*k,1.5*k+.8,vz*.35+dz*4*k)}}}
    for(let i=0;i<soltos.length;i++){
      const s=soltos[i],q=s.q;if(q.oculto||s.para&&!(s.assenta>0))continue;const D=DEITA[s.tipo],h=D[0],meia=D[1],vira=D[2],chao=h*q.sy;
      if(s.para){s.assenta-=dt*5;const m=1-Math.exp(-dt*16);if(meia){const a=vira+round((q.a-1-vira)/meia)*meia,f=round(q.fase/meia)*meia;q.a+=(1+a-q.a)*m;q.fase+=(f-q.fase)*m}
        if(s.tipo==='coneS'&&(abs(q.a-1)>.01||abs(q.fase)>.01)){const l=hypot(q.a-1,q.fase)||1,al=s.caiu?1.34:0;q.a+=((q.a-1)/l*al+1-q.a)*m;q.fase+=(q.fase/l*al-q.fase)*m;q.y+=((s.caiu?.13:0)-q.y)*m}continue}
      s.vy-=15*dt;const ar=Math.exp(-dt*.5);s.vx*=ar;s.vz*=ar;q.x+=s.vx*dt;q.y+=s.vy*dt;q.z+=s.vz*dt;q.a+=s.va*dt;q.fase+=s.vf*dt;q.g+=s.vg*dt;
      if(q.x<-17.1||q.x>17.1){q.x=max(-17.1,min(17.1,q.x));s.vx*=-.5}if(q.z<-4.3){q.z=-4.3;s.vz=abs(s.vz)*.5}if(q.z>5.75){q.z=5.75;s.vz=-abs(s.vz)*.5}
      const piso=s.tipo==='coneS'?.13:chao;if(q.y<piso&&s.vy<0){q.y=piso;if(s.vy>-1.3){s.para=true;s.assenta=1;s.vx=s.vy=s.vz=0;if(s.tipo==='coneS'){s.caiu=true;q.a=1+resto(q.a-1+PI,TAU)-PI;q.fase=resto(q.fase+PI,TAU)-PI}}else{if(s.vy<-3.4&&s.tipo!=='pedrinha'&&R()<.5)L.som('tilinta');s.vy*=-.34;s.vx*=.55;s.vz*=.55;s.va*=.5;s.vf*=.5;s.vg*=.5}}
    }
    for(const f of fogos){f.sopro*=Math.exp(-dt*3);if(f.luz)f.luz.a=f.forte*(1+.16*sin(t*9+f.s)+.10*sin(t*17+f.s*3)-.45*f.sopro)}
    for(const f of faiscas)if((f.em-=dt)<0){f.em=acaso(.9,3.6);if(perto(f.x,f.z,1)){L.fx.faiscar(f.x,f.y,f.z);if(R()<.5)L.som('estalo')}}
  }
  const perto=(x,z,m)=>{const q=L.J.cam;return !q||abs(x-q.x)<q.larg/2+m&&abs(z-q.z)*.5055<q.alto/2+m+3};

  // ---------------------------------------------------------------- desenhar
  const LUME=[1,.40,.10],LUME2=[1,.62,.16],CREME=[1,.95,.72],BRASA=[.80,.14,.05],FUMO=[.105,.085,.13],FUMO_Q=[.36,.15,.12],mescla=[0,0,0];
  const tom=(a,b,k)=>{mescla[0]=mix(a[0],b[0],k);mescla[1]=mix(a[1],b[1],k);mescla[2]=mix(a[2],b[2],k);return mescla};
  function fogo(B,f){
    const {x,y,z,k,s}=f,so=1-.75*f.sopro,v=1+.10*sin(t*11+s);
    B.folha('ponto',true,x,y+.45*k,z,3.0*k*v,2.7*k*v,0,LUME,.36*so,LUME2,.12,op(0,0,0,.02));
    for(let i=0;i<4;i++){const q=(t*(.80+.11*i)+s+i*.29)%1,u=((i*.618+s*.7)%1-.5)*1.25*k*(1-.5*q),h=(1.25-.55*q)*k*so;B.folha('chama',false,x+u+.05*k*sin(t*4+i*2),y+h*.40+q*.55*k,z,.80*k*(1-.55*q),h,.16*sin(t*2.4+i*2.1),BRASA,1,LUME,.55,op(q*.75,.9,0,.02+i*.004))}
    for(let i=0;i<4;i++){const q=(t*(1.02+.13*i)+s*1.3+i*.37)%1,u=((i*.618+s*.4+.3)%1-.5)*.95*k*(1-.6*q),h=(1.0-.5*q)*k*so;B.folha('chama',false,x+u+.04*k*sin(t*5+i),y+h*.38+q*.36*k,z,.58*k*(1-.5*q),h,.14*sin(t*3+i*1.7),LUME,1,LUME2,.75,op(q*.7,.9,0,.05+i*.004))}
    for(let i=0;i<2;i++){const q=(t*(1.3+.2*i)+s+i*.5)%1,h=(.66-.3*q)*k*so;B.folha('chama',false,x+(i?.16:-.14)*k,y+h*.36+q*.18*k,z,.36*k*(1-.4*q),h,.12*sin(t*4+i*3),LUME2,1,CREME,.95,op(q*.6,.9,0,.08))}
  }
  function fumaca(B,f){
    const {x,y,z,k,s}=f;for(let i=0;i<7;i++){const q=(t*.115+s+i/7)%1,e=(.65+1.45*q)*k,a=min(1,q*5)*(1-q)*.92;B.folha(i%3===0?'fumaca1':i%3===1?'fumaca2':'fumaca3',false,x+(.75*q*q+.12*sin(t*.7+i*2+s))*k,y+(.2+3.7*q)*k,z-.05,e,e*.92,s+i*1.3+t*.12*(i%2?1:-1),tom(FUMO_Q,FUMO,min(1,q*2.6)),a,tom(FUMO_Q,FUMO,min(1,q*1.6+.2)),0,op(q*.62,.85,0,-.05))}
  }
  // cinzas e brasas no ar: poucas, espalhadas pela tela, sempre presas ao mundo
  function ar(B){
    const q=L.J.cam;if(!q)return;const W=q.larg+3,cx=q.x-W/2;
    for(let i=0;i<30;i++){const h=(i*.7548)%1,e=(i*.5698)%1,m=i%3===0,x=cx+resto(h*W+t*(m?.55:.32)*(1+e*.5)+.35*sin(t*.8+i*2)-cx,W),z=-5+10.5*((i*.3819)%1),y=m?resto(e*3.4+t*(.42+.3*h),3.4):3.4-resto(e*3.4+t*(.26+.2*h),3.4),a=min(1,y*3)*min(1,(3.4-y)*2);
      if(m)B.folha('ponto',true,x,y,z,.075,.075,0,LUME,.95*a*(.6+.4*sin(t*6+i)),CREME,.9,op(0,0,0,.3));else B.folha('caco',false,x,y,z,.050+.03*h,.034+.02*e,t*(1.2+h)+i,[.62,.58,.64],.75*a,[.72,.68,.74],0,op(0,1,0,.3))}
  }
  function desenhar(B){for(const f of fumacas)if(perto(f.x,f.z,2.5))fumaca(B,f);for(const f of fogos)if(perto(f.x,f.z,1.6))fogo(B,f);ar(B)}
  return {golpe,passo,desenhar,vivos,soltos};
}
