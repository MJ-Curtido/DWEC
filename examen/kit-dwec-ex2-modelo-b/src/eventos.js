// ============================================================================================================
//  E4 · Eventos del cine (1,5 puntos)                                    DWEC · Parcial 2 · Modelo B · Cine Aurora
// ============================================================================================================
import { cine, esHora } from "../base/cine.js";

//  activarCine(raiz): `raiz` es el <main id="cine"> de la página.
//
//  1. Botones «Reservar»: UN SOLO listener de click, en la lista (raiz.querySelector(".lista")), no uno en cada
//     botón: así vale también para las tarjetas que se pinten después. Cuando llegue un clic, busca el botón con
//     data-id que se ha pulsado (con closest). Si el clic no ha sido en un botón, no hace nada. Si ha sido en uno,
//     llama a cine.reservar(id) con el id de su dataset.
//  2. Formulario «Nueva sesión» (raiz.querySelector("#nueva")). Al enviarlo:
//       - la página no se recarga;
//       - lee los campos con FormData (se llaman pelicula, hora, plazas, sala y vip);
//       - si la hora no es válida (esHora): escribe "La hora tiene que estar entre 00:00 y 23:59" en
//         <span id="error-hora"> y no sigas;
//       - si está bien: borra el mensaje de error, llama a
//         cine.alta({ pelicula, sala, hora, plazas, vip })   (plazas como número; vip true o false)
//         y vacía el formulario (reset).
//
//  Ejemplo: Película «Los guardianes del valle», Hora «21:10», Plazas «80», Sala 2, casilla sin marcar →
//           cine.alta({ pelicula: "Los guardianes del valle", sala: "Sala 2", hora: "21:10", plazas: 80, vip: false })
export function activarCine(raiz) {
  const lista = raiz.querySelector(".lista");
  lista.addEventListener('click', (e) => {
    const boton = e.target.closest("button[data-id]");
    if (!boton) return;

    const id = boton.dataset.id;

    cine.reservar(id);
  })

  const form = raiz.querySelector("#nueva");
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const data = new FormData(form);

    const pelicula = data.get('pelicula');
    const sala = data.get('sala');
    const hora = data.get('hora');
    const plazas = Number(data.get('plazas'));
    const vip = Boolean(data.get('vip'));

    const errorHora = form.querySelector('#error-hora');
    if (esHora(hora)) {
      errorHora.textContent = '';
    } else {
      errorHora.textContent = "La hora tiene que estar entre 00:00 y 23:59";
      return;
    }

    cine.alta({ pelicula, sala, hora, plazas, vip })
    form.reset();
  })
}
