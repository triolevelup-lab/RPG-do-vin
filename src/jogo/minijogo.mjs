// Cartas no Ar: o jogo 2D que a Rachel joga no trabalho. Tudo em pixel art, com a boneca
// tirada do próprio modelo 3D (então ela usa a roupa que estiver vestindo).
// Pegue as 20 cartas que estão voando. Cair não faz perder: ela volta para o último chão.
const TIJOLO=16,TOTAL=20;// lado do bloco, em pixels do jogo, e quantas cartas
const limita=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---- fase, em blocos: chão [de,até,altura], plataformas [x,altura,largura,anda] e molas [x,altura]
const CHAO=[[0,20,2],[23,38,2],[38,46,3],[49,62,2],[66,78,2],[78,84,4],[88,104,2],[108,122,3],[126,150,2]];
const PLATA=[[9,4.6,4],[15,7,4],[27,5,4],[33,7.4,4],[46.6,5,2],[53,5.4,5],[62.6,3.6,2.6,1.2],[71,5.4,4],[84.4,6.2,3],[92,5,4],[97,7.6,5],[104.6,4.6,2.6,1],[112,6,4],[122.6,5,2.8,1.1],[131,4.8,4],[137,7.2,4]];
const MOLA=[[58,2],[101,2]];
// cartas [x,altura,jeito de voar]: 0 paira, 1 vai e vem, 2 faz um oito, 3 sobe e desce
const CARTAS=[[6,3.4,0],[11,6.2,0],[17,8.7,1],[21.5,5.2,3],[29,6.6,0],[35,9,2],[42,4.6,1],[47.5,6.6,0],[55.5,7,1],[58.5,8.8,0],[64,6.4,3],[73,7,2],[81,5.6,0],[86,8,1],[94,6.6,0],[99.5,9.4,2],[106,6.6,3],[114,7.8,0],[124,7.4,1],[139,9,2]];
const FIM=150*TIJOLO,NAIPES=['#ff8ad8','#7ad8ff','#ffd76a','#b886ff','#7af0c0'];
const cria=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const acaso=s=>()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return ((s^s>>>14)>>>0)/4294967296};

