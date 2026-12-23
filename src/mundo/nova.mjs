// Cidade 2: Nova Prime. Seis zonas claras, com palmeiras e o mar que brilha de noite.
import {T,misturar,clarear} from '../pecas/obra.mjs';
import {mapaDaCidade} from './cidade.mjs';
import {escadaDoMetro} from './escada.mjs';
import {parados,motoParada,bolsaoDeMotos} from './estacionados.mjs';
const TURQ=[.36,.92,.90],CORAL=[1,.52,.44],OURO=[1,.78,.42],AZUL=[.42,.72,1],ROXO=[.70,.46,1],ROSA=[1,.54,.80];
const branco=[.86,.86,.92],areia=[.88,.78,.70],mar=[.52,.74,.80],salmao=[.90,.66,.62],ceu=[.66,.76,.92],ardosia=[.36,.42,.56];
export const cores={calcada:[.76,.71,.72],grama:[.42,.66,.46],guia:TURQ};
const arv=['palmeira','arvore1','arvoreOuro'];
const MAR=38.6;// daqui para baixo é praia e mar nas três zonas de baixo
function praia(Z,{areia:za=33.4,cais}={}){
  const {o,c}=Z,x0=-1,x1=65;
  o.parte({semSombra:true},()=>{
    o.caixa(Z.X(32),.02,Z.W(30.9),66,.13,5.2,{cor:[.80,.62,.52],tipo:T.madeira});
    // areia descendo até a água
    const n=33,f=[];for(let i=0;i<n;i++){const a=x0+i*66/n,b=a+66/n,w=x=>MAR+.8*Math.sin((x+Z.ox)*.21)+.35*Math.sin((x+Z.ox)*.53),A=w(a),B=w(b);f.push({p:[[Z.X(a),.02,Z.W(A)],[Z.X(b),.02,Z.W(B)],[Z.X(b),.14,Z.W(za)],[Z.X(a),.14,Z.W(za)]],uv:[[a,A],[b,B],[b,za],[a,za]]})}
    o.facetas(f,{cor:[.96,.87,.72],tipo:T.felpudo,linha:0});
    o.facetas(f.map(q=>({p:[[q.p[0][0],.012,q.p[0][2]+.55],[q.p[1][0],.012,q.p[1][2]+.55],[q.p[1][0],.03,q.p[1][2]-.05],[q.p[0][0],.03,q.p[0][2]-.05]]})),{cor:[.96,.98,1],tipo:T.faixa,linha:0});
    o.facetas(f.map(q=>({p:[[q.p[0][0],.008,Z.W(45)],[q.p[1][0],.008,Z.W(45)],[q.p[1][0],.008,q.p[1][2]+.3],[q.p[0][0],.008,q.p[0][2]+.3]]})),{cor:[.30,.76,.86],tipo:T.agua,linha:0});
  });
  c.bloco(Z.X(32),Z.W(MAR+4.2),68,6,{escuro:0});for(let x=4;x<64;x+=9)c.luz(Z.X(x),Z.W(41.6),5.4,[.20,.95,1],.75);
}
const terminal={id:'c2z1',col:1,lin:0,nome:'Terminal Nova Prime',moldes:['gael','mei','tina','lia','davi','bia'],via:{x:36,sul:true},parada:15,metro:[8.6,35.3],arvores:arv,carros:9,
  monta(Z){
    const {o,c}=Z;
    Z.predio(.4,11,{cor:branco,neon:TURQ,terreo:'portaria',placa:'novaprime',andares:4,jeito:'curvo',fac:4,s:3,sacada:3});
    Z.predio(11.6,12,{cor:areia,neon:CORAL,mostra:'moda',id:'x1',andares:3,jeito:'degrau',fac:0,s:5,placa:'sol',placaL:2.6,vertical:'voe',nome:'Sól',fechada:'Roupas de praia. Volto quando tiver coragem de entrar no mar.'});
    Z.predio(24,16,{cor:ceu,neon:AZUL,terreo:'portaria',porta:2.6,andares:6,jeito:'degrau',fac:2,fac2:2,s:8,tela:0,telaL:6,telaA:2.6,anuncio:'voe',topo:'antena'});
    Z.predio(40.4,11,{id:'x2',cor:salmao,neon:OURO,mostra:'cafe',toldo:[.36,.78,.78],andares:2,jeito:'reto',fac:4,s:6,sacada:3,placa:'orbe',placaL:3,nome:'Orbe',fechada:'Doces de vitrine. Só para olhar... por enquanto.'});
    Z.predio(51.8,11.8,{cor:mar,neon:TURQ,terreo:'portaria',andares:3,jeito:'dupla',fac:1,s:9,tela:1,telaL:3.8});
    // terminal
    Z.reservar('s',5,24);Z.piso(1,28.6,29,43,[.80,.76,.78],T.piso,14);Z.por('parada',9.6,27.6,0,{solto:true});Z.bloco(9.6,26.9,4.6,.5);c.luz(Z.X(9.6),Z.W(28.4),4.6,[.75,.95,1],1);Z.por('placaOnibus',20.4,25.4,Math.PI);
    o.parte({semSombra:true,semLinha:true},()=>o.chao(Z.X(9),Z.W(24.1),Z.X(21),Z.W(24.25),.013,{cor:[1,.84,.42],tipo:T.faixa}));
    c.toque(Z.X(15),Z.W(26.2),2.6,'Pegar o ônibus','onibus',{icone:'onibus'});
    // a escada do metrô de um lado, o planeta de luz do outro
    escadaDoMetro(Z);Z.por('holograma',22,37,0,{sx:1.2,sy:1.15});for(const [x,z,g] of [[18.4,34,.7],[25.6,34,-.7],[18.4,40.2,2.4],[25.6,40.2,-2.4]])Z.por('banco',x,z,g);
    for(const [x,z] of [[3,33],[3,40.8],[28,35.6],[28,41.2]])Z.por('palmeira',x,z,x);for(const [x,z] of [[16.2,40.6],[16.2,33]])Z.por('posteParque',x,z);for(const x of [8,12,16,22])Z.por('canteiro',x,42.4,0);Z.por('maquina',26.8,30,0);Z.por('totem',6.0,29.6);
    // jardim de entrada
    Z.grama(43.6,29.6,63,42.8);Z.caminho([[43,36],[48,35.4],[54,37.2],[60,36],[63.4,36]],1.8);for(const [t,x,z] of [['palmeira',46,32],['arvoreOuro',51,32.6],['palmeira',57,31.8],['arvore1',61.6,33],['palmeira',47,40.6],['arvoreOuro',54.4,41],['palmeira',61,40.6]])Z.por(t,x,z,x);Z.por('banco',51.2,38.6,Math.PI);Z.por('banco',57.4,34.9,0);for(const x of [45,58.6])Z.por('posteParque',x,38);
    Z.fila('cerca',.2,43.7,29.2,43.7);Z.fila('cerca',42.8,43.7,64,43.7);
    Z.gente(8,28,{molde:'lia',s:41,faz:'telefone',g:.2});Z.conversa(17.8,30.8,.1,{molde:'davi'},{molde:'nina'});Z.gente(23.6,31,{molde:'robo',s:9,nome:'LUX-4',g:-.4,falas:['Bem-vinda a Nova Prime, viajante.','Siga para o sul e encontrará o mar. Siga para o norte e encontrará um muro.']});
    for(const [x,z] of [[4,37.6],[4.6,33],[12,31.4],[20,31.4],[27.4,37.6],[16.2,36.8],[14,40.6],[46,35.6],[54,37],[61,36]])Z.no(x,z,{passeio:true});
    Z.gente(30,15.4,{molde:'bia',s:71,nome:'Maya',falas:['Primeira vez em Nova Prime? Desça até a orla de noite.','A água acende quando a onda quebra. Eu juro.'],rotina:[[6,[24,29.6],'parado'],[17,[50,36.6],'telefone']]});
  }};
