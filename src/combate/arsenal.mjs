// O que cada herói sabe fazer: armas, poderes, o que cada coisa faz e o que ainda está trancado.
// Quem lê: o combate (poderes.mjs), a tela dos botões (tela.mjs) e a base de poderes (base.mjs).
// "pega" é onde a palma segura a peça; "guarda" é o lugar dela no corpo quando a mão está ocupada.
export const ARMAS={
  lancador:{nome:'Lançador',completo:'Lançador Futurista',texto:'Disco de lâminas que vai girando, corta quem estiver no caminho e volta para a mão. De perto, vira arma de corte.',tipo:'Longo alcance e corpo a corpo',postura:'lancador',pega:[0,-.074,0],longe:'arremesso',combo:'lancador',alcance:9,dano:30,intervalo:.10,icone:'disco'},
  arco:{nome:'Arco',completo:'Arco composto',texto:'Silencioso e certeiro. As flechas atravessam a rua inteira e a Chuva de Flechas e a Flecha Perfurante precisam dele.',tipo:'Longo alcance',postura:'arco',pega:[0,0,0],longe:'flecha',alcance:12,dano:34,intervalo:.06,icone:'arco',guarda:{osso:'chest',p:[.02,.03,-.150],z:[.52,.85,-.02],y:[0,0,1]}},
  pistola:{nome:'Pistola',completo:'Pistola tática',texto:'Tiros rápidos e mais fracos. Boa para não deixar ninguém chegar perto.',tipo:'Longo alcance',postura:'pistola',pega:[0,0,0],longe:'tiro',alcance:11,dano:13,intervalo:.10,icone:'pistola',guarda:{osso:'thighR',p:[-.098,-.10,.01],z:[0,.98,-.17],y:[0,.17,.98]}},
  fuzilK:{nome:'Fuzil',completo:'Fuzil compacto',texto:'Rajadas longas. Ela só recebe depois do tutorial.',tipo:'Longo alcance',trancado:true,icone:'fuzil'},
  lamina:{nome:'Lâmina',completo:'Lâmina curta',texto:'Quatro cortes seguidos e uma descida com o peso do corpo. O Corte Relâmpago precisa dela.',tipo:'Corpo a corpo',postura:'lamina',pega:[0,0,0],combo:'lamina',dano:24,icone:'lamina',guarda:{osso:'pelvis',p:[.150,.045,-.085],z:[-.35,.40,-.85],y:[.2,.8,.4]}},
  faca:{nome:'Faca',completo:'Faca de combate',texto:'Leve e rápida. Ela só recebe depois do tutorial.',tipo:'Corpo a corpo',trancado:true,icone:'faca'}
};
// recarga em segundos; precisa = arma que tem de estar com a pessoa; perto = só começa com um alvo por perto
export const PODERES={
  // Crane: tudo que se mexe tem energia. Ele guarda, multiplica e solta de uma vez.
  carregado:{nome:'Lançador Carregado',curto:'Carregado',texto:'Enche o disco de energia cinética e arremessa com o corpo todo. Atravessa quem estiver na frente e explode no fim.',recarga:7,precisa:'lancador',icone:'carregado',alcance:'Longo alcance'},
  pisao:{nome:'Onda de Choque',curto:'Onda',texto:'Pula, pisa e a força corre pelo chão. Derruba quem estiver em volta e quebra o que estiver solto.',recarga:9,icone:'onda',alcance:'Em volta dele'},
  absorver:{nome:'Absorção',curto:'Absorção',texto:'Por três segundos os golpes não machucam: a força deles fica guardada. No fim ele devolve tudo numa explosão. Quanto mais apanhar, mais forte.',recarga:13,icone:'escudo',alcance:'Defesa e explosão'},
  arranque:{nome:'Arranque Cinético',curto:'Arranque',texto:'Transforma o próprio peso em velocidade e corta em linha reta, levando todo mundo que estiver no caminho.',recarga:8,icone:'arranque',alcance:'Linha reta'},
  meteoro:{nome:'Meteoro',texto:'Ainda trancado.',trancado:true,icone:'cadeado'},
  colapso:{nome:'Colapso',texto:'Ainda trancado.',trancado:true,icone:'cadeado'},
  // Reika: o corpo dela deixa de existir para o resto do mundo, inteiro ou só um pedaço.
  fantasma:{nome:'Fantasma',curto:'Fantasma',texto:'O corpo inteiro fica intangível por quatro segundos. Garra, tiro, cano: tudo passa por dentro dela sem encostar.',recarga:10,icone:'fantasma',alcance:'Defesa'},
  maoFantasma:{nome:'Mão Fantasma',curto:'Mão',texto:'Só a mão fica intangível. Ela entra no peito do inimigo, volta a existir lá dentro e fecha.',recarga:7,icone:'mao',alcance:'Perto'},
  travessia:{nome:'Travessia',curto:'Travessia',texto:'Corre em linha reta por dentro de todos. Eles só sentem depois que ela para.',recarga:9,icone:'travessia',alcance:'Linha reta'},
  afundar:{nome:'Chão Falso',curto:'Chão',texto:'Encosta a mão no asfalto e ele deixa de segurar os inimigos: os pés afundam e ficam presos.',recarga:12,icone:'afundar',alcance:'Em área'},
  vazio:{nome:'Passo no Vazio',texto:'Ainda trancado.',trancado:true,icone:'cadeado'},
  ausencia:{nome:'Ausência',texto:'Ainda trancado.',trancado:true,icone:'cadeado'},
  // Kasumi: músculo, reflexo e mira além do normal.
  foco:{nome:'Foco',curto:'Foco',texto:'Músculo e reflexo passam do limite por sete segundos: ela corre mais, bate mais rápido e mais forte.',recarga:14,icone:'foco',alcance:'Nela mesma'},
  chuva:{nome:'Chuva de Flechas',curto:'Chuva',texto:'Atira para o alto e as flechas caem em cima do grupo.',recarga:10,precisa:'arco',icone:'chuva',alcance:'Em área'},
  perfurante:{nome:'Flecha Perfurante',curto:'Perfurante',texto:'Joelho no chão, corda no limite. A flecha atravessa todo mundo que estiver na linha.',recarga:8,precisa:'arco',icone:'perfurante',alcance:'Linha reta'},
  relampago:{nome:'Corte Relâmpago',curto:'Relâmpago',texto:'Some de um lugar e aparece no outro com a lâmina já do outro lado do inimigo.',recarga:7,precisa:'lamina',icone:'relampago',alcance:'Linha reta'},
  mira:{nome:'Mira Perfeita',texto:'Ainda trancado.',trancado:true,icone:'cadeado'},
  limite:{nome:'Limite Quebrado',texto:'Ainda trancado.',trancado:true,icone:'cadeado'}
};
// Quem luta: cores do poder (corpo, miolo, sombra), o que sabe e com o que começa. semArmas é o que o inventário
// diz de quem luta de mãos vazias.
export const LUTA={
  crane:{poder:'Energia cinética',frase:'Deixe comigo. Eu resolvo.',resumo:'Guarda o movimento, multiplica e solta de uma vez.',cor:[1,.46,.10],nucleo:[1,.93,.72],escuro:[.34,.07,.02],css:'#ff8a2a',vida:620,combo:'punhos',postura:'punhos',
    armas:{longe:['lancador'],perto:[]},poderes:['carregado','pisao','absorver','arranque','meteoro','colapso'],comeca:{longe:'lancador',perto:null,poderes:['carregado','pisao','absorver']}},
  reika:{poder:'Intangibilidade',frase:'O invisível também protege. E eu sou a prova disso.',resumo:'O corpo dela atravessa as coisas. Os golpes, não.',cor:[.62,.30,1],nucleo:[.95,.92,1],escuro:[.13,.04,.30],css:'#a873ff',vida:540,combo:'reika',postura:'reika',
    armas:{longe:[],perto:[]},poderes:['fantasma','maoFantasma','travessia','afundar','vazio','ausencia'],comeca:{longe:null,perto:null,poderes:['fantasma','maoFantasma','travessia']},
    semArmas:['Reika não carrega armas. O corpo dela atravessa as coisas, e é com ele que ela luta: soco, chute e a mão que aparece do lado de dentro.','De perto ela emenda socos e chutes. De longe o botão grande continua no punho: ela bate no ar, então chegue perto.']},
  kasumi:{poder:'Aprimoramento físico',frase:'O alvo nunca escapa.',resumo:'Força, reflexo e mira além do normal. Treinada com arco, lâmina e arma de fogo.',cor:[.42,.74,1],nucleo:[.94,.99,1],escuro:[.05,.12,.28],css:'#8fd0ff',vida:500,combo:'kasumi',postura:'kasumi',
    armas:{longe:['arco','pistola','fuzilK'],perto:['lamina','faca']},poderes:['foco','chuva','perfurante','relampago','mira','limite'],comeca:{longe:'arco',perto:'lamina',poderes:['foco','chuva','perfurante']}},
  // Os dois da história. O punho já é deles, mas as habilidades ainda não foram decididas: "segredo" diz quantas
  // aparecem no inventário, todas com nome e descrição em "???". Quando existirem, entram em "poderes" como as outras.
  makoto:{segredo:6,o:'o',poder:'???',sobre:'Calmo, observador, inteligente e determinado.',cor:[.72,.92,.78],nucleo:[1,1,1],escuro:[.05,.15,.10],css:'#4fce86',combo:'punhos',postura:'punhos',armas:{longe:[],perto:[]},poderes:[],comeca:{poderes:[null,null,null]},
    semArmas:['Makoto ainda não tem nenhuma arma.','Dois socos e um chute, um depois do outro. Toque no punho para bater, ou segure para não parar.']},
  rachel:{segredo:6,o:'a',poder:'???',cor:[.84,.76,1],nucleo:[1,1,1],escuro:[.12,.06,.22],css:'#b886ff',combo:'punhos',postura:'punhos',armas:{longe:[],perto:[]},poderes:[],comeca:{poderes:[null,null,null]},
    semArmas:['Rachel ainda não tem nenhuma arma.','Dois socos e um chute, um depois do outro. Toque no punho para bater, ou segure para não parar.']}
};
export const TIME=['crane','reika','kasumi'],DUPLA=['makoto','rachel'];
