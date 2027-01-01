// Ramo 3D de lirios y tulipanes, generado con matemáticas.
import {
  T, suma, resta, por, largo, mezcla, suave, rgb, azar, marco, matriz,
  superficie, tubo, elipsoide, lazo, particulas, empacar, crearMotor,
} from "./motor.js";

const CENTRO = [0, 2.05, 0]; // centro de la cúpula de flores
// Lo que queda hacia adentro del ramo recibe menos luz.
const sombra = (p) => mezcla(0.34, 1, suave(0.75, 1.45, largo(resta(p, CENTRO))));

function lirio(salida, origen, eje, tam, color, nace, giro) {
  const a = marco(origen, eje, giro);
  for (let k = 0; k < 6; k++) {
    const ancho = (k % 2 ? 0.2 : 0.285) * tam, L = (k % 2 ? 0.94 : 0.98) * tam;
    const ang = (k * Math.PI) / 3, abre = azar(-0.08, 0.1), fase = azar(0, 6);
    // Perfil del pétalo: sale en copa y se curva hacia atrás en la punta.
    const perfil = [[0.03, 0]];
    for (let i = 1; i <= 44; i++) {
      const th = mezcla(0.55, 2.3 + abre, Math.pow(i / 44, 1.15)), [r, h] = perfil[i - 1];
      perfil.push([r + (Math.sin(th) * L) / 44, h + (Math.cos(th) * L) / 44]);
    }
    superficie(salida, (u, v) => {
      const s = v * 2 - 1, [x, h] = perfil[Math.round(u * 44)];
      const w = ancho * Math.pow(Math.sin(Math.PI * Math.min(1, 0.07 + 0.93 * Math.pow(u, 0.82))), 0.85);
      const z = h + 0.1 * tam * s * s * Math.sin(Math.PI * u) + 0.026 * tam * s * s * Math.sin(u * 21 + fase + s * 2);
      const y = s * w;
      return a([x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang), z - (k % 2) * 0.02]);
    }, 22, 10, { color, tipo: T.LIRIO, nace: nace + k * 0.07, dura: 2.2, pivote: origen, luz: (p) => Math.max(0.6, sombra(p)) });
  }
  // Estambres con anteras naranjas y el pistilo.
  for (let k = 0; k < 7; k++) {
    const pistilo = k === 6, ang = ((k + 0.5) * Math.PI) / 3, r = pistilo ? 0.05 : 0.23 * tam, h = (pistilo ? 0.66 : 0.52) * tam;
    const op = { nace: nace + 1.3, dura: 1, pivote: origen };
    tubo(salida, (u) => a([Math.cos(ang) * r * u * u, Math.sin(ang) * r * u * u, h * u]), 0.013 * tam, { ...op, color: rgb("#dfe8ae") }, 5, 5);
    elipsoide(salida, a, [Math.cos(ang) * r, Math.sin(ang) * r, h], pistilo ? [0.035, 0.035, 0.03] : [0.038 * tam, 0.038 * tam, 0.078 * tam],
      { ...op, color: rgb(pistilo ? "#b9c77a" : "#b8481a") });
  }
}

function tulipan(salida, origen, eje, tam, color, nace, giro) {
  const a = marco(origen, eje, giro);
  for (let k = 0; k < 6; k++) {
    const fuera = k % 2, ang = (k * Math.PI) / 3, abre = azar(0, 0.07), alto = azar(0.94, 1.05) * (fuera ? 0.97 : 1), fase = azar(0, 6);
    superficie(salida, (u, v) => {
      const s = v * 2 - 1;
      const R = (0.03 + 0.315 * Math.pow(Math.sin(Math.PI * (0.02 + 0.76 * u)), 0.62) + fuera * 0.022 + abre * u * u) * (1 - 0.07 * s * s * u)
        + 0.012 * u * u * Math.sin(s * 7 + fase);
      const f = ang + s * 0.86 * Math.pow(Math.max(0, 1 - Math.pow(u, 3.4)), 0.62);
      return a([tam * R * Math.cos(f), tam * R * Math.sin(f), tam * alto * 0.84 * (u - 0.05 * s * s * u)]);
    }, 16, 10, { color, tipo: T.TULIPAN, nace: nace + k * 0.06, dura: 1.9, pivote: origen, luz: (p) => Math.max(0.55, sombra(p)) });
  }
}

