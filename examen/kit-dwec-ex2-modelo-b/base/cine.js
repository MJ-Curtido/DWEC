// base/cine.js · piezas que ya vienen hechas (NO LAS TOQUES). Puedes usarlas en tus ejercicios.

// Redondea a 2 decimales:  redondear(11.999999) → 12
export const redondear = (n) => Math.round(n * 100) / 100;

// Precio en euros, como se escribe en España:  formatoPrecio(7.5) → "7,50 €"
export const formatoPrecio = (n) => `${n.toFixed(2).replace(".", ",")} €`;

// ¿Es una hora válida, de "00:00" a "23:59"?   esHora("18:30") → true   esHora("25:00") → false   esHora("7:5") → false
export function esHora(texto) {
  if (typeof texto !== "string" || !/^\d\d:\d\d$/.test(texto)) return false;
  const [horas, minutos] = texto.split(":").map(Number);
  return horas <= 23 && minutos <= 59;
}

// Lo que hace el cine cuando se pulsa algo. Lo rellena la página (base/pagina.js); en el E4 solo lo llamas:
//   cine.reservar("s2")                               → reserva una entrada de la sesión s2
//   cine.alta({ pelicula, sala, hora, plazas, vip })   → añade una sesión nueva a la cartelera
export const cine = {
  reservar(id) {},
  alta(datos) {},
};

// Las reservas: cuántas entradas lleva de cada sesión (por su id).
//   const r = new Reservas({ s1: 2 });   r.cuantas("s1") → 2   r.sumar("s1");   r.cuantas("s1") → 3
//   JSON.stringify(r) → '{"s1":3}'
export class Reservas {
  #entradas;

  constructor(guardadas = {}) {
    this.#entradas = { ...guardadas };
  }

  cuantas(id) {
    return this.#entradas[id] ?? 0;
  }

  sumar(id) {
    this.#entradas[id] = this.cuantas(id) + 1;
  }

  toJSON() {
    return { ...this.#entradas };
  }
}
