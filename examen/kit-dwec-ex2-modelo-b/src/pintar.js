// ============================================================================================================
//  E3 · Pintar las sesiones (1,5 puntos)                                 DWEC · Parcial 2 · Modelo B · Cine Aurora
// ============================================================================================================
import { formatoPrecio } from "../base/cine.js";

//  pintarSesiones(lista, contenedor)
//  Pinta en `contenedor` (el <ul class="lista">) una tarjeta por sesión. La lista ya te llega ordenada: el orden lo
//  pone la página. SIN innerHTML: solo createElement, textContent, className / classList, dataset y append.
//  Cada sesión tiene id, pelicula, sala, hora, precio, libres, precioFinal, completa y esVIP.
//
//  1. Cada sesión es un <li class="item"> (con la clase "agotado" también si está completa) con, en orden:
//       <span class="chip">    "disponible"; "VIP · butaca reclinable" con la clase "especial"; o "completa" con la clase
//                              "agotado"
//       <h3>                   la película
//       <span class="meta">    la sala, la hora y las plazas libres: "Sala 1 · 18:00 · 42 libres"
//       <span class="precio">  el precio final, con formatoPrecio(precioFinal)
//       <button class="primario" data-id="s1">Reservar</button>      (con disabled si está completa)
//  2. Cambia lo que había en el contenedor por las tarjetas nuevas con replaceChildren (si no, se acumulan).
//
//  Así queda la sesión VIP del ejemplo:
//    <li class="item"><span class="chip especial">VIP · butaca reclinable</span><h3>Robots en la Luna</h3>
//      <span class="meta">Sala VIP · 19:30 · 6 libres</span><span class="precio">12,00 €</span>
//      <button class="primario" data-id="s2">Reservar</button></li>
export function pintarSesiones(lista, contenedor) {
  const contenedorTemp = document.createDocumentFragment();

  for (const sesion of lista) {
    const li = document.createElement('li');
    li.className = 'item';
    li.classList.toggle('agotado', sesion.completa);
      
    const chip = document.createElement('span');
    chip.className = 'chip';
    if (sesion.completa) {
      chip.textContent = 'completa';
      chip.classList.add('agotado')
    } else if (sesion.esVIP) {
      chip.textContent = 'VIP · butaca reclinable';
      chip.classList.add('especial')
    } else {
      chip.textContent = 'disponible';
    }
    li.append(chip);
    
    const titulo = document.createElement('h3');
    titulo.textContent = sesion.pelicula;
    li.append(titulo);
    
    const meta = document.createElement('span');
    meta.className = 'meta';
    meta.textContent = `${sesion.sala} · ${sesion.hora} · ${sesion.libres} libres`;
    li.append(meta);
    
    const precio = document.createElement('span');
    precio.className = 'precio';
    precio.textContent = formatoPrecio(sesion.precioFinal);
    li.append(precio);
    
    const boton = document.createElement('button');
    boton.dataset.id = sesion.id;
    boton.className = 'primario';
    boton.textContent = 'Reservar';
    boton.disabled = sesion.completa;
    li.append(boton);
    
    contenedorTemp.append(li);
  }
  
  contenedor.replaceChildren(contenedorTemp);
}
