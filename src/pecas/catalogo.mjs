// Todas as peças que se repetem ou se mexem. O nome aqui é o nome usado nos mapas.
import {portas} from './portas.mjs';
import {carros} from './carros.mjs';
import {motos} from './motos.mjs';
import {rua,opcoesDaRua} from './rua.mjs';
import {miudezas,opcoesDasMiudezas} from './miudezas.mjs';
import {empresa} from './empresa.mjs';
import {trem,opcoesDoTrem} from './trem.mjs';
export const catalogo={...portas,...carros,...motos,...rua,...miudezas,...empresa,...trem};
export const opcoesDoCatalogo={vidroBox:{semSombra:true},...opcoesDaRua,...opcoesDasMiudezas,...opcoesDoTrem};
