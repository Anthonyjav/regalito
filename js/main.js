import { iniciarFuegos } from "./fuegos.js";
import { crearRamo } from "./ramo.js";

const $ = (id) => document.getElementById(id);
const portada = $("portada"), regalo = $("regalo"), carta = $("carta"), codigo = $("codigo");
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Lo que se va "escribiendo" mientras crece el ramo: [segundo, texto]
const LINEAS = [
  [0, "const ramo = new Ramo({ para: \"Abril\" })"],
  [1.6, "ramo.hojas(46)"],
  [3, "ramo.agregar(tulipanes, { color: \"coral\" })"],
  [5, "ramo.agregar(lirios, { color: \"rosa\" })"],
  [7.4, "ramo.agregar(lirios, { color: \"blanco\" })"],
  [9.4, "ramo.envolver(papel)"],
  [11.6, "ramo.atar(lazo)"],
  [13, "ramo.visitar(mariposa)"],
  [15.5, "ramo.entregar(\"Abril\")"],
  [18, "Arrastra el ramo para girarlo"],
  [23, ""],
];

const apagarFuegos = iniciarFuegos($("fuegos"));

$("abrir").addEventListener("click", () => {
  regalo.hidden = false;
  portada.classList.add("fuera");
  setTimeout(() => { portada.hidden = true; apagarFuegos(); }, 900);

  let linea = -1;
  const ponerCodigo = (t) => {
    let i = linea;
    while (i + 1 < LINEAS.length && t >= LINEAS[i + 1][0]) i++;
    if (i === linea) return;
    linea = i;
    if (LINEAS[i][1]) codigo.textContent = LINEAS[i][1];
    else codigo.style.opacity = 0;
  };

  try {
    crearRamo($("ramo"), { alAvanzar: ponerCodigo, quieto });
  } catch (error) {
    console.error(error);
    codigo.textContent = "Tu navegador no pudo dibujar el ramo. Prueba abrirlo en Chrome o Safari.";
  }
  mostrarCarta();
}, { once: true });

// La carta aparece párrafo a párrafo, cuando ya está a la vista.
function mostrarCarta() {
  const partes = [...carta.children];
  const escribir = () => {
    carta.classList.add("visible");
    partes.forEach((p, i) => setTimeout(() => p.classList.add("escrito"), quieto ? 0 : 700 + i * 1500));
  };
  const ojo = new IntersectionObserver((e) => {
    if (e.some((x) => x.isIntersecting)) { ojo.disconnect(); setTimeout(escribir, quieto ? 0 : 1800); }
  }, { threshold: 0.05 });
  ojo.observe(carta);
}