const orbita={id:'c2z2',col:0,lin:0,nome:'Bairro Órbita',moldes:['sora','ivo','caio','marina','davi','lia'],via:{x:28,sul:true},arvores:['arvoreOuro','palmeira'],carros:8,
  monta(Z){
    Z.predio(1.8,12,{cor:ardosia,neon:ROSA,terreo:'portaria',placa:'teatro',andares:3,jeito:'dupla',fac:3,s:4,tela:4,telaL:4.4});
    Z.predio(14,15,{id:'fliper',placa:'fliper',placaL:7,placaAlt:.72,mostra:'fliper',cor:[.38,.32,.62],cor2:[.20,.15,.36],neon:ROXO,luz:[.80,.66,1],andares:3,jeito:'reto',fac:2,s:7,tela:5,telaL:5,vertical:'neo',porta:1.8,para:['fliper','rua'],nome:'Arcade Órbita'});
    Z.predio(29.2,10,{cor:areia,neon:OURO,terreo:'portaria',andares:4,jeito:'reto',fac:4,s:6,sacada:3});
    Z.predio(39.4,12,{id:'x3',cor:salmao,neon:CORAL,mostra:'mercado',toldo:[.98,.62,.48],andares:2,jeito:'degrau',fac:0,s:3,placa:'beba',placaL:4,nome:'Beba Nébula',fechada:'Só abre quando a uva chega. A uva está atrasada.'});
    Z.predio(51.6,12.2,{cor:branco,neon:TURQ,terreo:'portaria',andares:5,jeito:'curvo',fac:1,s:8});
    // quadra e feirinha
    Z.piso(2,29,21,43,[.62,.56,.78],T.piso,16);const {o,c}=Z;o.parte({semSombra:true,semLinha:true},()=>{o.chao(Z.X(3.4),Z.W(31),Z.X(19.6),Z.W(41.6),.130,{cor:[.42,.44,.78],tipo:T.fosco});const l=(a,b,d,e)=>o.chao(Z.X(a),Z.W(b),Z.X(d),Z.W(e),.136,{cor:[.96,.94,1],tipo:T.faixa});l(3.4,31,19.6,31.1);l(3.4,41.5,19.6,41.6);l(3.4,31,3.5,41.6);l(19.5,31,19.6,41.6);l(11.45,31,11.55,41.6);o.torno(Z.X(11.5),.136,Z.W(36.3),[[0,1.7],[.002,1.8]],{cor:[.96,.94,1],tipo:T.faixa,lados:30,fecha:false,linha:0})});
    for(const [x,s] of [[3,1],[20,-1]]){o.parte({},()=>{o.cilindro(Z.X(x),.12,Z.W(36.3),.08,2.9,{cor:[.20,.18,.30],tipo:T.metal,lados:8});o.caixa(Z.X(x+s*.3),2.5,Z.W(36.3),.06,.8,1.3,{cor:[.95,.95,1],tipo:T.brilho,sem:''});o.torno(Z.X(x+s*.62),2.62,Z.W(36.3),[[0,.24],[.04,.24]],{cor:CORAL,tipo:T.neon,b:.6,lados:14,fecha:false})});c.redondo(Z.X(x),Z.W(36.3),.14)}
    for(const x of [6,17])Z.por('posteParque',x,30.2);for(const x of [6,17])Z.por('posteParque',x,42.6);Z.por('banco',11.5,30.2,0);
    Z.piso(35.4,29,63,43,[.80,.72,.70],T.piso,12);for(const [t,x,z,k] of [['carrinho',40,32],['quiosque',48,32.6],['carrinho',56.6,32]])Z.por(t,x,z,0);for(const [x,z,k] of [[39,37.4,TURQ],[45,39.4,CORAL],[51,37.2,OURO],[57,39.2,ROXO]])Z.por('mesaCafe',x,z,0,{cor:k});
    for(const [x,z] of [[36.8,41.6],[62,41.6],[62,30.6]])Z.por('palmeira',x,z,x);for(const x of [42,54])Z.por('posteParque',x,35.4);bolsaoDeMotos(Z,52.2,30.4,[['scooter',[.42,.80,.72]],['scooter',[.96,.70,.80]]],0,TURQ);
    Z.fila('cerca',1.8,43.7,21,43.7);Z.fila('cerca',35,43.7,64,43.7);
    Z.gente(8,34,{molde:'davi',s:12,faz:'parado',g:1.2,falas:['Falta um para completar o time. Você joga?','Brincadeira, faltam nove.']});Z.gente(14.6,38,{molde:'caio',s:18,faz:'acena',g:-1.9});Z.conversa(50,34.8,.2,{molde:'marina'},{molde:'lia'});Z.gente(48,31.4,{molde:'nina',s:27,nome:'Yumi',fixo:true,falas:['Raspadinha que muda de cor! A língua muda junto, já aviso.']});
    for(const [x,z] of [[37,36],[43,35.4],[52,35],[60,36],[42,41.6],[54,41.6],[22,33],[22,40]])Z.no(x,z,{passeio:true});
    Z.gente(24,15.4,{molde:'davi',s:81,nome:'Akira',falas:['Sou o recordista do Arcade Órbita. Em segundo lugar, está meu gato.'],rotina:[[6,[23.4,15.5],'parado'],[13,[50,41.6],'parado'],[18,[19.6,15.5],'telefone']]});
  }};
