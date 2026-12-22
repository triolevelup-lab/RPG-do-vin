// O índice de todos os mapas do jogo. Só um fica carregado por vez.
import {quarto,banheiro,corredor1,banheiroVisita,cinema,cozinha,corredor2,sala,quartoVelho} from './apartamento.mjs';
import {predio,elevador} from './predio.mjs';
import {cafe,moda,mercado,livros,armas1,armas2,fliper,lamen,tech,aquario} from './lojas.mjs';
import {aurora} from './aurora.mjs';
import {lumen} from './lumen.mjs';
export const cidades=[aurora,lumen];
export const lugares={quarto,banheiro,corredor1,banheiroVisita,cinema,cozinha,corredor2,sala,quartoVelho,predio,elevador,cafe,moda,mercado,livros,armas1,armas2,fliper,lamen,tech,aquario,...aurora.fazer(),...lumen.fazer()};