function rosa(salida, origen, eje, tam, color, nace, giro) {
  const a = marco(origen, eje, giro), N = 19;
  for (let k = 0; k < N; k++) {
    const q = k / (N - 1), ang = k * 2.4, R = mezcla(0.05, 0.4, Math.pow(q, 0.85)), H = mezcla(0.42, 0.24, q), arco = mezcla(1.7, 0.8, q);
    superficie(salida, (u, v) => {
      const s = v * 2 - 1, vuelta = Math.pow(u, 6);
      const r = mezcla(0.03, R, Math.pow(u, 0.6)) + vuelta * 0.09 * q;
      const f = ang + s * arco * Math.pow(Math.max(0, 1 - Math.pow(u, 7)), 0.3);
      return a([tam * r * Math.cos(f), tam * r * Math.sin(f), tam * (H * (u - 0.13 * s * s * u) - vuelta * 0.07 * q)]);
    }, 8, 8, { color, tipo: T.ROSA, nace: nace + (1 - q) * 0.4, dura: 1.9, pivote: origen, luz: (p) => Math.max(0.6, sombra(p)) * mezcla(0.78, 1.04, q) });
  }
}

// Capullo de lirio, todavía cerrado.
function capullo(salida, origen, eje, tam, nace) {
  const a = marco(origen, eje, azar(0, 6));
  for (const [r0, color] of [[1, "#ef86ab"], [0.72, "#9dbb6a"]]) superficie(salida, (u, v) => {
    const f = v * Math.PI * 2, r = 0.105 * r0 * Math.pow(Math.sin(Math.PI * (0.03 + 0.95 * u)), 0.75) * (1 + 0.14 * Math.cos(f * 3));
    return a([tam * r * Math.cos(f), tam * r * Math.sin(f), tam * (r0 === 1 ? 0.74 * u : 0.3 * u)]);
  }, 12, 18, { color: rgb(color), tipo: T.TULIPAN, nace, dura: 1.3, pivote: origen });
}

function hoja(salida, origen, eje, L, W, color, nace, giro, cae = azar(0.15, 0.5), luz = sombra) {
  const a = marco(origen, eje, giro);
  superficie(salida, (u, v) => {
    const s = v * 2 - 1, w = W * Math.pow(Math.sin(Math.PI * Math.min(1, 0.05 + 0.95 * u)), 0.9);
    return a([s * w, cae * L * u * u + Math.abs(s) * w * 0.35, L * u]);
  }, 10, 4, { color, tipo: T.HOJA, nace, dura: 1.1, pivote: origen, luz });
}

function mariposa(color) {
  const b = [];
  for (const lado of [-1, 1]) {
    for (const [cx, cz, rx, rz, g] of [[0.23, 0.12, 0.26, 0.17, 0.5], [0.16, -0.12, 0.18, 0.15, -0.5]]) {
      superficie(b, (u, v) => {
        const f = v * Math.PI * 2, r = u * (1 + 0.12 * Math.cos(f * 3)), x = Math.cos(f) * r * rx, z = Math.sin(f) * r * rz;
        return [lado * Math.max(0.01, cx + x * Math.cos(g) - z * Math.sin(g)), 0, cz + x * Math.sin(g) + z * Math.cos(g)];
      }, 8, 24, { color: rgb(color), tipo: T.ALA });
    }
    tubo(b, (u) => [lado * 0.09 * u, 0.02 + 0.05 * u, 0.18 + 0.16 * u], 0.007, { color: rgb("#3a4668") }, 5, 4);
  }
  elipsoide(b, (p) => p, [0, 0.01, 0], [0.026, 0.03, 0.2], { color: rgb("#3a4668") });
  return b;
}

