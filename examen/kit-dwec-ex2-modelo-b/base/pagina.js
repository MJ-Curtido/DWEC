// base/pagina.js · la página del examen (NO LA TOQUES). Junta tus siete ejercicios.
// Si uno aún no funciona, usa una versión sencilla para que puedas probar los demás, y lo dice en «Avisos del kit».
import { cine, Reservas, formatoPrecio } from "./cine.js";
import { sesionesDeEjemplo, sesionSencilla, pintarSencillo, reservasDeHoy } from "./apoyo.js";

const CLAVE = "aurora-reservas";
const raiz = document.querySelector("#cine");
const lista = raiz.querySelector(".lista");
const avisos = new Set();

function avisar(texto) {
  if (avisos.has(texto)) return;
  avisos.add(texto);
  const caja = document.querySelector("#avisos");
  const li = document.createElement("li");
  li.textContent = texto;
  caja.querySelector("ul").append(li);
  caja.hidden = false;
}

async function cargarFichero(ruta) {
  try {
    return await import(ruta);
  } catch (error) {
    avisar(`${ruta.slice(3)} no se puede cargar (¿error de sintaxis?): ${error.message}`);
    console.error(error);
    return {};
  }
}

const [e1, e2, e3, e4, e5, e6, e7] = await Promise.all(
  ["sesion", "vip", "pintar", "eventos", "promesas", "api", "limite"].map((f) => cargarFichero(`../src/${f}.js`)),
);

// Intenta una función del alumno; si falla, lo avisa y devuelve `siFalla`
function probar(texto, fn, siFalla) {
  try {
    return fn();
  } catch (error) {
    avisar(`${texto}: ${error.name}: ${error.message}`);
    console.error(error);
    return siFalla;
  }
}

// ---------- E7 + E6: las reservas, recuperadas de localStorage ----------
const conLimite = typeof e7.ReservasLimitadas === "function" && e7.ReservasLimitadas.prototype instanceof Reservas;
if (!conLimite) avisar("E7: ReservasLimitadas aún no hereda de Reservas; las reservas no tienen límite.");
let guardadas = e6.leerReservas ? probar("leerReservas (E6)", () => e6.leerReservas(), {}) : {};
if (typeof guardadas !== "object" || guardadas === null) guardadas = {};
if (e7.limitarReservas) guardadas = probar("limitarReservas (E7)", () => e7.limitarReservas(guardadas), guardadas) ?? guardadas;
const reservas = probar("ReservasLimitadas (E7)", () => new (conLimite ? e7.ReservasLimitadas : Reservas)(guardadas), new Reservas(guardadas));

// ---------- E6 + E1 + E2: cargar las sesiones ----------
let sesiones = [];
let orden = "hora";
const estado = raiz.querySelector("#estado");
const estadoTexto = raiz.querySelector("#estado-texto");

function ponerEstado(clase, texto) {
  estado.dataset.estado = clase;
  estadoTexto.textContent = texto;
}

async function cargar() {
  const url = new URLSearchParams(location.search).get("api") ?? "/api/sesiones.json";
  ponerEstado("cargando", `Cargando ${url}…`);
  let ok = false;
  try {
    if (!e6.cargarSesiones) throw new Error("falta cargarSesiones (E6)");
    const recibidas = await e6.cargarSesiones(url);
    if (!Array.isArray(recibidas)) throw new Error("cargarSesiones (E6) todavía no devuelve un array");
    sesiones = recibidas;
    ok = true;
  } catch (error) {
    ponerEstado("error", `Error al cargar: ${error.message}`);
    avisar("E6: la carga ha fallado; mientras, se ven las sesiones de ejemplo del kit.");
    sesiones = [];
  }
  if (!sesiones.length || !sesiones.every((s) => typeof s?.pelicula === "string")) {
    if (ok) avisar("E1/E6: las sesiones que llegan aún no traen sus datos; se ven las de ejemplo del kit.");
    sesiones = sesionesDeEjemplo.map((s) => ({ ...s }));
  }
  if (ok) ponerEstado("ok", `${sesiones.length} sesiones cargadas de ${url}`);
  pintar();
}

// ---------- E3 + E7: pintar ----------
// El orden lo pone la página: el E3 recibe la lista ya ordenada.
function ordenados(lista) {
  const copia = [...lista];
  if (orden === "hora") copia.sort((a, b) => String(a.hora).localeCompare(String(b.hora)));
  if (orden === "pelicula") copia.sort((a, b) => String(a.pelicula).localeCompare(String(b.pelicula)));
  if (orden === "libres") copia.sort((a, b) => a.libres - b.libres);
  return copia;
}

