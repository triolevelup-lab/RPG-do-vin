// Quem a gente controla muda o que se diz. As falas do jogo foram escritas para a Rachel;
// aqui estão as mesmas situações na voz do Makoto (calmo, observador) e o que os outros
// dizem para ele. O que não estiver na lista só passa para o masculino.
// A saudação também acompanha o relógio: ninguém diz "bom dia" às nove da noite.
const DELE=new Map(Object.entries({
  // ---- lojas de armas
  'Ela vibra na mão. Como se quisesse ir para a rua.':'Bem equilibrada. O fio corta o ar sem fazer barulho.',
  'Bonito e barulhento. Combina com esta cidade.':'Chama atenção demais. Não é para mim.',
  'Duas são melhores que uma. Sempre achei isso.':'Rápidas. Quem usa isto precisa pensar antes de se mover.',
  'Um escudo que cabe no bolso. O futuro é prático.':'Defender também é um jeito de vencer.',
  'Preciso de um apartamento maior só para guardar isto.':'Alcance longo. Mantém a distância... gosto disso.',
  'Serviriam para abrir pote de geleia também.':'Prefiro as mãos livres. Assim eu sinto o ar.',
  'Eu mal consigo levantar o olhar para ele.':'Pesado. É um golpe só, e não dá para errar.',
  'Leve. Bem mais leve do que parece.':'Leve. O peso está todo no cabo.',
  'Desculpa, amigo. Hoje não.':'O peso dele está todo no pé de trás. Cairia fácil.',
  'Ele já apanhou bastante. Dá para ver.':'As marcas estão quase todas do lado esquerdo. Quem treina aqui é canhoto.',
  'Eu só queria uma dica, e ganhei um elogio.':'Eu só perguntei. Mas obrigado.',
  // ---- moda
  'Essa sou eu. Só que com outro clima.':'Gosto desta camiseta. Vou ficar com ela.','Vou ficar com a que estou usando.':'Gosto desta camiseta. Vou ficar com ela.',
  'Lindo. Onde eu usaria isto? ...No mercado, provavelmente.':'Muita luz para pouco tecido.','Roxo. Claro que eu gostei. É roxo.':'Roxo não. Verde, talvez.',
  'Querida! Essa jaqueta roxa foi feita para você.':'Olá! Listras verdes, óculos redondos... alguém aqui entende de estilo.','Bolso que acende?':'E um bolso que acende?',
  // ---- mercado
  'Suco de uva, suco de nuvem, suco de... "surpresa". Não, obrigada.':'Suco de "surpresa". Prefiro água.','Gelado aqui. Daria para morar nesta porta no verão.':'Ar frio. Dá para sentir por onde ele passa.',
  'Biscoito, macarrão, biscoito em forma de macarrão. O futuro chegou.':'Vinte tipos de macarrão. Eu levo sempre o mesmo.','Preciso de café. E de um saquinho para levar o café.':'Um café resolveria. Mas é melhor comer alguma coisa também.',
  'Vou levar uma laranja. Vou mesmo. Amanhã.':'As maçãs verdes estão boas. A cor não engana.','Então eu volto amanhã e pergunto de novo.':'Alguém deveria perguntar mais vezes.',
  'Obrigado por perguntar. Você é a primeira hoje.':'Obrigado por perguntar. Você é o primeiro hoje.',
  // ---- livraria
  '"A cidade que acordou primeiro." Já li. Duas vezes. Leria de novo.':'"A cidade que acordou primeiro." Esse eu ainda não li.','Um romance entre duas torres. Alto nível.':'Um romance entre duas torres. Nenhuma das duas sai do lugar. Faz sentido.',
  '"Nexus Prime antes da luz." Não consigo imaginar esta cidade no escuro.':'"Nexus Prime antes da luz." Quero entender como tudo começou.','Tem uma escadinha de brinquedo. Ou talvez ela seja para robôs.':'A última prateleira está sem pó. Alguém mexeu ali faz pouco tempo.',
  'Só um capítulo. Eu disse isso ontem também.':'Silêncio, luz baixa e um livro. Eu poderia ficar aqui.','Ele piscou devagar para mim. Isso quer dizer amor.':'Gatos confiam em quem não tem pressa.',
  'Boa leitura, Rachel. Fale baixo, as páginas estão dormindo.':'Boa leitura, rapaz. Fale baixo, as páginas estão dormindo.','Parece... familiar.':'Vou procurar.',
  // ---- arcade
  'Eu nasci para isso!':'Era só prestar atenção no padrão.','Nada mal. Mais uma?':'Bom. Mas eu errei duas vezes.','O botão travou. Tenho certeza de que o botão travou.':'Preciso de outra estratégia.',
  'Quase. Quase. QUASE. ...Fica para a próxima.':'A garra só fecha com força uma vez a cada sete tentativas.','A garra é fraca de propósito. Minha teoria é sólida.':'O da ponta está mais solto. É ele que eu tentaria.',
  // ---- lámen, oficina e aquário
  'Quente, salgado, perfeito. Por que eu não moro aqui?':'Quente. Era disso que eu precisava.','Doze horas? Eu não espero nem o elevador.':'Doze horas sem pressa. Eu respeito isso.',
  'Entrega cartas e foge de pombos. Os pombos estão ganhando.':'Três arranhões na asa esquerda. Os pombos atacam sempre do mesmo lado.','Rega plantas sozinho. Minha samambaia precisa conhecer este drone.':'Rega plantas sozinho. Alguém pensou nisso com carinho.',
  'Voa em cima de você quando chove. Eu quero. Eu PRECISO.':'Voa contra o vento sem tremer. Bom trabalho.','A etiqueta diz só "não pergunte". Então não vou perguntar.':'A etiqueta diz "não pergunte". Agora eu quero saber.',
  'E ela elogia quem come o pão?':'O pão deve ficar contente.','Tenho uma TV da minha avó que só pega um canal.':'Meus óculos entortam sempre para o mesmo lado.',
  'Do tamanho de um carro... dos pequenos. Clara não mentiu.':'Ela não luta contra a corrente. Só acompanha.','Ela pulsa devagar, como se estivesse sonhando.':'Respira no mesmo ritmo que a água.',
  'Um peixe laranja está me seguindo. Oi. Oi. Ele não pisca.':'O laranja está me observando. Justo. Eu também estou.','As plantas se mexem como se tocasse uma música.':'Parece vento, só que debaixo da água.',
  'Tudo aqui acende sozinho. Até o escuro tem luz em Nova Prime.':'Quanto mais escuro, mais dá para ver.','Combina. Muito.':'Combina.',
  // ---- garagem do Residencial Eclipse
  'Um minicarro rosa. Deve ser da vizinha do quinto andar.':'Pequeno. Cabe em qualquer vaga.','Cabe uma pessoa, uma bolsa e meia opinião.':'Cabe uma pessoa só. Bom para pensar.','Esse carro nunca sai daqui. Acho que ele mora no prédio também.':'Tem poeira nos pneus. Este aqui não sai faz tempo.',
  'A van do pessoal da mudança. De novo.':'Uma van de mudança. Alguém está começando de novo.','Vermelha. Bonita, mas a minha é roxa e preta.':'Vermelha. O motor ainda está morno.','Uma lambreta branca. Fofa. Só que não é a minha.':'Uma lambreta branca, bem cuidada.',
  'Lambreta verde-água. A minha faz bem mais barulho.':'Verde-água. Boa cor.','Preta demais. A minha tem roxo, dourado e um gatinho no chaveiro.':'Toda preta. De noite, ninguém vê.',
  'Ferramentas de todo mundo e de ninguém.':'Cada ferramenta no seu lugar. Alguém aqui é caprichoso.','Foi aqui que eu troquei a corrente da minha moto. Levou o domingo inteiro.':'Cheiro de óleo novo. Alguém trabalhou aqui hoje.',
  // ---- Bytelab
  'Vinte e seis cubinhos e um que fugiu. É o meu favorito.':'Vinte e seis cubos e um fora do lugar. De propósito, eu acho.','Dizem que cada cubo guarda uma linha de código de quem já trabalhou aqui.':'Ela gira sem motor nenhum à vista. Interessante.',
  'Suco de nébula. Ninguém sabe do que é feito, e todo mundo toma.':'Suco de nébula. O rótulo não diz do que é feito.','De graça e ruim. A combinação perfeita. O da Luna ganha fácil.':'De graça. Desconfio, mas aceito.','Cheira tão bem que eu esqueci o que vim fazer.':'Obrigado. O cheiro está ótimo.',
  'Bom dia. Pode passar, eu conheço o seu capacete.':'Bom dia. Visitante espera na recepção, combinado?',
  // ---- metrô
  'A catraca lê a pulseira. Não preciso de bilhete.':'A catraca lê a pulseira. Dá para passar sem tocar em nada.','Bilhete de papel virou lembrança de turista.':'Um bilhete de papel. O pai guarda um igual dentro de um livro.',
  'Uma linha só, de Nexus Prime a Nova Prime. Difícil se perder.':'Uma linha só, duas cidades. Simples. Gosto assim.','O trem passa de três em três minutos.':'De três em três minutos. Nem um segundo a mais.',
  'Suco de lichia, chá gelado e uma lata que só diz "surpresa".':'Chá gelado. O resto é doce demais.','Chá gelado. O barulho da latinha caindo ecoa no túnel inteiro.':'O eco da latinha vai até o fim do túnel... e volta.',
  'Limpinho. O robô da limpeza merece um aumento.':'Limpo. O robô daqui trabalha em silêncio.','Um bilhete só de ida, um de volta, e um chocolate. Ah, isto não vende chocolate?':'Ida e volta... Você tem para onde voltar. Isso é bom.',
  // ---- ruas das duas cidades
  'A Flora abre mais tarde. O cheiro já está maravilhoso.':'Fechada. Mesmo assim dá para sentir as flores daqui.','Vitrine linda. "Voltamos às dez."':'"Voltamos às dez." Então eu volto às dez.','Rachel! Bom dia, meu bem.':'Bom dia, meu filho. Dê um abraço na sua mãe por mim.',
  '"Acesso só com crachá." Um dia eu ainda subo até o topo.':'"Acesso só com crachá." O vento lá no topo deve ser bom.','Fechado, mas o som lá dentro continua tocando.':'Fechado. A música lá dentro continua.','Peças para carros. Eu nem tenho carro.':'Peças para carros. Prefiro andar.',
  'Loja de lâmpadas. Fechada de dia. Faz sentido.':'Loja de lâmpadas. Fechada, e mesmo assim toda acesa.','"Voltamos na próxima fornada." O cheiro está aqui, o pão não.':'"Voltamos na próxima fornada." Dá para esperar.',
  'Roupas de praia. Volto quando tiver coragem de entrar no mar.':'Roupas de praia. Não combinam muito comigo.','Doces de vitrine. Só para olhar... por enquanto.':'Doces de vitrine. Bonitos demais para comer.','Só abre quando a uva chega. A uva está atrasada.':'Fechado. A caixa vazia na porta explica o motivo.',
  'Aluguel de barcos. Preciso aprender a remar primeiro.':'Aluguel de barcos. Com vento a favor, eu iria.','Aula de mergulho às oito. Já perdi.':'Aula de mergulho às oito. Quem sabe amanhã.','Fechado agora. Talvez mais tarde.':'Fechado. As luzes de dentro também estão apagadas.',
  'Milho, coco, picolé! E conselhos, se a senhorita quiser.':'Milho, coco, picolé! E conselhos, se o rapaz quiser.'
}));
const masculino=t=>t.replace(/\bRachel\b/g,'Makoto').replace(/\bObrigada\b/g,'Obrigado').replace(/\bobrigada\b/g,'obrigado').replace(/\bBem-vinda\b/g,'Bem-vindo').replace(/\bbem-vinda\b/g,'bem-vindo').replace(/\bcidadã\b/g,'cidadão').replace(/\ba senhorita\b/g,'o senhor').replace(/\bdona Makoto\b/g,'Makoto').replace(/\bsozinha\b/g,'sozinho');
const saudar=(t,h)=>{if(/boa tarde/i.test(t))return t;const s=h<5||h>=18?['Boa noite','boa noite','noite']:h>=12?['Boa tarde','boa tarde','tarde']:null;return s?t.replace(/\bBom dia\b/g,s[0]).replace(/\bbom dia\b/g,s[1]).replace(/\ba minha manhã\b/g,'a minha '+s[2]):t};
export const voz=(texto,quem,hora)=>typeof texto==='string'?saudar(quem==='makoto'?DELE.get(texto)??masculino(texto):texto,hora):texto;