function construir() {
  const m = [];
  // Dirección en la cúpula: polar desde arriba, azimut 0 = hacia la cámara.
  const dir = (polar, az) => {
    const p = (polar * Math.PI) / 180, z = (az * Math.PI) / 180;
    return [Math.sin(p) * Math.sin(z), Math.cos(p), Math.sin(p) * Math.cos(z)];
  };
  const ROSA = rgb("#e0337c"), BLANCO = rgb("#f7e3e4"), CORAL = rgb("#f2603f"), CREMA = rgb("#f9dc9a");
  const LILA = rgb("#a86bd6"), FRESA = rgb("#e23a5e"), RUBOR = rgb("#f3a9a4"), DURAZNO = rgb("#f6c3a0");
  // [tipo, polar, azimut, color, tamaño]: t = tulipán, l = lirio, r = rosa pequeña
  const FLORES = [
    ["t", 6, 0, CORAL, 1.05], ["l", 42, 4, ROSA, 1], ["t", 47, -52, LILA, 1], ["l", 78, -33, ROSA, 1.04],
    ["t", 47, 58, CREMA, 1], ["r", 69, -1, DURAZNO, 0.84], ["l", 84, 24, BLANCO, 1], ["t", 72, 66, CORAL, 1],
    ["r", 62, 33, RUBOR, 0.72], ["l", 78, -84, BLANCO, 0.98], ["r", 62, -66, RUBOR, 0.8], ["l", 74, 108, ROSA, 0.98],
    ["t", 46, -112, FRESA, 1], ["t", 44, 118, LILA, 1], ["l", 42, 180, ROSA, 1], ["t", 76, -126, CREMA, 1],
    ["l", 78, 154, BLANCO, 1], ["r", 66, 130, DURAZNO, 0.85], ["l", 78, -164, ROSA, 1], ["r", 62, -145, RUBOR, 0.85],
  ];
  const FORMAS = { l: [lirio, 1.02, 0.84], t: [tulipan, 0.92, 0.86], r: [rosa, 1.14, 1] };
  FLORES.forEach(([tipo, polar, az, color, tam], i) => {
    const [forma, radio, k] = FORMAS[tipo], d = dir(polar, az), base = suma(CENTRO, por(d, radio));
    const eje = tipo === "t" ? suma(por(d, 0.75), [0, 0.62, 0]) : suma(d, [0, 0.12, 0]);
    forma(m, base, eje, tam * k, color, 2.8 + i * 0.33, azar(0, 6.28));
    // Tallo: nace abajo, pasa por el amarre y sube hasta la flor.
    const pie = [-d[0] * 0.3 + azar(-0.08, 0.08), -0.98 + azar(-0.1, 0.1), -d[2] * 0.3], nudo = [d[0] * 0.08, 0.05, d[2] * 0.08];
    const medio = suma(por(nudo, 2), por(suma(pie, base), -0.5));
    tubo(m, (u) => [0, 1, 2].map((j) => (1 - u) ** 2 * pie[j] + 2 * u * (1 - u) * mezcla(medio[j], nudo[j], 0.6) + u * u * base[j]),
      0.034, { color: rgb("#4f8a45"), nace: (u) => i * 0.05 + u * 1.9 }, 18, 6);
  });
  for (const [polar, az, n] of [[28, -38, 6], [30, 34, 7], [64, -108, 8], [58, 92, 8.4], [36, 150, 8]]) {
    const d = dir(polar, az); capullo(m, suma(CENTRO, por(d, 1.05)), suma(d, [0, 0.35, 0]), azar(0.8, 0.95), n);
  }

  // Hojas entre las flores.
  const verdes = ["#2f7a45", "#3f8f4a", "#286247", "#5a9a4c"].map(rgb);
  for (let i = 0; i < 46; i++) {
    const d = dir(mezcla(18, 104, Math.sqrt((i + 0.5) / 46)), i * 137.5);
    hoja(m, suma(CENTRO, por(d, 0.62)), suma(d, [azar(-0.25, 0.25), azar(0, 0.35), azar(-0.25, 0.25)]),
      azar(0.72, 0.98), azar(0.1, 0.17), verdes[i % 4], 1.5 + i * 0.05, azar(0, 6.28));
  }
  // Ramitas de eucalipto: hojas redondas en pares.
  for (const [polar, az] of [[58, -16], [66, 46], [56, -92], [84, -60], [88, 84], [60, 160], [80, -140], [24, 78], [88, -6]]) {
    const d = dir(polar, az), base = suma(CENTRO, por(d, 0.7)), eje = suma(d, [0, 0.4, 0]), nace = azar(4, 7.5);
    const a = marco(base, eje, azar(0, 6)), curva = (u) => a([0.16 * u * u, 0, 1.02 * u]);
    tubo(m, curva, 0.013, { color: rgb("#8c9a78"), nace, dura: 1.3, pivote: base }, 8, 5);
    for (let k = 1; k < 7; k++) for (const lado of [-1, 1]) {
      const p = curva(k / 6.3);
      hoja(m, p, suma(eje, por(resta(a([0, lado, 0]), base), 1.5)), 0.2 - k * 0.013, 0.088 - k * 0.005, rgb(k % 2 ? "#8fb3a0" : "#7ba28f"), nace + k * 0.12, azar(0, 6), 0.1, () => 0.95);
    }
  }
  // Fondo de follaje para que no se vea hueco.
  superficie(m, (u, v) => {
    const t = u * 2.2, f = v * Math.PI * 2, r = 0.9 + 0.07 * Math.sin(f * 9 + t * 11) * Math.sin(t * 8);
    return suma(CENTRO, [r * Math.sin(t) * Math.cos(f), r * Math.cos(t), r * Math.sin(t) * Math.sin(f)]);
  }, 26, 44, { color: rgb("#173a2a"), nace: 2.2, dura: 1.6, pivote: [0, 1.2, 0] });

  // Florecitas blancas de cinco pétalos.
  for (let i = 0; i < 52; i++) {
    const d = dir(mezcla(12, 92, Math.sqrt((i + 0.5) / 52)), i * 222.5 + 40), p = suma(CENTRO, por(d, azar(1.3, 1.5)));
    const a = marco(p, suma(d, [azar(-0.4, 0.4), azar(0, 0.5), azar(-0.4, 0.4)]), azar(0, 6)), op = { nace: 7.6 + azar(0, 2), dura: 0.8, pivote: p };
    superficie(m, (u, v) => {
      const f = v * Math.PI * 2, r = 0.092 * u * (0.55 + 0.45 * Math.abs(Math.cos(f * 2.5)));
      return a([r * Math.cos(f), r * Math.sin(f), 0.3 * r]);
    }, 3, 30, { ...op, color: rgb(i % 3 ? "#fff6ee" : "#ffdbe4") });
    elipsoide(m, a, [0, 0, 0.012], [0.02, 0.02, 0.016], { ...op, color: rgb("#f0b64a") }, 3, 6);
  }

  // Papel: dos hojas que se enrollan desde atrás hacia el frente.
  const cono = (radio, giro, alto) => (u, v) => {
    const f = v * Math.PI * 2 + Math.PI, frente = 0.5 + 0.5 * Math.cos(f);
    const puntas = Math.pow(Math.abs(Math.cos(f * 2.5 + giro)), 3);
    const H = mezcla(2.42, 1.72, suave(0, 1, frente)) + alto + 0.26 * puntas;
    const pliegue = Math.sin(f * 11) * 0.022 + Math.sin(f * 5) * 0.035, y = u * H, q = y / 2.3;
    const r = 0.17 + radio * Math.pow(q, 0.86) + pliegue * q * 1.6 + 0.13 * Math.pow(u, 7) + 0.02 * Math.sin(f * 23) * Math.pow(u, 5);
    return [Math.sin(f) * r, y, Math.cos(f) * r];
  };
  const enrolla = (inicio) => (u, v) => inicio + v * 1.7 + u * 0.35;
  superficie(m, cono(1.62, 0.9, 0.12), 26, 140, { color: rgb("#f6e4d6"), tipo: T.PAPEL, nace: enrolla(9.6) });
  superficie(m, cono(1.74, 0, 0), 26, 140, { color: rgb("#e590a7"), tipo: T.PAPEL, nace: enrolla(10.2) });
  superficie(m, (u, v) => {
    const f = v * Math.PI * 2, r = 0.2 + 0.36 * Math.pow(u, 0.8) + Math.sin(f * 9) * 0.045 * u;
    return [Math.sin(f) * r, -u * (0.66 + 0.1 * Math.pow(Math.abs(Math.cos(f * 2.5)), 2)), Math.cos(f) * r];
  }, 10, 90, { color: rgb("#c96f8a"), tipo: T.PAPEL, nace: (u) => 11.6 + u * 0.6 });

  // Cinta, moño y la tarjetita con su nombre.
  const SATEN = rgb("#fbefe4"), nudo = [0, 0, 0.33], op = { color: SATEN, dura: 0.9, pivote: nudo };
  superficie(m, (u, v) => {
    const f = v * Math.PI * 2, r = 0.27 + 0.02 * Math.sin(u * Math.PI);
    return [Math.sin(f) * r, mezcla(-0.1, 0.1, u), Math.cos(f) * r];
  }, 5, 40, { color: SATEN, tipo: T.SATEN, nace: (u, v) => 12.1 + v * 0.5 });
  lazo(m, (p) => suma(nudo, p), op, { nace: 12.6 });
  const opT = { color: [1, 1, 1], nace: 13.6, dura: 1, pivote: nudo };
  tubo(m, (u) => [0.34 * u, -0.34 * u - 0.05 * Math.sin(u * 3), 0.42 + 0.26 * u], 0.011, { ...opT, color: rgb("#d8b065") }, 8, 4);
  superficie(m, (u, v) => {
    const x = (v - 0.5) * 0.92, y = (u - 0.5) * 0.5, c = Math.cos(-0.16), s = Math.sin(-0.16);
    return [0.6 + x * c - y * s, -0.52 + x * s + y * c, 0.72 - 0.05 * x];
  }, 2, 2, { ...opT, tipo: T.ETIQUETA });

  const aire = [];
  particulas(aire, { lluvia: 42, desde: 5, chispas: 34, toque: 56 });
  return empacar({ ramo: m, azul: mariposa("#3fa9f0"), ambar: mariposa("#ff9d3c"), aire });
}

