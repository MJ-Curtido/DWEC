// ============================================================================================================
//  E6 · Cargar y guardar (1,5 puntos)                                    DWEC · Parcial 2 · Modelo B · Cine Aurora
// ============================================================================================================
import { Sesion } from "./sesion.js";
import { SesionVIP } from "./vip.js";

const CLAVE = "aurora-reservas"; // la clave de las reservas en localStorage

//  1. cargarSesiones(url) · trae las sesiones del servidor y las convierte en objetos de nuestras clases.
//     Paso 1. const res = await fetch(url);
//     Paso 2. Si res.ok es false (p. ej. la ruta no existe → 404), LANZA
//               new Error("No se han podido cargar las sesiones (404)")   con res.status en lugar del 404.
//     Paso 3. const datos = await res.json();   → un array de objetos normales (aún no son Sesion).
//     Paso 4. Con map, cada dato:  si trae vip: true → new SesionVIP(dato);  si no → Sesion.desdeJSON(dato).
//     Paso 5. Devuelve ese array.
//       await cargarSesiones("/api/sesiones.json") → [Sesion, SesionVIP, Sesion, …]   (6 sesiones)
//     En la página: arriba pone «6 … cargadas de /api/sesiones.json». Prueba el error con  ?api=/api/no-existe.json
export async function cargarSesiones(url) {
  const res = await fetch(url);
  if (!res.ok) new Error(`No se han podido cargar las sesiones (${res.status})`);

  const datos = await res.json();
  const sesiones = datos.map((dato) => {
    if (dato.vip) new SesionVIP(dato);
    else Sesion.desdeJSON(dato);
  })

  return sesiones;
}

//  2. guardarReservas(reservas) · localStorage solo guarda TEXTO: pásalo a texto con JSON.stringify y guárdalo con
//     localStorage.setItem(CLAVE, texto).
//       guardarReservas({ s1: 2, s4: 1 })  →  localStorage tiene "aurora-reservas" = '{"s1":2,"s4":1}'
export function guardarReservas(reservas) {
  const json = JSON.stringify(reservas);

  localStorage.setItem(CLAVE, json);
}

//  3. leerReservas() · lo contrario: localStorage.getItem(CLAVE) y JSON.parse para volver a tener un objeto.
//     Paso 1. Todo dentro de  try { … } catch { … }: con basura ("hola") JSON.parse revienta → en el catch, devuelve {}.
//     Paso 2. Si no hay nada guardado, getItem da null → devuelve también {}.
//       con '{"s1":2}' guardado → { s1: 2 }      sin nada → {}      con 'hola' → {} (sin error)
//     Para probarlo: reserva alguna entrada y recarga con F5; tiene que seguir ahí.
export function leerReservas() {
  try {
    const json = localStorage.getItem(CLAVE);
  
    const reservas = JSON.parse(json);

    return reservas;
  } catch (e) {
    return {};
  }
}
