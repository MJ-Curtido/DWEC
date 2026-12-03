// base/entregar.mjs · empaqueta tu examen en un .tar.gz (lo lanza «./examen.sh entregar»). NO LO TOQUES.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

const nombre = (process.env.NOMBRE ?? "")
  .normalize("NFD")
  .replace(/[̀-ͯ]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
if (!nombre) {
  console.error("Falta tu nombre:  ./examen.sh entregar \"Apellidos Nombre\"");
  process.exit(1);
}
const fichero = `entrega-ex2-${process.env.MODELO}-${nombre}.tar.gz`;
const dentro = ["src", "entrega.txt", "examen.sh", "registro.sh", ".registro"].filter((f) => existsSync(f));
execFileSync("tar", ["czf", fichero, ...dentro]);
console.log(fichero);
