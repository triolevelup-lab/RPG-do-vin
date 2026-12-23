// Cidade 1: Nexus Prime. Cinco zonas roxas e azuis em volta do prédio da Rachel.
import {T,misturar} from '../pecas/obra.mjs';
import {mapaDaCidade} from './cidade.mjs';
import {parados,motoParada,bolsaoDeMotos} from './estacionados.mjs';
const ROXO=[.72,.44,1],AZUL=[.40,.74,1],ROSA=[1,.50,.80],OURO=[1,.76,.40],VERM=[1,.34,.36],MENTA=[.44,1,.78];
const lilas=[.56,.50,.74],anil=[.40,.42,.66],pedra=[.66,.64,.76],vinho=[.54,.40,.56],noite=[.27,.25,.42],creme=[.80,.75,.80];
export const cores={calcada:[.60,.58,.71],grama:[.40,.61,.44],guia:AZUL};
const arv=['arvoreRoxa','arvore2','arvoreRosa','arvore1'];

const eclipse={id:'c1z1',col:1,lin:0,nome:'Bairro Eclipse',via:{x:36,sul:true},arvores:arv,carros:9,
  monta(Z){
    const {o,c}=Z;
    Z.predio(0,9.5,{id:'flora',placa:'flores',mostra:'flores',cor:[.74,.58,.72],neon:ROSA,toldo:[.94,.58,.74],andares:2,jeito:'reto',fac:4,s:2,sacada:2,nome:'Flora',fechada:'A Flora abre mais tarde. O cheiro já está maravilhoso.'});
    // anexo do Eclipse: a garagem, com a rampinha que corta a calçada
    Z.predio(9.5,10.5,{id:'garagem',cor:anil,neon:AZUL,terreo:'entrada',porta:5.4,placa:'garagemE',andares:4,jeito:'degrau',fac:0,s:5,tela:1,telaL:4,telaA:2.1,para:['garagem','rua'],nome:'Garagem Eclipse',verbo:'Entrar na garagem'});
    o.parte({semSombra:true,semLinha:true},()=>{const y=.132;o.chao(Z.X(12),Z.W(14.02),Z.X(17.5),Z.W(17.42),y,{cor:[.36,.34,.45],tipo:T.asfalto});for(const x of [12.08,17.42])o.chao(Z.X(x)-.06,Z.W(14.05),Z.X(x)+.06,Z.W(17.4),y+.006,{cor:[1,.84,.42],tipo:T.faixa});for(let i=0;i<2;i++)o.facetas([{p:[[-.42,0,.34],[0,0,-.12],[0,0,-.42],[-.42,0,.04]]},{p:[[0,0,-.12],[.42,0,.34],[.42,0,.04],[0,0,-.42]]}].map(q=>({p:q.p.map(([a,,b])=>[Z.X(14.75)+a,y+.008,Z.W(15.2+i*1.1)+b])})),{cor:[.95,.93,1],tipo:T.faixa,linha:0})});
    Z.predio(20,14,{id:'predio',placa:'predio',terreo:'portaria',porta:2.2,cor:lilas,neon:ROXO,andares:5,jeito:'curvo',fac:4,s:3,sacada:4,para:['elevador',null],acao:()=>globalThis.HORIZONTE.fazer.subir(),nome:'Residencial Eclipse',verbo:'Voltar para casa'});
    Z.predio(34,10,{id:'livros',placa:'livros',mostra:'livros',cor:vinho,neon:OURO,luz:[1,.80,.54],andares:3,jeito:'reto',fac:0,s:7,vertical:'sonhe',para:['livros','rua'],nome:'Livraria Página'});
    Z.predio(44,10.5,{id:'x',cor:noite,neon:ROSA,mostra:'tech',andares:4,jeito:'dupla',fac:2,s:8,tela:0,telaL:3.6,telaA:2.4,telaX:-1.4,anuncio:'beba',placa:'orbe',placaL:3,nome:'Orbe',fechada:'Vitrine linda. "Voltamos às dez."'});
    Z.predio(54.5,9.5,{cor:creme,neon:MENTA,terreo:'portaria',placa:'clinica',andares:3,jeito:'reto',fac:1,s:4,vertical:'sync',vertLado:-1});
    // praça da esquina, com fonte
    Z.piso(1,29,28.6,43,[.66,.62,.76],T.piso,14);Z.grama(1.4,30.2,9.2,42.6);Z.grama(20.4,30.2,28,42.6);
    Z.por('fonte',14.8,36.4,0);for(const [x,z,g] of [[10.6,33.4,Math.PI/2],[10.6,39.4,Math.PI/2],[19,33.4,-Math.PI/2],[19,39.4,-Math.PI/2],[14.8,31.2,0],[14.8,42.2,Math.PI]])Z.por('banco',x,z,g);
    for(const [t,x,z] of [['arvoreRosa',3.4,32.4],['arvoreRoxa',7.4,35.6],['arvoreRosa',3.6,39.6],['arvoreRoxa',22.6,33.4],['arvoreRosa',26,36.8],['arvoreRoxa',22.8,40.6]])Z.por(t,x,z,x);
    for(const [x,z] of [[11,31],[18.6,31],[11,42],[18.6,42]])Z.por('posteParque',x,z);for(const [x,z] of [[6,41.4],[24.8,31.2],[27,41.6],[2.4,36]])Z.por('arbusto',x,z,x);
    // Café Luar, com calçada nos fundos para dar a volta
    Z.piso(44,29,63.4,43.2,[.70,.62,.70],T.madeira,8);
    Z.predio(47,13,{zf:38.2,d:6.4,id:'cafe',placa:'cafe',mostra:'cafe',toldo:[.62,.42,.86],cor:[.70,.56,.66],neon:OURO,luz:[1,.80,.52],andares:0,topo:'jardim',s:6,para:['cafe','rua'],nome:'Café Luar'});
    for(const x of [49,58.4])Z.por('mesaCafe',x,41.2,0,{cor:[.70,.48,.90]});for(const x of [45.2,62.2])Z.por('canteiro',x,41.8,Math.PI/2);Z.por('posteParque',45.4,30,0);Z.por('posteParque',62,30,0);
    Z.fila('cerca',.2,43.7,29,43.7);Z.fila('cerca',43,43.7,64,43.7);Z.fila('cerca',63.6,38.8,63.6,43.6);
    bolsaoDeMotos(Z,54,30.3,[['scooter',[.96,.70,.80]],['moto',[.95,.62,.26]],['scooter',[.42,.80,.72]]]);
    Z.conversa(17.4,29.4,0,{molde:'lia'},{molde:'caio'});Z.gente(12.8,33.4,{faz:'telefone',molde:'davi',g:2});
    for(const [x,z] of [[10,29.6],[20,29.6],[12,42.4],[18,42.4],[54,42.6],[45.8,36],[61.6,36],[46,29.4],[62,29.4]])Z.no(x,z,{passeio:true});
    Z.gente(8.8,15.4,{molde:'nina',s:21,nome:'Dona Celeste',falas:['Rachel! Bom dia, meu bem.','Estas violetas só abrem quando a cidade acorda. Já reparou?'],rotina:[[6,[6.6,15.4],'parado'],[12,[14.8,32.0],'parado'],[18,[52,42.3],'parado']]});
  }};
