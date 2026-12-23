// Tudo que brilha na luta, desenhado em 2D com o pincel de nucleo/efeitos.mjs. Três jeitos de fazer:
// - gotas: peças soltas que voam, crescem e se desfazem (faísca, poeira, pedra, estrela do impacto);
// - fitas: o rastro de uma lâmina, de um punho ou de uma arma que voa;
// - cenas: um desenho que muda com o tempo (onda no chão, escudo, círculo técnico).
// Cada efeito tem três tons (escuro atrás, cor do poder, miolo claro) e três tempos: juntar, estourar
// e desfazer. Aqui não se decide dano nem alcance: quem chama é luta.mjs, poderes.mjs e ias.mjs.
const TAU=Math.PI*2,R=Math.random,{sin,cos,min,max,abs,hypot,atan2,PI}=Math;
const mix=(a,b,t)=>a+(b-a)*t,lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,suave=(a,b,x)=>{x=lim((x-a)/(b-a));return x*x*(3-2*x)},sai=t=>1-(1-t)**3,acaso=(a,b)=>a+(b-a)*R();
const SOBE=.5055;// quanto o fundo da rua vira "para cima" na tela
const naTela=(dx,dz)=>atan2(-dz*SOBE,dx);// a direção do mundo vista na tela

// ---- cores que não são de ninguém
const BRANCO=[1,1,1],PO=[.68,.62,.64],PO2=[.45,.41,.47],PEDRA=[.42,.40,.46],PEDRA2=[.62,.60,.66],BREU=[.055,.02,.085],BREU2=[.22,.07,.30],RUBRO=[1,.12,.16],ROSA=[1,.80,.78],SOMBRA=[.03,.02,.06],RACHA=[.085,.062,.105],GELO=[.80,.93,1];

// ---- receitas das gotas. modo: 0 de frente para a câmera, 1 risco na direção do voo, 2 deitada no chão
const G=(forma,luz,o)=>({forma,luz,modo:0,dura:[.3,.5],de:[.1,.1],ate:1,alt:1,ar:0,peso:0,a:1,brilho:.45,duro:0,clima:0,frente:.35,gasta:0,vira:0,estica:0,quica:false,cresce:.12,solto:0,...o});
const FAISCA=G('faisca',true,{modo:1,dura:[.16,.34],de:[.050,.090],ate:.25,ar:4.5,peso:7,estica:.050,brilho:.7});
const FAISCA_LENTA=G('faisca',true,{modo:1,dura:[.30,.62],de:[.035,.060],ate:.2,ar:2.6,peso:9,estica:.045,brilho:.7,quica:true});
const TRACO=G('risco',true,{modo:1,dura:[.18,.34],de:[.030,.055],ate:.3,ar:3.0,estica:.11,brilho:.7});
const FAGULHA=G('ponto',true,{dura:[.45,1.0],de:[.05,.10],ate:.3,ar:1.4,peso:-1.6,brilho:.8,solto:.9});
const BRASA=G('losango',true,{dura:[.45,.95],de:[.05,.10],ate:.35,ar:1.2,peso:-1.2,duro:.8,vira:5,brilho:.55,solto:.6});
const POEIRA=G('fumaca1',false,{dura:[.45,.85],de:[.22,.34],ate:2.0,ar:3.2,peso:-.35,duro:.85,clima:1,gasta:1,a:.80,frente:.08,vira:.8});
const POEIRINHA=G('fumaca3',false,{dura:[.30,.55],de:[.12,.20],ate:1.9,ar:4.0,peso:-.3,duro:.85,clima:1,gasta:1,a:.70,frente:.06,vira:1});
const FUMO=G('fumaca2',false,{dura:[.45,.90],de:[.18,.32],ate:1.7,ar:2.6,peso:-1.4,duro:.8,gasta:1,a:.88,frente:.30,vira:1.6});
const FUMINHO=G('fumaca3',false,{dura:[.40,.80],de:[.08,.17],ate:1.5,ar:2.0,peso:-1.7,duro:.8,gasta:1,a:.9,frente:.25,vira:2});
const LINGUA=G('chama',true,{dura:[.22,.42],de:[.30,.50],ate:1.25,alt:1.5,ar:2,peso:-2,gasta:1,duro:.5,brilho:.45,frente:.4});
const BOLHA=G('fumaca1',false,{dura:[.30,.52],de:[.50,.80],ate:1.55,ar:4.4,gasta:1,duro:.9,a:1,brilho:.30,frente:.55,vira:1.2,cresce:.22});
const BOLHA_E=G('fumaca2',false,{dura:[.50,.85],de:[.60,.95],ate:1.75,ar:3.6,peso:-.8,gasta:1,duro:.9,a:.92,frente:.40,vira:1.0,cresce:.30});
const BOLHA_C=G('fumaca1',false,{dura:[.16,.28],de:[.40,.62],ate:1.35,ar:5,gasta:1,duro:.9,a:1,brilho:.75,frente:.75,vira:1.4,cresce:.15});
const LASCA=G('pedra',false,{dura:[.55,1.05],de:[.05,.12],ate:.9,peso:15,duro:1,clima:1,vira:14,quica:true,frente:.05,cresce:.02});
const CACO=G('caco',false,{dura:[.35,.70],de:[.06,.13],ate:.4,ar:1.6,peso:8,duro:1,vira:16,frente:.3,cresce:.02});
const PEDACO=G('losango',true,{dura:[.30,.65],de:[.07,.15],ate:.2,ar:2.4,duro:.9,vira:12,brilho:.5,frente:.5});
// as grandes, do instante do impacto
const ESTRELA=G('clarao',true,{dura:[.11,.14],de:[.7,.7],ate:1.25,brilho:.75,frente:.9,cresce:.02});
const ESTRELA_B=G('clarao',false,{dura:[.12,.15],de:[.95,.95],ate:1.25,duro:.7,a:.82,frente:.7,cresce:.02});
const CRUZ=G('estrela4',true,{dura:[.16,.20],de:[1,1],ate:.35,brilho:.8,frente:1.0,vira:1.4,cresce:.10});
const CRUZ_B=G('estrela4',false,{dura:[.17,.21],de:[1.3,1.3],ate:.35,duro:.6,a:.7,frente:.8,vira:1.4,cresce:.10});
const ANEL=G('anel',true,{dura:[.20,.26],de:[.25,.25],ate:4.4,brilho:.5,frente:.6});
const HALO=G('anelLargo',true,{dura:[.18,.24],de:[.4,.4],ate:2.9,brilho:.4,frente:.5,gasta:.7});
const CLARAO=G('ponto',true,{dura:[.10,.16],de:[1.4,1.4],ate:1.3,brilho:.35,frente:.5,a:.75});
const BRILHO_CHAO=G('ponto',true,{modo:2,dura:[.22,.30],de:[2.6,2.6],ate:1.2,brilho:.12,a:.55,frente:.02});
const ANEL_CHAO=G('anel',true,{modo:2,dura:[.28,.36],de:[.5,.5],ate:3.2,brilho:.4,frente:.03});
const RISCO=G('risco',true,{dura:[.15,.20],de:[1.2,1.2],ate:1.15,alt:.15,brilho:.8,frente:.95,cresce:.18});
const RISCO_B=G('risco',false,{dura:[.17,.22],de:[1.35,1.35],ate:1.12,alt:.24,duro:.5,a:.85,frente:.85,cresce:.18});

// ---- por onde passa o fio de cada arma, no espaço dela
const FIO={lancador:[0,-.10,-.06,0,-.02,.27],lamina:[0,0,.12,0,0,.66],machadinhaA:[0,-.02,.12,0,-.10,.42],machadinhaB:[0,-.02,.12,0,-.10,.42],cano:[0,0,.22,0,-.02,.70]};
const MEMBRO={E:['forearmL','handL'],G:['forearmR','handR'],pe:['shinL','footL'],pd:['shinR','footR']};
const DIGITO=[0,1,2,3,4,5,6,7,8,9].map(n=>'d'+n);

