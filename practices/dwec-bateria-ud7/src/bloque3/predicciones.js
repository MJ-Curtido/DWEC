// 🔮 Bloque 3 · Con la Caja del ejemplo (👀), ¿qué TEXTO sale? ("" si no sale nada)
// Luego: docker compose run --rm web npm run comprobar 3  (te dice el porqué de cada una)
export const predicciones = {
  a: 'A', // <Caja titulo="A" />
  b: 'AB', // <Caja titulo="A">B</Caja>
  c: 'ABC', // <Caja titulo="A"><Caja titulo="B">C</Caja></Caja>
  d: 'AX', // <Caja titulo="A" children="X" />
};