const horizon={id:'c1z2',col:0,lin:0,nome:'Avenida Horizon',via:{x:40,sul:true},arvores:['arvoreAlta','arvoreRoxa'],carros:9,
  monta(Z){
    Z.predio(1.8,9.6,{cor:pedra,neon:AZUL,terreo:'portaria',placa:'banco',andares:3,jeito:'reto',fac:3,s:3});
    Z.predio(11.6,19,{id:'torre',cor:[.36,.34,.60],neon:ROXO,terreo:'portaria',porta:2.6,placa:'horizon',andares:8,jeito:'degrau',fac:2,fac2:2,s:12,tela:0,telaL:7,telaA:2.6,topo:'heli',nome:'Torre Horizon',fechada:'"Acesso só com crachá." Um dia eu ainda subo até o topo.'});
    Z.predio(30.8,10.4,{cor:creme,neon:OURO,terreo:'portaria',placa:'hotel',andares:5,jeito:'curvo',fac:4,s:6,sacada:3});
    Z.predio(41.4,11.6,{cor:[.62,.60,.78],neon:MENTA,terreo:'portaria',placa:'museu',andares:2,jeito:'dupla',fac:1,s:9,tela:5,telaL:3.8});
    Z.predio(53,11,{id:'musica',cor:noite,neon:AZUL,placa:'musica',mostra:'tech',andares:3,jeito:'reto',fac:0,s:11,vertical:'neo',nome:'Nota Azul',fechada:'Fechado, mas o som lá dentro continua tocando.'});
    // praça do holograma
    Z.piso(2,29,32.6,43,[.58,.56,.74],T.piso,16);const {o,c}=Z;o.parte({semSombra:true,semLinha:true},()=>{for(const [r,k] of [[4.6,AZUL],[3.2,ROXO]])o.torno(Z.X(17),.135,Z.W(36.2),[[0,r],[.006,r+.10]],{cor:k,tipo:T.neon,b:.4,lados:44,fecha:false,linha:0})});
    Z.por('holograma',17,36.2,0,{sx:1.5,sy:1.35});for(const g of [.4,1.57,2.75,-.4,-1.57,-2.75])Z.por('banco',17+Math.sin(g)*6.4,36.2+Math.cos(g)*5.2,g+Math.PI);
    Z.grama(2.6,30,8,42.4);Z.grama(26,30,32,42.4);for(const [t,x,z] of [['arvoreAlta',4,32],['arvoreRoxa',5.8,36.6],['arvoreAlta',4,41],['arvoreAlta',30,32],['arvoreRoxa',28.4,36.6],['arvoreAlta',30,41]])Z.por(t,x,z,x);
    for(const [x,z] of [[10,30.6],[24,30.6],[10,42],[24,42]])Z.por('posteParque',x,z);Z.por('totem',13,29.4);Z.por('totem',21,29.4);
    // estacionamento com carregadores
    o.parte({semSombra:true,semLinha:true},()=>{o.chao(Z.X(48.5),Z.W(31),Z.X(63.4),Z.W(43),.128,{cor:[.34,.32,.43],tipo:T.asfalto});for(let i=0;i<=5;i++)o.chao(Z.X(49+i*2.8)-.05,Z.W(37.6),Z.X(49+i*2.8)+.05,Z.W(42.6),.135,{cor:[.9,.88,.96],tipo:T.faixa})});
    parados(c,[['carroSedan',Z.X(50.4),Z.W(40.2),Math.PI,[.34,.68,.74]],['carroMini',Z.X(53.2),Z.W(40),0,[1,.66,.76]],['carroSuv',Z.X(58.8),Z.W(40.2),Math.PI,[.26,.24,.34]],['carroMini',Z.X(61.6),Z.W(40),Math.PI,[.92,.92,.98]]]);for(let i=0;i<5;i++)Z.por('carregador',50.4+i*2.8,42.9,Math.PI);
    motoParada(c,Z.X(55.3),Z.W(40.4),Math.PI,{cor:[.24,.22,.30]});motoParada(c,Z.X(56.7),Z.W(40.4),Math.PI,{tipo:'scooter',cor:[.98,.80,.40]});
    Z.por('maquina',49.4,30.2,0);Z.por('bicicletas',53,30,0);bolsaoDeMotos(Z,58.6,30.4,[['moto',[.30,.52,.92]],['scooter',[.94,.92,1]],['moto',[.86,.30,.40]]]);
    Z.fila('cerca',1.8,43.7,33,43.7);Z.fila('cerca',47,43.7,64,43.7);
    Z.conversa(14,32,.4,{molde:'marina'},{molde:'otto'});Z.conversa(20.6,40.4,-.3,{molde:'bia'},{molde:'nina'});Z.gente(22.6,33.6,{molde:'robo',s:3,faz:'parado',g:-.6});
    for(const [x,z] of [[9.6,29.6],[24.6,29.6],[9.8,36],[24.4,36],[12,42.4],[22,42.4],[47.4,33],[56,34.6]])Z.no(x,z,{passeio:true});
    Z.gente(6,15.5,{molde:'caio',s:33,nome:'Segurança Ravi',falas:['Bom dia. A Torre Horizon está em horário normal.','Dizem que no último andar dá para ouvir as estrelas. Eu só ouço o elevador.'],rotina:[[6,[24.6,15.2],'parado'],[14,[18,31.6],'telefone'],[19,[24.6,15.2],'parado']]});
  }};