// Construir la malla toma un instante: se adelanta mientras ella mira la portada.
let modelo = null;
export const prepararRamo = () => (modelo ||= construir());

function tarjeta() {
  const c = document.createElement("canvas"); c.width = 368; c.height = 200;
  const x = c.getContext("2d");
  x.fillStyle = "#fbf1df"; x.fillRect(0, 0, 368, 200);
  x.strokeStyle = "#c9973f"; x.lineWidth = 7; x.strokeRect(14, 14, 340, 172);
  x.fillStyle = "#8f1f4b"; x.font = "150px Pinyon, cursive"; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText("Abril", 180, 108);
  return c;
}

// Flores donde se posa la mariposa azul: [x, y, z, rumbo]
const POSADAS = [[-1.0, 3.32, 0.95, 0.45], [0.92, 3.24, 0.95, -0.5], [0.05, 3.72, 0.35, 0.15]];
const FINAL = 17.5;

export function crearRamo(canvas, { alAvanzar = () => {}, alTocar = () => {}, quieto = false } = {}) {
  const motor = crearMotor(canvas, prepararRamo(), { ancho: 2.12, alto: 2.72, centro: 1.42, inclina: 0.2, etiqueta: tarjeta() });
  let t = quieto ? FINAL : 0, pulso = 0, giroMano = 0, impulso = 0, dedo = null;

  // Arrastrar gira el ramo; un toque corto suelta pétalos.
  canvas.addEventListener("pointerdown", (e) => {
    dedo = { x: e.clientX, x0: e.clientX, y0: e.clientY, cuando: e.timeStamp }; impulso = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dedo) return;
    impulso = -(e.clientX - dedo.x) * 0.009; giroMano += impulso; dedo.x = e.clientX;
  });
  canvas.addEventListener("pointercancel", () => { dedo = null; });
  canvas.addEventListener("pointerup", (e) => {
    if (dedo && t > 4 && e.timeStamp - dedo.cuando < 400 && Math.hypot(e.clientX - dedo.x0, e.clientY - dedo.y0) < 9) {
      const r = canvas.getBoundingClientRect();
      motor.estallar(t, motor.punto(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), 1.25);
      pulso = 1; alTocar(t);
    }
    dedo = null;
  });

  const volando = (s) => {
    const partes = [];
    if (s > 0) {
      const n = Math.floor(s / 11), resto = s - n * 11, v = suave(0, 3.2, resto), r = 1 - v, arco = Math.sin(v * Math.PI);
      const a = n ? POSADAS[(n - 1) % 3] : [-3.8, 4.5, 2, -0.5], b = POSADAS[n % 3];
      const p = [0, 1, 2, 3].map((i) => mezcla(a[i], b[i], v)), vuela = r > 0.01;
      partes.push({ grupo: "azul", mat: matriz(0.95, 0, p[3]), aletea: vuela ? 0.5 + 0.7 * Math.sin(t * 19) : 0.55 + 0.4 * Math.sin(t * 2.2),
        lugar: [p[0] + Math.sin(t * 2.3) * 0.3 * arco, p[1] + arco * 0.55 + Math.sin(t * 4) * 0.16 * arco, p[2] + arco * 0.5] });
    }
    if (s > 2) {
      // La segunda mariposa da vueltas alrededor del ramo.
      const f = (s - 2) * 0.55 + 2.4, R = 1.95 + 2.5 * (1 - suave(2, 6, s));
      partes.push({ grupo: "ambar", mat: matriz(0.6, 0, 0.5 * Math.cos(f), 0.62), aletea: 0.45 + 0.75 * Math.sin(t * 21),
        lugar: [Math.sin(f) * R, 2.75 + 0.55 * Math.sin(f * 1.7) + 0.08 * Math.sin(t * 5), Math.cos(f) * R * 0.95] });
    }
    return partes;
  };

  motor.animar((dt) => {
    if (!quieto) t += dt;
    pulso *= Math.exp(-dt * 2.6);
    if (!dedo) { giroMano += impulso; impulso *= 0.94; }
    motor.dibujar(t, { giro: giroMano + (quieto ? 0 : 0.3 * Math.sin(t * 0.33)), pulso }, [{ grupo: "ramo" }, ...volando(t - 14), { grupo: "aire" }]);
    alAvanzar(t);
  });
}
