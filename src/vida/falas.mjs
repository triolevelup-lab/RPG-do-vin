// O que as pessoas dizem. Cada morador sorteia um assunto e fica com ele.
export const nomes=[['Íris','Luna','Maya','Helena','Yumi','Clara','Dandara','Sofia','Nara','Aiko','Bruna','Zoe'],['Téo','Kaio','Ícaro','Bento','Ravi','Hugo','Noah','Caetano','Enzo','Akira','Davi','Otto'],['B-17','Pixo','Zeta','LUX-4','Orbi','Nix-9']];
const rua=[
  ['Bom dia! Ou boa tarde... com essas luzes eu sempre me perco.'],['Você viu a torre Horizon de noite? Parece que ela respira.'],['Atravesse sempre na faixa. Aqui os carros param mesmo, pode confiar.'],
  ['O Café Luar mudou o cardápio.','A torta de amora agora vem com calda azul. Estranho e delicioso.'],['Estou indo pegar o ônibus para Nova Prime. Dizem que o mar de lá brilha.'],['Meu apartamento fica no trigésimo andar. O elevador é o meu lugar favorito.'],
  ['Shh... estou contando quantos drones passam por hora.','Cento e doze. Recorde.'],['Se for ao parque, sente perto do lago. É o lugar mais calmo da cidade.'],['Minha irmã trabalha na Vektor. Ela diz que lâmina boa canta quando corta o ar.'],
  ['Adorei o seu cabelo! Dá muito trabalho?'],['Choveu ontem e a rua inteira virou espelho. Tirei umas trezentas fotos.'],['Você também acha que as placas de neon mudam de humor?'],
  ['Estou atrasada. Estou sempre atrasada. Tchau!'],['Hoje é dia de lámen. Todo dia é dia de lámen.'],['Li que vão abrir mais uma linha de ônibus. Finalmente!'],['O segredo de morar aqui é ter um bom casaco e um sapato confortável.'],
  ['Trabalho de noite, então para mim agora é madrugada. Boa sorte para nós.'],['Meu gato fugiu três vezes esta semana. Ele tem um cartão de ônibus, eu juro.']
],robos=[['Olá, cidadã. Temperatura agradável. Conversa agradável. Fim do relatório.'],['Eu varro esta calçada há mil e quatro dias.','É uma calçada muito boa.'],['Precisa de direções? O ponto de ônibus tem uma placa azul acesa.'],['Bip. Isso foi uma piada. Estou aprendendo.'],['Faixa de pedestres: respeitada por 99,8% dos carros. Estou de olho nos outros.']];
export function falasDaRua(s,molde){const L=molde==='robo'?robos:rua;return L[(s*13+5)%L.length]}