const vektor={id:'c1z3',col:2,lin:0,nome:'Distrito Vektor',faixas:[31],arvores:['arvore2','arvoreAlta'],carros:8,
  monta(Z){
    const {o,c}=Z;
    Z.predio(0,11.6,{cor:[.42,.40,.52],neon:OURO,terreo:'garagem',placa:'garagem',andares:2,jeito:'reto',fac:1,s:4});
    Z.predio(11.8,15.4,{id:'armas1',placa:'armas1',placaL:7,placaAlt:.74,mostra:'armas',cor:[.30,.27,.38],cor2:[.17,.14,.22],neon:VERM,luz:[.86,.42,.44],andares:3,jeito:'degrau',fac:3,fac2:2,s:10,tela:5,telaL:5,porta:1.8,para:['armas1','rua'],nome:'Vektor Armas'});
    Z.predio(27.4,10.6,{cor:[.70,.74,.84],neon:MENTA,terreo:'portaria',placa:'lab',andares:3,jeito:'curvo',fac:2,s:7});
    Z.predio(38.2,11.6,{id:'kaze',cor:anil,neon:AZUL,placa:'kaze',mostra:'tech',andares:4,jeito:'dupla',fac:0,s:5,vertical:'kaze',vertLado:-1,nome:'Kaze',fechada:'Peças para carros. Eu nem tenho carro.'});
    Z.predio(50,12.4,{cor:lilas,neon:ROSA,terreo:'portaria',andares:4,jeito:'reto',fac:4,s:9,sacada:3});
    // canal e calçadão
    o.parte({semSombra:true},()=>{o.chao(Z.X(.6),Z.W(39),Z.X(65),Z.W(45),-.35+.5,{cor:[.30,.52,.82],tipo:T.agua});o.caixa(Z.X(32),.0,Z.W(38.9),66,.34,.5,{cor:[.74,.72,.84],tipo:T.fosco,ch:.03});o.caixa(Z.X(.4),0,Z.W(41.8),.5,.34,6,{cor:[.74,.72,.84],ch:.03})});
    Z.bloco(32,41.6,66,5.4,{escuro:0});Z.fila('grade',0,38.75,64,38.75);for(let x=6;x<64;x+=10)Z.luz(x,40.4,3.6,[.45,.55,1],.6);
    Z.piso(0,34.6,64,38.5,[.62,.54,.60],T.madeira);
    Z.grama(4,29.6,16,33.6);Z.grama(40,29.6,58,33.6);for(const [t,x,z] of [['arvore2',6,31.4],['arvoreRosa',10.4,32],['arvore2',14.2,31.4],['arvoreRosa',42.4,31.4],['arvore2',47.6,32],['arvoreRosa',52.4,31.4],['arvore2',56.4,32]])Z.por(t,x,z,x);
    for(const x of [5,13,41,49,57])Z.por('banco',x,35.4,0);for(const x of [9,17.8,37.6,45,53,61])Z.por('posteParque',x,38,0);
    Z.por('carrinho',23.4,33,0);Z.por('mesaCafe',20.2,35.6,0,{cor:[.94,.50,.52]});Z.por('mesaCafe',27,36,0,{cor:[1,.80,.46]});Z.por('maquina',34.4,30.4,0);Z.por('totem',36,30.2);Z.por('bicicletas',30.6,30.4,0);bolsaoDeMotos(Z,38.1,30.6,[['moto',[.86,.30,.40]],['moto',[.24,.23,.31]]]);
    Z.gente(23.4,31.7,{molde:'otto',s:8,nome:'Seu Bento',faz:'parado',falas:['Bolinho quente! Saiu agora!','O segredo é o recheio. O outro segredo é que eu não conto o primeiro.']});Z.gente(23.2,34.9,{faz:'telefone',g:Math.PI,s:15});
    Z.conversa(50.6,37.2,.2,{molde:'caio'},{molde:'bia'});Z.gente(17,15.3,{molde:'bia',s:44,nome:'Kira',falas:['A Vektor recebeu lâminas novas. Vim só olhar. Pela terceira vez hoje.'],rotina:[[6,[16.4,15.3],'parado'],[13,[20.4,34.2],'parado'],[18,[33,37.6],'telefone']]});
    for(const [x,z] of [[3,37],[12,37],[20,37.4],[31,37],[31,29.4],[40,37],[52,36.6],[61,37]])Z.no(x,z,{passeio:true});
  }};
