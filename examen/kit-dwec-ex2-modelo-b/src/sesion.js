// ============================================================================================================
//  E1 · class Sesion (1,5 puntos)                                        DWEC · Parcial 2 · Modelo B · Cine Aurora
// ============================================================================================================
import { esHora } from "../base/cine.js";

//  Una sesión de la cartelera. Se crea con un objeto (así vienen en /api/sesiones.json):
//    new Sesion({ id: "s1", pelicula: "El faro del norte", sala: "Sala 1", hora: "18:00", precio: 7.5, libres: 42 })
//
//  1. El constructor guarda id, pelicula, sala, hora y precio, y las plazas libres PASANDO POR EL SETTER. Antes valida:
//       - pelicula que no es un texto, o está vacía ("" o solo espacios)  → lanza TypeError
//       - hora que no es válida (usa esHora, que ya está hecha)            → lanza RangeError
//  2. Las plazas libres van en un campo PRIVADO #libres, con:
//       - get libres()  → las devuelve
//       - set libres(n) → si n no es un número entero mayor o igual que 0, lanza RangeError; si lo es, lo guarda
//  3. get completa → true si no quedan plazas libres, false si quedan.
//  4. static desdeJSON(datos) → devuelve una Sesion nueva con esos datos.
//
//  Ejemplo:
//    const faro = Sesion.desdeJSON({ id: "s1", pelicula: "El faro del norte", sala: "Sala 1", hora: "18:00", precio: 7.5, libres: 2 });
//    faro.completa → false        faro.libres = 0;   faro.completa → true
//    faro.libres = -1 → RangeError                   new Sesion({ pelicula: "Up", hora: "25:00", libres: 9 }) → RangeError
// ============================================================================================================

export class Sesion {
  #libres;

  constructor({ id, pelicula, sala, hora, precio, libres }) {
    if (!pelicula.trim() || typeof pelicula.trim() !== 'string') throw new TypeError("Pelicula tiene que ser una cadena");
    if (!esHora(hora)) throw new RangeError("Hora no válida");
    this.id = id;
    this.pelicula = pelicula.trim();
    this.sala = sala;
    this.hora = hora;
    this.precio = precio;
    this.libres = libres;
  }

  get libres() {
    return this.#libres;
  }

  set libres(n) {
    if (!Number.isInteger(n) || (Number.isInteger(n) && n < 0)) throw new RangeError("Libres tiene que ser un entero mayor o igual a 0");
    
    this.#libres = n;
  }

  get completa() {
    return this.libres ? false : true;
  }

  // 👀 Ya hecho: el precio que se cobra. Las sesiones VIP (E2) lo cambian.
  get precioFinal() {
    return this.precio;
  }

  // 👀 Ya hecho: una sesión normal no es VIP.
  get esVIP() {
    return false;
  }

  static desdeJSON(datos) {
    return new Sesion({id: datos.id, pelicula: datos.pelicula, sala: datos.sala, hora: datos.hora, precio: datos.precio, libres: datos.libres});
  }
}
