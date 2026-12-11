// 🔮 Bloque 4 · ¿Qué TEXTO sale? ("" si no sale nada)
// Luego: docker compose run --rm web npm run comprobar 4  (te dice el porqué de cada una)
export const predicciones = {
	a: '0', // const libros = [];      <p>{libros.length && "Hay libros"}</p>
	b: '', // const prestado = false; <p>{prestado && "Prestado"}</p>
	c: 'Anónimo', // const autor = "";       <p>{autor || "Anónimo"}</p>
	d: '', // const autor = "";       <p>{autor ?? "Anónimo"}</p>
	e: '', // const n = 0;            <p>{n > 0 && `${n} reservas`}</p>
};