const parque={id:'c1z4',col:0,lin:1,nome:'Parque das Estrelas',via:{x:40,norte:true},arvores:['arvore1','arvoreRosa','arvore2'],carros:7,
  monta(Z){
    const {o,c}=Z;
    // norte: parquinho e bosque
    Z.grama(2,1,33,13.6);Z.caminho([[33.4,4.6],[26,5.4],[18,8.6],[10,8.2],[6,11],[5.6,14]],1.9);
    o.parte({semSombra:true,semLinha:true},()=>o.torno(Z.X(24.6),.19,Z.W(10.4),[[0,3.2],[.012,3.2]],{cor:[.92,.76,.58],lados:30,linha:0,sx:1.15,sz:.72}));Z.por('brinquedo',23.4,10.6,0,{solto:true});Z.bloco(24.6,10.4,4.8,1.2,{escuro:.4});
    for(const [t,x,z] of [['arvore1',4,3.4],['arvoreRosa',8.4,4.4],['arvore2',13,3.2],['arvore1',17.6,4.8],['arvoreRosa',22,2.6],['arvore1',30.6,2.4],['arvore2',11,12],['arvoreRosa',16.6,12],['arvore1',31.2,8.8]])Z.por(t,x,z,x,{sx:1.05});
    Z.por('banco',19.4,10.8,Math.PI/2);Z.por('banco',14.4,6.2,0);for(const [x,z] of [[29,6.8],[20.6,7],[12,9.8],[7.4,9.6]])Z.por('posteParque',x,z);
    // escola
    Z.predio(48,15.6,{cor:[.70,.62,.82],neon:AZUL,terreo:'portaria',placa:'escola',andares:2,jeito:'reto',fac:1,s:5,d:12});
    // sul: o lago
    Z.grama(2,29.6,33,43.2,{mato:.12});Z.caminho([[17.6,28.2],[17.6,31],[13,32],[6.4,33.2],[4.4,37],[6.6,41],[14,42.2],[24,42],[29.6,39.6],[30.4,35],[27,31.8],[17.6,30.6]],1.7);
    Z.agua([[9,35.6],[11.6,34],[16,33.4],[21,33.6],[25.4,34.8],[27.4,37],[26,39.4],[21.6,40.6],[15.6,40.6],[10.6,39.8],[8.4,37.8]]);
    for(const [x,z] of [[12,36],[23.6,38.6],[20,35.2]])c.por('nenufar',{x:Z.X(x),z:Z.W(z),y:.285,g:x});
    for(const [t,x,z] of [['arvoreRosa',9.6,30.8],['arvore1',3.4,31],['arvoreRosa',3,40.4],['arvore2',10,43],['arvoreRosa',30.4,42.4],['arvore1',32.2,37.4],['arvoreRosa',31.6,31.2],['arvore2',23.2,30.6]])Z.por(t,x,z,x,{sx:1.08});
    for(const [x,z,g] of [[7.6,31.7,0],[21,43,Math.PI],[28.8,41.9,-2.4]])Z.por('banco',x,z,g);for(const [x,z] of [[14.6,30.6],[5.2,35],[9,42.2],[19,42.9],[31.6,39],[28.4,31]])Z.por('posteParque',x,z);
    Z.por('letreiroParque',17.6,28.6,0,{solto:true});for(const s of [-1,1])Z.bloco(17.6+s*1.9,28.6,.24,.24);
    Z.por('fonte',40,36.4,0,{sx:.8,sy:.9});for(const [x,z,g] of [[36.4,33,.6],[43.6,33,-.6],[36.4,40.4,2.5],[43.6,40.4,-2.5]])Z.por('banco',x,z,g);for(const x of [35.4,44.6])Z.por('posteParque',x,36.4);
    // leste: jardim com quiosque
    Z.grama(47.6,29.6,63,43.2);Z.caminho([[47,35.6],[51,35.6],[55,34.2],[60,35.4],[63.4,35.4]],1.7);Z.piso(52,37,59,42.4,[.72,.66,.74]);Z.por('quiosque',55.5,39.4,0);for(const x of [51.4,59.8])Z.por('mesaCafe',x,40.6,0,{cor:[.94,.56,.70]});
    for(const [t,x,z] of [['arvore1',49.4,31.4],['arvoreRosa',54,31.2],['arvore2',59,31.6],['arvoreRosa',62.2,41.8],['arvore1',48.8,42]])Z.por(t,x,z,x);for(const [x,z] of [[50,37],[61,37]])Z.por('posteParque',x,z);Z.por('estatua',55.4,29.2,0,{solto:false,sx:.7,sy:.8});
    Z.fila('cerca',1.8,43.8,33.4,43.8);Z.fila('cerca',47,43.8,64,43.8);Z.fila('cerca',1.6,.3,33,.3);Z.fila('cerca',63.6,37,63.6,43.6);
    Z.fila('cerca',47,.4,64,.4);
    Z.conversa(12.4,32.3,.2,{molde:'lia'},{molde:'nina'});Z.gente(18.4,9.6,{molde:'marina',s:14,nome:'Helena',falas:['Meu filho já desceu esse escorregador vinte vezes.','Vinte e uma.'],g:1});Z.gente(55.5,38.0,{molde:'bia',s:23,nome:'Zoe',falas:['Suco de nuvem ou raspadinha de nébula?','Brincadeira. É tudo de uva.'],g:0,fixo:true});
    for(const [x,z] of [[17.6,31.2],[9,32.6],[5,36.6],[7.4,41.4],[14.4,42.2],[24,42],[29.4,39.4],[30.2,35],[26,31.6],[30,4.8],[20,7.6],[11,8.2],[6,11.4],[51,35.6],[56,34.6],[62,35.4]])Z.no(x,z,{passeio:true});
    Z.gente(6,37,{molde:'otto',s:52,nome:'Seu Ícaro',falas:['Trinta anos vindo a este lago. Os peixes já me chamam pelo nome.'],rotina:[[6,[6.6,38.2],'parado'],[17,[54,36.2],'parado']]});
  }};
