// A cidade foi desenhada inteira num plano só e depois cortada em zonas de 64 x 44 m.
// Por isso a rua, a calçada e o parque continuam no lugar certo quando a zona muda.
import {T,clarear,misturar,sorte} from '../pecas/obra.mjs';
import {erguer} from '../pecas/predios.mjs';
import {novaCena} from './cena.mjs';
import {vaoDa} from './escada.mjs';
import {transito} from '../vida/transito.mjs';
export const LARGO=64,FUNDO=44;
// Faixas de cada zona, do fundo para a frente: prédios, calçada, rua, calçada, praça.
export const LOTE=14,RUA0=17.6,RUA1=24.6,PRACA=28.2,MEIO=(RUA0+RUA1)/2,CALCADA=.12,MEIA=3.5,LADO=5.2;
const PEDRA=[.62,.60,.72],ASFALTO=[.30,.285,.39],GUIA=[.76,.74,.85],VERDE=[.40,.62,.43],AREIA=[.93,.84,.70],AZUL=[.42,.74,1],NEON=[.72,.46,1],QUENTE=[1,.80,.52];
const raio={arvore1:.34,arvore2:.34,arvoreRosa:.34,arvoreRoxa:.34,arvoreOuro:.34,arvoreAlta:.34,palmeira:.30,poste:.16,posteParque:.13,cuboByte:1.0,balizador:.10,hidrante:.16,placaOnibus:.09,holograma:.98,fonte:2.6,arbusto:.42,pedra:.36,mesaCafe:.42,estatua:.95,lixeira:.30,cone:.16,semaforo:.12},
  caixas={banco:[1.7,.6],canteiro:[2,.74],totem:[.8,.34],maquina:[1,.72],carrinho:[2.1,1],bicicletas:[2.2,.7],cerca:[2,.46],grade:[2,.14],gradeZ:[.14,2],quiosque:[2.6,2.2]};
