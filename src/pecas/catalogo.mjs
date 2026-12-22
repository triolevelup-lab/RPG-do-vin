// Todas as peças que se repetem ou se mexem. O nome aqui é o nome usado nos mapas.
import {portas} from './portas.mjs';
import {carros} from './carros.mjs';
import {rua,opcoesDaRua} from './rua.mjs';
export const catalogo={...portas,...carros,...rua};
export const opcoesDoCatalogo={vidroBox:{semSombra:true},...opcoesDaRua};