const egide={id:'c2z3',col:2,lin:0,nome:'Distrito Égide',moldes:['tina','gael','sora','otto','bia','caio'],via:{x:33,sul:true},arvores:['arvore1','palmeira'],carros:8,
  monta(Z){
    const {c,o}=Z;
    Z.predio(.4,14,{id:'armas2',placa:'armas2',placaL:7.4,placaAlt:.74,mostra:'armas',cor:[.44,.46,.58],cor2:[.18,.17,.26],neon:OURO,luz:[.90,.66,.42],andares:2,jeito:'reto',fac:3,s:4,porta:1.8,tela:2,telaL:5,para:['armas2','rua'],nome:'Arsenal Égide'});
    Z.predio(14.8,12,{cor:branco,neon:AZUL,terreo:'portaria',andares:5,jeito:'curvo',fac:2,s:9});
    Z.predio(27.2,12,{cor:salmao,neon:CORAL,terreo:'portaria',andares:3,jeito:'reto',fac:4,s:2,sacada:3});
    Z.predio(39.6,12.4,{id:'tech',placa:'tech',placaL:6,mostra:'tech',cor:ceu,neon:TURQ,luz:[.78,.94,1],andares:3,jeito:'dupla',fac:2,s:6,tela:3,telaL:4,telaX:-1.6,para:['tech','rua'],nome:'Nexo Tech'});
    Z.predio(52.4,10,{cor:ardosia,neon:OURO,terreo:'garagem',placa:'garagem',andares:2,jeito:'reto',fac:1,s:5});
    // praça de treino e jardim
    Z.piso(1,29,26,43,[.70,.68,.76],T.piso,14);Z.por('estatua',13.4,36,0,{sx:1.3,sy:1.2});for(const [x,z,g] of [[7,33,.8],[20,33,-.8],[7,39.4,2.3],[20,39.4,-2.3]])Z.por('banco',x,z,g);for(const [x,z] of [[3,31],[24,31],[3,41.4],[24,41.4]])Z.por('arvoreOuro',x,z,x);for(const x of [9.6,17.2])Z.por('posteParque',x,30.4);for(const x of [9.6,17.2])Z.por('posteParque',x,41.8);for(const x of [11,15.8])Z.por('canteiro',x,42.6,0);
    o.parte({semSombra:true,semLinha:true},()=>{o.chao(Z.X(41),Z.W(30),Z.X(61.4),Z.W(43),.128,{cor:[.40,.39,.50],tipo:T.asfalto});for(let i=0;i<=7;i++)o.chao(Z.X(41.2+i*2.85)-.05,Z.W(31),Z.X(41.2+i*2.85)+.05,Z.W(36),.135,{cor:[.95,.93,1],tipo:T.faixa})});
    parados(c,[['carroSuv',Z.X(42.6),Z.W(33.4),0,[.90,.90,.96]],['carroSedan',Z.X(45.5),Z.W(33.4),Math.PI,[1,.62,.50]],['carroMini',Z.X(51.2),Z.W(33.2),0,[.36,.80,.78]],['carroSedan',Z.X(56.9),Z.W(33.4),0,[.38,.40,.62]]]);for(let i=0;i<7;i++)Z.por('carregador',42.6+i*2.85,30.4,0);
    motoParada(c,Z.X(47.6),Z.W(33.6),0,{cor:[.40,.74,.62]});motoParada(c,Z.X(49.0),Z.W(33.6),0,{tipo:'scooter',cor:[1,.62,.50]});bolsaoDeMotos(Z,52.6,39.2,[['scooter',[.98,.80,.40]],['moto',[.30,.52,.92]],['scooter',[.94,.92,1]]],0,TURQ);
    for(const x of [44,50,56])Z.por('palmeira',x,41.8,x);Z.por('maquina',60.6,38.4,0);Z.por('bicicletas',47,39.4,0);
    Z.fila('cerca',.2,43.7,26,43.7);Z.fila('cerca',40.2,43.7,62.4,43.7);
    Z.conversa(10.4,38.4,.3,{molde:'otto'},{molde:'bia'});Z.gente(16.2,33.2,{molde:'robo',s:6,faz:'parado',g:.4});Z.gente(53.4,36.6,{molde:'caio',s:38,faz:'telefone',g:-2.6});
    for(const [x,z] of [[4,36],[13.4,31.6],[22.6,36],[13.4,40.8],[40.6,38],[50,38],[58,37.6]])Z.no(x,z,{passeio:true});
    Z.gente(11.4,15.5,{molde:'marina',s:91,nome:'Capitã Dandara',falas:['A Égide treina guardas há sessenta anos.','A primeira lição é a mais difícil: não precisar da espada.'],rotina:[[6,[10.6,15.4],'parado'],[12,[13.4,33.4],'parado'],[18,[10.6,15.4],'parado']]});
  }};