// o quanto cada peça alta tapa quem passa atrás: meia largura, de que altura até qual altura
const COBRE={arvore:[1.35,1.7,4.0],arvoreAlta:[.85,.9,4.4],palmeira:[1.35,2.9,4.3],quiosque:[1.7,0,3.6],parada:[2.35,0,2.9],letreiroParque:[2.1,2.4,3.4],letreiroJardim:[2.1,2.4,3.4],carrinho:[1.15,0,2.5],mesaCafe:[1.2,1.8,2.5],guardaSol:[1.2,1.6,2.2],totem:[.42,0,2.1],maquina:[.52,0,2.0],estatua:[1,0,3.6],holograma:[1.3,0,3.2],cuboByte:[1.1,0,3.0],nome:[3.2,0,1.9]};
export const ehArvore=t=>t.startsWith('arvore')||t==='palmeira';
export function zona(def,mapa){
  const ox=def.col*LARGO,oz=def.lin*FUNDO,L={x0:ox,x1:ox+LARGO,z0:oz,z1:oz+FUNDO},viz=mapa.vizinhos(def),c=novaCena(def.id,def.nome,L,{alto:11,porMetro:4,cidade:def.cidade,parte:mapa.nome,topo:def.topo??(def.lin===0?6.2:1.55)});
  c.zona=def;c.viz=viz;c.arvores=[];c.assentos=[];c.nos=[];c.ligas=[];c.faixas=[];c.gentes=[];c.portas=[];c.vias=def.via;c.reserva=[];
  const o=c.obra,P=def.cores??mapa.cores,X=x=>ox+x,W=z=>oz+z,vx=def.via?.x,N=!!def.via?.norte,S=!!def.via?.sul,Z={c,o,X,W,ox,oz,def,mapa};
  // ---- chão
  const naoSombra={semSombra:true,semLinha:true};
  c.chaoEm=(x,z)=>{const a=x-ox,b=z-oz,q=MEIA+.0;let d=9;// distância até a borda da rua: a guia vira uma rampa curta
    if(b>RUA0&&b<RUA1)d=-Math.min(b-RUA0,RUA1-b);else d=Math.min(Math.abs(b-RUA0),Math.abs(b-RUA1));
    if(vx!==undefined&&(N&&b<MEIO||S&&b>=MEIO)){const e=Math.abs(a-vx)-q;d=e<0?Math.min(d,e):Math.min(d,e)}
    return CALCADA*Math.max(0,Math.min(1,.5+d/.30))};
  c.naRua=(x,z,f=0)=>{const a=x-ox,b=z-oz;return b>RUA0-f&&b<RUA1+f||vx!==undefined&&Math.abs(a-vx)<MEIA+f&&(N&&b<MEIO||S&&b>MEIO)};
  o.parte(naoSombra,()=>{
    o.chao(X(-1),W(RUA0-.2),X(LARGO+1),W(RUA1+.2),0,{cor:ASFALTO,tipo:T.asfalto});
    if(N)o.chao(X(vx-MEIA-.2),W(-4),X(vx+MEIA+.2),W(RUA0-.2),0,{cor:ASFALTO,tipo:T.asfalto});
    if(S)o.chao(X(vx-MEIA-.2),W(RUA1+.2),X(vx+MEIA+.2),W(FUNDO+1),0,{cor:ASFALTO,tipo:T.asfalto});
  });
  // onde a escada do metrô desce, o chão é montado em volta do vão
  const V=vaoDa(def),emVolta=(x0,z0,x1,z1,fn)=>{if(!V||x1<=V.x0||x0>=V.x1||z1<=V.z0||z0>=V.z1)return fn(x0,z0,x1,z1,'abcd');fn(x0,z0,x1,V.z0,'ab');fn(x0,V.z1,x1,z1,'cd');fn(x0,V.z0,V.x0,V.z1,'');fn(V.x1,V.z0,x1,V.z1,'')};
  const quadra=(x0,z0,x1,z1,cantos)=>emVolta(x0,z0,x1,z1,(a,b,e,f,k)=>pedaco(a,b,e,f,[...cantos].filter(q=>k.includes(q)),k==='abcd'?.6:0));
  const pedaco=(x0,z0,x1,z1,cantos,linha)=>{// calçada com o canto da esquina arredondado
    const R=1.7,p=[];const canto=(cx,cz,sx,sz,r)=>{if(!r){p.push([X(cx),W(cz)]);return}for(let i=0;i<=5;i++){const g=i/5*Math.PI/2,a=sx*sz>0?g:Math.PI/2-g;p.push([X(cx-sx*R+sx*R*Math.cos(a)),W(cz-sz*R+sz*R*Math.sin(a))])}};
    canto(x0,z0,-1,-1,cantos.includes('a'));canto(x1,z0,1,-1,cantos.includes('b'));canto(x1,z1,1,1,cantos.includes('c'));canto(x0,z1,-1,1,cantos.includes('d'));
    const q=p;o.parte({},()=>{o.prisma(q,0,CALCADA,{cor:GUIA,tipo:T.fosco,linha,topo:{cor:P.calcada??PEDRA,tipo:T.calcada,linha:0}})});
  };
  if(N){quadra(-1,-4,vx-MEIA,RUA0,'c');quadra(vx+MEIA,-4,LARGO+1,RUA0,'d')}else quadra(-1,-4,LARGO+1,RUA0,'');
  const FS=def.areia??FUNDO+1;if(S){quadra(-1,RUA1,vx-MEIA,FS,'b');quadra(vx+MEIA,RUA1,LARGO+1,FS,'a')}else quadra(-1,RUA1,LARGO+1,FS,'');
  // guia clara e linha de luz na beira da calçada
  const beira=(x0,z0,x1,z1)=>{const h=x1-x0>z1-z0;o.caixa(X((x0+x1)/2),.0,W((z0+z1)/2),h?x1-x0:.20,CALCADA+.012,h?.20:z1-z0,{cor:GUIA,linha:.5})};
  const luzGuia=(x0,z0,x1,z1,cor)=>{const h=x1-x0>z1-z0;o.caixa(X((x0+x1)/2),.004,W((z0+z1)/2),h?x1-x0:.05,.03,h?.05:z1-z0,{cor,tipo:T.neon,b:.5,linha:0})};
  const trechosH=(z,corta)=>corta?[[-1,vx-MEIA-1.7],[vx+MEIA+1.7,LARGO+1]]:[[-1,LARGO+1]];
  o.parte({semSombra:true},()=>{
    for(const [a,b] of trechosH(0,N)){beira(a,RUA0-.20,b,RUA0);luzGuia(a,RUA0+.01,b,RUA0+.06,P.guia??AZUL)}
    for(const [a,b] of trechosH(0,S)){beira(a,RUA1,b,RUA1+.20);luzGuia(a,RUA1-.06,b,RUA1-.01,P.guia??AZUL)}
    for(const [v,a,b] of [[N,-4,RUA0-1.7],[S,RUA1+1.7,FUNDO+1]])if(v)for(const s of [-1,1]){beira(vx+s*(MEIA+.10)-.10,a,vx+s*(MEIA+.10)+.10,b);luzGuia(vx+s*(MEIA-.03)-.025,a,vx+s*(MEIA-.03)+.025,b,P.guia??AZUL)}
  });
  // ---- pintura da rua
  const tinta=(x0,z0,x1,z1,cor=[.90,.88,.96])=>o.chao(X(x0),W(z0),X(x1),W(z1),.012,{cor,tipo:T.faixa});
  const cruz=N||S,passagens=[];
  if(cruz){passagens.push(['h',vx-LADO],['h',vx+LADO]);if(N)passagens.push(['v',15.8]);if(S)passagens.push(['v',26.4])}
  for(const q of def.faixas??[])passagens.push(['h',q]);
  const G=1.35;
  o.parte(naoSombra,()=>{
    const corta=passagens.filter(p=>p[0]==='h').map(p=>[p[1]-G-1.0,p[1]+G+1.0]);if(cruz)corta.push([vx-LADO,vx+LADO]);
    for(let x=0;x<LARGO;x+=3.2){if(!corta.some(([a,b])=>x+1.8>a&&x<b))tinta(x,MEIO-.07,x+1.8,MEIO+.07,[1,.84,.52])}
    if(cruz)for(const [v,a,b] of [[N,-3.7,13.2],[S,29,FUNDO+.5]])if(v)for(let z=a;z<b;z+=3.2)tinta(vx-.07,z,vx+.07,Math.min(b,z+1.8),[1,.84,.52]);
    for(const [e,k] of passagens){
      if(e==='h'){for(let z=RUA0+.30;z<RUA1-.3;z+=.92)tinta(k-G,z,k+G,z+.50);if(!cruz||k<vx)tinta(k-G-.75,MEIO+.15,k-G-.45,RUA1-.15);if(!cruz||k>vx)tinta(k+G+.45,RUA0+.15,k+G+.75,MEIO-.15)}
      else{for(let x=vx-MEIA+.30;x<vx+MEIA-.3;x+=.92)tinta(x,k-G,x+.50,k+G);if(k<MEIO)tinta(vx-MEIA+.15,k-G-.75,vx-.15,k-G-.45);else tinta(vx+.15,k+G+.45,vx+MEIA-.15,k+G+.75)}
    }
  });
  for(const [e,k] of passagens){const f=e==='h'?{x0:X(k-G),x1:X(k+G),z0:W(RUA0),z1:W(RUA1),a:[X(k),W(RUA0-.55)],b:[X(k),W(RUA1+.55)]}:{x0:X(vx-MEIA),x1:X(vx+MEIA),z0:W(k-G),z1:W(k+G),a:[X(vx-MEIA-.55),W(k)],b:[X(vx+MEIA+.55),W(k)]};
    c.faixas.push({...f,eixo:e,dentro:0,espera:0,folga:0});
    // pontos de luz no chão marcam a faixa de noite
    o.parte(naoSombra,()=>{for(const s of [-1,1])if(e==='h')o.chao(X(k+s*(G+.18))-.05,W(RUA0+.3),X(k+s*(G+.18))+.05,W(RUA1-.3),.014,{cor:[.62,.92,1],tipo:T.neon,b:.5});else o.chao(X(vx-MEIA+.3),W(k+s*(G+.18))-.05,X(vx+MEIA-.3),W(k+s*(G+.18))+.05,.014,{cor:[.62,.92,1],tipo:T.neon,b:.5})});c.luz((f.x0+f.x1)/2,(f.z0+f.z1)/2,4.2,[.55,.75,1],.35)}
  // ---- ferramentas de quem desenha a zona
  Z.reservar=(lado,a,b)=>c.reserva.push([lado,a,b]);
  Z.por=(t,x,z,g=0,op={})=>{
    const q=c.por(t,{x:X(x),z:W(z),y:op.y??CALCADA,g,...op});
    if(op.solto!==true){const r=raio[t],b=caixas[t];if(r)c.redondo(q.x,q.z,r*(op.sx??1),{escuro:r>.3?1:0});else if(b){const v=Math.abs(Math.sin(g))>.7;c.bloco(q.x,q.z,(v?b[1]:b[0])*(op.sx??1),(v?b[0]:b[1])*(op.sx??1),{escuro:.7})}}
    if(COBRE[t]||ehArvore(t)){q.some=0;q.cobre=COBRE[t]??COBRE.arvore;c.arvores.push(q)}
    if(t==='poste')c.luz(q.x+Math.sin(g)*1.0,q.z+Math.cos(g)*1.0,5.6,op.luz??QUENTE,.95);if(t==='posteParque')c.luz(q.x,q.z,4.6,op.luz??[1,.84,.60],.85);
    if(t==='holograma')c.luz(q.x,q.z,5,[.55,.55,1],.9);if(t==='cuboByte')c.luz(q.x,q.z,3.6,[.36,.90,.95],.5);if(t==='maquina')c.luz(q.x,q.z+.9,2.4,[.72,.80,1],.8);if(t==='totem')c.luz(q.x,q.z+.7,1.8,AZUL,.7);if(t==='canteiro')c.luz(q.x,q.z+.5,1.5,NEON,.4);if(t==='fonte')c.luz(q.x,q.z,5,AZUL,.7);if(t==='balizador')c.luz(q.x,q.z,1.2,AZUL,.4);if(t==='carrinho')c.luz(q.x,q.z+.8,2.8,QUENTE,.9);
    if(t==='banco'){const s=Math.sin(g),k=Math.cos(g);for(const e of [-.42,.42])c.assentos.push({x:q.x+k*e+s*.02,z:q.z-s*e+k*.02,g,y:.39,banco:q});c.toque(q.x+s*.5,q.z+k*.5,.85,'Sentar','sentar',{lugar:{x:q.x+k*.0+s*.02,z:q.z+k*.02,g,y:.39,fundo:.0},icone:'senta',quando:()=>!q.cheio});Z.no(x+s*1.15,z+k*1.15,{passeio:true});}
    if(t==='mesaCafe')Z.no(x,z+1.5,{passeio:true});if(t==='mesaCafe')for(const s of [-1,1])c.assentos.push({x:q.x+Math.cos(g)*s*.80,z:q.z-Math.sin(g)*s*.80,g:g-s*Math.PI/2,y:.39,cafe:true});
    return q;
  };
  Z.grama=(x0,z0,x1,z1,op={})=>o.parte({semSombra:true},()=>{const cor=op.cor??P.grama??VERDE;o.caixa(X((x0+x1)/2),.05,W((z0+z1)/2),x1-x0+.24,.13,z1-z0+.24,{cor:GUIA,linha:.7,ch:.02});o.chao(X(x0),W(z0),X(x1),W(z1),.186,{cor,tipo:T.grama})
    ;const r=sorte(Math.floor(x0*7+z0*3)+1),n=Math.floor((x1-x0)*(z1-z0)*(op.mato??.10));for(let i=0;i<n;i++)c.por(r()<.22?'flores':'capim',{x:X(x0+.6+(x1-x0-1.2)*r()),z:W(z0+.5+(z1-z0-1)*r()),y:.18,g:(r()-.5),sx:.9+.5*r()})});
  Z.piso=(x0,z0,x1,z1,cor,tipo=T.piso,x=8)=>o.parte(naoSombra,()=>emVolta(x0,z0,x1,z1,(a,b,e,f)=>o.chao(X(a),W(b),X(e),W(f),CALCADA+.008,{cor,tipo,x,b:.3})));
  Z.caminho=(pts,l,cor=[.74,.70,.80])=>{// trilha curva no meio da grama
    const e=[],d=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],g=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/g,nz=(b[0]-a[0])/g;e.push([X(p[0]+nx*l/2),W(p[1]+nz*l/2)]);d.push([X(p[0]-nx*l/2),W(p[1]-nz*l/2)])});
    o.parte(naoSombra,()=>{for(let i=1;i<pts.length;i++){const q=[e[i-1],e[i],d[i],d[i-1]].map(p=>[p[0],.200,p[1]]);o.facetas([{p:q,uv:q.map(p=>[p[0],p[2]])}],{cor,tipo:T.calcada,linha:0})}})};
  Z.agua=(pts,op={})=>{const w=pts.map(p=>[X(p[0]),W(p[1])]);o.parte({semSombra:true},()=>{const cx=w.reduce((s,p)=>s+p[0],0)/w.length,cz=w.reduce((s,p)=>s+p[1],0)/w.length;o.prisma(w.map(p=>[cx+(p[0]-cx)*1.06+Math.sign(p[0]-cx)*.12,cz+(p[1]-cz)*1.08+Math.sign(p[1]-cz)*.12]),.10,.16,{cor:op.borda??GUIA,tipo:T.fosco});o.prisma(w,.255,.02,{cor:op.cor??[.34,.66,.92],tipo:T.agua,linha:0})});
    // colisão por fatias
    const z0=Math.min(...w.map(p=>p[1])),z1=Math.max(...w.map(p=>p[1]));for(let z=z0;z<z1;z+=.8){const zz=z+.4,xs=[];w.forEach((a,i)=>{const b=w[(i+1)%w.length];if((a[1]>zz)!==(b[1]>zz))xs.push(a[0]+(zz-a[1])/(b[1]-a[1])*(b[0]-a[0]))});if(xs.length>1){const a=Math.min(...xs),b=Math.max(...xs);c.bloco((a+b)/2,zz,b-a,.8,{escuro:0})}}
    c.luz((Math.min(...w.map(p=>p[0]))+Math.max(...w.map(p=>p[0])))/2,(z0+z1)/2,(z1-z0)*.9,[.40,.62,1],.5)};
  Z.fila=(t,x0,z0,x1,z1,op={})=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/2)),g=-Math.atan2(z1-z0,x1-x0),k=l/n/2;for(let i=0;i<n;i++)c.por(t,{x:X(x0+(x1-x0)*(i+.5)/n),z:W(z0+(z1-z0)*(i+.5)/n),y:CALCADA,g,sx:k,sy:1,sz:1,...op});c.bloco(X((x0+x1)/2),W((z0+z1)/2),Math.abs(x1-x0)+.12,Math.abs(z1-z0)+(t==='cerca'?.44:.14),{escuro:t==='cerca'?1:.3})};
  Z.predio=(x,w,p)=>{const q={x:X(x+w/2),z:W(p.zf??LOTE),w:w-.08,...p};if(p.lado!=='sul'&&!p.zf){const m=p.terreo==='entrada'?3.4:1.7;Z.reservar('n',x+w/2+(p.dx??0)-m,x+w/2+(p.dx??0)+m)};const r=erguer(o,c,q);
    if(p.terreo!=='garagem'&&p.terreo!=='entrada'){const n=Z.no(x+w/2+(p.dx??0),(p.zf??LOTE)+1.0,{porta:p.id??true});c.nos[n].abre=c.portas.at(-1)}return r};
  Z.no=(x,z,op={})=>{c.nos.push({x:X(x),z:W(z),liga:[],...op});return c.nos.length-1};
  Z.gente=(x,z,op)=>{const q={x:X(x),z:W(z),g:0,...op};c.gentes.push(q);return q};
  Z.conversa=(x,z,g=0,a={},b={})=>{const par={x:X(x),z:W(z),t:2,vez:0},s=Math.sin(g)*.46,k=Math.cos(g)*.46;Z.gente(x-k,z+s,{faz:'conversa',par,lado:0,g:Math.PI/2+g,...a});Z.gente(x+k,z-s,{faz:'conversa',par,lado:1,g:-Math.PI/2+g,...b});c.redondo(X(x),W(z),.12,{escuro:0})};
  Z.luz=(x,z,...r)=>c.luz(X(x),W(z),...r);Z.bloco=(x,z,...r)=>c.bloco(X(x),W(z),...r);Z.toque=(x,z,...r)=>c.toque(X(x),W(z),...r);
  // ---- desenho próprio da zona
  def.monta(Z);
  // ---- calçadas da rua: postes, árvores e lixeiras entre portas e faixas
  const R=sorte(def.col*31+def.lin*7+def.cidade*101),arv=def.arvores??P.arvores,cheio=(l,x,f=.9)=>c.reserva.some(([q,a,b])=>q===l&&x>a-f&&x<b+f)||passagens.some(([e,k])=>e==='h'&&Math.abs(x-k)<G+1.1)||(l==='n'?N:S)&&Math.abs(x-vx)<MEIA+3.6;
  for(const [l,z,g] of [['n',RUA0-.62,0],['s',RUA1+.62,Math.PI]]){let k=0;for(let x=2.4;x<LARGO-1.5;x+=4){if(cheio(l,x))continue;const m=k++%3;if(m===0)Z.por('poste',x,z,g);else if(m===1)Z.por(arv[Math.floor(R()*arv.length)],x,z+(l==='n'?-.05:.05),R()*6,{sx:.82,sy:.86+.12*R()});else{const q=R();if(q<.35)Z.por('lixeira',x,z,0);else if(q<.6)Z.por('hidrante',x,z);else if(q<.8)Z.por('canteiro',x,z,0,{sx:.8});else Z.por('totem',x,z,0)}}
    for(let x=9;x<LARGO;x+=19)c.por('bueiro',{x:X(x),z:W(l==='n'?RUA0+.7:RUA1-.7),y:.006,g:R()*3})}
  for(const [v,za,zb] of [[N,3,13],[S,31,42]])if(v)for(const s of [-1,1]){let k=0;for(let z=za+(s>0?1.5:0);z<zb;z+=4.6)if(!c.reserva.some(([q,a,b])=>q===(s>0?'l':'o')&&z>a&&z<b)){if(k++%2)Z.por(arv[Math.floor(R()*arv.length)],vx+s*(MEIA+.62),z,R()*6,{sx:.8,sy:.85});else Z.por('poste',vx+s*(MEIA+.62),z,-s*Math.PI/2)}}
  // ---- bordas: onde não há zona vizinha a cidade termina em grade, água ou pórtico
  const fim=.35;
  if(!viz.o)bordaRua(Z,'o',fim);if(!viz.l)bordaRua(Z,'l',fim);
  if(!viz.n)c.bloco(ox+LARGO/2,oz-.5,LARGO+4,1,{escuro:0});if(!viz.s)c.bloco(ox+LARGO/2,oz+FUNDO+.3,LARGO+4,1,{escuro:0});
  // ---- caminhos de quem anda a pé
  for(const [z,l] of [[15.7,'n'],[26.9,'s']]){for(let x=3;x<LARGO;x+=6.5)if(!((l==='n'?N:S)&&Math.abs(x-vx)<MEIA+1.2))Z.no(x,z);for(const [x,v] of [[-1.6,'o'],[LARGO+1.6,'l']])Z.no(x,z,{fora:v})}
  if(cruz)for(const s of [-1,1]){for(const z of [15.7,26.9])Z.no(vx+s*LADO,z);if(N){Z.no(vx+s*(LADO+.2),8);Z.no(vx+s*(LADO+.2),-1.6,{fora:'n'})}if(S){Z.no(vx+s*(LADO+.2),32);Z.no(vx+s*(LADO+.2),38);Z.no(vx+s*(LADO+.2),FUNDO+1.6,{fora:'s'})}}
  for(const f of c.faixas){f.na=c.nos.push({x:f.a[0],z:f.a[1],liga:[]})-1;f.nb=c.nos.push({x:f.b[0],z:f.b[1],liga:[]})-1}
  c.transito=transito(c,{MEIO,MEIA,RUA0,RUA1,vx,N,S,ox,oz,def});
  return c;
}
// Fim da cidade a pé: a pista passa por um pórtico de luz e a calçada fecha com grade.
function bordaRua(Z,lado,f){
  const {c,o,X,W}=Z,s=lado==='o'?1:-1,x=lado==='o'?1.4:LARGO-1.4;
  o.parte({some:0,casa:0},()=>{for(const z of [RUA0-.5,RUA1+.5])o.caixa(X(x),CALCADA,W(z),.42,4.3,.42,{cor:[.17,.15,.25],tipo:T.metal,ch:.04});o.caixa(X(x),4.3,W(MEIO),.5,.55,RUA1-RUA0+1.4,{cor:[.17,.15,.25],tipo:T.metal,ch:.05,sem:''});o.caixa(X(x),4.28,W(MEIO),.12,.04,RUA1-RUA0+1,{cor:[1,.72,.40],tipo:T.neon,b:.8,sem:''});for(const z of [RUA0-.5,RUA1+.5])o.caixa(X(x)+s*.22,.5,W(z),.03,3.4,.08,{cor:[1,.72,.40],tipo:T.neon,b:.7,sem:''})});
  for(const z of [RUA0-.5,RUA1+.5])c.bloco(X(x),W(z),.5,.5);
  if(!Z.def.semGrade?.includes(lado+'n'))Z.fila('grade',x,LOTE+.1,x,RUA0-.8);if(!Z.def.semGrade?.includes(lado+'s'))Z.fila('grade',x,RUA1+.8,x,FUNDO-.2);
  const b=c.bloco(X(x)-s*.2,W(MEIO),.3,RUA1-RUA0+.6,{escuro:0});b.aviso='A pista segue para fora da cidade. A pé, melhor não.';c.fimDaRua=[...(c.fimDaRua??[]),{x:X(x),s}];
}
// Junta as zonas de uma cidade e diz quem é vizinho de quem.
export function mapaDaCidade(cidade,nome,cores,zonas,extra={}){
  const m={cidade,nome,cores,zonas,...extra},em=(a,b)=>zonas.find(z=>z.col===a&&z.lin===b);for(const z of zonas)z.cidade=cidade;
  m.vizinhos=z=>({o:em(z.col-1,z.lin),l:em(z.col+1,z.lin),n:em(z.col,z.lin-1),s:em(z.col,z.lin+1)});
  m.fazer=()=>Object.fromEntries(zonas.map(z=>[z.id,()=>zona(z,m)]));return m;
}
