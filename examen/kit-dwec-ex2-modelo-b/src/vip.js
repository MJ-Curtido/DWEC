// ============================================================================================================
//  E2 · Herencia y error propio (1,5 puntos)                             DWEC · Parcial 2 · Modelo B · Cine Aurora
// ============================================================================================================
import { Sesion } from "./sesion.js";
import { redondear } from "../base/cine.js";

//  1. AforoError: un error propio que hereda de Error. Se crea con  new AforoError(sesion, pedidas)  y tiene:
//       - message → "Solo quedan 6 plazas para Robots en la Luna"   (las plazas libres y la película)
//       - name    → "AforoError"
//       - pedidas → las entradas que se pedían
export class AforoError extends Error {
  constructor(sesion, pedidas) {
    super(`Solo quedan ${sesion.libres} plazas para ${sesion.pelicula}`);
    this.name = "AforoError";
    this.pedidas = pedidas;
  }
}

//  2. SesionVIP: una Sesion (hereda de ella) en butaca reclinable, que cuesta 4,50 € más.
//       - get precioFinal → el precioFinal de Sesion (con super) más 4,50 €, redondeado con redondear()
//       - get esVIP       → true
//     Ejemplo:  new SesionVIP({ id: "s2", pelicula: "Robots en la Luna", sala: "Sala VIP", hora: "19:30", precio: 7.5, libres: 6 })
//               .precioFinal → 12
export class SesionVIP extends Sesion {
  constructor({ id, pelicula, sala, hora, precio, libres }) {
    super({ id, pelicula, sala, hora, precio, libres })
  }

  get precioFinal() {
    return redondear(super.precioFinal + 4.5)
  }

  get esVIP() {
    return true;
  }
}

//  3. comprobarAforo(sesion, entradas): si se piden más entradas de las plazas libres, lanza un AforoError;
//     si hay bastantes, devuelve true.
//       comprobarAforo(robots, 7) → AforoError: "Solo quedan 6 plazas para Robots en la Luna"
//       comprobarAforo(robots, 6) → true
export function comprobarAforo(sesion, entradas) {
  if (entradas > sesion.libres) throw new AforoError(sesion, entradas);
  return true;
}