// Fotos do modelo viram bonequinha de pixels: tira o fundo, junta os pontos, limita as cores e contorna.
export function pixelar(fotos,bloco,cores=26){
  const quadros=fotos.map(f=>{const w=f.width/bloco|0,h=f.height/bloco|0,d=f.getContext('2d').getImageData(0,0,f.width,f.height).data,sai=new Float32Array(w*h*4),b=[d[0],d[1],d[2]];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0,r=0,g=0,a=0;for(let j=0;j<bloco;j++)for(let i=0;i<bloco;i++){const o=((y*bloco+j)*f.width+x*bloco+i)*4,e=Math.abs(d[o]-b[0])+Math.abs(d[o+1]-b[1])+Math.abs(d[o+2]-b[2]);if(e<40)continue;n++;r+=d[o];g+=d[o+1];a+=d[o+2]}
      const o=(y*w+x)*4;if(n>bloco*bloco*.46){sai[o]=r/n;sai[o+1]=g/n;sai[o+2]=a/n;sai[o+3]=1}}
    return {w,h,d:sai}});
  // paleta: grupos de cor parecida entre todos os quadros
  const am=[];for(const q of quadros)for(let i=0;i<q.d.length;i+=4)if(q.d[i+3])am.push([q.d[i],q.d[i+1],q.d[i+2]]);am.sort((a,b)=>a[0]+a[1]*1.6+a[2]*.6-b[0]-b[1]*1.6-b[2]*.6);
  let pal=Array.from({length:cores},(_,i)=>am[Math.min(am.length-1,Math.floor((i+.5)*am.length/cores))].slice());
  const perto=(r,g,b)=>{let m=0,d0=1e9;for(let i=0;i<pal.length;i++){const p=pal[i],d=(p[0]-r)**2+1.5*(p[1]-g)**2+(p[2]-b)**2;if(d<d0){d0=d;m=i}}return m};
  for(let k=0;k<6;k++){const s=pal.map(()=>[0,0,0,0]);for(let i=0;i<am.length;i+=2){const c=am[i],q=s[perto(...c)];q[0]+=c[0];q[1]+=c[1];q[2]+=c[2];q[3]++}pal=pal.map((p,i)=>s[i][3]?s[i].slice(0,3).map(v=>v/s[i][3]):p)}
  return quadros.map(q=>{const c=cria(q.w+2,q.h+2),g=c.getContext('2d'),I=g.createImageData(q.w+2,q.h+2),D=I.data,cheio=(x,y)=>x>=0&&y>=0&&x<q.w&&y<q.h&&q.d[(y*q.w+x)*4+3]>0;
    for(let y=-1;y<=q.h;y++)for(let x=-1;x<=q.w;x++){const o=((y+1)*(q.w+2)+x+1)*4;if(cheio(x,y)){const i=(y*q.w+x)*4,p=pal[perto(q.d[i],q.d[i+1],q.d[i+2])];for(let k=0;k<3;k++)D[o+k]=limita((p[k]-14)*1.16+16,0,255);D[o+3]=255}else if(cheio(x-1,y)||cheio(x+1,y)||cheio(x,y-1)||cheio(x,y+1)){D[o]=164;D[o+1]=140;D[o+2]=246;D[o+3]=255}}
    g.putImageData(I,0,0);return c});
}
// ---- desenhos feitos uma vez só
function carta(cor,naipe){// três posições das asinhas
  return [0,1,2].map(f=>{const c=cria(34,24),g=c.getContext('2d'),R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
    const y=[2,8,13][f];for(const s of [0,1]){const X=(a,w)=>s?34-a-w:a;for(const [a,b,w,h] of [[3,0,7,2],[1,2,9,2],[3,4,7,2],[6,6,4,2]])R(X(a,w),y+(f===2?6-b:b),w,h,b<3?'#ffffff':'#cfd8ff')}
    R(10,2,14,20,'#1c1240');R(11,3,12,18,'#fdf8ff');R(12,4,10,16,cor);R(13,5,8,14,'#fdf8ff');
    const D=[['.X.X.','XXXXX','XXXXX','.XXX.','..X..'],['..X..','.XXX.','XXXXX','.XXX.','..X..'],['..X..','XXXXX','.XXX.','XX.XX','X...X'],['XXX.X','X.X.X','X.X.X','X.X.X','XXX.X'],['..X..','.XXX.','XXXXX','X.X.X','.XXX.']][naipe];
    D.forEach((l,j)=>[...l].forEach((v,i)=>{if(v==='X')R(14.5+i|0,9+j,1,1,cor);if(v==='X')R(14+i+(i>2?0:0),9+j,1,1,cor)}));R(14,6,2,2,cor);R(18,16,2,2,cor);return c});
}
function blocos(){// chão de circuito, com a borda acesa
  const c=cria(TIJOLO*4,TIJOLO),g=c.getContext('2d'),R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
  for(let i=0;i<4;i++){const x=i*16;R(x,0,16,16,'#2c2160');R(x,0,16,1,'#1a1240');R(x,0,1,16,'#1a1240');R(x+1,1,14,1,'#43358a');R(x+1,1,1,14,'#3a2d7a')}
  // 0 e 1: topo aceso; 2 e 3: miolo com trilhas
  for(const i of [0,1]){const x=i*16;R(x,0,16,3,'#8f7bff');R(x,0,16,1,'#d9ccff');R(x,3,16,2,'#5a45c0');R(x+3+i*5,5,2,4,'#5a45c0');R(x+11-i*3,5,2,2,'#5a45c0')}
  R(34,6,8,1,'#5b49ac');R(41,6,1,6,'#5b49ac');R(40,11,3,3,'#7ad8ff');R(51,4,1,8,'#4a3a98');R(51,11,7,1,'#4a3a98');R(57,9,3,3,'#ff8ad8');return c;
}
function cidade(w,h,semente,cores,janela,alto){// silhueta de prédios que se repete na horizontal
  const c=cria(w,h),g=c.getContext('2d'),r=acaso(semente);let x=0;
  while(x<w){const l=Math.min(w-x,14+(r()*26|0)),a=alto*(.42+.58*r())|0,y=h-a;g.fillStyle=cores[0];g.fillRect(x,y,l,a);g.fillStyle=cores[1];g.fillRect(x,y,l,2);g.fillRect(x,y,2,a);if(r()<.45){g.fillStyle=cores[0];g.fillRect(x+(l>>1),y-8,2,8);g.fillStyle='#ff8ad8';g.fillRect(x+(l>>1),y-9,2,2)}
    for(let j=y+5;j<h-4;j+=5)for(let i=x+4;i<x+l-3;i+=4)if(r()<.36){g.fillStyle=janela[r()*janela.length|0];g.fillRect(i,j,2,2)}x+=l}
  return c;
}
function ceu(w,h){const c=cria(w,h),g=c.getContext('2d'),K=['#120a3a','#1b1052','#2a176c','#432186','#6a2f9c','#a1489f','#e07aa8'],r=acaso(77);
  for(let y=0;y<h;y++){const k=(y/h)**1.2*(K.length-1),i=Math.min(K.length-2,k|0),f=k-i;for(let x=0;x<w;x+=2){g.fillStyle=(f*4|0)/4+((x/2+y)%2?.12:0)>.5?K[i+1]:K[i];g.fillRect(x,y,2,1)}}
  for(let i=0;i<w*h/900;i++){g.fillStyle=['#ffffff','#cdbcff','#9fd8ff'][r()*3|0];g.fillRect(r()*w|0,r()*h*.6|0,1,1)}
  // o planeta de anéis que a gente vê do parque
  const X=w*.74|0,Y=h*.24|0,R=22;for(let y=-R;y<=R;y++){const l=Math.sqrt(R*R-y*y)|0;g.fillStyle=y<-10?'#ffd0ec':y<2?'#f0a6e2':y<12?'#c17ae0':'#8a55c8';g.fillRect(X-l,Y+y,l*2,1)}for(let i=-38;i<=38;i++){const y=i*.22|0;if(Math.abs(i)>14||y>0){g.fillStyle='#ffe6b0';g.fillRect(X+i,Y+y,1,2)}}return c}

