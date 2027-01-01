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

let abierto = false;
const abrirRegalo = () => {
  if (abierto) return;
  abierto = true;
  portada.classList.add("abriendo");
  caja?.abrir();
  setTimeout(mostrarRamo, quieto || !caja ? 0 : 1250);
};
$("abrir").addEventListener("click", abrirRegalo);
$("caja").addEventListener("click", abrirRegalo);

function mostrarRamo() {
  regalo.hidden = false;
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