const jardim={id:'c2z4',col:0,lin:1,nome:'Jardim Suspenso',moldes:['vovo','mei','ivo','lia','caio','nina'],areia:33.4,via:{x:28,norte:true},arvores:['palmeira','arvoreOuro'],carros:6,
  monta(Z){
    const {o,c}=Z;
    Z.grama(2,1,21,13.6);Z.agua([[7,5.4],[10,3.6],[15,3.8],[17.6,6],[16,8.6],[11,9.2],[7.4,8]]);Z.caminho([[21.6,6],[19.8,8.6],[16.4,10.8],[10,11],[5.4,9.4],[4.2,5.4]],1.6);
    for(const [t,x,z] of [['palmeira',4,2.6],['arvoreOuro',19.2,3.2],['palmeira',12.6,2],['arvoreRosa',3.6,12.2],['palmeira',19.4,12.2]])Z.por(t,x,z,x);c.por('nenufar',{x:Z.X(12),z:Z.W(6.6),y:.285,g:1});Z.por('banco',13.2,12.3,Math.PI);for(const [x,z] of [[6.4,10.8],[18.4,10]])Z.por('posteParque',x,z);
    Z.grama(36,1,62.4,13.6);Z.caminho([[35,7],[42,6.6],[49,8],[56,6.4],[62.8,7]],1.8);Z.por('letreiroJardim',49,12.6,0,{solto:true});for(const s of [-1,1])Z.bloco(49+s*1.9,12.6,.24,.24);
    for(const [t,x,z] of [['arvoreOuro',38,3],['palmeira',44,3.4],['arvoreRosa',50,3],['palmeira',57,3],['arvoreOuro',61,11],['palmeira',40,11.4],['arvoreRosa',55.4,11]])Z.por(t,x,z,x);for(const x of [43,53])Z.por('banco',x,9.4,Math.PI);for(const x of [38,48,59])Z.por('posteParque',x,8.6);Z.por('fonte',45.6,11.2,0,{sx:.55,sy:.7,solto:true});c.redondo(Z.X(45.6),Z.W(11.2),1.45);
    praia(Z);for(const x of [5,14,41,52])Z.por('guardaSol',x,35.4,0,{cor:[TURQ,CORAL,OURO,ROSA][Math.floor(x)%4],y:.08});for(const x of [9.4,20,36,47,58])Z.por('palmeira',x,33,x);for(const x of [4,17,39,55])Z.por('banco',x,30.2,0);for(const x of [11,23,34,45,60])Z.por('posteParque',x,31.4);
    Z.fila('cerca',1.8,.3,21.4,.3);Z.fila('cerca',34.6,.3,62.4,.3);
    Z.conversa(30,31.6,.2,{molde:'lia'},{molde:'caio'});Z.gente(15.4,11,{molde:'bia',s:16,faz:'telefone',g:-2.4});
    for(const [x,z] of [[19.6,8.4],[10,11],[5.2,9],[36.4,6.8],[49,8],[56,6.6],[7,31],[20,31],[30,30.4],[42,31.4],[57,31.4]])Z.no(x,z,{passeio:true});
    Z.gente(9,31.4,{molde:'nina',s:95,nome:'Dona Sofia',falas:['As flores daqui bebem água do mar. Por isso brilham um pouquinho.'],rotina:[[6,[8.4,11],'parado'],[13,[52,7.8],'parado'],[18,[26,31.4],'parado']]});
  }};
