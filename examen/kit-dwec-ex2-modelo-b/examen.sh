#!/usr/bin/env bash
#
# examen.sh — Examen Parcial 2 de DWEC · Modelo B. Todo lo que hace falta está aquí (Node y Vite van en Docker).
#   ./examen.sh ayuda        -> lista de órdenes
#
set -uo pipefail
cd "$(dirname "$0")" || exit 1
MODELO=B
PUERTO=6002
URL="http://localhost:$PUERTO"
IMAGEN=dwec-ex2:1
PERFIL="$HOME/.dwec-ex2-vscode"   # VS Code del examen: perfil propio, sin extensiones ni IA

if [ -t 1 ]; then R=$'\e[1;31m'; V=$'\e[1;32m'; A=$'\e[1;33m'; Z=$'\e[1;34m'; N=$'\e[1m'; X=$'\e[0m'; else R=""; V=""; A=""; Z=""; N=""; X=""; fi
info()  { echo "${Z}▶${X} $*"; }
bien()  { echo "${V}✔${X} $*"; }
aviso() { echo "${A}!${X} $*"; }
error() { echo "${R}✘ $*${X}" >&2; }

necesita_docker() {
    if ! command -v docker >/dev/null 2>&1; then error "Docker no está instalado en este equipo. Llama al profesor."; exit 1; fi
    if ! docker info >/dev/null 2>&1; then
        error "Docker está instalado pero no puedo usarlo (¿está arrancado? ¿tu usuario está en el grupo docker?). Llama al profesor."
        exit 1
    fi
}
puerto_libre() { ! (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }

# El registro del examen va siempre en segundo plano; si ya está en marcha, no hace nada
registro() { [ -f ./registro.sh ] && setsid -f bash ./registro.sh >/dev/null 2>&1 < /dev/null; }

ayuda() {
    cat <<FIN
${N}Examen Parcial 2 de DWEC · Modelo B${X}

  ./examen.sh arrancar                  arranca el examen: la página ($URL) y el VS Code del examen
  ./examen.sh code                      vuelve a abrir el VS Code del examen (sin extensiones ni IA)
  ./examen.sh web                       vuelve a abrir la página del examen
  ./examen.sh parar                     para el contenedor (tus ficheros se quedan)
  ./examen.sh entregar "Apellidos Nombre"   crea el .tar.gz de la entrega y te da el código para la hoja

Tú solo escribes en ${N}src/${X} (un fichero por ejercicio). La página se recarga sola al guardar.
El examen guarda un registro de la sesión que va dentro de la entrega: no lo borres.
FIN
}

parar_otros() {   # durante el examen solo va el contenedor del examen (los demás se paran, no se borran)
    if [ "${DEBUG:-0}" = 1 ]; then aviso "[DEBUG] No paro ningún contenedor."; return; fi
    local otros
    otros=$(docker ps --format '{{.ID}} {{.Label "com.docker.compose.project"}}' | awk '$2 !~ /^dwec-ex2(a|b|-vigia)$/ { print $1 }')
    [ -n "$otros" ] || return
    info "Paro tus otros contenedores de Docker (no se borran):"
    docker inspect -f '  - {{.Name}}' $otros | tr -d /
    docker stop $otros >/dev/null || { error "No he podido pararlos. Llama al profesor."; exit 1; }
}

arrancar() {
    necesita_docker
    parar_otros
    printf 'UID_EXAMEN=%s\nGID_EXAMEN=%s\n' "$(id -u)" "$(id -g)" > .env
    registro
    if ! docker image inspect "$IMAGEN" >/dev/null 2>&1; then
        info "Primera vez: descargo Node y Vite (uno o dos minutos, necesita internet)…"
        docker compose build -q web || { error "No se ha podido construir la imagen. Llama al profesor."; exit 1; }
    fi
    if [ -z "$(docker compose ps -q web 2>/dev/null)" ] && ! puerto_libre "$PUERTO"; then
        error "El puerto $PUERTO está ocupado por otro programa. Llama al profesor."; exit 1
    fi
    docker compose up -d >/dev/null 2>&1 || { error "No se ha podido arrancar el contenedor:"; docker compose up -d; exit 1; }
    for _ in $(seq 1 30); do puerto_libre "$PUERTO" || break; sleep 0.5; done
    puerto_libre "$PUERTO" && { error "La página no responde. Prueba otra vez ./examen.sh arrancar o llama al profesor."; exit 1; }
    bien "Examen en marcha: ${N}$URL${X}"
    abrir_code
    abrir_web
    echo
    echo "  Escribe solo en src/ (un fichero por ejercicio). Para entregar:  ./examen.sh entregar \"Apellidos Nombre\""
    echo "  ${A}AHORA: desactiva internet (wifi y cable) delante del profesor.${X}"
}

abrir_code() {
    registro
    command -v code >/dev/null || { aviso "No encuentro VS Code (orden «code»). Avisa al profesor."; return; }
    mkdir -p "$PERFIL/datos/User" "$PERFIL/extensiones" .vscode
    cp base/vscode-settings.json .vscode/settings.json   # los ajustes del examen, por si se han tocado
    cp .vscode/settings.json "$PERFIL/datos/User/settings.json"
    # Extensiones: las instaladas, fuera; las de serie, también, salvo las mínimas para editar JS
    local permitidas=" vscode.theme-defaults vscode.vscode-theme-seti vscode.javascript vscode.typescript vscode.json vscode.html vscode.css vscode.markdown vscode.typescript-language-features "
    local bin dir="" f pub nom quitar=(--disable-extension GitHub.copilot-chat --disable-extension TypeScriptTeam.jsts-chat-features)
    bin=$(readlink -f "$(command -v code)")
    for d in "$(dirname "$bin")/../resources/app/extensions" /usr/share/code/resources/app/extensions /snap/code/current/usr/share/code/resources/app/extensions; do
        [ -d "$d" ] && { dir=$d; break; }
    done
    if [ -n "$dir" ]; then
        for f in "$dir"/*/package.json; do
            pub=$(grep -o '"publisher" *: *"[^"]*"' "$f" | head -1 | sed 's/.*"\([^"]*\)"$/\1/')
            nom=$(grep -o '"name" *: *"[^"]*"' "$f" | head -1 | sed 's/.*"\([^"]*\)"$/\1/')
            [ -n "$pub" ] && [ -n "$nom" ] || continue
            case "$permitidas" in *" $pub.$nom "*) ;; *) quitar+=(--disable-extension "$pub.$nom") ;; esac
        done
    fi
    (command code --user-data-dir "$PERFIL/datos" --extensions-dir "$PERFIL/extensiones" \
        --disable-extensions "${quitar[@]}" --new-window "$PWD" >/dev/null 2>&1 &)
    bien "VS Code del examen abierto (sin extensiones ni IA). Usa SOLO ese."
}

abrir_web() {
    registro
    command -v xdg-open >/dev/null && (xdg-open "$URL" >/dev/null 2>&1 &)
    echo "  Página del examen: $URL"
}

entregar() {
    local nombre=${1:-} red="no" f codigo
    [ -n "$nombre" ] || { error "Pon tu nombre:  ./examen.sh entregar \"Apellidos Nombre\""; exit 1; }
    necesita_docker
    timeout 3 bash -c '</dev/tcp/1.1.1.1/443' 2>/dev/null && red="SÍ (¡debería estar desactivada!)"
    {
        echo "Modelo:        ${MODELO^^}"
        echo "Alumno/a:      $nombre"
        echo "Empaquetado:   $(date '+%d/%m/%Y %H:%M:%S')"
        echo "Internet:      $red"
        echo "Equipo:        $(hostname)"
    } > entrega.txt
    f=$(docker compose run --rm -T -e NOMBRE="$nombre" -e MODELO="${MODELO,,}" web npm run -s entregar 2>/dev/null | tail -1)
    [ -n "$f" ] && [ -f "$f" ] || { error "No he podido crear la entrega. Llama al profesor."; exit 1; }
    # Código de entrega: huella del .tar.gz. Lo apuntan en la hoja; si lo subido no da el mismo código, no es lo de clase.
    codigo=$(sha256sum "$f" | cut -c1-6 | tr 'a-f' 'A-F')
    [ -d .registro ] && bash ./registro.sh --apunta "Entrega $f · código $codigo"
    bien "Entrega creada: ${N}$PWD/$f${X}"
    echo
    echo "  ╔══════════════════════════════════╗"
    echo "  ║   CÓDIGO DE ENTREGA:   $codigo    ║"
    echo "  ╚══════════════════════════════════╝"
    echo
    echo "  1. Levanta la mano: el profesor apunta tu código. No cierres la terminal."
    echo "  2. Activa internet cuando el profesor te lo diga."
    echo "  3. Sube ESTE fichero a la tarea «Parcial 2 - Práctico» de Moodle (DWEC)."
    echo "  4. No cambies nada más ni vuelvas a entregar: si tienes que repetir, avisa al profesor (cambia el código)."
}

case "${1:-ayuda}" in
    arrancar) arrancar ;;
    code) abrir_code ;;
    web) abrir_web ;;
    parar) necesita_docker; docker compose stop >/dev/null 2>&1 && bien "Contenedor parado (./examen.sh arrancar para volver)" ;;
    entregar) registro; entregar "${2:-}" ;;
    ayuda|-h|--help) ayuda ;;
    *) error "No conozco la orden «$1»."; ayuda; exit 1 ;;
esac
