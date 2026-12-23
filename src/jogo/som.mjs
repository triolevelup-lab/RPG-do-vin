// Todo o som é feito na hora, com osciladores e ruído: não existe arquivo de áudio.
import {sonsDeLuta,musicaDeLuta,tocaLuta} from './somLuta.mjs';
export function som(){
  let c=null,geral,musica,efeitos,ruido,ambiente=null,pista=null,volM=.55,volE=.8,modo='';
  const ligar=()=>{
    if(c){if(c.state==='suspended')c.resume();return true}
    const A=globalThis.AudioContext??globalThis.webkitAudioContext;if(!A)return false;
    c=new A();geral=c.createDynamicsCompressor();geral.connect(c.destination);musica=c.createGain();efeitos=c.createGain();musica.gain.value=volM;efeitos.gain.value=volE;musica.connect(geral);efeitos.connect(geral);
    const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);let u=0;for(let i=0;i<d.length;i++){u=u*.97+(Math.random()*2-1)*.03;d[i]=(Math.random()*2-1)*.35+u*4}ruido=b;if(modo){const m=modo;modo='';clima(m)}return true;
  };
  const nota=(f,t,dur,vol,tipo='sine',para=efeitos,ataque=.01)=>{const o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+ataque);g.gain.exponentialRampToValueAtTime(.0004,t+dur);o.connect(g);g.connect(para);o.start(t);o.stop(t+dur+.05);return o};
  const chiado=(t,dur,vol,freq,q=1,tipo='bandpass')=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=ruido;s.loop=true;f.type=tipo;f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0004,t+dur);s.connect(f);f.connect(g);g.connect(efeitos);s.start(t,Math.random());s.stop(t+dur+.05);return f};
  const E={
    clique(t){nota(880,t,.07,.10,'triangle');nota(1320,t+.03,.08,.06)},
    volta(t){nota(660,t,.07,.09,'triangle');nota(440,t+.04,.09,.06)},
    passo(t){chiado(t,.07,.10,700+Math.random()*300,.8)},passoMadeira(t){chiado(t,.06,.09,420+Math.random()*120,1.4);nota(130,t,.05,.05)},passoMacio(t){chiado(t,.09,.05,300,.7)},
    louca(t){nota(2350,t,.16,.05,'triangle');nota(3140,t+.035,.12,.03)},
    gole(t){const o=nota(210,t,.12,.07,'sine');o.frequency.exponentialRampToValueAtTime(420,t+.09);chiado(t,.09,.03,900,1.4)},
    pulo(t){const o=nota(330,t,.20,.10,'triangle');o.frequency.exponentialRampToValueAtTime(760,t+.13);chiado(t,.12,.05,2400,.7)},
    pulo8(t){const o=nota(262,t,.16,.06,'square');o.frequency.exponentialRampToValueAtTime(620,t+.12)},
    mola(t){const o=nota(180,t,.30,.09,'square');o.frequency.exponentialRampToValueAtTime(980,t+.24)},
    vitoria(t){[523,659,784,1047,784,1047,1319].forEach((f,i)=>nota(f,t+[0,.1,.2,.3,.45,.55,.65][i],i===6?.8:.16,.06,'square'))},
    cadeira(t){const f=chiado(t,.9,.11,520,2.4);f.frequency.linearRampToValueAtTime(980,t+.7);nota(140,t+.02,.16,.05,'triangle')},
    sentou(t){chiado(t,.16,.14,300,.8);nota(118,t,.12,.08,'sine')},
    tecla(t){chiado(t,.03,.10,2600+Math.random()*1500,1.6);nota(260+Math.random()*90,t,.03,.025,'triangle')},
    pouso(t){chiado(t,.10,.13,380,.9);const o=nota(190,t,.10,.09,'sine');o.frequency.exponentialRampToValueAtTime(90,t+.09)},
    fala(t){nota(420+Math.random()*120,t,.045,.035,'triangle')},
    porta(t){const f=chiado(t,.34,.16,900,1.2);f.frequency.linearRampToValueAtTime(2400,t+.28);nota(220,t+.28,.10,.07,'triangle')},
    roupa(t){chiado(t,.22,.12,2600,.6);chiado(t+.12,.22,.10,1900,.6)},
    achado(t){[659,784,988,1319].forEach((f,i)=>nota(f,t+i*.07,.30,.07,'triangle'))},
    sino(t){nota(988,t,.7,.09);nota(1319,t+.16,.9,.08)},
    elevador(t){nota(1047,t,.5,.09);nota(784,t+.22,.7,.09)},
    motor(t){const o=nota(70,t,1.5,.12,'sawtooth',efeitos,.2);o.frequency.linearRampToValueAtTime(120,t+1.2);chiado(t,1.4,.10,500,.5)},
    partida(t){const o=nota(48,t,.9,.16,'sawtooth',efeitos,.05);o.frequency.linearRampToValueAtTime(150,t+.30);o.frequency.linearRampToValueAtTime(82,t+.8);chiado(t,.5,.10,700,.6);nota(988,t+.10,.18,.03,'triangle')},
    desliga(t){const o=nota(96,t,.6,.12,'sawtooth',efeitos,.02);o.frequency.linearRampToValueAtTime(34,t+.5)},
    catraca(t){nota(1568,t,.10,.05,'triangle');nota(2093,t+.08,.20,.055,'triangle');chiado(t+.10,.22,.05,1500,1)},
    portaTrem(t){[1047,1319,1568].forEach((f,i)=>nota(f,t+i*.16,.6,.055,'sine',efeitos,.02));const f=chiado(t+.35,1.0,.09,1800,.7);f.frequency.linearRampToValueAtTime(500,t+1.2)},
    // o trem magnético: um sopro que cresce e baixa, com um zumbido por baixo
    tremChega(t){sopro(t,8.6,.30,.62,240,980)},tremParte(t){sopro(t,7.5,.24,.30,300,1100)},
    batida(t){chiado(t,.16,.20,260,.8);nota(88,t,.14,.12,'triangle')},
    freio(t){const f=chiado(t,.8,.14,3000,2);f.frequency.linearRampToValueAtTime(700,t+.7)},
    buzina(t){nota(392,t,.22,.06,'square');nota(494,t,.22,.05,'square')},
    agua(t){chiado(t,1.6,.14,1800,.4);chiado(t+.1,1.4,.08,4200,.5)},tv(t){chiado(t,.10,.12,5000,.5);nota(180,t+.05,.2,.05,'sawtooth')},cafe(t){chiado(t,1.3,.09,3200,.8);nota(90,t,1.2,.05,'sawtooth')},
    lamina(t){[2093,2637,3520].forEach((f,i)=>nota(f,t+i*.02,.5-.1*i,.045));chiado(t,.25,.08,6000,1)},gato(t){const o=nota(620,t,.35,.07,'triangle');o.frequency.linearRampToValueAtTime(880,t+.12);o.frequency.linearRampToValueAtTime(520,t+.34)},
    despertar(t){[523,659,784,1047,784,1047].forEach((f,i)=>nota(f,t+i*.16,.5,.05,'sine',efeitos,.02))}
  };
  const mesa={ctx:()=>c,nota,chiado,saida:()=>efeitos,ruido:()=>ruido};Object.assign(E,sonsDeLuta(mesa));
  function sopro(t,dura,vol,pico,f0,f1){
    const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),o=c.createOscillator(),q=c.createGain(),m=t+dura*pico;s.buffer=ruido;s.loop=true;f.type='bandpass';f.Q.value=.7;
    f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,m);f.frequency.exponentialRampToValueAtTime(f0,t+dura);g.gain.setValueAtTime(.0004,t);g.gain.exponentialRampToValueAtTime(vol,m);g.gain.exponentialRampToValueAtTime(.0004,t+dura);
    o.type='triangle';o.frequency.setValueAtTime(62,t);o.frequency.linearRampToValueAtTime(148,m);o.frequency.linearRampToValueAtTime(58,t+dura);q.gain.value=.30;s.connect(f);f.connect(g);o.connect(q);q.connect(g);g.connect(efeitos);s.start(t,Math.random());o.start(t);s.stop(t+dura+.1);o.stop(t+dura+.1);
  }
  // Motor contínuo da moto: dois osciladores e um filtro que abre com a velocidade.
  let mt=null;
  function motor(ligada,v=0,gas=0){
    if(!c||c.state!=='running')return;const t=c.currentTime;
    if(!ligada){if(mt){const m=mt;mt=null;m.g.gain.cancelScheduledValues(t);m.g.gain.setTargetAtTime(0,t,.12);setTimeout(()=>{for(const o of m.o)o.stop()},700)}return}
    if(!mt){const g=c.createGain(),f=c.createBiquadFilter(),a=c.createOscillator(),b=c.createOscillator(),q=c.createGain();f.type='lowpass';f.frequency.value=260;f.Q.value=2.2;a.type='sawtooth';b.type='triangle';q.gain.value=.5;a.connect(f);b.connect(q);q.connect(f);f.connect(g);g.gain.value=0;g.connect(efeitos);a.start();b.start();mt={g,f,o:[a,b]}}
    const r=46+92*v+10*gas;mt.o[0].frequency.setTargetAtTime(r,t,.09);mt.o[1].frequency.setTargetAtTime(r*2.01,t,.09);mt.f.frequency.setTargetAtTime(240+900*v+160*gas,t,.1);mt.g.gain.setTargetAtTime(.034+.034*v+.014*gas,t,.08);
  }
  function tocar(n){if(c&&c.state==='running'&&volE>0)E[n]?.(c.currentTime+.001)}
  // cada carta pega no jogo 2D soa um tom acima da anterior
  function carta(n){if(!c||c.state!=='running')return;const e=[0,2,4,7,9],f=392*2**((e[n%5]+12*Math.floor(n/5)*.5)/12),t=c.currentTime+.001;nota(f,t,.09,.07,'square');nota(f*1.5,t+.07,.22,.06,'square')}
  // Música: acordes longos e um arpejo leve, sorteado dentro da escala. Muda com o lugar e a hora.
  const temas={metro:{bpm:78,ac:[[233,277,349,415],[185,233,277,349],[207,262,311,392],[174,220,262,330]],arp:.62},jogo:{bpm:150,oito:true,ac:[[220,262,330,440],[175,220,262,349],[131,165,196,262],[196,247,294,392]],arp:1},casa:{bpm:62,ac:[[220,277,330,415],[185,233,277,349],[147,220,294,370],[165,247,311,392]],arp:.45},cidade:{bpm:84,ac:[[196,247,294,370],[165,247,294,392],[131,196,262,330],[147,220,294,370]],arp:.75},noite:{bpm:74,ac:[[174,220,262,330],[146,220,262,349],[116,174,233,294],[131,196,262,311]],arp:.6},loja:{bpm:92,ac:[[220,277,330,440],[247,294,370,440],[196,247,294,370],[220,277,330,415]],arp:.9}};
  function clima(n){
    if(n===modo)return;modo=n;if(!c)return;
    clearInterval(pista);if(ambiente){const a=ambiente;a.g.gain.linearRampToValueAtTime(0,c.currentTime+.8);setTimeout(()=>a.s.stop(),1000);ambiente=null}
    if(musicaDeLuta[n]){pista=tocaLuta({...mesa,musica},musicaDeLuta[n]);return}const t=temas[n];if(!t)return;
    const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=ruido;s.loop=true;f.type='lowpass';f.frequency.value=n==='cidade'?520:n==='noite'?380:160;g.gain.value=0;g.gain.linearRampToValueAtTime(n==='cidade'?.10:n==='noite'?.07:.02,c.currentTime+1.5);s.connect(f);f.connect(g);g.connect(efeitos);s.start();ambiente={s,g};
    const passo=60/t.bpm/2;let prox=c.currentTime+.2,i=0;
    // música do jogo 2D: baixo, melodia e chimbal de videogame antigo
    if(t.oito){const M=[0,2,3,2,1,2,3,3,2,1,0,1,2,3,2,1];pista=setInterval(()=>{while(prox<c.currentTime+.4){const b=i%16,a=t.ac[Math.floor(i/16)%4];
      if(b%4===0||b%8===6)nota(a[0]/2,prox,passo*1.7,.055,'triangle',musica,.004);if(b%2===0||b%8===7)nota(a[M[(b+Math.floor(i/64)*3)%16]]*2,prox,passo*.9,.018,'square',musica,.004);if(b%4===2){const q=c.createBufferSource(),e=c.createGain(),h=c.createBiquadFilter();q.buffer=ruido;h.type='highpass';h.frequency.value=5000;e.gain.setValueAtTime(.05,prox);e.gain.exponentialRampToValueAtTime(.0003,prox+.05);q.connect(h);h.connect(e);e.connect(musica);q.start(prox,Math.random());q.stop(prox+.07)}
      prox+=passo;i++}},120);return}
    pista=setInterval(()=>{while(prox<c.currentTime+.5){const b=i%16,a=t.ac[Math.floor(i/16)%t.ac.length];
      if(b===0){a.forEach((q,j)=>nota(q/(j?1:2),prox,passo*17,.040,'sine',musica,passo*3));nota(a[0]/2,prox,passo*8,.05,'triangle',musica,.05)}
      if(b===8)nota(a[0]/2,prox,passo*7,.035,'triangle',musica,.05);
      if(Math.random()<t.arp*(b%2?.45:.8))nota(a[Math.floor(Math.random()*4)]*2,prox,.7,.022,'triangle',musica,.01);
      if(n!=='casa'&&b%4===2){const q=c.createBufferSource(),h=c.createBiquadFilter(),e=c.createGain();q.buffer=ruido;h.type='highpass';h.frequency.value=7000;e.gain.setValueAtTime(.020,prox);e.gain.exponentialRampToValueAtTime(.0003,prox+.06);q.connect(h);h.connect(e);e.connect(musica);q.start(prox,Math.random());q.stop(prox+.08)}
      prox+=passo;i++}},180);
  }
  return {ligar,tocar,carta,clima,motor,volume(m,e){volM=m;volE=e;if(c){musica.gain.value=m;efeitos.gain.value=e}},pausar(v){if(c)v?c.suspend():c.resume()},get volM(){return volM},get volE(){return volE}};
}
