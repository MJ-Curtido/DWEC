// base/apoyo.js · lo que usa la página mientras un ejercicio aún no funciona (NO LO TOQUES).

// Las sesiones de /api/sesiones.json ya construidas, para ver las tarjetas aunque E1, E2 o E6 no estén.
export const sesionesDeEjemplo = [
  { id: "s1", pelicula: "El faro del norte", sala: "Sala 1", hora: "18:00", precio: 7.5, libres: 42, precioFinal: 7.5, completa: false, esVIP: false },
  { id: "s2", pelicula: "Robots en la Luna", sala: "Sala VIP", hora: "19:30", precio: 7.5, libres: 6, precioFinal: 12, completa: false, esVIP: true },
  { id: "s3", pelicula: "La última receta", sala: "Sala 2", hora: "20:15", precio: 7.5, libres: 0, precioFinal: 7.5, completa: true, esVIP: false },
  { id: "s4", pelicula: "Tormenta de verano", sala: "Sala 3", hora: "22:00", precio: 6, libres: 15, precioFinal: 6, completa: false, esVIP: false },
  { id: "s5", pelicula: "Pequeños gigantes", sala: "Sala 1", hora: "16:45", precio: 6, libres: 80, precioFinal: 6, completa: false, esVIP: false },
  { id: "s6", pelicula: "Noche de estrellas", sala: "Sala VIP", hora: "22:30", precio: 8, libres: 3, precioFinal: 12.5, completa: false, esVIP: true },
];

// Una sesión nueva del formulario cuando E1 o E2 aún no funcionan.
export function sesionSencilla(datos) {
  return { ...datos, precioFinal: datos.precio, completa: datos.libres === 0, esVIP: false };
}

// Tarjetas mínimas (solo la película y el botón) para probar E4 y E7 antes de tener el E3.
export function pintarSencillo(lista, contenedor) {
  contenedor.replaceChildren();
  for (const sesion of lista) {
    const tarjeta = document.createElement("li");
    tarjeta.className = "item sencilla";
    tarjeta.textContent = sesion.pelicula;
    const boton = document.createElement("button");
    boton.className = "primario";
    boton.dataset.id = sesion.id;
    boton.textContent = "Reservar";
    tarjeta.append(boton);
    contenedor.append(tarjeta);
  }
}

// Reservas de mentira para el E5: unas llegan, otra falla y otra tarda demasiado.
const llega = (ms, valor) => new Promise((resolve) => setTimeout(() => resolve(valor), ms));
const falla = (ms, texto) => new Promise((resolve, reject) => setTimeout(() => reject(new Error(texto)), ms));
export function reservasDeHoy() {
  return [llega(200, "reserva 1"), llega(500, "reserva 2"), llega(900, "reserva 3"), falla(700, "Sala completa"), llega(1100, "reserva 5"), llega(1500, "reserva 6"), llega(6000, "reserva 7")];
}