const orla={id:'c2z5',col:1,lin:1,nome:'Orla do Porto',moldes:['tina','gael','marina','davi','otto','bia'],areia:33.4,via:{x:36,norte:true},arvores:['palmeira'],carros:7,
  monta(Z){
    Z.predio(.4,13.6,{id:'lamen',placa:'lamen',placaL:7,mostra:'lamen',toldo:[.86,.28,.32],cor:[.72,.46,.46],neon:CORAL,luz:[1,.72,.48],andares:2,jeito:'reto',fac:0,s:4,vertical:'aberto',para:['lamen','rua'],nome:'Lámen do Porto'});
    Z.predio(14.2,14.6,{cor:branco,neon:TURQ,terreo:'portaria',placa:'hotel',andares:4,jeito:'curvo',fac:4,s:6,sacada:4});
    Z.predio(43.2,11,{id:'x4',cor:mar,neon:AZUL,mostra:'livros',andares:2,jeito:'degrau',fac:1,s:7,placa:'escola',nome:'Escola Celeste',fechada:'Aula de mergulho às oito. Já perdi.'});
    Z.predio(54.4,9.2,{cor:areia,neon:OURO,terreo:'portaria',andares:3,jeito:'reto',fac:4,s:8,sacada:2});
    praia(Z);for(const [x,k] of [[6,CORAL],[13,TURQ],[22,OURO],[42,ROSA],[51,TURQ],[59,CORAL]])Z.por('guardaSol',x,35.6,0,{cor:k,y:.08});for(const x of [2.4,17.6,27.6,46.4,56])Z.por('palmeira',x,33,x);for(const x of [9,20,44,54])Z.por('banco',x,30.2,0);for(const x of [5,15,25,34,48,60])Z.por('posteParque',x,31.6);Z.por('carrinho',31,31.2,0);Z.por('quiosque',40,31.6,0);
    Z.conversa(12.2,31.6,.1,{molde:'marina'},{molde:'davi'});Z.gente(16.6,35.8,{molde:'lia',s:29,faz:'telefone',g:.2});Z.gente(31,29.9,{molde:'otto',s:36,nome:'Seu Hugo',fixo:true,falas:['Milho, coco, picolé! E conselhos, se a senhorita quiser.','O conselho de hoje: tire o sapato e pise na areia.']});Z.gente(40,30.3,{molde:'bia',s:42,nome:'Luna',fixo:true,falas:['Quando escurecer, olhe a água. É um bichinho minúsculo que faz ela acender.']});
    for(const [x,z] of [[4,31.4],[18,31.4],[28,32.4],[36,33.6],[45,31.6],[57,31.4],[24,36],[48,36.4]])Z.no(x,z,{passeio:true});
    Z.gente(25,32,{molde:'marina',s:99,nome:'Nara',falas:['Eu surfo só de noite. É como deslizar em cima de estrelas.'],rotina:[[6,[25,36.6],'parado'],[14,[10.8,15.5],'telefone'],[18,[36,36.4],'parado']]});
  }};