// abrir: {ui,som,quadros:{corre,parada,pula,cai,festa}} → promessa que termina com as 20 cartas
export function minijogo({ui,som,quadros}){
  return new Promise(ok=>{
    const tela=document.getElementById('mini'),cv=tela.querySelector('canvas'),g=cv.getContext('2d'),conta=tela.querySelector('.conta b'),dica=tela.querySelector('.dica'),fim=tela.querySelector('.fim');
    let W=0,H=0,base=0,fundo=null,longe=null,perto=null;const tijolos=blocos(),desenhos=NAIPES.map((c,i)=>carta(c,i));
    const medir=()=>{const w=innerWidth,h=innerHeight,k=Math.min(w/250,h/216);W=Math.ceil(w/k);H=Math.ceil(h/k);cv.width=W;cv.height=H;base=H-(W<H?Math.round(H*.27):26);g.imageSmoothingEnabled=false;fundo=ceu(W,H);longe=cidade(W+160,130,5,['#2b1a66','#3a2580'],['#6d55c8','#8f7bff'],118);perto=cidade(W+220,100,9,['#1a1048','#2a1c66'],['#ffd98a','#7ad8ff','#ff9ad8'],86)};
    addEventListener('resize',medir);medir();
    const T=TIJOLO,cartas=CARTAS.map(([x,y,j],i)=>({x:x*T,y:y*T,j,i,naipe:i%5,foi:false,px:0,py:0})),plata=PLATA.map(([x,y,w,a])=>({x:x*T,y:y*T,w:w*T,a:a??0,dx:0,x0:x*T})),faiscas=[];
    const eu={x:34,y:2*T,vx:0,vy:0,chao:true,lado:1,t:0,amassa:0,salvo:[34,2*T],pisca:0,sobre:null},en={e:false,d:false,p:false};let cam=0,tempo=0,pego=0,coiote=0,quer=0,acabou=0,antes=performance.now(),ligado=true,intro=2.6,mola=0;
    // ---- comandos: teclado e botões grandes na tela
    const tec={ArrowLeft:'e',KeyA:'e',ArrowRight:'d',KeyD:'d',ArrowUp:'p',KeyW:'p',Space:'p',KeyZ:'p',Enter:'p',KeyE:'p'};
    const aperta=(k,v)=>{if(k==='p'&&v&&!en.p)quer=.13;en[k]=v};
    const tecla=v=>e=>{const k=tec[e.code];if(!k)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;aperta(k,v)};const desce=tecla(true),sobe=tecla(false);addEventListener('keydown',desce,true);addEventListener('keyup',sobe,true);
    const dedos=new Map(),botoes=[...tela.querySelectorAll('[data-k]')];
    // o dedo pode escorregar de uma seta para a outra sem soltar
    const qual=e=>{for(const b of botoes){const r=b.getBoundingClientRect(),m=14;if(e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m)return b.dataset.k}return e.clientX>innerWidth*.5?'p':null};
    const ver=()=>{for(const k of ['e','d','p'])aperta(k,[...dedos.values()].includes(k));for(const b of botoes)b.classList.toggle('preso',en[b.dataset.k])};
    tela.onpointerdown=e=>{e.preventDefault();dedos.set(e.pointerId,qual(e));ver()};tela.onpointermove=e=>{if(dedos.has(e.pointerId)){const k=qual(e);if(k!==dedos.get(e.pointerId)&&!(k==='p'&&dedos.get(e.pointerId)!=='p')){dedos.set(e.pointerId,k);ver()}}};tela.onpointerup=tela.onpointercancel=e=>{dedos.delete(e.pointerId);ver()};
    const faisca=(x,y,n,cor,f=1)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random();faiscas.push({x,y,vx:Math.cos(a)*(30+50*Math.random())*f,vy:Math.sin(a)*(30+50*Math.random())*f+20,t:0,v:.4+.3*Math.random(),cor})}};
    const chaoEm=(x,y0)=>{let m=-99,s=null;for(const [a,b,h] of CHAO)if(x>a*T-5&&x<b*T+5&&h*T<=y0+7&&h*T>m){m=h*T;s=null}for(const p of plata)if(x>p.x-5&&x<p.x+p.w+5&&p.y<=y0+5&&p.y>m){m=p.y;s=p}return [m,s]};
    const parede=(x,y)=>CHAO.some(([a,b,h])=>x>a*T&&x<b*T&&y<h*T-6&&y>h*T-60);
    function passo(dt){
      tempo+=dt;intro=Math.max(0,intro-dt);mola=Math.max(0,mola-dt);
      for(const p of plata)if(p.a){const x=p.x0+Math.sin(tempo*p.a*1.1)*T*1.5;p.dx=x-p.x;p.x=x}
      const dir=acabou?0:(en.d?1:0)-(en.e?1:0),alvo=dir*118;eu.vx+=limita(alvo-eu.vx,-(eu.chao?900:560)*dt,(eu.chao?900:560)*dt);if(dir)eu.lado=dir;
      if(eu.sobre&&eu.chao)eu.x+=eu.sobre.dx;
      let nx=eu.x+eu.vx*dt;if(parede(nx+Math.sign(eu.vx)*7,eu.y)){nx=eu.x;eu.vx=0}eu.x=limita(nx,10,FIM-12);
      coiote=eu.chao?.09:coiote-dt;quer-=dt;
      if(quer>0&&coiote>0&&!acabou){eu.vy=292;eu.chao=false;eu.sobre=null;coiote=0;quer=0;eu.amassa=-.5;som.tocar('pulo8');faisca(eu.x,eu.y+2,4,'#cdbcff',.5)}
      if(!eu.chao){const y0=eu.y;eu.vy-=(eu.vy>0&&en.p?640:eu.vy>0?1250:820)*dt;eu.vy=Math.max(eu.vy,-330);eu.y+=eu.vy*dt;
        if(eu.vy<=0){const [m,s]=chaoEm(eu.x,y0);if(eu.y<=m){eu.y=m;eu.chao=true;eu.sobre=s;eu.amassa=.6;eu.vy=0;faisca(eu.x,eu.y+1,3,'#9f8ae8',.4);
          const k=MOLA.find(([a,h])=>Math.abs(a*T+8-eu.x)<14&&h*T===m);if(k){eu.vy=430;eu.chao=false;eu.sobre=null;mola=.3;eu.amassa=-.8;som.tocar('mola')}}}
      }else{const [m,s]=chaoEm(eu.x,eu.y);if(m<eu.y-8){eu.chao=false;eu.vy=0;eu.sobre=null}else{eu.y=m;eu.sobre=s;const a=CHAO.find(([a,b,h])=>h*T===m&&eu.x>a*T+16&&eu.x<b*T-16);if(a&&!s)eu.salvo=[eu.x,m];const k=MOLA.find(([a,h])=>Math.abs(a*T+8-eu.x)<9&&h*T===m);if(k&&Math.abs(eu.vx)<200){eu.vy=430;eu.chao=false;mola=.3;som.tocar('mola')}}}
      if(eu.y<-70){[eu.x,eu.y]=eu.salvo;eu.vx=eu.vy=0;eu.chao=true;eu.pisca=1.2;som.tocar('volta')}
      eu.pisca=Math.max(0,eu.pisca-dt);eu.amassa*=Math.exp(-dt*11);eu.t+=dt*(eu.chao&&Math.abs(eu.vx)>12?Math.abs(eu.vx)/118:1);
      for(const c of cartas){const t=tempo*1.5+c.i*1.7;c.px=c.x+[0,Math.sin(t)*22,Math.sin(t)*20,0][c.j];c.py=c.y+[Math.sin(t*1.4)*3,Math.sin(t*2)*4,Math.sin(t*2)*11,Math.sin(t)*17][c.j];
        if(!c.foi&&Math.abs(c.px-eu.x)<17&&Math.abs(c.py-(eu.y+22))<30){c.foi=true;pego++;conta.textContent=pego;conta.parentNode.classList.remove('pula');void conta.offsetWidth;conta.parentNode.classList.add('pula');som.carta(pego);faisca(c.px,c.py,12,NAIPES[c.naipe]);faisca(c.px,c.py,6,'#ffffff',.6);if(pego===TOTAL)acabou=.001}}
      for(let i=faiscas.length;i--;){const f=faiscas[i];f.t+=dt;if(f.t>f.v){faiscas.splice(i,1);continue}f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy-=160*dt}
      if(acabou){const a=acabou;acabou+=dt;if(a<.5&&acabou>=.5){som.tocar('vitoria');fim.hidden=false}if((acabou*6|0)!==(a*6|0)&&acabou<2.6)faisca(eu.x+(Math.random()-.5)*150,eu.y+40+Math.random()*70,9,NAIPES[Math.random()*5|0],1.2);if(acabou>3.3)sair()}
      // câmera olha um pouco adiante e não passa das pontas
      const alvoC=limita(eu.x-W*.42+eu.lado*W*.07,0,FIM-W);cam+=(alvoC-cam)*(1-Math.exp(-dt*5));
      dica.classList.toggle('some',tempo>6||pego>1);
    }
    const larga=(img,k,y)=>{const o=-((cam*k)%img.width);for(let x=o;x<W;x+=img.width)g.drawImage(img,Math.round(x),y)};
    function desenha(){
      const X=Math.round(cam),Y=y=>Math.round(base-y),TT=TIJOLO;g.drawImage(fundo,0,0);larga(longe,.12,Y(60)-70);larga(perto,.30,Y(20)-78);
      g.fillStyle='rgba(120,60,170,.30)';g.fillRect(0,Y(34),W,H);
      for(const [a,b,h] of CHAO){const x0=a*TT-X,x1=b*TT-X;if(x1<0||x0>W)continue;for(let i=a;i<b;i++){const x=i*TT-X;if(x<-TT||x>W)continue;g.drawImage(tijolos,(i%2)*TT,0,TT,TT,x,Y(h*TT),TT,TT);for(let y=Y(h*TT)+TT,j=1;y<H;y+=TT,j++)g.drawImage(tijolos,((i*3+j*5)%4<1?3:2)*TT,0,TT,TT,x,y,TT,TT)}g.fillStyle='#d9ccff';g.fillRect(x0,Y(h*TT),1,H);g.fillRect(x1-1,Y(h*TT),1,H)}
      for(const [a,h] of MOLA){const x=a*TT-X,b=mola>0?4:0;g.fillStyle='#1c1240';g.fillRect(x-1,Y(h*TT)-7-b,18,4);g.fillStyle='#ffd76a';g.fillRect(x,Y(h*TT)-6-b,16,2);g.fillStyle='#ff8ad8';for(let i=0;i<3;i++)g.fillRect(x+3+(i%2)*2,Y(h*TT)-4-b+i*(1+b/3),8,1)}
      for(const p of plata){const x=Math.round(p.x)-X,w=p.w|0;if(x>W||x+w<0)continue;g.fillStyle='#1c1240';g.fillRect(x-1,Y(p.y)-1,w+2,9);g.fillStyle='#4a3aa8';g.fillRect(x,Y(p.y),w,7);g.fillStyle=p.a?'#7af0c0':'#7ad8ff';g.fillRect(x,Y(p.y),w,2);g.fillStyle='#e6fbff';g.fillRect(x,Y(p.y),w,1);g.fillStyle='#6a58d0';for(let i=4;i<w-3;i+=8)g.fillRect(x+i,Y(p.y)+4,4,1);if(p.a){g.fillStyle='#7af0c0';for(const i of [4,w-8])g.fillRect(x+i,Y(p.y)+8+((tempo*12+i)%2|0),4,2)}}
      for(const c of cartas){if(c.foi)continue;const x=Math.round(c.px)-X,f=[0,1,2,1][(tempo*9+c.i|0)%4];if(x<-20||x>W+20)continue;g.drawImage(desenhos[c.naipe][f],x-17,Y(c.py)-12);if((tempo*3+c.i*2|0)%5===0){g.fillStyle='#ffffff';g.fillRect(x+9,Y(c.py)-11,1,3);g.fillRect(x+8,Y(c.py)-10,3,1)}}
      // a Rachel
      const corre=Math.abs(eu.vx)>12,Q=acabou>.4&&eu.chao?quadros.festa:!eu.chao?(eu.vy>20?quadros.pula:quadros.cai):corre?quadros.corre:quadros.parada,q=Q[(eu.t*(corre&&eu.chao?11:2.2)|0)%Q.length];
      if(!(eu.pisca>0&&(eu.pisca*14|0)%2)){const s=eu.amassa,w=Math.round(q.width*(1+.16*s)),h=Math.round(q.height*(1-.16*s)),pulo=acabou>.4&&eu.chao?Math.abs(Math.sin(tempo*8))*5:0;g.save();g.translate(Math.round(eu.x)-X,Y(eu.y)+2-pulo);if(eu.lado<0)g.scale(-1,1);g.drawImage(q,-(w>>1),-h,w,h);g.restore()}
      for(const f of faiscas){g.fillStyle=f.cor;const k=f.t<f.v*.5?2:1;g.fillRect(Math.round(f.x)-X,Y(f.y),k,k)}
      // setinha para a carta que ficou fora da tela
      if(!acabou&&intro<=0){let m=null,d0=1e9;for(const c of cartas)if(!c.foi){const d=Math.abs(c.px-eu.x)+(c.px<eu.x?120:0);if(d<d0){d0=d;m=c}}if(m){const x=m.px-X;if(x<-4||x>W+4){const s=x<0?1:-1,a=(x<0?5:W-6)+s*((tempo*3|0)%2),y=limita(Y(m.py),20,H-60);g.fillStyle='#1c1240';g.fillRect(a-3,y-6,8,13);g.fillStyle='#ffd76a';for(let i=0;i<4;i++)g.fillRect(a+(s>0?i-1:2-i),y-i,1,i*2+1)}}}
    }
    function quadro(t){if(!ligado)return;requestAnimationFrame(quadro);let dt=Math.min(.05,(t-antes)/1000);antes=t;if(document.hidden||!(dt>0))return;const n=Math.max(1,Math.ceil(dt/.017));for(let i=0;i<n;i++)passo(dt/n);desenha()}
    let saiu=false;async function sair(){if(saiu)return;saiu=true;tela.classList.add('some');await new Promise(r=>setTimeout(r,420));ligado=false;tela.hidden=true;removeEventListener('resize',medir);removeEventListener('keydown',desce,true);removeEventListener('keyup',sobe,true);tela.onpointerdown=tela.onpointermove=tela.onpointerup=tela.onpointercancel=null;ok(pego)}
    conta.textContent=0;fim.hidden=true;dica.classList.remove('some');tela.classList.remove('some');tela.hidden=false;tela.jogo={eu,en,cartas,passo,desenha,aperta,sair,get pego(){return pego},set ligado(v){ligado=v}};requestAnimationFrame(t=>{antes=t;quadro(t)});
  });
}