const estacao={id:'c1z5',col:1,lin:1,nome:'Estação Central',via:{x:36,norte:true},parada:15,arvores:['arvore2','arvoreRoxa'],carros:8,
  monta(Z){
    const {o,c}=Z;
    Z.predio(.4,13.4,{id:'mercado',placa:'mercado',mostra:'mercado',cor:[.56,.62,.74],neon:MENTA,luz:[.86,1,.92],andares:2,jeito:'reto',fac:1,s:6,toldo:[.36,.74,.60],para:['mercado','rua'],nome:'Mercado 24h'});
    Z.predio(14,15,{id:'metro',cor:[.44,.44,.68],neon:AZUL,terreo:'portaria',porta:2.6,placa:'metro',andares:3,jeito:'curvo',fac:2,s:8,tela:2,telaL:6,telaA:2.4,nome:'Estação Central',fechada:'Os trens estão em manutenção. Hoje a viagem é de ônibus.'});
    Z.predio(43.2,11.4,{id:'moda',placa:'moda',mostra:'moda',cor:[.78,.62,.76],neon:ROSA,luz:[1,.84,.92],andares:2,jeito:'degrau',fac:4,s:9,para:['moda','rua'],nome:'Ateliê Nova'});
    Z.predio(54.8,7.8,{cor:anil,neon:ROXO,mostra:'caixas',andares:3,jeito:'reto',fac:0,s:3,placa:'sol',placaL:2.4,vertical:'orbe',nome:'Sól',fechada:'Loja de lâmpadas. Fechada de dia. Faz sentido.'});
    // terminal de ônibus
    Z.reservar('s',5,24);Z.piso(1,28.6,29,43,[.60,.58,.74],T.piso,14);Z.por('parada',9.6,27.6,0,{solto:true});Z.bloco(9.6,26.9,4.6,.5);c.luz(Z.X(9.6),Z.W(28.4),4.6,[.75,.85,1],1);Z.por('placaOnibus',20.4,25.4,Math.PI);
    o.parte({semSombra:true,semLinha:true},()=>o.chao(Z.X(9),Z.W(24.1),Z.X(21),Z.W(24.25),.013,{cor:[1,.84,.42],tipo:T.faixa}));
    c.toque(Z.X(15),Z.W(26.2),2.6,'Pegar o ônibus','onibus',{icone:'onibus'});
    for(const x of [5,12,19,26])Z.por('canteiro',x,34.4,0);for(const x of [8.5,15.5,22.5])Z.por('banco',x,34.2,0);Z.por('maquina',26.6,30,0);Z.por('maquina',25.4,30,0);Z.por('totem',3.4,30);
    Z.grama(3,37,27,42.6);for(const [t,x,z] of [['arvoreRoxa',5,39.4],['arvore2',10,40.4],['arvoreRoxa',15,39.2],['arvore2',20,40.4],['arvoreRoxa',25,39.4]])Z.por(t,x,z,x);for(const x of [7.5,17.5])Z.por('posteParque',x,36.2);
    Z.por('nome',36,34.6,0);Z.bloco(36,34.6,6.4,.9);for(const x of [31.6,40.4])Z.por('arvoreRosa',x,39.6,x);Z.por('banco',36,38.2,0);Z.por('canteiro',36,42.6,0);
    // pracinha das comidas
    Z.piso(43.4,29,61.6,43,[.72,.62,.68],T.piso,12);Z.por('carrinho',47,31.6,0);Z.por('quiosque',56,32,0);for(const [x,z,k] of [[46,36.8,[.94,.50,.52]],[52,38.6,[.62,.48,.92]],[58,37,[1,.78,.44]],[49,41.2,[.40,.74,.80]]])Z.por('mesaCafe',x,z,0,{cor:k});for(const [x,z] of [[44.4,34],[60.6,34],[44.4,42],[60.6,42]])Z.por('posteParque',x,z);Z.por('arvoreRosa',55,41.6,1);Z.por('arvoreRosa',60,40,2);
    bolsaoDeMotos(Z,51.6,30.3,[['scooter',[.94,.50,.44]],['scooter',[.62,.72,.96]]]);
    Z.fila('cerca',.2,43.7,29.4,43.7);Z.fila('cerca',42.6,43.7,62.6,43.7);Z.fila('cerca',.4,37,.4,43.5);
    Z.gente(7.8,27.6+.35,{molde:'nina',s:31,faz:'parado',g:0,falas:['O ônibus para Nova Prime passa rapidinho.','Leve um casaco. O vento do mar de lá é gelado.']});Z.gente(11.6,28,{faz:'telefone',molde:'caio',s:19,g:.3});Z.conversa(22.4,31.2,.1,{molde:'lia'},{molde:'davi'});
    Z.gente(47,30.3,{molde:'marina',s:27,nome:'Aiko',falas:['Lámen de bolso! Quer dizer... de copo.','O de verdade fica em Nova Prime, no porto. Mas não conte que eu falei.'],fixo:true});
    for(const [x,z] of [[4,33],[12,31.4],[20,31.4],[27.4,33],[27.6,36],[45,29.6],[52,34.6],[60,30],[54,36.4],[46,39.4]])Z.no(x,z,{passeio:true});
    Z.gente(24,30,{molde:'davi',s:61,nome:'Noah',falas:['Eu desenho a cidade todos os dias. Ela nunca fica igual.'],rotina:[[6,[24,33],'parado'],[12,[52.4,36.6],'parado'],[19,[13,33],'telefone']]});
  }};
export const nexus=mapaDaCidade(1,'Nexus Prime',{...cores,arvores:arv},[eclipse,horizon,vektor,parque,estacao],{inicio:'c1z5',legenda:'A cidade das luzes roxas. Aqui fica a sua casa.'});
