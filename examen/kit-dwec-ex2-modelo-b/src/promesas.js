// ============================================================================================================
//  E5 · Promesas (1,5 puntos)                                            DWEC · Parcial 2 · Modelo B · Cine Aurora
// ============================================================================================================

//  1. conTiempoLimite(promesa, ms) · una CARRERA entre dos promesas: la de la taquilla y un reloj. Gana la primera.
//     Paso 1. Crea el reloj:  new Promise((resolve, reject) => { … })  y dentro un setTimeout que, a los ms
//             milisegundos, llame a  reject(new Error("La taquilla no responde")).
//     Paso 2. Ponlas a competir con  Promise.race([promesa, reloj])  y DEVUELVE lo que te da. No hace falta async.
//       la taquilla contesta "ok" a los 100 ms    → conTiempoLimite(p, 500) se cumple con "ok"        (gana la taquilla)
//       la taquilla contesta a los 900 ms         → se rechaza con Error "La taquilla no responde"   (gana el reloj)
//       falla a los 100 ms con Error("Sala completa") → se rechaza con SU error, "Sala completa"
export function conTiempoLimite(promesa, ms) {
  const reloj = new Promise((resolve, reject) => {
    setTimeout(() => {
      reject(new Error("La taquilla no responde"));
    }, ms)
  });

  return Promise.race([promesa, reloj]);
}

//  2. resumenReservas(promesas, ms = 3000) · cuenta cuántas reservas han ido bien, cuántas mal y cuántas sin respuesta.
//     Paso 1. A cada reserva, su tiempo límite: recorre la lista con map → conTiempoLimite(reserva, ms).
//     Paso 2. Espera a que acaben TODAS, también las que fallan:  await Promise.allSettled(lista)
//             (Promise.all NO sirve: se para en el primer fallo).
//     Paso 3. allSettled da un objeto por reserva:  { status: "fulfilled", value }  o  { status: "rejected", reason }.
//             Cuenta:  "fulfilled" → confirmadas
//                      "rejected" y reason.message === "La taquilla no responde" → sinRespuesta
//                      cualquier otro "rejected" → rechazadas
//     Paso 4. Devuelve  { confirmadas: 5, rechazadas: 1, sinRespuesta: 1 }
//     Se ve en la página, en «Reservas de hoy» (tarda unos 3 s).
export async function resumenReservas(promesas, ms = 3000) {
  const lista = promesas.map((reserva) => {
    conTiempoLimite(reserva, ms)
  });

  const resultado = await Promise.allSettled(lista);

  const confirmadas = resultado.filter((element) => element.status === "fulfilled").length;
  const rechazadas = resultado.filter((element) => element.status === "rejected" && element.reason.message !== "La taquilla no responde").length;
  const sinRespuesta = resultado.filter((element) => element.status === "rejected" && element.reason.message === "La taquilla no responde").length;

  return {confirmadas, rechazadas, sinRespuesta};
}
