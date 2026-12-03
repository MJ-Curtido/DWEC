// ============================================================================================================
//  E7 · Una regla nueva: máximo 4 entradas por reserva (1 punto)         DWEC · Parcial 2 · Modelo B · Cine Aurora
// ============================================================================================================
import { Reservas } from "../base/cine.js";

export const MAXIMO = 4;

//  1. La clase lo impide. ReservasLimitadas es un Reservas (hereda de él) cuyo sumar(id) lanza
//     new RangeError("Máximo 4 entradas por reserva") si ya lleva MAXIMO entradas de ese id; si no, suma como siempre.
//       const r = new ReservasLimitadas({ s4: 4 });   r.sumar("s4") → RangeError     r.sumar("s1") → suma
export class ReservasLimitadas extends Reservas {
  sumar(id) {
    if (super.cuantas(id) > MAXIMO) throw new RangeError("Máximo 4 entradas por reserva");
    super.sumar(id);
  }
}

//  2. La tarjeta lo avisa. avisarLimite(tarjeta, entradas): si entradas llega a MAXIMO (o lo pasa), desactiva el botón
//     de la tarjeta (el <li>) y le añade al final un <span class="aviso-item"> con "⚠️ Máximo 4 entradas por reserva".
//     Si no llega, no hace nada.
export function avisarLimite(tarjeta, entradas) {
  const boton = tarjeta.querySelector('.primario');
  
  if (entradas >= MAXIMO) {
    boton.disabled = true;
    const span = document.createElement('span');
    span.className = "aviso-item";
    span.textContent = "⚠️ Máximo 4 entradas por reserva";
    tarjeta.append(span);
  }
}

//  3. Lo guardado también lo cumple. limitarReservas(guardadas) recibe lo leído de localStorage y devuelve un objeto
//     NUEVO en el que ninguna sesión pasa de MAXIMO (el que recibe no cambia):
//       limitarReservas({ s1: 6, s4: 2 }) → { s1: 4, s4: 2 }
export function limitarReservas(guardadas) {
  const result = {};

  for (const [key, value] of Object.entries(guardadas)) {
    result[key] = value > MAXIMO ? MAXIMO : value;
  }

  return result;
}
