import { crearCaja } from "./caja.js";
import { crearRamo, prepararRamo } from "./ramo.js";
import { dibujarPergamino } from "./pergamino.js";

const $ = (id) => document.getElementById(id);
const portada = $("portada"), regalo = $("regalo"), sobre = $("sobre"), carta = $("carta"), nota = $("nota");
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Versos que aparecen y se van con la música, como en un video de letras.
const VERSOS = [
  "Llegaste sin avisar",
  "y todo se puso más bonito",
  "Cada flor de este ramo",
  "guarda algo que me gusta de ti",
  "Tu manera de ser",
  "la calma que me das",
  "las ganas de seguir conociéndote",
  "Este ramo es tuyo, Abril",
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

// Muestra un texto palabra por palabra y lo desvanece al terminar.
let turno = 0;
const decir = async (texto, dura) => {
  const mio = ++turno;
  const palabras = texto.split(" ").map((p) => Object.assign(document.createElement("span"), { textContent: p }));
  nota.replaceChildren(...palabras.flatMap((p) => [p, " "]));
  if (!quieto) palabras.forEach((p, i) => p.animate(
    [{ opacity: 0, transform: "translateY(12px) scale(.94)" }, { opacity: 1, transform: "none" }],
    { duration: 420, delay: i * 130, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
  await new Promise((r) => setTimeout(r, dura - 350));
  if (mio !== turno) return false;
  if (!quieto) nota.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-8px)" }], { duration: 350, easing: "ease-in" });
  await new Promise((r) => setTimeout(r, 330));
  if (mio !== turno) return false;
  nota.replaceChildren();
  return true;
};
const cantar = async () => {
  for (;;) {
    for (const verso of VERSOS) if (!(await decir(verso, 2200))) return;
    if (!(await decir("Toca las flores o gíralas con el dedo", 5000))) return;
  }
};

// La música arranca con su toque: el iPhone no permite que suene antes.
const musica = $("musica"), sonido = $("sonido");
let quiereMusica = true;
const sonar = () => {
  sonido.setAttribute("aria-pressed", quiereMusica);
  if (!quiereMusica || document.hidden) { musica.pause(); return; }
  musica.play().catch((error) => {
    if (error.name === "AbortError") return;
    quiereMusica = false; sonido.setAttribute("aria-pressed", false);
  });
};
sonido.addEventListener("click", () => { quiereMusica = !quiereMusica; sonar(); });
document.addEventListener("visibilitychange", () => { if (abierto) sonar(); });

let abierto = false;
const abrirRegalo = () => {
  if (abierto) return;
  abierto = true;
  sonido.hidden = false;
  sonar();
  portada.classList.add("abriendo");
  caja?.abrir();
  setTimeout(mostrarRamo, quieto || !caja ? 0 : 1250);
};
$("abrir").addEventListener("click", abrirRegalo);
// Solo cuenta si toca la caja, no el resto de la portada.
$("caja").addEventListener("click", (e) => {
  const x = e.clientX / innerWidth, y = e.clientY / innerHeight, ancha = innerWidth > 820;
  if (ancha ? x > 0.5 && x < 0.92 && y > 0.18 && y < 0.95 : x > 0.12 && x < 0.9 && y > 0.31 && y < 0.79) abrirRegalo();
});

function mostrarRamo() {
  regalo.hidden = false;
  portada.classList.add("fuera");
  setTimeout(() => { portada.hidden = true; caja?.parar(); }, 1000);

  let frase = 0;
  const alTocar = async () => { if (await decir(FRASES[frase++ % FRASES.length], 3200)) cantar(); };
  cantar();

  try {
    crearRamo($("ramo"), { alTocar, quieto });
  } catch (error) {
    console.error(error);
    turno++;
    nota.textContent = "Tu navegador no pudo dibujar el ramo. Prueba abrir el enlace en Safari.";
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