function pintar() {
  let pintado = false;
  if (e3.pintarSesiones) {
    probar("pintarSesiones (E3)", () => e3.pintarSesiones(ordenados(sesiones), lista));
    pintado = lista.children.length > 0;
  }
  if (!pintado) {
    avisar("E3: pintarSesiones aún no pinta nada; se ven las tarjetas sencillas del kit.");
    pintarSencillo(ordenados(sesiones), lista);
  }
  if (e7.avisarLimite) {
    for (const boton of lista.querySelectorAll("button[data-id]")) {
      probar("avisarLimite (E7)", () => e7.avisarLimite(boton.closest("li"), reservas.cuantas(boton.dataset.id)));
    }
  }
  for (const b of raiz.querySelectorAll("#orden button")) b.setAttribute("aria-pressed", b.dataset.orden === orden);
  resumenReservas();
}

function resumenReservas() {
  const lineas = Object.entries(reservas.toJSON());
  const entradas = lineas.reduce((total, [, n]) => total + n, 0);
  const importe = lineas.reduce((total, [id, n]) => total + n * (sesiones.find((s) => s.id === id)?.precioFinal ?? 0), 0);
  const base = estadoTexto.textContent.split(" · Mis reservas")[0];
  const guardadasAqui = localStorage.getItem(CLAVE) !== null ? " · guardadas en este navegador" : "";
  if (estado.dataset.estado === "ok") estadoTexto.textContent = `${base} · Mis reservas: ${entradas} entradas · ${formatoPrecio(importe)}${guardadasAqui}`;
}

const mensaje = raiz.querySelector("#mensaje");
function decir(texto, mal = false) {
  mensaje.textContent = texto;
  mensaje.classList.toggle("mal", mal);
}

// ---------- Lo que hace el cine cuando el E4 lo llama ----------
cine.reservar = (id) => {
  const sesion = sesiones.find((s) => s.id === id);
  if (!sesion) return decir(`No hay ninguna sesión con id «${id}»`, true);
  try {
    if (e2.comprobarAforo) e2.comprobarAforo(sesion, reservas.cuantas(id) + 1);
    reservas.sumar(id);
    if (e6.guardarReservas) probar("guardarReservas (E6)", () => e6.guardarReservas(reservas));
    decir(`Reservada: ${sesion.pelicula} a las ${sesion.hora} (llevas ${reservas.cuantas(id)})`);
  } catch (error) {
    decir(`⚠️ ${error.name}: ${error.message}`, true);
  }
  pintar();
};

cine.alta = (datos) => {
  const id = `n${Date.now()}`;
  const completos = { id, pelicula: datos.pelicula, sala: datos.sala, hora: datos.hora, precio: 7.5, libres: datos.plazas };
  try {
    const Clase = datos.vip ? e2.SesionVIP : e1.Sesion;
    let nueva = new Clase(completos);
    if (typeof nueva.pelicula !== "string") {
      avisar("E1/E2: la sesión nueva aún no guarda sus datos; se añade una sencilla.");
      nueva = sesionSencilla(completos);
    }
    sesiones = [...sesiones, nueva];
    decir(`Nueva sesión: ${nueva.pelicula} a las ${nueva.hora}`);
  } catch (error) {
    decir(`⚠️ ${error.name}: ${error.message}`, true);
  }
  pintar();
};

// ---------- E4 ----------
if (e4.activarCine) probar("activarCine (E4)", () => e4.activarCine(raiz));

raiz.querySelector("#orden").addEventListener("click", (e) => {
  const boton = e.target.closest("button[data-orden]");
  if (!boton) return;
  orden = boton.dataset.orden;
  pintar();
});
raiz.querySelector("#recargar").addEventListener("click", cargar);

// ---------- E5: el resumen de las reservas ----------
const contar = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

async function resumen() {
  const caja = raiz.querySelector("#resumen");
  const hueco = (texto) => {
    const p = document.createElement("span");
    p.className = "hueco";
    p.textContent = texto;
    caja.replaceChildren(p);
  };
  if (!e5.resumenReservas) return hueco("Sin resumen: falta resumenReservas (E5).");
  hueco("Esperando a las reservas (como mucho 3 s)…");
  try {
    const r = await e5.resumenReservas(reservasDeHoy());
    if (typeof r?.confirmadas !== "number") throw new Error("resumenReservas (E5) aún no devuelve { confirmadas, rechazadas, sinRespuesta }");
    const bien = document.createElement("span");
    bien.className = "bien";
    bien.textContent = `✔ ${contar(r.confirmadas, "confirmada", "confirmadas")}`;
    const mal = document.createElement("span");
    mal.className = "mal";
    mal.textContent = `✖ ${contar(r.rechazadas, "rechazada", "rechazadas")}`;
    const lento = document.createElement("span");
    lento.className = "lento";
    lento.textContent = `⏱ ${r.sinRespuesta} sin respuesta · más de 3 s`;
    caja.replaceChildren(bien, mal, lento);
  } catch (error) {
    hueco(`Sin resumen. ${error.message}`);
  }
}

cargar();
resumen();
