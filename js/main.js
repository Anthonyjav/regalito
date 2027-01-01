import { crearCaja } from "./caja.js";
import { crearRamo, prepararRamo } from "./ramo.js";
import { dibujarPergamino } from "./pergamino.js";

const $ = (id) => document.getElementById(id);
const portada = $("portada"), regalo = $("regalo"), sobre = $("sobre"), carta = $("carta"), nota = $("nota");
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Lo que se va "escribiendo" mientras crece el ramo: [segundo, texto]
const LINEAS = [
  [0, "const ramo = new Ramo({ para: \"Abril\" })"],
  [1.6, "ramo.hojas(46)"],
  [2.8, "ramo.abrir(tulipanes, lirios)"],
  [5.2, "ramo.agregar(eucalipto, rosas)"],
  [7.6, "ramo.salpicar(florecitas)"],
  [9.6, "ramo.envolver(papel)"],
  [12.1, "ramo.atar(lazo)"],
  [13.6, "ramo.firmar(\"Abril\")"],
  [15, "ramo.visitar(mariposas)"],
  [17.4, ""],
];
// Lo que aparece cada vez que toca el ramo.
const FRASES = [
  "Esta se abrió pensando en ti",
  "Para un día en que necesites algo bonito",
  "Ninguna es tan linda como tú",
  "Una por cada sonrisa que me sacas",
  "Puedes volver cuando quieras",
];

let caja = null;
try { caja = crearCaja($("caja"), { quieto }); } catch (error) { console.error(error); }
document.fonts.load("150px Pinyon", "Abril");
setTimeout(prepararRamo, 900);

const escribirNota = (texto, clase) => {
  nota.className = "nota " + clase;
  nota.textContent = texto;
  if (!quieto) nota.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "ease-out" });
};

// Canción de fondo. Se carga en la portada para que empiece con el mismo toque que abre la caja.
const CANCION = "gdx7gN1UyX0";
let video = null, videoListo = false;
window.onYouTubeIframeAPIReady = () => {
  video = new YT.Player("video", {
    videoId: CANCION, width: "100%", height: "100%",
    playerVars: { playsinline: 1, rel: 0, loop: 1, playlist: CANCION },
    events: {
      onReady: () => { videoListo = true; if (abierto) video.playVideo(); },
      onStateChange: (e) => { 
        if (e.data !== YT.PlayerState.PLAYING) return;
        $("musica").classList.add("suena"); $("cancion").textContent = "Company, de Justin Bieber";
      },
      onError: () => { $("musica").hidden = true; },
    },
  });
};
const api = document.createElement("script");
api.src = "https://www.youtube.com/iframe_api";
api.onerror = () => { $("musica").hidden = true; };
document.head.append(api);

let abierto = false;
const abrirRegalo = () => {
  if (abierto) return;
  abierto = true;
  if (videoListo) video.playVideo();
  portada.classList.add("abriendo");
  caja?.abrir();
  setTimeout(mostrarRamo, quieto || !caja ? 0 : 1250);
};
$("abrir").addEventListener("click", abrirRegalo);
$("caja").addEventListener("click", abrirRegalo);

function mostrarRamo() {
  regalo.classList.remove("espera");
  // Algunos iPhone exigen tocar el propio video para que suene.
  setTimeout(() => { if (!$("musica").classList.contains("suena")) $("cancion").textContent = "Dale play y mira las flores"; }, 2500);
  portada.classList.add("fuera");
  setTimeout(() => { portada.hidden = true; caja?.parar(); }, 1000);

  let linea = -1, frase = 0, tocado = false;
  const alAvanzar = (t) => {
    let i = linea;
    while (i + 1 < LINEAS.length && t >= LINEAS[i + 1][0]) i++;
    if (i === linea) return;
    linea = i;
    if (tocado) return;
    if (LINEAS[i][1]) escribirNota(LINEAS[i][1], "codigo");
    else escribirNota("Toca las flores o gíralas con el dedo", "frase");
  };
  const alTocar = () => { tocado = true; escribirNota(FRASES[frase++ % FRASES.length], "frase"); };

  try {
    crearRamo($("ramo"), { alAvanzar, alTocar, quieto });
  } catch (error) {
    console.error(error);
    escribirNota("Tu navegador no pudo dibujar el ramo. Prueba abrir el enlace en Safari.", "frase");
  }
  setTimeout(() => sobre.classList.add("llego"), quieto ? 0 : 2600);

  // En el teléfono el sobre queda más abajo: un aviso la lleva hasta él.
  const aviso = $("aviso");
  let visto = false;
  const ojo = new IntersectionObserver((e) => {
    if (!e.some((x) => x.isIntersecting)) return;
    visto = true; ojo.disconnect(); aviso.classList.remove("visible");
  }, { threshold: 0.35 });
  ojo.observe($("correo"));
  setTimeout(() => { if (!visto) aviso.classList.add("visible"); }, quieto ? 0 : 16000);
  aviso.addEventListener("click", () => $("correo").scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "center" }));
}

sobre.addEventListener("click", () => {
  if (sobre.classList.contains("abierto")) return;
  sobre.classList.add("abierto");
  setTimeout(() => {
    sobre.hidden = true;
    carta.hidden = false;
    const papel = $("pergamino");
    dibujarPergamino(papel);
    let ancho = papel.clientWidth, alto = papel.clientHeight;
    new ResizeObserver(() => {
      if (papel.clientWidth === ancho && papel.clientHeight === alto) return;
      ancho = papel.clientWidth; alto = papel.clientHeight; dibujarPergamino(papel);
    }).observe(papel);
    requestAnimationFrame(() => requestAnimationFrame(() => carta.classList.add("visible")));
    carta.focus({ preventScroll: true });
    if (innerWidth <= 820) $("correo").scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
    [...$("texto").children].forEach((p, i) => setTimeout(() => p.classList.add("escrito"), quieto ? 0 : 800 + i * 1100));
  }, quieto ? 0 : 1350);
});