const marina={id:'c2z6',col:2,lin:1,nome:'Marina',moldes:['vovo','sora','nina','otto','caio','lia'],areia:34.4,via:{x:33,norte:true},arvores:['palmeira','arvore1'],carros:7,
  monta(Z){
    const {o,c}=Z;
    Z.predio(.6,24.6,{id:'aquario',placa:'aquario',placaL:5,cor:[.40,.62,.76],cor2:[.20,.34,.48],neon:TURQ,terreo:'portaria',porta:2.4,andares:2,jeito:'curvo',fac:2,s:5,tela:0,telaL:0.01,telaA:.01,para:['aquario','rua'],nome:'Aquário de Nova Prime'});
    Z.predio(40.6,12,{cor:salmao,neon:CORAL,terreo:'portaria',andares:3,jeito:'reto',fac:4,s:3,sacada:3});
    Z.predio(52.8,9.6,{id:'x5',cor:branco,neon:AZUL,mostra:'caixas',toldo:[.40,.62,.90],andares:1,jeito:'reto',fac:0,s:6,placa:'sync',placaL:2.6,nome:'Sync',fechada:'Aluguel de barcos. Preciso aprender a remar primeiro.'});
    // cais de madeira com barcos
    praia(Z,{areia:34.4});o.parte({semSombra:false},()=>{for(const x of [14,26,40,52]){for(let i=0;i<9;i++)o.caixa(Z.X(x),.10,Z.W(37.4+i*.80),2.2,.09,.74,{cor:clarear([.74,.56,.46],.9+.05*(i%4)),tipo:T.madeira,ch:.012});for(const s of [-1,1])for(let i=0;i<4;i++)o.cilindro(Z.X(x+s*1.15),-.1,Z.W(37.8+i*2),.09,.75,{cor:[.52,.38,.34],tipo:T.madeira,lados:8,topo:{cor:[1,.84,.5],tipo:T.neon,b:.5}})}});
    for(const [x,z,g] of [[17.4,41.2,.1],[29.6,41.6,-.1],[36.4,41.4,3.1],[48.6,41.2,.08],[55.8,41.6,3.2]])c.por('barco',{x:Z.X(x),z:Z.W(z),y:.02,g});
    for(const x of [3,9,20.6,46,60])Z.por('palmeira',x,33.2,x);for(const x of [6,17,45,57])Z.por('banco',x,30.2,0);for(const x of [11.4,23,43,54.6])Z.por('posteParque',x,31.6);Z.por('totem',12.6,29.8);Z.por('maquina',48.8,29.4,0);
    Z.conversa(33,32.4,.1,{molde:'nina'},{molde:'otto'});Z.gente(14.4,36.4,{molde:'caio',s:47,nome:'Capitão Bruno',falas:['Barco é igual gente: precisa de carinho e de motor revisado.'],g:.3});Z.gente(51.4,33,{molde:'marina',s:53,faz:'telefone',g:-.3});
    for(const [x,z] of [[5,31.4],[14,33.4],[25,31.4],[33,31],[40,33.6],[52,34],[60,31.4]])Z.no(x,z,{passeio:true});
    Z.gente(29,15.5,{molde:'lia',s:58,nome:'Clara',falas:['No aquário tem uma água-viva do tamanho de um carro.','Dos pequenos. Mas ainda assim!'],rotina:[[6,[18,15.5],'parado'],[13,[26,34],'parado'],[18,[7,31.6],'telefone']]});
  }};
export const nova=mapaDaCidade(2,'Nova Prime',{...cores,arvores:arv},[terminal,orbita,egide,jardim,orla,marina],{inicio:'c2z1',legenda:'A cidade do mar que brilha. Palmeiras, praia e neon.'});
