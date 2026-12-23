// O trem que flutua e as peças do metrô: portas, vidro transparente, bancos, relógio,
// catraca, máquina de bilhetes e o totem com o M que gira na rua.
import {T,clarear,misturar} from './obra.mjs';
import {escrever} from './letreiros.mjs';
const TAU=Math.PI*2,PRETO=[.095,.088,.14],GRAF=[.20,.19,.30],METAL=[.66,.67,.80],PEROLA=[.70,.72,.86],CASCO=[.58,.60,.76],AZUL=[.42,.72,1],ROXO=[.74,.44,1],MENTA=[.40,1,.76];
// Medidas do trem: três carros, portas a cada ±2,9 m do meio de cada carro. O piso fica na altura da plataforma.
export const TREM={carro:11.1,porta:2.9,largura:1.5,lado:1.30,comprido:16.6};
export const portasDoTrem=[-1,0,1].flatMap(c=>[-1,1].map(s=>c*TREM.carro+s*TREM.porta));
// Superfície comprida: um perfil [z,y] esticado de x0 a x1.
const corre=(o,P,x0,x1,op)=>{const p=[],t=[],uv=[];let c=0;P.forEach(([z,y],i)=>{if(i)c+=Math.hypot(z-P[i-1][0],y-P[i-1][1]);p.push([x0,y,z],[x1,y,z]);uv.push([x0,c],[x1,c]);if(i){const a=(i-1)*2;t.push(a,a+1,a+3,a,a+3,a+2)}});o.lisa(p,t,uv,op)};
const TETO=[[1.285,2.16],[1.25,2.32],[1.14,2.50],[.95,2.64],[.66,2.74],[.34,2.785],[0,2.80],[-.34,2.785],[-.66,2.74],[-.95,2.64],[-1.14,2.50],[-1.25,2.32],[-1.285,2.16]];
const janelas=[[-5.25,-3.92],[-1.86,-.07],[.07,1.86],[3.92,5.25]];
// perfil da cobertura da escada, do pé (leste) até a ponta que voa sobre a entrada (oeste)
const ONDA=[[3.34,.02],[3.40,.48],[3.36,.96],[3.18,1.42],[2.84,1.82],[2.36,2.12],[1.76,2.32],[1.06,2.44],[.30,2.52],[-.50,2.60],[-1.30,2.69],[-2.10,2.79],[-2.90,2.90],[-3.62,3.02]];
const vidro=(o,x0,x1,y0,y1,z,cor=[.50,.72,1],b=.34)=>o.facetas([{p:[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],uv:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]}],{tipo:T.halo,x:3,cor,b,linha:0});
export const trem={
  trem(o){
    const L=TREM.carro,cor={cor:CASCO,tipo:T.brilho},faixa={cor:[1,1,1],tipo:T.brilho,parte:9},neon=(x0,x1,y,z,c,h=.028)=>o.caixa((x0+x1)/2,y,z,x1-x0,h,.022,{cor:c,tipo:T.neon,b:.9});
    for(const c of [-1,0,1])o.em([c*L,0,0],0,()=>{
      const A=-L/2+.07,B=L/2-.07;
      // casca: saia, teto, painel de baixo e de cima das janelas
      corre(o,[[.92,-.50],[1.16,-.46],[1.28,-.32],[1.31,-.14],[1.31,-.02]],A,B,{cor:GRAF,tipo:T.metal});corre(o,TETO,A,B,cor);
      const vaos=[-TREM.porta,TREM.porta].map(x=>[x-.77,x+.77]),cheios=[[A,vaos[0][0]],[vaos[0][1],vaos[1][0]],[vaos[1][1],B]];
      for(const [a,b] of cheios){corre(o,[[1.31,-.02],[1.325,.30],[1.33,.62],[1.325,.93]],a,b,cor);corre(o,[[1.312,1.96],[1.285,2.17]],a,b,cor);
        corre(o,[[1.345,.56],[1.348,.66],[1.345,.76]],a,b,faixa);neon(a,b,.86,1.335,AZUL);
        const j=janelas.filter(([p,q])=>p>=a-.01&&q<=b+.01);let k=a;for(const [p,q] of [...j,[b,b]]){if(p-k>.01)o.caixa((k+p)/2,.92,1.285,p-k,1.06,.075,{...cor,sem:'btn'});k=q}
        for(const [p,q] of j){for(const y of [.915,1.945])o.caixa((p+q)/2,y,1.315,q-p,.03,.03,{cor:PRETO,tipo:T.metal})}}
      for(const [a,b] of vaos){for(const x of [a,b])o.caixa(x,0,1.24,.07,2.12,.16,{cor:PRETO,tipo:T.metal,sem:'b'});o.caixa((a+b)/2,2.09,1.27,b-a+.1,.09,.12,{cor:PRETO,tipo:T.metal,sem:''});neon(a+.1,b-.1,2.11,1.335,MENTA,.03);o.caixa((a+b)/2,-.03,1.27,b-a,.05,.12,{cor:METAL,tipo:T.metal});neon(a+.05,b-.05,-.012,1.335,AZUL,.022)}
      // letreiro de destino, faixa de luz da saia e relevos do teto
      o.caixa(0,2.00,1.312,3.0,.18,.03,{cor:PRETO,tipo:T.brilho});escrever(o,'linha7',0,2.09,1.332,.17,{max:2.8,b:1});neon(A,B,-.10,1.322,AZUL,.035);
      for(const x of [-3.6,0,3.6]){o.caixa(x,2.70,0,2.2,.20,1.10,{cor:clarear(CASCO,.90),tipo:T.brilho,ch:.06});for(let i=0;i<5;i++)o.caixa(x-.72+i*.36,2.892,.02,.20,.014,.64,{cor:GRAF,tipo:T.metal,linha:.4})}for(const s of [-1,1])corre(o,[[s*.98+.05,2.655],[s*.98+.0,2.672],[s*.98-.05,2.655]].map(([z,y])=>[z,y+(s>0?0:0)]),A+.2,B-.2,{cor:[.46,.76,1],tipo:T.neon,b:.55,linha:0});
      // por dentro: piso, parede do fundo com janelas acesas, bancos e barras
      const D={tipo:T.noturna,x:1,b:.5};o.chao(A,-1.22,B,1.30,.012,{cor:[.30,.28,.47],...D});o.placa([A,.012,-1.20],[B,.012,-1.20],2.3,{cor:[.30,.29,.46],...D});
      // o que se vê pela porta aberta: a porta do outro lado, uma trilha de luz, o tapete e a faixa listrada
      for(const s of [-1,1]){const x=s*TREM.porta;for(const e of [-1,1])o.caixa(x+e*.37,.02,-1.16,.70,1.9,.05,{cor:[.46,.47,.64],...D});o.caixa(x,.24,-1.13,1.44,.13,.02,{cor:[1,1,1],tipo:T.brilho,parte:9});o.caixa(x,.05,-1.125,.03,.62,.02,{cor:MENTA,tipo:T.neon,b:.8});
        o.chao(x-.77,-.74,x+.77,-.70,.018,{cor:AZUL,tipo:T.neon,b:.6});o.chao(x-.70,-.46,x+.70,1.24,.016,{cor:[.17,.155,.28],...D});for(let i=0;i<6;i++)o.chao(x-.655+i*.24,.92,x-.545+i*.24,1.18,.020,{cor:[1,.80,.34],tipo:T.faixa})}
      for(const [p,q] of janelas){const x=(p+q)/2,w=q-p;o.placa([p+.05,1.05,-1.19],[q-.05,1.05,-1.19],.82,{cor:[.08,.07,.20],tipo:T.brilho});o.caixa(x,.0,-.96,w+.1,.40,.46,{cor:[.36,.30,.52],tipo:T.tecido,ch:.03});o.caixa(x,.40,-1.10,w+.1,.50,.14,{cor:[1,1,1],tipo:T.tecido,parte:9,ch:.03});o.caixa(x,.385,-.92,w+.1,.07,.50,{cor:[1,1,1],tipo:T.tecido,parte:9,ch:.025})}
      for(const y of [2.02,2.14])o.caixa(0,y,-1.17,L-.4,.05,.05,{cor:[.80,.86,1],tipo:T.neon,b:.7});
      for(const s of [-1,1])for(const e of [-1.05,1.05])o.tubo([[s*TREM.porta+e,.01,.10],[s*TREM.porta+e,2.4,.10]],.022,{cor:MENTA,tipo:T.metal,lados:6});
    });
    // sanfona entre os carros: acompanha a curva do teto e tem gomos claros
    for(const s of [-1,1]){const x=s*L/2,G=[[1.30,-.30],[1.335,.30],[1.34,.93],[1.30,1.96],...TETO.map(([z,y])=>[z*1.01,y+.018])];corre(o,G,x-.17,x+.17,{cor:[.27,.27,.37],tipo:T.fosco});for(const e of [-.12,0,.12])corre(o,G.map(([z,y])=>[z*1.012,y+.016]),x+e-.028,x+e+.028,{cor:[.48,.49,.64],tipo:T.fosco,linha:0})}
    // frente e traseira: bico comprido com visor escuro e faróis
    const perfil=[[.92,-.50],[1.28,-.32],[1.325,.30],[1.33,.93],[1.31,1.96],[1.25,2.32],[.95,2.64],[.34,2.785],[-.34,2.785],[-.95,2.64],[-1.25,2.32],[-1.31,1.96],[-1.33,.93],[-1.325,.30],[-1.28,-.32],[-.92,-.50]];
    // tudo o que vai por cima do bico usa os mesmos pontos da casca, um pouco para fora: assim nada a atravessa
    const US=[0,.18,.36,.52,.68,.82,.93,1];
    for(const s of [-1,1]){const X=s*(L*1.5-.07),P=(u,[z,y],k=1)=>{const e=Math.sqrt(Math.max(0,1-u*u));return [X+s*u*2.6,.30+(y-.30)*(y>.30?.16+.84*e**1.15:.55+.45*e)*k,z*(.30+.70*e**.8)*k]},pele=(us,q,k,op)=>{const l=us.map(u=>q.map(p=>P(u,p,k)));o.fatias(s<0?l:l.reverse(),op)},SOLTA={volta:false,fecha:false},ESCURO={cor:[.10,.09,.20],tipo:T.vidro,...SOLTA};
      pele(US,perfil,1,{...cor});pele(US.slice(3,7),perfil.slice(3,13),1.028,ESCURO);pele(US.slice(1,4),[[1.328,1.06],[1.312,1.88]],1.022,ESCURO);
      pele([.70,.82,.93,.985],[[1.326,.50],[1.328,.80]],1.035,{cor:s>0?[1,.93,.76]:[.84,.06,.16],tipo:T.neon,b:1,linha:0,...SOLTA});
      // reflexo do vidro e a faixa colorida dos carros, que segue até o farol
      const LUZ={cor:[.36,.44,.86],tipo:T.noturna,x:1,b:.35,linha:0,...SOLTA};pele(US.slice(3,6),[[1.25,2.32],[1.04,2.544]],1.034,LUZ);pele(US.slice(3,6),[[.92,2.647],[.80,2.676]],1.034,LUZ);pele(US.slice(1,4),[[1.3165,1.70],[1.3134,1.80]],1.028,LUZ);
      pele(US.slice(0,5),[[1.3285,.56],[1.3295,.76]],1.022,{...faixa,...SOLTA});
    }
  },
  tremVidro(o){for(const c of [-1,0,1])for(const [a,b] of janelas)vidro(o,c*TREM.carro+a,c*TREM.carro+b,.94,1.95,1.318)},
  tremPorta(o){// duas folhas que correm por fora da casca
    for(const s of [-1,1]){const p=s<0?3:4,x=s*.375,B={cor:CASCO,tipo:T.brilho,parte:p,sem:''};for(const e of [-1,1])o.caixa(x+e*.325,.03,0,.095,2.06,.045,B);for(const [y,h] of [[.03,.86],[1.94,.15]])o.caixa(x,y,0,.60,h,.045,B);
      o.caixa(x,.89,-.004,.56,1.05,.018,{cor:[.42,.58,.90],tipo:T.vidro,parte:p,sem:''});o.caixa(x,.56,.026,.745,.20,.008,{cor:[.34,.38,.70],tipo:T.brilho,parte:p,sem:'b'});o.caixa(s*.030,.55,.028,.022,.95,.014,{cor:MENTA,tipo:T.neon,b:.9,parte:p,sem:''});o.caixa(s*.012,.03,.0,.022,2.06,.05,{cor:PRETO,parte:p,sem:''})}
  },
  // vidro transparente de 1 x 1 m, em pé (olha para a frente) ou deitado
  vidroLuz(o){vidro(o,-.5,.5,0,1,0,[.55,.76,1],.42)},
  vidroRedondo(o){const p=[],uv=[];for(let i=0;i<24;i++){const a=i/24*TAU;p.push([Math.cos(a)*.5,.5+Math.sin(a)*.5,0]);uv.push([.5+Math.cos(a)*.5,.5+Math.sin(a)*.5])}o.facetas([{p,uv}],{tipo:T.halo,x:3,cor:[.75,.80,1],b:.5,linha:0})},
  vidroChao(o){o.facetas([{p:[[-.5,0,.5],[.5,0,.5],[.5,0,-.5],[-.5,0,-.5]],uv:[[0,0],[1,0],[1,1],[0,1]]}],{tipo:T.halo,x:3,cor:[.55,.76,1],b:.5,linha:0})},
  portinhaTrem(o){// portão baixo da plataforma: abre junto com o trem
    for(const s of [-1,1]){const p=s<0?3:4,x=s*.375;for(const e of [-1,1])o.caixa(x+e*.345,.02,0,.05,1.08,.05,{cor:PEROLA,tipo:T.brilho,parte:p,sem:'',ch:.01});for(const y of [.02,1.05])o.caixa(x,y,0,.74,.055,.055,{cor:PEROLA,tipo:T.brilho,parte:p,sem:''});o.caixa(x,1.105,0,.74,.022,.03,{cor:MENTA,tipo:T.neon,b:.9,parte:p,sem:''});for(const y of [.34,.62,.88])o.caixa(x,y,0,.66,.018,.02,{cor:AZUL,tipo:T.neon,b:.6,parte:p,sem:''})}
  },
  bancoVidro(o){// assento e encosto de vidro, fio de luz na borda, pés de metal
    for(const s of [-1,1]){o.tubo([[s*.86,.02,.20],[s*.86,.385,.19],[s*.86,.385,-.20],[s*.86,.02,-.24]],.022,{cor:METAL,tipo:T.metal,lados:7});o.tubo([[s*.86,.385,-.20],[s*.86,.62,-.27],[s*.86,.92,-.31]],.020,{cor:METAL,tipo:T.metal,lados:7})}
    const B={cor:[.80,.90,1],tipo:T.brilho,sem:''},N={cor:AZUL,tipo:T.neon,b:.9,sem:''};
    for(const z of [-.258,.248]){o.caixa(0,.392,z,1.98,.034,.022,B);o.caixa(0,.428,z,1.96,.008,.014,N)}for(const x of [-.984,.984]){o.caixa(x,.392,-.005,.022,.034,.50,B);o.caixa(x,.428,-.005,.014,.008,.49,N)}
    o.em([0,.50,-.262],[0,-.13,0],()=>{for(const y of [0,.445])o.caixa(0,y,0,1.97,.024,.026,B);for(const x of [-.98,.98])o.caixa(x,0,0,.022,.46,.026,B);o.caixa(0,.468,0,1.95,.012,.016,{cor:ROXO,tipo:T.neon,b:1,sem:''})})
  },
  bancoVidroLuz(o){// o vidro do banco: dá para ver o chão através dele
    const q=(p,uv)=>o.facetas([{p,uv}],{tipo:T.halo,x:3,cor:[.58,.80,1],b:.62,linha:0}),s=Math.sin(-.13),k=Math.cos(.13);q([[-.97,.41,.24],[.97,.41,.24],[.97,.41,-.25],[-.97,.41,-.25]],[[0,0],[1.94,0],[1.94,.5],[0,.5]]);q([[-.97,.51,-.262],[.97,.51,-.262],[.97,.51+.44*k,-.262+.44*s],[-.97,.51+.44*k,-.262+.44*s]],[[.2,.4],[2.14,.4],[2.14,.86],[.2,.86]])
  },
  bancoMetro(o){// três lugares moldados numa trave só
    o.caixa(0,.24,-.04,2.0,.07,.12,{cor:GRAF,tipo:T.metal,ch:.02});for(const s of [-1,1]){o.caixa(s*.70,0,-.04,.10,.25,.10,{cor:GRAF,tipo:T.metal});o.caixa(s*.70,0,-.02,.16,.03,.44,{cor:GRAF,tipo:T.metal,ch:.01})}
    for(let i=-1;i<2;i++){const x=i*.66;o.macia(x,.30,0,.60,.125,.50,.055,{cor:[1,1,1],tipo:T.brilho,parte:9,n:3,fn:p=>[p[0],p[1]-.030*Math.exp(-(((p[0]-x)/.17)**2)-((p[2]-.02)/.16)**2)*(p[1]>.38?1:0),p[2]]});o.macia(x,.40,-.245,.60,.52,.075,.035,{cor:[1,1,1],tipo:T.brilho,parte:9,n:3,fn:p=>[p[0],p[1],p[2]-.10*(p[1]-.45)]})}
    o.caixa(0,.262,.022,1.9,.016,.012,{cor:AZUL,tipo:T.neon,b:.8})
  },
  relogioTrem(o){// painel pendurado: a hora do próximo trem é desenhada na própria tela
    o.caixa(0,0,0,1.50,.80,.10,{cor:PRETO,tipo:T.brilho,ch:.03,sem:''});o.placa([-.66,.08,.054],[.66,.08,.054],.54,{tipo:T.tela,x:7,cor:[1,.78,.36],linha:0});escrever(o,'proximo',0,.70,.055,.175,{max:1.36,b:1});o.caixa(0,-.012,.03,1.44,.018,.03,{cor:AZUL,tipo:T.neon,b:.9});for(const s of [-1,1])o.caixa(s*.55,.80,0,.035,.9,.035,{cor:GRAF,tipo:T.metal})
  },
  abaCatraca(o){for(const s of [-1,1]){const p=s<0?3:4;o.caixa(s*.19,.34,0,.36,.50,.022,{cor:[.16,.62,.48],tipo:T.noturna,b:.5,parte:p,sem:''});o.caixa(s*.045,.40,.014,.020,.38,.006,{cor:MENTA,tipo:T.neon,b:1,parte:p,sem:''});o.caixa(s*.19,.33,0,.37,.022,.035,{cor:PEROLA,tipo:T.brilho,parte:p,sem:''});o.caixa(s*.19,.83,0,.37,.022,.035,{cor:PEROLA,tipo:T.brilho,parte:p,sem:''})}},
  bilheteria(o){// máquina de bilhetes, com tela inclinada
    o.caixa(0,0,0,.92,1.05,.50,{cor:PEROLA,tipo:T.brilho,ch:.04});o.caixa(0,1.02,-.07,.92,.92,.36,{cor:[.30,.26,.52],tipo:T.brilho,ch:.04});o.em([0,1.10,.118],[0,-.10,0],()=>{o.caixa(0,0,0,.76,.60,.03,{cor:PRETO,ch:.01});o.placa([-.34,.03,.018],[.34,.03,.018],.53,{tipo:T.tela,x:2,s:3,cor:[.40,.80,1]})});
    escrever(o,'bilhetes',0,1.81,.115,.16,{max:.80,b:1});o.caixa(-.22,.72,.252,.26,.16,.012,{cor:PRETO});o.caixa(-.22,.78,.262,.16,.03,.012,{cor:MENTA,tipo:T.neon,b:1});o.caixa(.20,.74,.252,.20,.12,.012,{cor:[.40,.80,1],tipo:T.noturna,b:.7});o.caixa(0,.26,.252,.52,.20,.014,{cor:GRAF,tipo:T.metal});o.caixa(0,.03,.252,.80,.022,.012,{cor:ROXO,tipo:T.neon,b:.8})
  },
  alca(o){// alça de mão: balança com o trem
    o.caixa(0,-.20,0,.030,.20,.010,{cor:GRAF,parte:1,sem:''});const an=[];for(let i=0;i<=14;i++){const a=i/14*TAU;an.push([Math.sin(a)*.065,-.265+Math.cos(a)*.065,0])}o.tubo(an,.014,{cor:[.94,.95,1],tipo:T.brilho,lados:5,parte:1,fecha:false})
  },
  // Cobertura da escada da rua: uma onda que nasce no chão do lado fundo e voa por cima da entrada.
  coberturaMetro(o){
    const P=ONDA,Z=1.62,cor={cor:PEROLA,tipo:T.brilho};
    for(const s of [-1,1]){// vigas laterais: perfil chato, largo no pé e fino na ponta
      const F=P.map(([x,y],i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,e=.20-.12*i/(P.length-1),nx=-dy/l*e,ny=dx/l*e;return [[x+nx,y+ny],[x-nx,y-ny]]});
      const q=[];for(let i=1;i<F.length;i++){const [a,b]=F[i-1],[c,d]=F[i],z=s*Z;for(const e of [-.05,.05])q.push({p:(e>0?[[a[0],a[1],z+e],[c[0],c[1],z+e],[d[0],d[1],z+e],[b[0],b[1],z+e]]:[[b[0],b[1],z+e],[d[0],d[1],z+e],[c[0],c[1],z+e],[a[0],a[1],z+e]]).reverse()});
        q.push({p:[[a[0],a[1],z-.05],[a[0],a[1],z+.05],[c[0],c[1],z+.05],[c[0],c[1],z-.05]]},{p:[[b[0],b[1],z+.05],[b[0],b[1],z-.05],[d[0],d[1],z-.05],[d[0],d[1],z+.05]]})}
      o.facetas(q,cor);o.tubo(P.map(([x,y])=>[x,y,s*Z+.07]),.026,{cor:[1,1,1],tipo:T.neon,b:1,lados:6,parte:9});
      o.caixa(P[0][0]-.05,0,s*Z,.62,.16,.34,{cor:GRAF,tipo:T.metal,ch:.03})}
    for(let i=2;i<P.length;i+=2)o.tubo([[P[i][0],P[i][1]+.02,-Z],[P[i][0],P[i][1]+.02,Z]],.030,{cor:METAL,tipo:T.metal,lados:6});
    const [bx,by]=P.at(-1);o.caixa(bx,by-.05,0,.10,.12,Z*2+.1,{...cor,ch:.02});o.caixa(bx-.06,by-.02,0,.02,.05,Z*2,{cor:[1,1,1],tipo:T.neon,b:1,parte:9});
    // letreiro na beira da frente, em cima da entrada
    o.caixa(-1.95,2.18,Z+.15,2.30,.58,.10,{cor:PRETO,tipo:T.brilho,ch:.03,sem:''});escrever(o,'metroV',-1.78,2.47,Z+.208,.36,{max:1.5,b:1});o.bola(-2.80,2.47,Z+.205,.15,.15,.02,{cor:[1,1,1],tipo:T.neon,b:.9,lados:16,voltas:6,parte:9});o.caixa(-1.95,2.155,Z+.17,2.2,.026,.05,{cor:[1,1,1],tipo:T.neon,b:1,parte:9});for(const x of [-2.75,-1.15])o.caixa(x,2.72,Z+.12,.05,.20,.05,{cor:GRAF,tipo:T.metal});
  },
  coberturaVidro(o){const P=ONDA,Z=1.58;let c=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);o.facetas([{p:[[b[0],b[1],Z],[a[0],a[1],Z],[a[0],a[1],-Z],[b[0],b[1],-Z]],uv:[[-(c+l),0],[-c,0],[-c,3.1],[-(c+l),3.1]]}],{tipo:T.halo,x:3,cor:[.62,.80,1],b:.46,linha:0});c+=l}},
  totemMetro(o){// coluna de luz com o M girando no alto
    o.torno(0,0,0,[[0,.44],[.05,.46],[.10,.40],[.16,.22]],{cor:GRAF,tipo:T.metal,lados:20});o.caixa(0,.12,0,.40,2.52,.20,{cor:PRETO,tipo:T.brilho,ch:.05,sem:''});for(const s of [-1,1])o.caixa(s*.205,.24,.02,.022,2.26,.08,{cor:[1,1,1],tipo:T.neon,b:.9,parte:9});escrever(o,'metroV',0,1.40,.106,.30,{vertical:true,b:1});
    const M=[[-.27,-.24],[-.27,.24],[-.15,.24],[0,.02],[.15,.24],[.27,.24],[.27,-.24],[.16,-.24],[.16,.06],[0,-.17],[-.16,.06],[-.16,-.24]],y=3.10,q=[];
    for(const s of [-1,1])o.facetas([[0,1,2,3,10,11],[3,4,5,6,7,8],[3,8,9,10]].map(f=>{const p=f.map(i=>[M[i][0],y+M[i][1],s*.055]);return {p:s>0?p.reverse():p}}),{cor:[1,1,1],tipo:T.neon,b:1,parte:5,linha:0});
    M.forEach((a,i)=>{const b=M[(i+1)%M.length];q.push({p:[[b[0],y+b[1],.055],[a[0],y+a[1],.055],[a[0],y+a[1],-.055],[b[0],y+b[1],-.055]]})});o.facetas(q,{cor:clarear(ROXO,.7),tipo:T.brilho,parte:5});
    const an=[];for(let i=0;i<=28;i++){const a=i/28*TAU;an.push([Math.sin(a)*.47,y+Math.cos(a)*.47,0])}o.tubo(an,.040,{cor:ROXO,tipo:T.neon,b:1,lados:6,parte:5,fecha:false});o.cilindro(0,2.60,0,.05,.06,{cor:METAL,tipo:T.metal,lados:10})
  }
};
export const opcoesDoTrem={trem:{semSombra:false},tremVidro:{halo:true,semSombra:true,semLinha:true},vidroLuz:{halo:true,semSombra:true,semLinha:true},bancoVidroLuz:{halo:true,semSombra:true,semLinha:true},coberturaVidro:{halo:true,semSombra:true,semLinha:true},vidroRedondo:{halo:true,semSombra:true,semLinha:true},vidroChao:{halo:true,semSombra:true,semLinha:true}};
