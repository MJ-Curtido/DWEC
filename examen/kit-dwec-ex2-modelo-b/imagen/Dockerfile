# DWEC · Parcial 2 · Imagen del examen: Node 22 + Vite ya instalado (sin npm install ni internet el día del examen).
# inotify-tools es para el registro del examen.
FROM node:22-alpine
RUN apk add --no-cache inotify-tools
WORKDIR /opt/vite
RUN npm install --no-audit --no-fund --loglevel=error vite@8.3.4 && npm cache clean --force
ENV PATH=/opt/vite/node_modules/.bin:$PATH
WORKDIR /examen