export function efeitos(L){
  let agora=0;
  // ================================================================ gotas
  const GOTAS=Array.from({length:520},()=>({r:FAISCA,viva:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,vg:0,t:0,dura:1,l:1,cor:BRANCO,nuc:BRANCO,a:1,forma:''}));let vez=0;
  function gota(r,x,y,z,vx,vy,vz,cor,nuc=cor,k=1,g=null,a=1){
    let p=null;for(let i=0;i<40;i++){const q=GOTAS[vez=(vez+1)%GOTAS.length];if(!q.viva){p=q;break}}p??=GOTAS[vez];
    p.r=r;p.viva=true;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.t=0;p.dura=acaso(r.dura[0],r.dura[1]);p.l=acaso(r.de[0],r.de[1])*k;p.cor=cor;p.nuc=nuc;p.g=g??(r.vira?R()*TAU:0);p.vg=r.vira?(R()-.5)*2*r.vira:0;p.a=a;
    p.forma=r.forma==='fumaca1'&&R()<.5?'fumaca2':r.forma;return p;
  }
  // ================================================================ fitas
  const PONTOS=22,FITAS=Array.from({length:22},()=>({viva:false,presa:false,n:0,d:new Float32Array(PONTOS*7),dura:.15,cor:BRANCO,nuc:BRANCO,esc:SOMBRA,larg:0,fundo:.5,brilho:.5,forma:'faixa',a:1,miolo:.58,frente:.3,afina:0}));
  function fita(cor,nuc,esc,dura,larg=0,o){const t=FITAS.find(t=>!t.viva)??FITAS.reduce((a,b)=>a.presa&&!b.presa?b:a);t.viva=t.presa=true;t.n=0;t.dura=dura;t.cor=cor;t.nuc=nuc;t.esc=esc;t.larg=larg;t.fundo=o?.fundo??.5;t.brilho=o?.brilho??.5;t.forma=o?.forma??'faixa';t.a=o?.a??1;t.miolo=o?.miolo??.58;t.frente=o?.frente??.3;t.afina=o?.afina??0;return t}
  function ponto(t,x0,y0,z0,x1,y1,z1){if(!t)return;const d=t.d;if(t.n>1){const o=(t.n-1)*7;if(hypot(d[o]-x0,d[o+1]-y0,d[o+2]-z0)<.03&&hypot(d[o+3]-x1,d[o+4]-y1,d[o+5]-z1)<.03){d[o+6]=agora;return}}if(t.n===PONTOS){d.copyWithin(0,7);t.n--}const o=t.n++*7;d[o]=x0;d[o+1]=y0;d[o+2]=z0;d[o+3]=x1;d[o+4]=y1;d[o+5]=z1;d[o+6]=agora}
  // ================================================================ cenas
  const CENAS=[];
  // fn(B,q,t) desenha; cada(dt,q,t) acontece no passo; vale() falso encerra antes da hora
  const cena=(dura,fn,op=null)=>{const c={t:0,dura,fn,cada:op?.cada??null,vale:op?.vale??null,chao:op?.chao??false};if(CENAS.length>60){const i=CENAS.findIndex(q=>q.dura<2);CENAS.splice(max(0,i),1)}CENAS.push(c);return c};
  // marcas que ficam no chão por um tempo
  const MARCAS=[];
  const marca=(forma,x,z,tam,cor,a,dura,luz=null,quente=0)=>{if(MARCAS.length>13)MARCAS.shift();MARCAS.push({forma,x,z,tam,cor,a,dura,t:0,g:R()*TAU,luz,quente})};
  const NUM=[];// números de dano
  const RASTROS=[];// golpes que estão desenhando o rastro agora
  const VOOS=[];// projéteis que alguém está seguindo
  const O={gasto:0,duro:0,clima:0,frente:.02,u0:0,u1:1,a1:undefined,gasto1:undefined};
  const op=(gasto=0,duro=0,clima=0,frente=.02,a1,gasto1)=>{O.gasto=gasto;O.duro=duro;O.clima=clima;O.frente=frente;O.u0=0;O.u1=1;O.a1=a1;O.gasto1=gasto1;return O};
  const P=[0,0,0],Q=[0,0,0],P2=[0,0,0],Q2=[0,0,0];

  // ---- pedaços usados por muitos efeitos
  const peito=(f,s=P,y=1.02)=>{s[0]=f.x;s[1]=f.h.y+y*f.h.k;s[2]=f.z;return s};
  function leque(r,n,x,y,z,g,abre,v0,v1,sobe0,sobe1,cor,nuc,k=1){for(let i=0;i<n;i++){const a=g+(R()-.5)*2*abre,v=acaso(v0,v1);gota(r,x,y,z,sin(a)*v,acaso(sobe0,sobe1),cos(a)*v,cor,nuc,k)}}
  function roda(r,n,x,y,z,raio,v0,v1,sobe0,sobe1,cor,nuc,k=1){const g0=R()*TAU;for(let i=0;i<n;i++){const a=g0+i*TAU/n+(R()-.5)*.5,v=acaso(v0,v1);gota(r,x+sin(a)*raio,y,z+cos(a)*raio,sin(a)*v,acaso(sobe0,sobe1),cos(a)*v,cor,nuc,k)}}
  // o impacto: fundo escuro, estrela, cruz clara e um anel
  function impacto(x,y,z,k,cor,nuc,esc,gira=R()*TAU){gota(ESTRELA_B,x,y,z,0,0,0,esc,esc,k,gira);gota(ESTRELA,x,y,z,0,0,0,cor,nuc,k,gira);gota(CLARAO,x,y,z,0,0,0,cor,cor,k*.8,0,.7);if(k>.75)gota(CRUZ,x,y,z,0,0,0,cor,nuc,k*1.15,gira+.4)}
  function pedras(x,z,raio,n,forca){for(let i=0;i<n;i++){const a=R()*TAU,q=raio*(.25+.75*R());gota(LASCA,x+sin(a)*q,.04,z+cos(a)*q,sin(a)*acaso(.4,1.6)*forca,acaso(2.2,5.0)*forca,cos(a)*acaso(.4,1.6)*forca,R()<.6?PEDRA:PO2,PEDRA2,.8+forca*.35)}}
  function corte(x,y,z,g,comp,cor,nuc,esc,larg=1){const a=gota(RISCO_B,x,y,z,0,0,0,esc,esc,comp,g),b=gota(RISCO,x,y,z,0,0,0,cor,nuc,comp,g);a.larg=b.larg=larg}
  function luzNoChao(x,z,k,cor,a=1){gota(BRILHO_CHAO,x,.02,z,0,0,0,cor,cor,k,0,a)}

  // ---- desenhos de uma vez só, usados dentro das cenas
  // onda que corre pelo chão: frente clara, cor atrás e um fio escuro por fora
  function onda(B,x,z,r,larg,cor,nuc,esc,a,gasto=0){if(a<.01)return;B.aro(false,x,.030,z,r-larg*.35,r+larg*.55,esc,a*.5,esc,0,op(gasto,.2,0,.03));B.aro(true,x,.035,z,r-larg*.8,r+larg*.30,cor,a,nuc,.30,op(gasto,0,0,.04));if(larg>.16)B.aro(true,x,.036,z,r-larg*.05,r+larg*.16+.02,cor,a,nuc,.5,op(gasto*.6,0,0,.05))}
  function raios(B,x,y,z,n,r0,r1,larg,cor,nuc,a,semente,frente=.6){for(let i=0;i<n;i++){const g=i*TAU/n+sin(semente+i*7.3)*.35,k=.7+.3*sin(semente*3+i*5.1),u=cos(g),v=sin(g),p=r0*k,q=r1*k;B.fio('risco',true,x+u*p,y+v*p*.8628,z-v*p*SOBE,x+u*q,y+v*q*.8628,z-v*q*SOBE,larg,larg*.5,cor,a,nuc,.7,op(0,0,0,frente))}}

  const fx={
    // ================================================================ golpes de mão
    golpe(f,g,a){
      const cor=f.cor,nuc=f.nucleo,esc=f.escuro,nome=typeof f.armas[f.naMao]==='string'?f.armas[f.naMao]:f.armas[f.naMao]?.arma,fio=a.arma?FIO[nome]:null,forte=(g.dano??1)>=2||g.forca>=1.6;
      const T={f,a,i:a.i,g,fio,mao:g.mao,fitas:[],de:g.corte[0]-(fio?.05:.075),ate:g.corte[1]+(fio?.05:.03),forte};
      if(fio)T.fitas.push([fita(cor,nuc,esc,forte?.21:.16,0,{fundo:.62,brilho:.5}),0]);
      else if(f.lado==='corrompido')for(const q of [-1,0,1])T.fitas.push([fita(cor,nuc,esc,.17,q?.075:.095,{fundo:.9,brilho:.45}),q]);
      else if(g.mao==='pe'||g.mao==='pd')T.fitas.push([fita(cor,nuc,esc,forte?.22:.17,0,{fundo:.45,brilho:.45}),0]);
      else T.fitas.push([fita(cor,nuc,esc,.14,.24,{fundo:.45,brilho:.45}),0]);
      RASTROS.push(T);
    },
    ferida(f,dx,dz,{dano,forca=1,tipo='impacto',cor,de}){
      const k=f.h.k,heroi=f.lado==='heroi',c=de?.cor??cor??RUBRO,n=de?.nucleo??ROSA,e=de?.escuro??SOMBRA,x=f.x-dx*.16,z=f.z-dz*.16,g=naTela(dx,dz),q=.42+.26*min(3,forca),y=f.h.y+(f.noChao>0?.72:.98+.14*(R()-.5))*k,gm=atan2(dx,dz);
      if(tipo==='bala'||tipo==='flecha'){gota(ESTRELA_B,x,y,z,0,0,0,e,e,q*.62);gota(ESTRELA,x,y,z,0,0,0,c,n,q*.62);gota(RISCO,x+dx*.2,y,z+dz*.2,0,0,0,c,n,.9,g);leque(FAISCA,4,x,y,z,gm,.7,2.5,6,-.5,2,c,n)}
      else if(tipo==='dentro'){for(let i=0;i<3;i++)cena(.34+.08*i,(B,t)=>{const s=sai(t);B.roda('anel',true,f.x,y,f.z,.3+(.7+.25*i)*s,gm,c,(1-t)*.9,n,.35,op(0,0,0,.55))});leque(PEDACO,6,x,y,z,gm,1.5,1,3.4,.2,2.4,c,n)}
      else{
        impacto(x,y,z,q,c,n,e);gota(ANEL,x,y,z,0,0,0,c,n,.7+.35*forca,0,.9);
        if(tipo==='corte'){const v=g+PI/2+(R()-.5)*1.1;corte(f.x,y,f.z,v,1.15+.35*forca,c,n,e)}else gota(HALO,x,y,z,0,0,0,c,n,.65+.35*forca,0,.8);
        leque(FAISCA,3+round(forca*4),x,y,z,gm,.95,2.5,6.5+forca,-.6,2.8,c,n,1+.12*forca);
        if(forca>=1.6){luzNoChao(f.x,f.z,.7+.2*forca,c);leque(FAISCA_LENTA,5,x,y,z,gm,1.2,2,5,1,4,c,n)}
      }
      if(!heroi){for(let i=0;i<1+forca;i++)gota(FUMINHO,f.x+acaso(-.15,.15),y+acaso(-.2,.2),f.z+acaso(-.1,.1),dx*acaso(.4,1.8),acaso(.2,1.2),dz*acaso(.4,1.8),BREU,BREU2);leque(CACO,min(5,1+round(forca*1.5)),x,y,z,gm,1.0,1.5,4.2,.5,3.2,BREU,RUBRO)}
      numero(f,dano,forca,heroi?RUBRO:tipo==='poder'||forca>=1.6?c:BRANCO,heroi);
    },
    pancada(f,x,z,forca){
      const c=f.lado==='heroi'?f.cor:BREU2,n=f.nucleo;marca('rachadura',x,z,1.5+.35*forca,SOMBRA,.72,3.2,f.cor,.55);
      cena(.34,(B,q)=>onda(B,x,z,.25+(1.0+.3*forca)*sai(q),.30*(1-q)+.05,f.cor,n,f.escuro,(1-q)*.9));gota(ESTRELA,x,.12,z,0,0,0,f.cor,n,.7+.15*forca);luzNoChao(x,z,.8,f.cor);
      roda(POEIRA,7,x,.10,z,.25,1.6,3.0,.1,.8,PO,PO2,.8+.2*forca);pedras(x,z,.5,5+round(forca*2),.7+.12*forca);leque(FAISCA,5,x,.1,z,f.h.yaw,1.2,2,5,1,3.5,c,n);
    },
    // o corrompido se desfaz de cima para baixo: fumaça escura, cacos e brasas vermelhas sobem
    fim(f){
      const k=f.h.k,boss=f.chefe?1.6:1;let falta=0;
      cena(1.7,()=>{},{cada:(dt,q,t)=>{falta+=dt*(boss>1?46:28)*(t>.30&&t<1.45?1:.25);while(falta>1){falta--;const y=f.h.y+mix(.9,.05,lim((t-.3)/1.2))*k*acaso(.3,1.35),a=R()*TAU,d=R()*.26*k,x=f.x+sin(a)*d,z=f.z+cos(a)*d,w=R();
        if(w<.42)gota(FUMINHO,x,y,z,sin(a)*.4,acaso(.5,1.5),cos(a)*.4,BREU,BREU2,1.1);else if(w<.72)gota(BRASA,x,y,z,sin(a)*.5,acaso(.6,1.9),cos(a)*.5,f.cor,f.nucleo,.8);else gota(CACO,x,y,z,sin(a)*acaso(.3,1.2),acaso(.8,2.6),cos(a)*acaso(.3,1.2),BREU2,RUBRO,.8)}}});
      if(boss>1){cena(.6,(B,q)=>{onda(B,f.x,f.z,.3+3.2*sai(q),.5*(1-q)+.05,f.cor,f.nucleo,f.escuro,(1-q)*.9)});roda(FUMO,12,f.x,.5,f.z,.3,1.2,3,.4,2,BREU,BREU2,1.3)}
    },
    troca(f){
      const c=f.cor,n=f.nucleo;
      cena(.55,(B,q)=>{const s=sai(q),a=1-q;onda(B,f.x,f.z,.25+.75*s,.16*(1-q)+.03,c,n,f.escuro,a);B.fio('faixa',true,f.x,.05,f.z,f.x,2.5,f.z,.55*(1-q),.10,c,a*.55,n,.35,op(0,0,0,.05,0))});
      cena(1.0,(B,q,t)=>{const y=f.h.y+(1.92+.06*sin(t*9))*f.h.k,a=suave(0,.12,q)*(1-suave(.75,1,q));B.folha('losango',false,f.x,y,f.z,.24,.24,0,f.escuro,a,f.escuro,0,op(0,1,0,.7));B.folha('losango',true,f.x,y,f.z,.17,.17,0,c,a,n,.6,op(0,.8,0,.8))});
      roda(TRACO,8,f.x,.1,f.z,.34,.1,.3,1.6,3.0,c,n);
    },
    levantou(f){const c=f.cor,n=f.nucleo;cena(.6,(B,q)=>onda(B,f.x,f.z,.2+1.4*sai(q),.3*(1-q)+.03,c,n,f.escuro,1-q));roda(FAGULHA,14,f.x,.15,f.z,.4,.1,.5,.8,2.4,c,n,1.2);roda(TRACO,8,f.x,.1,f.z,.3,.1,.3,2,3.6,c,n)},

    // ================================================================ o que voa
    seguir(p,tipo){
      const f=p.de,c=p.cor??f.cor,n=f.nucleo,e=f.escuro,V={p,tipo,fitas:[],g0:p.g,rodas:.2};
      if(tipo==='disco')V.fitas.push([fita(c,n,e,.24,.30,{fundo:.6,brilho:.4,frente:.1}),0]);
      else if(tipo==='discoCarregado')V.fitas.push([fita(c,n,e,.34,.62,{fundo:.7,brilho:.45,frente:.1}),0],[fita(c,n,e,.42,.12,{fundo:.3,frente:.1}),-.48],[fita(c,n,e,.42,.12,{fundo:.3,frente:.1}),.48]);
      else if(tipo==='flecha')V.fitas.push([fita(c,n,e,.15,.085,{fundo:.5,brilho:.6,frente:.1}),0]);
      else if(tipo==='perfurante')V.fitas.push([fita(c,n,e,.40,.40,{fundo:.6,brilho:.55,frente:.1}),0],[fita(GELO,n,e,.46,.075,{fundo:.3,frente:.15}),'a'],[fita(GELO,n,e,.46,.075,{fundo:.3,frente:.15}),'b']);
      VOOS.push(V);
    },
    toque(p,o){const g=atan2(p.dx,p.dz),c=p.de.cor,n=p.de.nucleo;leque(FAISCA,p.tipo==='bala'?2:7,p.x,p.y,p.z,g,.8,2,6.5,-.5,2.5,c,n);if(p.tipo==='disco')gota(HALO,p.x,p.y,p.z,0,0,0,c,n,.8)},
    toqueForte(p,o){const g=atan2(p.dx,p.dz),c=p.de.cor,n=p.de.nucleo,x=o.x,y=p.y,z=o.z;impacto(x,y,z,1.5,c,n,p.de.escuro);for(let i=0;i<2;i++)cena(.32+.1*i,(B,q)=>B.roda('anel',true,x,y,z,.5+(1.5+.7*i)*sai(q),g,c,1-q,n,.5,op(0,0,0,.7)));leque(TRACO,9,x,y,z,g,.35,5,11,-.6,1.6,c,n,1.4);luzNoChao(x,z,1.1,c)},
    discoVolta(p,como){const c=p.de.cor,n=p.de.nucleo;gota(ANEL,p.x,p.y,p.z,0,0,0,c,n,.9);if(como!=='fim'){impacto(p.x,p.y,p.z,.6,c,n,p.de.escuro);roda(FAISCA,6,p.x,p.y,p.z,.1,2,4,0,2.5,c,n)}},
    pegou(f){f.osso('handR',P);gota(CRUZ,P[0],P[1],P[2],0,0,0,f.cor,f.nucleo,.55);gota(ANEL,P[0],P[1],P[2],0,0,0,f.cor,f.nucleo,.6)},
    flechaParou(p,como){if(como==='fim')return;const c=p.de.cor,n=p.de.nucleo;gota(ESTRELA,p.x,p.y,p.z,0,0,0,c,n,.4);if(como!=='alvo'){roda(FAISCA,4,p.x,p.y,p.z,.05,1.5,3.5,.5,2,c,n);gota(POEIRINHA,p.x,p.y,p.z,0,.3,0,PO,PO2)}},
    balaParou(p,como){if(como==='fim')return;gota(ESTRELA,p.x,p.y,p.z,0,0,0,p.cor,p.de.nucleo,.34);if(como!=='alvo'){roda(FAISCA,3,p.x,p.y,p.z,.03,1.5,3.5,.5,2,p.cor,p.de.nucleo);gota(POEIRINHA,p.x,p.y,p.z,0,.3,0,PO,PO2,.8)}},
    solta(f,b,g){const x=b[0],y=b[1],z=b[2],c=f.cor,n=f.nucleo;cena(.22,(B,q)=>B.roda('anel',true,x+sin(g)*.25*q,y,z+cos(g)*.25*q,.16+.62*sai(q),g,c,1-q,n,.5,op(0,0,0,.4)));leque(TRACO,3,x,y,z,g,.25,4,8,-.4,.8,c,n);gota(CRUZ,x,y,z,0,0,0,c,n,.34)},
    boca(x,y,z,g,cor,k){
      const a=sin(g),b=cos(g),q=.34+.22*k,gt=naTela(a,b);gota(ESTRELA,x+a*.06,y,z+b*.06,0,0,0,cor,ROSA,q*1.3);gota(ESTRELA_B,x+a*.06,y,z+b*.06,0,0,0,SOMBRA,SOMBRA,q);
      cena(.07,(B,t)=>B.fio('chama',true,x-a*.02,y,z-b*.02,x+a*(.35+.35*k),y,z+b*(.35+.35*k),.26*k+.06,.20*k,cor,1-t*.5,BRANCO,.8,op(0,.4,0,.35)));gota(POEIRINHA,x+a*.2,y+.03,z+b*.2,a*.8,.5,b*.8,PO,PO2,.55,gt);luzNoChao(x+a*.6,z+b*.6,.45,cor,.8);
    },
    cruzou(f,o,nome){peito(o);const c=f.cor,n=f.nucleo,g=naTela(sin(f.h.yaw),cos(f.h.yaw));corte(P[0],P[1],P[2],g+(R()-.5)*.35,1.9,c,n,f.escuro,.8);if(nome!=='travessia')gota(CRUZ,P[0],P[1],P[2],0,0,0,c,n,.7)},

    // ================================================================ Crane: energia cinética
    // Tudo em volta se move para a peça: arcos que se fecham, faíscas puxadas, pedrinhas que levitam.
    carrega(f,dura,curto=false){
      const c=f.cor,n=f.nucleo,e=f.escuro,s=R()*9;let falta=0;const lugar=()=>f.copias.longe&&!f.copias.longe.fora&&f.naMao==='longe'?f.naArma(0,0,0,P):f.osso('handR',P);
      cena(dura,(B,q,t)=>{lugar();const [x,y,z]=P,a=suave(0,.25,q),r=mix(1.05,.34,sai(q))*(curto?.85:1);
        B.folha('bola',false,x,y,z,r*1.5,r*1.5,0,e,.34*a,e,0,op(.35,0,0,.25));
        for(let i=0;i<4;i++){const g=s+i*TAU/4+t*(9+14*q),k=r*(i%2?1.9:1.5);B.folha('crescente',true,x,y,z,k,k*(i%2?.62:1),g*(i%2?-1:1),c,a*(i%2?.65:.95),n,.45,op(.12+.3*(1-q),0,0,.5))}
        B.folha('ponto',true,x,y,z,.5+.9*q,.5+.9*q,0,c,.85*a,n,.6,op(0,0,0,.45));if(q>.72)B.folha('estrela4',true,x,y,z,1.5*suave(.72,1,q),1.5*suave(.72,1,q),t*2,c,1,n,.8,op(0,0,0,.6));
        const w=(t*2.6)%1;B.aro(true,f.x,.03,f.z,mix(1.5,.25,w)-.06,mix(1.5,.25,w)+.05,c,.55*a*w,n,.25,op(0,0,0,.03),20);B.chao('ponto',true,f.x,.02,f.z,3.2,3.2,0,c,.34*a*(.6+.4*q),c,.1,op())},
        {vale:()=>f.acao&&f.vivo&&!f.caido,cada:(dt,q)=>{lugar();falta+=dt*(curto?70:44);while(falta>1){falta--;const a=R()*TAU,w=acaso(-.8,.9),d=acaso(.7,1.25),u=cos(w),k=d/.20;gota(TRACO,P[0]+sin(a)*u*d,P[1]+sin(w)*d,P[2]+cos(a)*u*d,-sin(a)*u*k,-sin(w)*k,-cos(a)*u*k,c,n,1.1);
          if(R()<.30){const b=R()*TAU,j=acaso(.35,1.1);const l=gota(LASCA,f.x+sin(b)*j,.05,f.z+cos(b)*j,0,acaso(.7,1.5),0,PEDRA,PEDRA2,.65);l.leve=true}}}});
    },
    arremessoForte(f,g){
      f.osso('handR',P);const [x,y,z]=P,c=f.cor,n=f.nucleo,a=sin(g),b=cos(g);impacto(x+a*.3,y,z+b*.3,1.35,c,n,f.escuro);
      for(let i=0;i<3;i++)cena(.24+.07*i,(B,q)=>B.roda('anel',true,x+a*(.4+.7*i)+a*q*.5,y,z+b*(.4+.7*i)+b*q*.5,.3+(1.7-.35*i)*sai(q),g,c,(1-q)*.95,n,.5,op(0,0,0,.4)));
      leque(FAISCA,12,x,y,z,g,.5,4,10,-.5,2.5,c,n,1.3);leque(POEIRA,6,f.x,.1,f.z,g+PI,.9,1.5,3,.1,.7,PO,PO2);luzNoChao(f.x+a,f.z+b,1.3,c);
    },
    explosao(f,x,y,z,r,k=1){
      const c=f.cor,n=f.nucleo,e=f.escuro,s=R()*9;impacto(x,y,z,r*.95,c,n,e);luzNoChao(x,z,r*.9,c);marca('rachadura',x,z,r*1.7,SOMBRA,.78,4.5,c,1.1);
      cena(.14,(B,q)=>{const w=r*(.6+1.0*sai(q));B.folha('bola',true,x,y,z,w,w,0,c,(1-q)*.55,n,.35,op(q*.9,.3,0,.85))});
      cena(.62,(B,q)=>{const w=sai(q);onda(B,x,z,.3+r*1.25*w,.62*(1-q)+.05,c,n,e,(1-q)*.95,q*.55);if(q>.15){const v=sai((q-.15)/.85);onda(B,x,z,.2+r*.85*v,.34*(1-q)+.04,c,n,e,(1-q)*.6,q*.6)}if(q<.45)raios(B,x,y,z,14,r*(.25+1.3*q),r*(.55+1.9*q),.13*(1-q*2.2)+.02,c,n,1-q*1.8,s)});
      // nuvens de desenho: nascem claras, correm para fora e se rasgam
      const T=[c[0]*.42+.06,c[1]*.34+.05,c[2]*.34+.08],F=[.13+c[0]*.05,.11+c[1]*.04,.15+c[2]*.04];
      for(let i=0;i<8;i++){const g=s+i*TAU/8,v=acaso(2.4,4.4)*r*.42;gota(BOLHA_E,x+sin(g)*.2,y+acaso(-.3,.3),z+cos(g)*.2,sin(g)*v,acaso(.2,2.6),cos(g)*v,F,T,r*.42)}
      for(let i=0;i<8;i++){const g=s+.4+i*TAU/8,v=acaso(1.8,3.6)*r*.42;gota(BOLHA,x+sin(g)*.12,y+acaso(-.25,.35),z+cos(g)*.12,sin(g)*v,acaso(-.2,2.2),cos(g)*v,c,[mix(c[0],n[0],.45),mix(c[1],n[1],.45),mix(c[2],n[2],.45)],r*.42)}
      for(let i=0;i<5;i++){const g=s+.2+i*TAU/5,v=acaso(.8,2.0)*r*.42;gota(BOLHA_C,x+sin(g)*.1,y+acaso(-.2,.3),z+cos(g)*.1,sin(g)*v,acaso(-.2,1.4),cos(g)*v,[mix(c[0],n[0],.5),mix(c[1],n[1],.5),mix(c[2],n[2],.5)],n,r*.42)}
      roda(POEIRA,10,x,.12,z,.4,2.2,4.6,.1,.9,PO,PO2,1.15);roda(FAISCA_LENTA,16,x,y,z,.1,2.5,7,1,6,c,n,1.2);pedras(x,z,r*.6,round(9*k),1);roda(FAGULHA,10,x,y,z,.5,.4,1.6,.4,1.8,c,n,1.2);
    },
    salta(f){roda(POEIRA,7,f.x,.08,f.z,.18,1.4,2.6,.1,.5,PO,PO2,.8);cena(.26,(B,q)=>{onda(B,f.x,f.z,.2+.7*sai(q),.14*(1-q)+.02,f.cor,f.nucleo,f.escuro,(1-q)*.8);for(let i=0;i<5;i++){const g=i*TAU/5+.4;B.fio('risco',true,f.x+sin(g)*.24,.1,f.z+cos(g)*.24,f.x+sin(g)*.24,.1+1.5*(1-q),f.z+cos(g)*.24,.05*(1-q),.02,f.cor,1-q,f.nucleo,.5,op(0,0,0,.05))}})},
    // a pisada: o chão racha em luz e três ondas correm, levando poeira e pedra junto
    onda(f,x,z,r){
      const c=f.cor,n=f.nucleo,e=f.escuro,s=R()*9;impacto(x,.25,z,2.0,c,n,e);luzNoChao(x,z,r*.95,c);marca('rachadura',x,z,r*1.75,SOMBRA,.85,6,c,1.5);let feito=0;
      cena(.85,(B,q)=>{
        for(let i=0;i<3;i++){const w=lim((q-i*.13)/(1-i*.13));if(w<=0)continue;const v=sai(w);onda(B,x,z,.3+(r-.35*i)*v,(.62-.16*i)*(1-w)**1.4+.035,c,n,e,(1-w)**1.6*(1-.25*i),w*.85)}
        if(q<.5)for(let i=0;i<14;i++){const g=s+i*TAU/14,d=r*(.25+.72*sai(q*2))*(.8+.2*sin(i*5+s)),h=(.35+.75*abs(sin(i*3.7+s)))*(1-q*2);B.fio('risco',true,x+sin(g)*d,.02,z+cos(g)*d,x+sin(g)*d*1.05,h,z+cos(g)*d*1.05,.12,.02,c,1-q*1.6,n,.5,op(0,0,0,.1))}},
        {cada:(dt,q)=>{const d=.4+r*sai(min(1,q*1.05));while(feito<30&&feito<q*75){feito++;const g=R()*TAU;gota(POEIRA,x+sin(g)*d,.10,z+cos(g)*d,sin(g)*acaso(1.4,3),acaso(.3,1.5),cos(g)*acaso(1.4,3),PO,PO2,1.1)}}});
      pedras(x,z,r*.7,20,1.15);roda(FAISCA_LENTA,18,x,.1,z,.3,3,8,1.5,6,c,n,1.2);roda(FAGULHA,12,x,.2,z,1.4,.2,1,.5,2.2,c,n,1.3);
    },
    // cúpula de favos; cada golpe acende um pedaço e vira uma brasa que gira em volta dele
    escudo(f){
      const c=f.cor,n=f.nucleo,e=f.escuro;f.brilhoEscudo=1;
      cena(3.6,(B,q,t)=>{const A=f.absorve,a=suave(0,.12,t)*(t>3.2?1-suave(3.2,3.5,t):1),y=f.h.y+.92*f.h.k,b=f.brilhoEscudo,r=2.05*f.h.k*(1+.05*b)*(.7+.3*sai(min(1,t/.18)));f.brilhoEscudo=b*.90;
        B.folha('bola',false,f.x,y,f.z,r*1.03,r*1.03,0,e,.20*a,e,0,op(0,.1,0,.05));B.folha('escudo',true,f.x,y,f.z,r,r,.12*sin(t*1.3),c,a*(.34+.10*sin(t*7)+.6*b),n,.30+.4*b,op(0,0,0,.62));B.folha('anel',true,f.x,y,f.z,r*1.04,r*1.04,0,c,a*(.55+.4*b),n,.4,op(0,0,0,.6));
        B.aro(true,f.x,.03,f.z,.80,.96,c,.65*a,n,.3,op(0,0,0,.03),24);B.chao('ponto',true,f.x,.02,f.z,3,3,0,c,.30*a,c,.1,op());
        const m=min(9,A?.golpes??0);for(let i=0;i<m;i++){const g=t*4.5+i*TAU/m,h=y+.35*sin(t*3+i*2);B.folha('estrela4',true,f.x+sin(g)*.92,h,f.z+cos(g)*.92,.26,.26,t*5+i,c,a,n,.8,op(0,0,0,.3))}},
        {vale:()=>!!f.absorve});
    },
    absorveu(f,x,z,dano){
      const c=f.cor,n=f.nucleo,dx=x-f.x,dz=z-f.z,d=hypot(dx,dz)||1,px=f.x+dx/d*.72,pz=f.z+dz/d*.72,y=f.h.y+1.0*f.h.k,g=atan2(dx,dz);f.brilhoEscudo=1;
      cena(.34,(B,q)=>{B.roda('escudo',true,px,y,pz,.5+.9*sai(q),g,c,1-q,n,.6,op(q*.8,0,0,.75));B.roda('anel',true,px,y,pz,.3+1.1*sai(q),g,c,1-q,n,.5,op(0,0,0,.8))});gota(CRUZ,px,y,pz,0,0,0,c,n,.7);
      for(let i=0;i<6;i++){const a=R()*TAU,s=.8;gota(TRACO,px+acaso(-.3,.3),y+acaso(-.3,.3),pz+acaso(-.3,.3),-dx/d*3.6+cos(a)*s,sin(a)*s,-dz/d*3.6,c,n,1.1)}
      numero(f,dano,.6,c,true);
    },
    devolve(f,x,z,r,forca){const y=f.h.y+.9;fx.explosao(f,x,y,z,r*.72,1+forca*.12);const c=f.cor,n=f.nucleo;cena(.42,(B,q)=>{const w=2+r*.9*sai(q);if(q<.6)B.folha('escudo',true,x,y,z,w,w,0,c,(1-q/.6)*.8,n,.4,op(q*1.5,0,0,.6));if(forca>3.5)onda(B,x,z,.4+r*1.35*sai(q),.7*(1-q)+.05,c,n,f.escuro,1-q)});roda(PEDACO,14,x,y,z,.7,3,7,-.5,3.5,c,n,1.5)},
    rastroDeArranque(f){correr(f,'arranque',.34,()=>{const {cor:c,nucleo:n,escuro:e}=f,r=(d,l)=>fita(c,n,e,d,l,{fundo:.3,frente:.03,brilho:.7});return [[fita(c,n,e,.26,0,{fundo:.6,a:.62,frente:.02,afina:.95,miolo:.72}),.18,1.34],[r(.44,.075),1.22],[r(.34,.05),.98],[r(.50,.09),.66],[r(.30,.04),.40],[r(.40,.07),.14]]});const g=f.h.yaw+PI;leque(FAISCA,3,f.x,.08,f.z,g,.5,2,6,.6,3,f.cor,f.nucleo,1.1);gota(POEIRINHA,f.x,.08,f.z,sin(g),.4,cos(g),PO,PO2,1.2);if(R()<.35)L.eco(f,.30,.55)},
    parte(f){
      const c=f.cor,n=f.nucleo,g=f.h.yaw,y=f.h.y+.8*f.h.k,x=f.x,z=f.z,reika=f.id==='reika';for(let i=0;i<2;i++)cena(.26+.10*i,(B,q)=>B.roda('anel',true,x+sin(g)*.5*i,y,z+cos(g)*.5*i,.4+(1.5-.3*i)*sai(q),g,c,1-q,n,.45,op(0,0,0,.2)));
      leque(TRACO,8,x,y,z,g+PI,.5,2,6,-1.4,1.6,c,n,1.2);if(!reika)leque(POEIRA,6,x,.08,z,g+PI,.7,1.6,3.4,.1,.6,PO,PO2,.95);luzNoChao(x,z,.9,c);
    },
    freia(f){const g=f.h.yaw;leque(POEIRA,6,f.x,.07,f.z,g,.6,1.2,2.8,.1,.5,PO,PO2,.85);leque(FAISCA,8,f.x,.06,f.z,g,.5,3,7,.4,2.4,f.cor,f.nucleo,1.1)},

    // ================================================================ Reika: anéis de íris, sem fogo nem fumaça
    fantasma(f){
      const c=f.cor,n=f.nucleo,e=f.escuro;
      cena(.62,(B,q,t)=>{for(let i=0;i<4;i++){const w=lim((q-i*.12)/.62);if(w<=0||w>=1)continue;const y=.05+1.75*f.h.k*w,r=.60+.12*sin(w*PI);B.aro(true,f.x,y,f.z,r-.07,r+.05,c,sin(w*PI),n,.45,op(0,0,0,.10),24)}
        B.chao('tecnico',true,f.x,.03,f.z,2.3*sai(q),2.3*sai(q),t*2.4,c,(1-q)*.95,n,.35,op(0,0,0,.03));B.chao('ponto',true,f.x,.02,f.z,3.2,3.2,0,c,.5*(1-q),c,.1,op())});
      roda(PEDACO,10,f.x,.8,f.z,.35,.6,1.8,.4,2,c,n,.9);let prox=.6;
      cena(4.4,(B,q,t)=>{const a=.55*suave(.4,.8,t);for(let i=0;i<2;i++){const w=(t*.55+i*.5)%1,y=.05+1.7*f.h.k*w;B.aro(true,f.x,y,f.z,.47,.54,c,a*sin(w*PI),n,.3,op(0,0,0,.06),16)}B.chao('tecnico',true,f.x,.03,f.z,1.25,1.25,-t*.9,c,a*.9,n,.2,op(0,0,0,.03))},
        {vale:()=>f.fantasma>0||(fx.voltou(f),false),cada:(dt,q,t)=>{if(t>prox){prox+=.22;const g=R()*TAU;gota(BRASA,f.x+sin(g)*.35,acaso(.2,1.5),f.z+cos(g)*.35,0,.3,0,c,n,.75)}}});
    },
    voltou(f){const c=f.cor,n=f.nucleo;cena(.28,(B,q)=>B.aro(true,f.x,.9*f.h.k,f.z,mix(1.1,.2,sai(q))-.05,mix(1.1,.2,sai(q))+.05,c,1-q,n,.5,op(0,0,0,.2),24));gota(CRUZ,f.x,f.h.y+1.0,f.z,0,0,0,c,n,.5)},
    // o golpe atravessa: anéis de água no lugar por onde passou
    passou(f,x,z){const c=f.cor,n=f.nucleo,g=atan2(f.x-x,f.z-z),y=f.h.y+1.0*f.h.k,a=sin(g),b=cos(g);for(let i=0;i<4;i++){const d=i*.05;cena(.46+d,(B,q,t)=>{const w=lim((t-d)/.46);if(w>0)B.roda('anel',true,f.x+a*(.12*i-.15),y,f.z+b*(.12*i-.15),.15+(.75+.16*i)*sai(w),g,c,(1-w)*.95,n,.4,op(0,0,0,.45))})}leque(TRACO,4,f.x,y,f.z,g,.2,2.5,5,-.3,.3,c,n)},
    maoEntra(f,o){
      const c=f.cor,n=f.nucleo,e=f.escuro,g=f.h.yaw,s=R()*9,gt=naTela(sin(g),cos(g));
      cena(.52,(B,q,t)=>{peito(o,P,1.05);const x=P[0]-sin(g)*.16,y=P[1],z=P[2]-cos(g)*.16;B.roda('bola',false,x,y,z,.95,g,e,.6*suave(0,.15,q),e,0,op(.2,.2,0,.42));for(let i=0;i<4;i++){const w=(t*2.4+i*.25)%1;B.roda('anel',true,x,y,z,.16+.95*w,g,c,(1-w)*suave(0,.1,q),n,.4,op(0,0,0,.5))}B.roda('tecnico',true,x,y,z,.80,g,c,.9*suave(0,.2,q),n,.4,op(0,0,0,.52));
        f.osso('handR',Q);B.folha('ponto',true,Q[0],Q[1],Q[2],.6,.6,0,c,.9,n,.6,op(0,0,0,.6))},{vale:()=>f.acao?.nome==='maoFantasma'&&o.vivo});
      leque(PEDACO,8,o.x,f.h.y+1.05,o.z,g+PI,.9,1,3,-.5,1.8,c,n);luzNoChao(o.x,o.z,.7,c);
    },
    maoAperta(f,o){
      peito(o,P,1.05);const [x,y,z]=P,c=f.cor,n=f.nucleo,e=f.escuro,s=R()*9;
      cena(.16,(B,q)=>raios(B,x,y,z,14,mix(1.3,.1,q),mix(1.9,.25,q),.08,c,n,.4+.6*q,s,.9));
      cena(.55,(B,q)=>{const a=(1-q)**1.3;B.folha('rachadura',false,x,y,z,1.5+.2*q,1.5+.2*q,s,e,a*.9,e,0,op(q*.6,.4,0,.80));B.folha('rachadura',true,x,y,z,1.35+.2*q,1.35+.2*q,s,c,a,n,.6,op(q*.6,0,0,.86))});
      impacto(x,y,z,1.35,c,n,e);for(let i=0;i<2;i++)gota(ANEL,x,y,z,0,0,0,c,n,1.2+.8*i);roda(PEDACO,14,x,y,z,.1,2,5.5,-1,3.5,c,n,1.3);
    },
    maoSai(f,o){f.osso('handR',Q);peito(o,P,1.05);const c=f.cor,n=f.nucleo,x=P[0],y=P[1],z=P[2],a=Q[0],b=Q[1],d=Q[2];cena(.26,(B,q)=>{B.fio('faixa',true,x,y,z,mix(x,a,.9),b,mix(z,d,.9),.42*(1-q),.10*(1-q),c,1-q,n,.5,op(q*.7,0,0,.6));B.fio('faixa',false,x,y,z,mix(x,a,.9),b,mix(z,d,.9),.62*(1-q),.2*(1-q),f.escuro,.6*(1-q),f.escuro,0,op(q*.7,0,0,.4))});leque(PEDACO,8,x,y,z,f.h.yaw+PI,.7,2,5,-.5,2.6,c,n,1.2)},
    rastroDeTravessia(f){correr(f,'travessia',.5,()=>{const {cor:c,nucleo:n,escuro:e}=f,r=(d,l)=>fita(c,n,e,d,l,{fundo:.3,frente:.03,brilho:.5});return [[fita(c,n,e,.46,0,{fundo:.45,a:.45,frente:.02,brilho:.2,afina:.9}),.12,1.48],[r(.62,.05),1.44],[r(.48,.035),1.10],[r(.70,.06),.74],[r(.44,.035),.36]]});if(R()<.5)gota(BRASA,f.x+acaso(-.3,.3),acaso(.3,1.4),f.z+acaso(-.2,.2),0,.4,0,f.cor,f.nucleo,.8)},
    estala(f,o){
      peito(o,P,1.0);const [x,y,z]=P,c=f.cor,n=f.nucleo,e=f.escuro,g=R()*TAU;
      cena(.42,(B,q,t)=>{const w=mix(1.7,.55,sai(min(1,q*2.2)));B.folha('tecnico',true,x,y,z,w,w,g+t*5,c,(1-q)*.95,n,.45,op(0,0,0,.6))});
      corte(x,y,z,g*.1+.75,2.3,c,n,e,1.1);corte(x,y,z,g*.1-.75,2.3,c,n,e,1.1);impacto(x,y,z,1.35,c,n,e);roda(PEDACO,12,x,y,z,.1,2,5,-.8,3,c,n,1.2);luzNoChao(x,z,.9,c);
    },
    // o asfalto deixa de segurar: um poço de anéis com mãos que puxam para baixo
    afunda(f,x,z,r,dura){
      const c=f.cor,n=f.nucleo,e=f.escuro,s=R()*9;let falta=0;luzNoChao(x,z,r*.8,c);impacto(x,.15,z,1.6,c,n,e);
      cena(dura,(B,q,t)=>{const a=suave(0,.10,q)*(1-suave(.88,1,q)),w=sai(min(1,t/.45));
        B.chao('bola',false,x,.014,z,2.3*r*w,2.3*r*w,0,e,.86*a,BREU,0,op(0,.35,0,.015));B.chao('espiral',true,x,.022,z,2.1*r*w,2.1*r*w,-t*.7,c,.30*a,c,.1,op(0,0,0,.02));
        for(let i=0;i<5;i++){const v=1-(t*.42+i*.2)%1;B.aro(true,x,.026,z,r*v*w*.96,r*v*w*.96+.075,c,a*(1-.7*v)*suave(1,.86,v),n,.25,op(0,0,0,.03))}
        B.chao('tecnico',true,x,.03,z,1.5*r*w,1.5*r*w,t*.35,c,.42*a,c,.25,op(0,0,0,.03));B.aro(true,x,.032,z,r*w-.05,r*w+.06,c,.9*a,n,.35,op(0,0,0,.03),32);
        for(let i=0;i<8;i++){const g=s+i*2.4,d=r*(.34+.52*abs(sin(i*4.1+s))),v=(t*.62+i*.31)%1,h=sin(v*PI),X=x+sin(g)*d,Z=z+cos(g)*d,j=.24*sin(t*3+i);B.folha('mao',false,X,.08+.24*h,Z,.56,.64*h+.05,j,e,.95*a*h,[.30,.12,.62],0,op(0,.7,0,.05));B.folha('mao',true,X,.08+.24*h,Z,.50,.58*h+.05,j,c,.80*a*h,n,.40,op(0,0,0,.08))}},
        {cada:(dt,q)=>{falta+=dt*9;while(falta>1){falta--;const g=R()*TAU,d=r*Math.sqrt(R());gota(BRASA,x+sin(g)*d,.05,z+cos(g)*d,0,acaso(.4,1.1),0,c,n,.8)}}});
    },

    // ================================================================ Kasumi: traço reto e fino, prata e azul-gelo
    foco(f){
      const c=f.cor,n=f.nucleo;let falta=0;gota(CRUZ,f.x,f.h.y+1.45*f.h.k,f.z,0,0,0,c,n,.5);luzNoChao(f.x,f.z,1.2,c);
      cena(.7,(B,q,t)=>{const s=sai(q);B.chao('tecnico',true,f.x,.03,f.z,2.8*s,2.8*s,t*3.5,c,1-q,n,.4,op(0,0,0,.03));onda(B,f.x,f.z,.3+1.3*s,.2*(1-q)+.03,c,n,f.escuro,1-q)});roda(TRACO,18,f.x,.1,f.z,.42,.1,.4,3,7,c,n,1.4);
      cena(7,(B,q,t)=>{const a=1-suave(.92,1,q);B.chao('tecnico',true,f.x,.03,f.z,1.15,1.15,t*1.6,c,.55*a,n,.2,op(0,0,0,.03))},{vale:()=>f.foco>0,cada:(dt)=>{falta+=dt*(f.h.vel>1?26:13);while(falta>1){falta--;const g=R()*TAU,d=acaso(.22,.42);gota(TRACO,f.x+sin(g)*d,f.h.y+acaso(.1,.9),f.z+cos(g)*d,0,acaso(1.8,3.6),0,c,n,.8)}}});
    },
    carregaArco(f,dura,forte=false){
      const c=f.cor,n=f.nucleo;let falta=0;
      cena(dura,(B,q,t)=>{const g=f.h.yaw,a=suave(0,.3,q);f.naArma(0,-.46,0,P);const [x,y,z]=P,dx=sin(g),dz=cos(g);B.folha('ponto',true,x,y,z,.3+.6*q,.3+.6*q,0,c,a,n,.7,op(0,0,0,.45));B.folha('estrela4',true,x,y,z,.35+.5*q,.35+.5*q,t*1.5,c,a,n,.8,op(0,0,0,.5));
        if(forte){B.roda('tecnico',true,x+dx*.25,y,z+dz*.25,mix(1.9,1.05,sai(q)),g,c,a*.95,n,.4,op(0,0,0,.3));B.roda('anel',true,x+dx*.75,y,z+dz*.75,mix(1.5,.62,sai(q)),g,c,a*.9,n,.4,op(0,0,0,.3));for(const l of [-1,1])B.fio('risco',true,x,y,z,x+dx*6*q+dz*l*.28*(1-q),y,z+dz*6*q-dx*l*.28*(1-q),.035,.02,c,.6*a,n,.4,op(0,0,0,.2))}
        else B.chao('tecnico',true,f.x,.03,f.z,1.9*sai(q),1.9*sai(q),t*3,c,a*.8,n,.3,op(0,0,0,.03));B.chao('ponto',true,f.x,.02,f.z,2.6,2.6,0,c,.28*a,c,.1,op())},
        {vale:()=>f.acao&&f.vivo&&!f.caido,cada:(dt)=>{f.naArma(0,-.46,0,P);falta+=dt*(forte?46:30);while(falta>1){falta--;const a=R()*TAU,w=acaso(-1,1),d=acaso(.6,1.1),u=cos(w),k=d/.18;gota(TRACO,P[0]+sin(a)*u*d,P[1]+sin(w)*d,P[2]+cos(a)*u*d,-sin(a)*u*k,-sin(w)*k,-cos(a)*u*k,c,n,.8)}}});
    },
    tiroForte(f,g){
      f.naArma(0,-.40,0,P);const [x,y,z]=P,c=f.cor,n=f.nucleo,a=sin(g),b=cos(g);impacto(x+a*.2,y,z+b*.2,1.5,c,n,f.escuro);
      for(let i=0;i<4;i++)cena(.24+.08*i,(B,q)=>B.roda(i%2?'tecnico':'anel',true,x+a*(.3+.85*i),y,z+b*(.3+.85*i),.3+(1.9-.32*i)*sai(q),g,c,1-q,n,.5,op(0,0,0,.35)));
      leque(TRACO,12,x,y,z,g,.35,6,13,-.8,1.4,c,n,1.4);leque(POEIRA,7,f.x,.08,f.z,g+PI,1.0,1.6,3.4,.1,.7,PO,PO2);luzNoChao(x+a*1.2,z+b*1.2,1.3,c);
    },
    chuvaSobe(f){f.naArma(0,-.2,0,P);const [x,y,z]=P,c=f.cor,n=f.nucleo;impacto(x,y+.2,z,1.0,c,n,f.escuro);cena(.42,(B,q)=>{const h=9*sai(q);B.fio('faixa',true,x,y+h*.45*q,z,x,y+h,z,.30*(1-q),.05,c,1-q,n,.6,op(q*.4,0,0,.3));B.aro(true,x,y+.3+1.6*q,z,.2+.5*q,.27+.5*q,c,1-q,n,.4,op(0,0,0,.3),16)});roda(TRACO,8,x,y,z,.1,.3,.9,5,10,c,n,1.2)},
    chuvaAlvo(f,x,z,r,t0){
      const c=f.cor,n=f.nucleo,e=f.escuro,fim=t0+1.15,K=R()*99,ac=i=>abs(sin(i*12.9898+K)*43758.5453)%1;
      cena(fim,(B,q,t)=>{
        const a=suave(0,.15,t)*(1-suave(fim-.18,fim,t)),s=mix(1.35,1,sai(min(1,t/t0)));B.chao('bola',false,x,.014,z,2*r*s,2*r*s,0,e,.34*a,e,0,op(0,.3,0,.02));
        B.chao('tecnico',true,x,.03,z,1.5*r*s,1.5*r*s,t*1.2,c,.42*a,c,.2,op(0,0,0,.03));B.aro(true,x,.034,z,r*s-.05,r*s+.05,c,a,n,.4,op(0,0,0,.03));B.aro(true,x,.034,z,r*s*.80-.02,r*s*.80+.03,c,.7*a,n,.3,op(0,0,0,.03));B.chao('ponto',true,x,.02,z,3*r,3*r,0,c,.30*a,c,.1,op());
        for(let i=0;i<4;i++){const g=t*1.6+i*TAU/4,d=r*s*1.02;B.chao('losango',true,x+sin(g)*d,.035,z+cos(g)*d,.34,.34,g,c,a,n,.4,op(0,.6,0,.04))}
        // a chuva de verdade: riscos de luz caindo o tempo todo, cada um com o seu anel no chão
        if(t>t0-.16)for(let i=0;i<20;i++){const v=(t-t0+.16)*3.4+i*.0823*7,k=Math.floor(v),u=v-k;if(k<0||(t0-.16+(k-i*.0823*7)/3.4)>fim-.12&&u<.5)continue;const j=i*37+k*101,g=ac(j)*TAU,d=r*.94*Math.sqrt(ac(j+5)),X=x+sin(g)*d,Z=z+cos(g)*d;
          if(u<.42){const h=mix(7.5,0,u/.42);B.fio('risco',true,X-.30-.05*h,h+1.7,Z,X-.05*h,h,Z,.05,.15,c,1,n,.75,op(0,0,0,.4))}else if(u<.80){const w=(u-.42)/.38;B.aro(true,X,.03,Z,.50*sai(w),.50*sai(w)+.05,c,(1-w)*.9,n,.3,op(0,0,0,.03),12);if(w<.5)B.fio('risco',true,X,.02,Z,X,.9*(1-w),Z,.13,.04,c,1-w*2,n,.7,op(0,0,0,.2))}}});
    },
    flechaCai(f,x,z){
      const c=f.cor,n=f.nucleo,dx=acaso(-.35,-.15);
      cena(.46,(B,q,t)=>{const w=min(1,t/.09),y=mix(5.5,0,w);if(w<1)B.fio('risco',true,x+dx*y*.3,y+1.9,z,x+dx*y*.06,y,z,.03,.13,c,1,n,.7,op(0,0,0,.4));else{const a=1-(t-.09)/.37;B.fio('flecha',true,x+dx*.30,.95,z,x,.02,z,.16,.20,c,a,n,.6,op((1-a)*.7,0,0,.2));B.aro(true,x,.03,z,.62*sai(1-a)-.03,.62*sai(1-a)+.05,c,a,n,.35,op(0,0,0,.03),16)}});
      const p=gota(ESTRELA,x,.12,z,0,0,0,c,n,.55);p.t=-.09;gota(POEIRINHA,x,.08,z,0,.5,0,PO,PO2,1.1).t=-.09;for(let i=0;i<2;i++)gota(TRACO,x,.1,z,acaso(-1.5,1.5),acaso(2,4.5),acaso(-1.5,1.5),c,n,.8).t=-.09;
    },
    chuvaFim(f,x,z,r){const c=f.cor,n=f.nucleo,s=R()*9;impacto(x,.3,z,2.1,c,n,f.escuro);marca('rachadura',x,z,r*1.5,SOMBRA,.6,4,c,.9);luzNoChao(x,z,r,c);cena(.6,(B,q)=>{onda(B,x,z,.3+r*1.25*sai(q),.6*(1-q)+.05,c,n,f.escuro,1-q,q*.5);for(let i=0;i<12;i++){const g=s+i*TAU/12,d=r*(.35+.6*abs(sin(i*2.3+s)))*(.7+.3*q);B.fio('risco',true,x+sin(g)*d,0,z+cos(g)*d,x+sin(g)*d,2.6*(1-q)+.1,z+cos(g)*d,.10*(1-q),.02,c,1-q,n,.5,op(0,0,0,.1))}});roda(POEIRA,10,x,.1,z,.8,1.6,3.4,.2,.9,PO,PO2);pedras(x,z,r*.6,8,.9);roda(PEDACO,12,x,.3,z,.5,1.5,4,1,4,c,n,1.1)},
    rastroDeRelampago(f){const T=correr(f,'relampago',.3,()=>{const {cor:c,nucleo:n,escuro:e}=f,r=(d,l)=>fita(GELO,n,e,d,l,{fundo:.3,frente:.05,brilho:.7});return [[fita(c,n,e,.24,0,{fundo:.4,a:.5,frente:.02,afina:.95}),.40,1.20],[r(.46,.07),.92],[r(.34,.04),1.14],[r(.38,.045),.60]]});const c=f.cor,n=f.nucleo,x=f.x,z=f.z,a=T.rx??x,b=T.rz??z;if(hypot(x-a,z-b)>.25){const y0=acaso(.5,1.2),y1=acaso(.5,1.2);cena(.17,(B,q)=>B.fio('raio',true,a,y0,b,x,y1,z,.8,.8,c,1-q,n,.7,op(0,0,0,.2)));T.rx=x;T.rz=z}else if(T.rx===undefined){T.rx=x;T.rz=z}if(R()<.4)L.eco(f,.28,.7);leque(TRACO,2,x,.7,z,f.h.yaw+PI,.4,2,6,-.6,1.4,c,n)},
    cortesNoAr(f,o){
      const c=f.cor,n=f.nucleo,e=f.escuro,s=R()*TAU;for(let i=0;i<7;i++){const d=i*.028,g=s+i*2.05,u=(R()-.5)*.35,v=(R()-.5)*.4;cena(.30+d,(B,q,t)=>{const w=(t-d)/.30;if(w<0)return;peito(o,P,.98);const k=sai(min(1,w*4)),a=1-suave(.3,1,w);B.folha('risco',false,P[0]+u,P[1]+v,P[2],2.5*k,.17*(1-w*.7),g,e,a*.8,e,0,op(0,.5,0,.8));B.folha('risco',true,P[0]+u,P[1]+v,P[2],2.4*k,.10*(1-w*.7),g,c,a,n,.8,op(0,0,0,.95))})}
      L.depois(.12,()=>{peito(o,P,.98);impacto(P[0],P[1],P[2],1.25,c,n,e);roda(TRACO,12,P[0],P[1],P[2],.1,3,8,-2,4,c,n,1.1);gota(ANEL,P[0],P[1],P[2],0,0,0,c,n,1.6)});
    },

    // ================================================================ corrompidos: tinta preta com vermelho
    avisa(f,forca){
      const c=f.cor,n=f.nucleo;let y=0;cena(.34,(B,q)=>{f.osso('head',P,[0,.10,.13]);const a=sin(q*PI),k=.35+.22*forca;B.folha('estrela4',false,P[0],P[1],P[2],k*1.35*a,k*1.35*a,q*2,BREU,.8*a,BREU,0,op(0,.5,0,.9));B.folha('estrela4',true,P[0],P[1],P[2],k*a,k*a,q*2,c,a,n,.8,op(0,0,0,1));const r=mix(.95,.30,sai(q));B.aro(true,f.x,.03,f.z,r-.05,r+.04,c,.8*a,n,.3,op(0,0,0,.03),16)});
    },
    rastroEscuro(f){correr(f,'escuro',.4,()=>{const {cor:c,nucleo:n,escuro:e}=f,r=(d,l)=>fita(c,n,e,d,l,{fundo:.9,frente:.04});return [[fita(c,n,e,.36,0,{fundo:.95,a:.5,frente:.02,afina:.9}),.14,1.38],[r(.44,.07),1.24],[r(.34,.05),.92],[r(.50,.08),.52]]});for(let i=0;i<2;i++)gota(FUMO,f.x+acaso(-.2,.2),acaso(.1,1.1),f.z+acaso(-.2,.2),0,.4,0,BREU,BREU2,.9)},
    sombra(f){const x=f.x,z=f.z,y=.85*f.h.k,c=f.cor,n=f.nucleo;cena(.34,(B,q)=>{B.folha('espiral',false,x,y,z,2.2*(1-q*.6),2.4*(1-q*.6),q*6,BREU,.9*(1-q),BREU2,0,op(0,.2,0,.3));B.aro(true,x,.03,z,.2+1.2*sai(q),.28+1.3*sai(q),c,1-q,n,.4,op(0,0,0,.03),24)});roda(FUMO,12,x,y,z,.15,.8,2.4,-.6,1.6,BREU,BREU2,1.2);roda(PEDACO,9,x,y,z,.2,1.5,4,-1,3,[.66,.20,1],n,1)},
    raiva(f){const c=f.cor,n=f.nucleo;peito(f,P,1.3);impacto(P[0],P[1],P[2],.8,c,n,BREU);cena(.5,(B,q)=>onda(B,f.x,f.z,.25+1.1*sai(q),.25*(1-q)+.04,c,n,BREU,1-q));roda(FUMO,8,f.x,.6,f.z,.25,.4,1.2,.8,2.4,BREU,BREU2,1);let falta=0;cena(2.6,()=>{},{vale:()=>f.vivo,cada:dt=>{falta+=dt*15;while(falta>1){falta--;const g=R()*TAU;gota(R()<.5?FUMINHO:BRASA,f.x+sin(g)*.26,acaso(.3,1.5)*f.h.k,f.z+cos(g)*.26,0,acaso(.6,1.6),0,R()<.5?BREU:c,n,.9)}}})},
    furia(f){
      const c=f.auraCor,n=f.nucleo,s=R()*9,x=f.x,z=f.z,y=1.0*f.h.k;impacto(x,y,z,2.4,c,n,BREU);luzNoChao(x,z,2.2,c);marca('rachadura',x,z,3.6,SOMBRA,.8,6,c,1.6);
      cena(.9,(B,q,t)=>{for(let i=0;i<2;i++){const w=lim((q-i*.16)/(1-i*.16));if(w>0)onda(B,x,z,.3+(3.6-1.1*i)*sai(w),(.6-.2*i)*(1-w)**1.4+.03,c,n,BREU,(1-w)**1.6,w*.85)}if(q<.7)for(let i=0;i<7;i++){const g=s+i*TAU/7+((t*14)|0)*1.7,d=1.1+.6*sin(i*3+s);B.fio('raio',true,x,y*.9,z,x+sin(g)*d*1.5,y+cos(g*2+i)*.9,z+cos(g)*d,.75,.45,c,(1-q)*.95,n,.6,op(0,0,0,.5))}});
      roda(FUMO,18,x,.5,z,.3,1.5,4,.3,2.6,BREU,BREU2,1.4);roda(CACO,14,x,.6,z,.3,2,5.5,1,5,BREU,c,1.3);pedras(x,z,1.2,10,1);let falta=0;
      // depois disso a raiva não apaga mais: um fio de fumaça e brasa sobe dele até o fim
      cena(999,()=>{},{vale:()=>f.vivo,cada:dt=>{falta+=dt*11;while(falta>1){falta--;const g=R()*TAU,w=R()<.45;gota(w?FUMINHO:BRASA,f.x+sin(g)*.30,acaso(.2,1.6)*f.h.k,f.z+cos(g)*.30,0,acaso(.6,1.7),0,w?BREU:c,w?BREU2:n,1)}}});
    }
  };
  function round(v){return Math.round(v)}
  // Rastro que acompanha o corpo inteiro numa corrida: cria as fitas na primeira chamada e larga quando para.
  const CORRIDAS=new Map();
  function correr(f,nome,folga,criar){let T=CORRIDAS.get(f);if(!T||T.nome!==nome){T={nome,fitas:criar(),ate:0};CORRIDAS.set(f,T)}T.ate=agora+.05;for(const [t,y0,y1] of T.fitas){const a=y0*f.h.k,b=(y1??y0)*f.h.k;ponto(t,f.x,f.h.y+a,f.z,f.x,f.h.y+b,f.z)}return T}
  function numero(f,v,forca,cor,heroi){if(!(v>0))return;const m=NUM.find(q=>q.f===f&&q.t<.10&&q.heroi===heroi);if(m&&forca<1){m.v+=v;m.t=min(m.t,.03);return}if(NUM.length>13)NUM.shift();NUM.push({f,v,t:0,x:f.x+(NUM.lado=-(NUM.lado??1))*acaso(.14,.40),y:f.h.y+acaso(1.66,1.84)*f.h.k,z:f.z,k:(heroi?.82:1)*(.85+.24*min(3,forca)),cor,heroi})}
  // A ponta da mão ou do pé, um pouco para fora do osso.
  function amostra(T){
    const {f,fio,mao}=T;
    if(fio){f.naArma(fio[0],fio[1],fio[2],P);f.naArma(fio[3],fio[4],fio[5],Q);alem(f,T.forte?.46:.30);ponto(T.fitas[0][0],P[0],P[1],P[2],Q[0],Q[1],Q[2]);return}
    const [a,b]=MEMBRO[mao]??MEMBRO.G;
    if(mao==='pe'||mao==='pd'){f.osso(a,P,[0,-.10,0]);f.osso(b,Q,[0,-.04,.17]);alem(f,T.forte?.34:.22);ponto(T.fitas[0][0],P[0],P[1],P[2],Q[0],Q[1],Q[2]);return}
    for(const [t,q] of T.fitas){f.osso(b,Q,[0,-.10,q*.055]);ponto(t,Q[0],Q[1]+q*.05,Q[2],Q[0],Q[1]+q*.05,Q[2])}
  }
  // o rastro passa um pouco da ponta da arma: o golpe parece maior do que a lâmina
  function alem(f,k){const y=f.h.y+1.05*f.h.k;Q[0]+=(Q[0]-f.x)*k;Q[1]=max(.05,Q[1]+(Q[1]-y)*k);Q[2]+=(Q[2]-f.z)*k}
  const largar=t=>{t.presa=false};

  fx.limpar=()=>{for(const p of GOTAS)p.viva=false;for(const t of FITAS)t.viva=t.presa=false;CENAS.length=MARCAS.length=NUM.length=RASTROS.length=VOOS.length=0;CORRIDAS.clear()};
  fx.passo=dt=>{
    agora+=dt;
    for(const p of GOTAS){
      if(!p.viva)continue;p.t+=dt;if(p.t<0)continue;if(p.t>=p.dura){p.viva=false;p.leve=false;continue}const r=p.r;
      if(r.ar){const k=Math.exp(-r.ar*dt);p.vx*=k;p.vy*=k;p.vz*=k}if(r.peso&&!p.leve)p.vy-=r.peso*dt;
      if(r.solto){p.vx+=sin(p.t*7+p.dura*40)*r.solto*dt;p.vz+=cos(p.t*6+p.dura*30)*r.solto*dt}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.g+=p.vg*dt;
      if(r.quica&&p.y<.03&&p.vy<0){p.y=.03;p.vy*=-.38;p.vx*=.6;p.vz*=.6;p.vg*=.5;if(p.vy<.5)p.vy=p.vg=0}
    }
    for(let i=RASTROS.length-1;i>=0;i--){const T=RASTROS[i],a=T.a;if(T.f.acao!==a||a.i!==T.i||a.t>T.ate||T.f.fora){for(const [t] of T.fitas)largar(t);RASTROS.splice(i,1)}else if(a.t>=T.de)amostra(T)}
    for(const [f,T] of CORRIDAS)if(T.ate<agora){for(const [t] of T.fitas)largar(t);CORRIDAS.delete(f)}
    for(let i=VOOS.length-1;i>=0;i--){const V=VOOS[i],p=V.p;if(!p.vivo){for(const [t] of V.fitas)largar(t);VOOS.splice(i,1);continue}voo(V,dt)}
    for(let i=CENAS.length-1;i>=0;i--){const c=CENAS[i];c.t+=dt;if(c.t>=c.dura||c.vale&&!c.vale()){CENAS.splice(i,1);continue}c.cada?.(dt,c.t/c.dura,c.t)}
    for(let i=MARCAS.length-1;i>=0;i--)if((MARCAS[i].t+=dt)>=MARCAS[i].dura)MARCAS.splice(i,1);
    for(let i=NUM.length-1;i>=0;i--)if((NUM[i].t+=dt)>=.85)NUM.splice(i,1);
    for(const f of L.corrompidos){f.vidaLenta??=f.vida;if(f.feridoHa>.35)f.vidaLenta+=(f.vida-f.vidaLenta)*(1-Math.exp(-dt*7));if(f.vidaLenta<f.vida)f.vidaLenta=f.vida}
  };
  function voo(V,dt){
    const p=V.p,f=p.de,c=f.cor,n=f.nucleo,dx=p.x-(V.x??p.x),dz=p.z-(V.z??p.z),d=hypot(dx,dz);V.x=p.x;V.z=p.z;const lx=d>1e-4?dz/d:0,lz=d>1e-4?-dx/d:0;
    for(const [t,q] of V.fitas){if(q==='a'||q==='b'){const g=p.andou*3.4+(q==='b'?PI:0),s=sin(g)*.24,h=cos(g)*.24;ponto(t,p.x+lx*s,p.y+h,p.z+lz*s,p.x+lx*s,p.y+h,p.z+lz*s)}else ponto(t,p.x+lx*q,p.y,p.z+lz*q,p.x+lx*q,p.y,p.z+lz*q)}
    if(V.tipo==='discoCarregado'){leque(FAISCA,1,p.x,p.y,p.z,p.g+PI,.8,1,4,-.5,2,c,n,1.2);if(R()<.5)gota(BRASA,p.x+acaso(-.3,.3),p.y,p.z+acaso(-.3,.3),0,.5,0,c,n);if(R()<.45)gota(POEIRINHA,p.x,.07,p.z,acaso(-1,1),.4,acaso(-1,1),PO,PO2,1.2)}
    if(V.tipo==='perfurante'&&p.andou>V.rodas){V.rodas+=1.5;const x=p.x,y=p.y,z=p.z,g=p.g;cena(.42,(B,q)=>B.roda('anel',true,x,y,z,.35+1.1*sai(q),g,c,(1-q)*.9,n,.4,op(0,0,0,.2)));gota(POEIRINHA,x,.07,z,acaso(-.6,.6),.5,acaso(-.6,.6),PO,PO2,1.3)}
  }

  // ================================================================ desenhar
  function gotas(B){
    for(const p of GOTAS){
      if(!p.viva||p.t<0)continue;const r=p.r,q=p.t/p.dura,nasce=q<r.cresce?q/r.cresce:1,w=p.l*mix(1,r.ate,sai(q))*(.35+.65*nasce),a=p.a*r.a*(r.gasta?1-suave(.75,1,q)*.6:q<.5?1:1-(q-.5)*2);
      const o=op(r.gasta?q*r.gasta*.98:0,r.duro,r.clima,r.frente);
      if(r.modo===1){const v=hypot(p.vx,p.vy,p.vz)||1,e=r.estica+w/v*1.2;B.fio(p.forma,r.luz,p.x-p.vx*e,p.y-p.vy*e,p.z-p.vz*e,p.x+p.vx*e*.35,p.y+p.vy*e*.35,p.z+p.vz*e*.35,w,w,p.cor,a,p.nuc,r.brilho,o)}
      else if(r.modo===2)B.chao(p.forma,r.luz,p.x,p.y,p.z,w,w,p.g,p.cor,a,p.nuc,r.brilho,o);
      else B.folha(p.forma,r.luz,p.x,p.y,p.z,w,w*r.alt*(p.larg??1),p.g,p.cor,a,p.nuc,r.brilho,o);
      if(q>.98)p.larg=undefined;
    }
  }
  // Curva que passa pelos pontos guardados, para o rastro não sair quebrado. A inclinação em cada ponto
  // acompanha a distância até os vizinhos: com pontos juntos demais, a curva comum faria um laço.
  const A=new Float32Array(6),D=new Float32Array(6);let pa=0,pb=0,ia=0,ib=0,ic=0,ie=0;
  const vao=(d,i,j)=>hypot(d[i]-d[j],d[i+1]-d[j+1],d[i+2]-d[j+2])+hypot(d[i+3]-d[j+3],d[i+4]-d[j+4],d[i+5]-d[j+5]);
  function trecho(t,i){const d=t.d,n=t.n;ia=max(0,i-1)*7;ib=i*7;ic=min(n-1,i+1)*7;ie=min(n-1,i+2)*7;const m=vao(d,ib,ic)||1e-6;pa=m/(m+vao(d,ia,ib));pb=m/(m+vao(d,ic,ie))}
  function lugarNaFita(t,s,o,q){const d=t.d,s2=s*s,s3=s2*s,h1=2*s3-3*s2+1,h2=s3-2*s2+s,h3=3*s2-2*s3,h4=s3-s2;for(let k=0;k<6;k++)o[k]=h1*d[ib+k]+h2*pa*(d[ic+k]-d[ia+k])+h3*d[ic+k]+h4*pb*(d[ie+k]-d[ib+k]);if(t.afina){const m=(o[1]+o[4])/2,w=1-t.afina*q;o[1]=m+(o[1]-m)*w;o[4]=m+(o[4]-m)*w}}
  function fitas(B){
    for(const t of FITAS){
      if(!t.viva)continue;const d=t.d;let velho=0;while(velho<t.n-1&&agora-d[velho*7+6]>t.dura)velho++;if(velho){d.copyWithin(0,velho*7,t.n*7);t.n-=velho}
      if(t.n<2){if(!t.presa&&(t.n===0||agora-d[6]>t.dura))t.viva=false;continue}
      if(!t.presa&&agora-d[(t.n-1)*7+6]>t.dura){t.viva=false;continue}
      const n=t.n,sub=n>12?2:n>6?3:4,tot=(n-1)*sub;let q0=lim((agora-d[6])/t.dura);trecho(t,0);lugarNaFita(t,0,A,q0);
      for(let i=0;i<n-1;i++){trecho(t,i);for(let s=1;s<=sub;s++){
        const k=(i*sub+s)/tot,h0=d[i*7+6],h1=d[(i+1)*7+6],q1=lim((agora-mix(h0,h1,s/sub))/t.dura);lugarNaFita(t,s/sub,D,q1);
        const a0=(1-q0)*t.a*min(1,(i*sub+s-1)/tot*4.5),a1=(1-q1)*t.a*min(1,k*4.5),u0=.08+.84*(i*sub+s-1)/tot,u1=.08+.84*k;
        if(t.larg){const l0=t.larg*(1-q0)**.75,l1=t.larg*(1-q1)**.75;
          if(t.fundo){const o=op(q0*.5,0,0,t.frente*.6,a1*t.fundo,q1*.5);o.u0=u0;o.u1=u1;B.fio('faixa',false,A[0],A[1],A[2],D[0],D[1],D[2],l0*1.55,l1*1.55,t.esc,a0*t.fundo,t.esc,0,o)}
          const o=op(q0*.6,0,0,t.frente,a1,q1*.6);o.u0=u0;o.u1=u1;B.fio(t.forma,true,A[0],A[1],A[2],D[0],D[1],D[2],l0,l1,t.cor,a0,t.nuc,t.brilho,o);
        }else{// lâmina: três camadas entre o cabo e a ponta; o miolo claro fica perto da ponta
          const f0=-.06,f1=1.10,m0=t.miolo,m1=1.02,z=(j,k)=>mix(j[k],j[k+3],0);
          if(t.fundo){const o=op(q0*.62,.15,0,t.frente*.6,a1*t.fundo,q1*.62);o.u0=u0;o.u1=u1;B.quad('faixa',false,mix(A[0],A[3],f0),mix(A[1],A[4],f0),mix(A[2],A[5],f0),mix(D[0],D[3],f0),mix(D[1],D[4],f0),mix(D[2],D[5],f0),mix(A[0],A[3],f1),mix(A[1],A[4],f1),mix(A[2],A[5],f1),mix(D[0],D[3],f1),mix(D[1],D[4],f1),mix(D[2],D[5],f1),t.esc,a0*t.fundo,t.esc,0,o)}
          let o=op(q0*.72,0,0,t.frente,a1,q1*.72);o.u0=u0;o.u1=u1;B.quad('faixa',true,A[0],A[1],A[2],D[0],D[1],D[2],A[3],A[4],A[5],D[3],D[4],D[5],t.cor,a0*.9,t.cor,t.brilho*.6,o);
          o=op(q0*.5,0,0,t.frente+.02,a1*a1,q1*.5);o.u0=u0;o.u1=u1;B.quad('faixa',true,mix(A[0],A[3],m0),mix(A[1],A[4],m0),mix(A[2],A[5],m0),mix(D[0],D[3],m0),mix(D[1],D[4],m0),mix(D[2],D[5],m0),mix(A[0],A[3],m1),mix(A[1],A[4],m1),mix(A[2],A[5],m1),mix(D[0],D[3],m1),mix(D[1],D[4],m1),mix(D[2],D[5],m1),t.cor,a0*a0,t.nuc,t.brilho+.2,o);
        }
        A.set(D);q0=q1;
      }}
    }
  }
  // discos, flechas e balas: o desenho que vai por cima da peça 3D
  function voos(B){
    for(const V of VOOS){
      const p=V.p,f=p.de,c=p.tipo==='bala'?p.cor:f.cor,n=f.nucleo,e=f.escuro,x=p.x,y=p.y,z=p.z,s=sin(p.g),k=cos(p.g);
      if(p.disco){
        const g=p.giro,cheio=V.tipo==='discoCarregado',r=(cheio?1.12:.95)*(p.tamanho??1),m=cheio?3:2;
        B.folha('bola',false,x,y,z,r*1.12,r*.68,0,e,cheio?.55:.25,e,0,op(.2,0,0,.02));if(cheio)B.folha('bola',false,x,y,z,r*.98,r*.60,0,c,.55,c,0,op(.25,0,0,.05));
        for(let i=0;i<m;i++)B.chao('crescente',true,x,y+.02*i,z,r*(1+.13*i),r*(1+.13*i),g+i*TAU/m,c,cheio?.75:.95,n,.45,op(.15,0,0,.25));
        B.chao('anel',true,x,y,z,r*.72,r*.72,g,c,.7,n,.4,op(0,0,0,.25));B.folha('ponto',true,x,y,z,r*(cheio?.8:.9),r*(cheio?.5:.6),0,c,cheio?.9:.35,n,.6,op(0,0,0,.3));B.chao('ponto',true,x,.02,z,cheio?3.6:2,cheio?3.6:2,0,c,cheio?.45:.25,c,.1,op());
        if(cheio){const h=agora*15;B.folha('crescente',true,x,y,z,r*1.32,r*(.86+.12*sin(h)),-h,c,.7,n,.4,op(.22,0,0,.4));B.folha('crescente',true,x,y,z,r*1.16,r*(.98+.12*cos(h)),-h*1.3+PI,c,.55,n,.4,op(.3,0,0,.4))}}
      else if(V.tipo==='perfurante'){B.fio('flecha',false,x-s*1.5,y,z-k*1.5,x+s*.55,y,z+k*.55,.95,.95,e,.7,e,0,op(0,.2,0,.1));B.fio('flecha',true,x-s*1.4,y,z-k*1.4,x+s*.5,y,z+k*.5,.72,.72,c,1,n,.65,op(0,0,0,.3));B.folha('ponto',true,x,y,z,1.5,1.5,0,c,.8,n,.5,op(0,0,0,.3));B.chao('ponto',true,x,.02,z,3.8,3.8,0,c,.5,c,.1,op())}
      else if(V.tipo==='flecha')B.folha('ponto',true,x+s*.3,y,z+k*.3,.34,.34,0,c,.8,n,.6,op(0,0,0,.2));
      else{const l=.85*(p.comprida??1),m=min(l,p.andou);B.fio('risco',false,x-s*m*1.1,y,z-k*m*1.1,x+s*.16,y,z+k*.16,.20,.20,SOMBRA,.75,SOMBRA,0,op(0,.3,0,.1));B.fio('risco',true,x-s*m,y,z-k*m,x+s*.12,y,z+k*.12,.13,.13,c,1,n,.8,op(0,0,0,.2));B.folha('ponto',true,x,y,z,.42,.42,0,c,.6,n,.4,op(0,0,0,.2))}
    }
  }
  // avisos de ataque no chão: o jogador vê onde vai doer e quanto falta
  function avisos(B){
    for(const p of L.perigos){
      const q=lim(p.t/p.dura),a=suave(0,.10,q)*(p.travou?1:.8),pisca=p.travou?.55+.45*sin(p.t*46):.35,c=RUBRO,n=ROSA;
      if(p.tipo==='roda'){B.chao('bola',false,p.x,.016,p.z,2.08*p.r,2.08*p.r,0,[.42,.03,.07],.42*a,[.42,.03,.07],0,op(0,.8,0,.02));B.chao('bola',true,p.x,.018,p.z,2.08*p.r*q,2.08*p.r*q,0,c,.26*a,c,.1,op(0,.8,0,.02));B.aro(true,p.x,.03,p.z,p.r-.05,p.r+.05,c,a*(.6+.4*pisca),n,.35,op(0,0,0,.03),32);continue}
      const s=sin(p.g),k=cos(p.g),w=p.larg/2,x0=p.x+s*.35,z0=p.z+k*.35,x1=p.x+s*p.comp,z1=p.z+k*p.comp,m=(l,t)=>[mix(x0,x1,t)+k*l,mix(z0,z1,t)-s*l];
      const faixa=(luz,l0,l1,t,cor,al,al1,br)=>{const A=m(l0,0),E=m(l1,0),D=m(l0,t),F=m(l1,t);B.quad('quadro',luz,A[0],.018,A[1],D[0],.018,D[1],E[0],.018,E[1],F[0],.018,F[1],cor,al,cor,br,op(0,0,0,.02,al1))};
      faixa(false,-w,w,1,[.42,.03,.07],.44*a,.10*a,0);faixa(true,-w,w,q,c,.12*a,.30*a,.1);for(const l of [-w,w])faixa(true,l-.022,l+.022,1,c,a*(.55+.45*pisca),.1*a,.3);
      if(p.travou)faixa(true,-.03,.03,1,n,a*pisca,.2*a,.5);
    }
  }
  function placas(B){
    const eu=L.eu,al=eu?.alvo;
    if(eu&&!eu.morto){const c=eu.cor;B.aro(true,eu.x,.026,eu.z,.40,.455,c,.65,eu.nucleo,.2,op(0,0,0,.02),20)}
    if(al&&L.vale(eu,al)&&!L.parada){const r=(al.chefe?1.55:1.25)+.05*sin(agora*5);B.chao('alvo',false,al.x,.027,al.z,r*1.04,r*1.04,agora*.9,SOMBRA,.7,SOMBRA,0,op(0,.2,0,.02));B.chao('alvo',true,al.x,.030,al.z,r,r,agora*.9,eu.cor,.95,eu.nucleo,.3,op(0,0,0,.03))}
    for(const f of L.corrompidos){
      if(!f.vivo||!f.naLuta||f.chefe||!(f===al||f.feridoHa<3.5))continue;const w=.66,h=.062,y=f.h.y+1.93*f.h.k,x=f.x,z=f.z,v=lim(f.vida/f.vidaMax),l=lim((f.vidaLenta??f.vida)/f.vidaMax);
      B.folha('quadro',false,x,y,z,w+.045,h+.045,0,SOMBRA,.85,SOMBRA,0,op(0,0,0,1.2));if(l>v)B.folha('quadro',false,x-w/2+w*l/2,y,z,w*l,h,0,[1,.92,.80],.95,[1,.92,.80],0,op(0,0,0,1.22));if(v>0)B.folha('quadro',false,x-w/2+w*v/2,y,z,w*v,h,0,f===al?[1,.20,.22]:[.80,.14,.20],1,[1,.3,.3],0,op(0,0,0,1.24));
    }
    for(const m of NUM){
      const q=m.t/.85,p=m.t<.09?mix(1.7,1,m.t/.09):1,h=.27*m.k*p,s=String(m.v),y=m.y+.62*sai(q),a=1-suave(.68,1,q);let x=m.x-(s.length-1)*h*.26;const e=m.heroi?[.30,.01,.05]:m.cor===BRANCO?[.10,.07,.16]:[m.cor[0]*.30,m.cor[1]*.20,m.cor[2]*.30],n=m.cor===BRANCO?BRANCO:[mix(1,m.cor[0],.35),mix(1,m.cor[1],.45),mix(1,m.cor[2],.45)];
      for(const d of s){if(d==='1')x-=h*.14;B.folha(DIGITO[d],false,x,y,m.z,h*.92,h,0,e,a,n,0,op(0,.7,0,1.6));x+=h*(d==='1'?.44:.54)}
    }
  }
  fx.desenhar=B=>{
    L.destrocos.desenhar(B);
    for(const m of MARCAS){const q=m.t/m.dura,a=1-suave(.6,1,q);const D=m.forma==='rachadura'?1:.25,C=D===1?RACHA:m.cor;B.chao(m.forma,false,m.x,.012,m.z,m.tam,m.tam,m.g,C,m.a*a,C,0,op(q*.4,D,0,.012));if(m.quente&&m.t<m.quente){const w=1-m.t/m.quente;B.chao(m.forma,true,m.x,.016,m.z,m.tam,m.tam,m.g,m.luz,w*(D===1?.55:1),BRANCO,.40*w,op((1-w)*.5,0,0,.016));if(D===1)B.chao(m.forma,true,m.x,.018,m.z,m.tam,m.tam,m.g,m.luz,w,BRANCO,.6*w,op((1-w)*.6,1,0,.018))}}
    avisos(B);for(const c of CENAS)c.fn(B,c.t/c.dura,c.t);fitas(B);voos(B);gotas(B);placas(B);
  };
  // ================================================================ o cenário
  // tom de cada coisa quando lasca: [claro, escuro, faísca?]
  const MATERIA={caixote:[[.50,.54,.50],[.26,.28,.28],false],barril:[[.52,.60,.72],[.20,.25,.34],true],barrilX:[[.92,.30,.24],[.42,.08,.08],true],barreira:[[.74,.71,.75],PEDRA,false],cavalete:[[.96,.95,.98],[1,.42,.18],false],pedacao:[[.70,.67,.71],PEDRA,false]},LARANJA=[1,.58,.18],CLARA=[1,.95,.74];
  fx.lascou=(tipo,x,y,z,dx,dz,k)=>{const [a,b,metal]=MATERIA[tipo],g=atan2(-dx,-dz);leque(LASCA,3+round(k),x,y,z,g,1.1,1.2,3.2,1.6,3.6,a,b,.8);gota(POEIRINHA,x,y,z,-dx*.6,.5,-dz*.6,PO,PO2,1.1);if(metal)leque(FAISCA,6,x,y,z,g,1,2.5,6,0,3,LARANJA,CLARA)};
  fx.quebrou=(tipo,x,y,z,dx,dz,k)=>{const [a,b,metal]=MATERIA[tipo],g=atan2(dx,dz);gota(ESTRELA,x,y,z,0,0,0,CLARA,BRANCO,.7*k);leque(LASCA,round(9*k),x,y,z,g,1.5,1.2,4.6,2,5,a,b,1.1);roda(POEIRA,round(6*k),x,.18,z,.2,1.2,2.8,.2,1.2,PO,PO2,1.05);roda(POEIRINHA,round(5*k),x,y,z,.2,.8,2.2,.3,1.4,PO,PO2,1.3);if(metal)leque(FAISCA_LENTA,8,x,y,z,g,1.6,2,5,1.5,4.5,LARANJA,CLARA)};
  fx.faiscar=(x,y,z)=>{gota(ESTRELA,x,y,z,0,0,0,[.62,.80,1],BRANCO,.34);gota(CLARAO,x,y,z,0,0,0,[.45,.65,1],BRANCO,.6,0,.6);leque(FAISCA_LENTA,7,x,y,z,acaso(-.6,.6),1.3,.6,2.6,.2,2.4,LARANJA,CLARA,.8);leque(FAISCA,4,x,y,z,0,2,1.5,3.5,.5,2.5,[.70,.85,1],BRANCO,.8)};
  fx.conta=()=>({gotas:GOTAS.filter(p=>p.viva).length,fitas:FITAS.filter(t=>t.viva).length,cenas:CENAS.length});
  return fx;
}
