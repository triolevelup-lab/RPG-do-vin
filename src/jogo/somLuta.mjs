// Os sons do combate e do plantão da tevê. Cada um é uma receita curta de osciladores e ruído, feita na hora.
// Crane soa quente e elétrico, Reika soa a vidro e ar, Kasumi é seca e precisa, corrompido é grave e rouco.
export function sonsDeLuta({ctx,nota,chiado,saida}){
  const acaso=Math.random;
  // um tom que escorrega de uma altura para outra
  const tom=(a,b,t,dur,vol,tipo='sine',ataque=.004)=>{const o=nota(a,t,dur,vol,tipo,undefined,ataque);o.frequency.exponentialRampToValueAtTime(b,t+dur*.8);return o};
  const varre=(t,dur,vol,a,b,q=1,tipo='bandpass')=>{const f=chiado(t,dur,vol,a,q,tipo);f.frequency.exponentialRampToValueAtTime(b,t+dur*.9);return f};
  const baque=(t,f,dur,vol)=>{const o=nota(f*2.3,t,dur,vol,'sine',undefined,.003);o.frequency.exponentialRampToValueAtTime(f,t+dur*.35)};
  // cresce até soltar: o fôlego antes do golpe
  const cresce=(t,dur,vol,a,b,tipo='sine')=>{const C=ctx(),o=C.createOscillator(),g=C.createGain();o.type=tipo;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);g.gain.setValueAtTime(.0004,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.92);g.gain.linearRampToValueAtTime(0,t+dur+.03);o.connect(g);g.connect(saida());o.start(t);o.stop(t+dur+.06)};
  // garganta de corrompido: duas serras quase iguais, abafadas e tremidas
  const rosno=(t,dur,vol,f,treme=27)=>{
    const C=ctx(),a=C.createOscillator(),b=C.createOscillator(),m=C.createOscillator(),mg=C.createGain(),am=C.createGain(),lp=C.createBiquadFilter(),g=C.createGain();
    for(const [o,k] of [[a,1.25],[b,1.31]]){o.type='sawtooth';o.frequency.setValueAtTime(f*k,t);o.frequency.exponentialRampToValueAtTime(f*.71,t+dur);o.connect(lp);o.start(t);o.stop(t+dur+.05)}
    m.type='triangle';m.frequency.value=treme;mg.gain.value=.45;am.gain.value=.55;m.connect(mg);mg.connect(am.gain);m.start(t);m.stop(t+dur+.05);
    lp.type='lowpass';lp.Q.value=5;lp.frequency.setValueAtTime(260,t);lp.frequency.linearRampToValueAtTime(880,t+dur*.28);lp.frequency.linearRampToValueAtTime(220,t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.16);g.gain.setValueAtTime(vol,t+dur*.45);g.gain.exponentialRampToValueAtTime(.0004,t+dur);lp.connect(am);am.connect(g);g.connect(saida());
  };
  const S={
    // ---- mão, pé e lâmina
    sopro(t){varre(t,.13,.24,620,1700,1.1)},corta(t){varre(t,.16,.28,1500,5200,1.3)},garra(t){varre(t,.16,.24,820,2500,1.6);varre(t+.035,.14,.16,1250,3300,1.7)},
    soco(t){baque(t,68+acaso()*10,.14,.30);chiado(t,.06,.24,860,.8);chiado(t,.025,.10,3000,1)},
    pesado(t){baque(t,46,.28,.42);chiado(t,.17,.30,400,.7);chiado(t,.05,.18,2500,.8)},
    corteEntra(t){varre(t,.12,.22,5400,1700,1.2);nota(2080+acaso()*320,t,.12,.05,'triangle');baque(t,92,.08,.18)},
    pancada(t){baque(t,35,.44,.46);chiado(t,.32,.34,210,.6);chiado(t+.02,.24,.14,1150,.6)},
    morre(t){rosno(t,.55,.13,96);varre(t+.08,.95,.13,2700,360,.7);tom(620,196,t+.10,.85,.035,'sine',.08)},
    // ---- Crane: calor e eletricidade
    disco(t){varre(t,.30,.13,1400,3500,3);tom(410,780,t,.26,.05,'sawtooth')},pegou(t){nota(1480,t,.10,.06,'triangle');nota(2220,t+.02,.15,.035);chiado(t,.04,.12,3600,1.4)},
    carrega(t){cresce(t,.50,.10,130,520,'sawtooth');cresce(t,.50,.05,640,2100)},
    discoForte(t){varre(t,.50,.24,640,3900,1.6);tom(170,540,t,.36,.09,'sawtooth');baque(t,58,.22,.28)},
    explosao(t){baque(t,30,.72,.52);varre(t,.80,.46,1500,120,.5,'lowpass');chiado(t,.10,.30,2500,.5);for(let i=0;i<4;i++)chiado(t+.24+i*.09,.06,.07,1700+acaso()*1900,2)},
    salto(t){varre(t,.22,.14,480,2100,.9);tom(170,430,t,.18,.09,'triangle')},onda(t){baque(t,33,.62,.50);varre(t,.62,.32,1900,150,.6);tom(520,66,t,.46,.09,'sawtooth')},
    escudo(t){[392,523,784].forEach((f,i)=>nota(f,t+i*.045,.55,.055,'triangle'));varre(t,.36,.09,1100,4300,2)},absorve(t){tom(290,920,t,.20,.10,'triangle');nota(1760,t+.06,.18,.045);chiado(t,.05,.12,2500,1)},
    arranque(t){varre(t,.26,.20,380,2700,.8);tom(86,270,t,.20,.12,'sawtooth')},
    // ---- Reika: vidro, ar e silêncio
    fantasma(t){[622,932,1250].forEach((f,i)=>tom(f,f*.62,t+i*.03,.62,.040,'sine',.05));varre(t,.52,.07,4100,820,3)},
    maoEntra(t){varre(t,.22,.17,3300,460,2);tom(930,215,t,.24,.075)},maoAperta(t){baque(t,50,.26,.36);tom(1450,330,t,.24,.055,'triangle');nota(233,t,.32,.05,'triangle')},
    travessia(t){varre(t,.34,.15,820,4400,1.4);tom(520,1060,t,.30,.055,'sine',.03);tom(780,1580,t+.03,.26,.03,'sine',.03)},estala(t){nota(2640,t,.05,.10,'triangle');chiado(t,.04,.20,3400,2);baque(t+.02,104,.10,.18)},
    afunda(t){tom(230,46,t,.72,.16,'triangle');varre(t,.80,.15,960,130,1);tom(466,155,t+.05,.6,.03)},
    // ---- Kasumi: corda, aço e pólvora
    corda(t){tom(250,116,t,.22,.12,'triangle');chiado(t,.04,.14,2300,1.2)},flecha(t){varre(t,.20,.26,5400,2000,2.2)},flechaEntra(t){baque(t,118,.08,.24);chiado(t,.05,.20,2900,1)},
    foco(t){nota(988,t,.50,.055);nota(1480,t+.09,.62,.050);varre(t,.42,.05,4800,7600,3)},flechaForte(t){S.corda(t);varre(t,.36,.24,6600,1100,1.2);baque(t,66,.24,.28);nota(1976,t,.26,.04,'triangle')},
    relampago(t){chiado(t,.05,.36,4200,.6);chiado(t+.05,.28,.20,1450,.5);tom(1900,115,t,.16,.08,'sawtooth');baque(t+.01,58,.18,.24)},
    tiro(t){baque(t,80,.12,.34);chiado(t,.09,.36,1850,.5);chiado(t+.02,.24,.11,500,.6)},engatilha(t){chiado(t,.025,.22,1750,3);chiado(t+.09,.03,.26,2700,3);nota(410,t+.09,.04,.05,'square')},
    tiroForte(t){baque(t,48,.36,.48);chiado(t,.14,.44,1250,.4);chiado(t+.04,.52,.15,400,.5);tom(1250,190,t,.2,.06,'sawtooth')},
    // ---- corrompidos
    resmungo(t){rosno(t,.42+acaso()*.2,.15,92+acaso()*18,24)},rugido(t){rosno(t,1.0,.28,72,27);rosno(t+.03,.86,.15,109,33)},
    sombra(t){varre(t,.50,.20,250,1250,1.4);tom(90,186,t,.44,.09,'sawtooth',.06)},furia(t){rosno(t,1.35,.32,60,19);baque(t+.08,33,.72,.34);varre(t,1.1,.16,280,1900,.8)},
    // ---- a rua quebrando
    racha(t){chiado(t,.10,.24,680,1.3);chiado(t+.07,.12,.17,1100,1.4);baque(t,62,.16,.20)},quebraCaixa(t){chiado(t,.12,.28,600,1.1);nota(236,t,.07,.08,'triangle');chiado(t+.08,.16,.16,1100,1.2);chiado(t+.20,.14,.09,1700,1.4)},
    quebraMetal(t){const f=205+acaso()*50;nota(f,t,.42,.10,'triangle');nota(f*2.76,t,.32,.06);nota(f*5.4,t,.22,.04);chiado(t,.09,.24,2500,1)},quebraPedra(t){baque(t,54,.24,.28);chiado(t,.22,.30,350,.8);chiado(t+.10,.28,.15,880,1.1)},
    tilinta(t){for(let i=0;i<4;i++)nota(2500+acaso()*2700,t+i*.035,.20,.030)},estalo(t){chiado(t,.025,.24,1700+acaso()*1500,2)},
    // ---- a tela de combate
    trocaHeroi(t){varre(t,.16,.10,880,3700,1.4);nota(784,t,.10,.06,'triangle');nota(1175,t+.06,.20,.055,'triangle')},nao(t){nota(196,t,.10,.055,'square');nota(156,t+.08,.13,.05,'square')},encaixa(t){chiado(t,.03,.15,2700,2);nota(587,t,.09,.07,'triangle');nota(880,t+.05,.18,.06,'triangle')},
    venceu(t){[[392,494,587],[440,554,659],[587,740,880,1175]].forEach((A,i)=>A.forEach(f=>nota(f,t+i*.20,i===2?1.7:.24,.055,'triangle',undefined,.012)));varre(t+.38,1.1,.07,2600,7000,.8)},
    // ---- a tevê
    plantao(t){[[0,[294,440]],[.13,[294,440]],[.26,[294,440]],[.39,[392,587]],[.65,[349,523]],[.78,[349,523]],[.91,[440,659,880]]].forEach(([d,A],i)=>A.forEach(f=>{nota(f,t+d,i===6?1.0:.17,.050,'sawtooth',undefined,.008);nota(f/2,t+d,i===6?.9:.15,.06,'triangle')}));baque(t+.91,55,.5,.30);for(let i=0;i<8;i++)chiado(t+i*.13,.03,.06,6200,1.5)},
    estatica(t){chiado(t,.55,.15,3600,.3);chiado(t,.50,.08,900,.5);tom(1700,3400,t,.10,.02,'square')},papel(t){varre(t,.09,.15,2200,4200,.9);varre(t+.11,.10,.13,3600,1900,.8)},
    bronca(t){nota(156,t,.22,.10,'sawtooth');nota(233,t,.22,.06,'square');nota(147,t+.20,.55,.11,'sawtooth');nota(208,t+.20,.55,.06,'square');baque(t,62,.18,.28);baque(t+.20,48,.34,.32)},foraDoAr(t){nota(1000,t,1.15,.050,'sine',undefined,.01)}
  };
  // Numa briga muita coisa acontece no mesmo instante: o mesmo som não repete em cima dele mesmo, e o total tem limite.
  const ultimo={};let janela=0,quantos=0;
  for(const n in S){const f=S[n];S[n]=t=>{if(t-(ultimo[n]??-1)<.05)return;if(t-janela>.12){janela=t;quantos=0}if(++quantos>7)return;ultimo[n]=t;f(t)}}
  return S;
}
// ---- a música da luta, em semicolcheias: bumbo quebrado, baixo que não para e uma melodia curta por cima
const CORDAS=[[146.8,174.6,220,293.7],[116.5,146.8,174.6,233.1],[130.8,164.8,196,261.6],[110,138.6,164.8,220]],BAIXO='x..xx.x.x..xx.xx',BUMBO='x.....x.x..x....',CAIXA='....x.......x..x',MELODIA=[[0,3],[3,2],[6,3],[8,1],[11,2],[14,3]];
export const musicaDeLuta={luta:{bpm:132,forca:0},chefes:{bpm:146,forca:1}};
export function tocaLuta({ctx,nota,ruido,musica},T){
  const passo=60/T.bpm/4,F=T.forca,C=ctx(),abafa=C.createBiquadFilter();abafa.type='lowpass';abafa.frequency.value=520+F*240;abafa.Q.value=3;abafa.connect(musica);let prox=C.currentTime+.15,i=0;
  const bate=(t,dur,vol,freq,tipo)=>{const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=ruido();f.type=tipo;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0003,t+dur);s.connect(f);f.connect(g);g.connect(musica);s.start(t,Math.random());s.stop(t+dur+.03)};
  return setInterval(()=>{while(prox<C.currentTime+.45){
    const b=i%16,compasso=i>>4,a=CORDAS[compasso%4],alto=compasso%8>3;
    if(BUMBO[b]==='x'){const o=nota(128,prox,.17,.20,'sine',musica,.003);o.frequency.exponentialRampToValueAtTime(43,prox+.09)}
    if(CAIXA[b]==='x'&&(b!==15||compasso%2)){bate(prox,.15,.13,1700,'bandpass');nota(196,prox,.08,.05,'triangle',musica,.003)}
    if(b%2===0||F&&b%4===3)bate(prox,b%4===2?.07:.035,b%4===2?.035:.020,7400,'highpass');
    if(BAIXO[b]==='x')nota(a[0]/2*(b===11?1.5:1),prox,passo*1.7,.10,'sawtooth',abafa,.004);
    if(b===0){a.forEach(f=>nota(f,prox,passo*15,.020,'triangle',musica,passo*2));if(F)nota(a[0]/4,prox,passo*14,.07,'sine',musica,.02)}
    const m=MELODIA.find(q=>q[0]===b);if(m&&(alto||F))nota(a[(m[1]+compasso)%4]*2,prox,passo*2.6,.026,'square',abafa,.006);
    if(!alto&&b%4===2)nota(a[(b/4+compasso|0)%4]*2,prox,passo*1.4,.014,'triangle',musica,.004);
    prox+=passo;i++}},130);
}
