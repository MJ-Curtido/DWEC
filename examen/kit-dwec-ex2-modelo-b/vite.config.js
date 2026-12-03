// Vite del examen (NO LO TOQUES). Vite ya viene instalado en la imagen de Docker.
export default {
  appType: "mpa",            // una ruta que no existe da 404 (para probar el error del E6)
  cacheDir: "/tmp/vite",     // nada de node_modules en la carpeta del examen
  server: { watch: { usePolling: false } },
  plugins: [
    {
      // /api/sesiones.json?espera=2000 tarda 2 s en contestar (para ver el «Cargando…»)
      name: "api-lenta",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const espera = Number(new URL(req.url, "http://x").searchParams.get("espera"));
          if (espera > 0) setTimeout(next, Math.min(espera, 10000));
          else next();
        });
      },
    },
  ],
};
