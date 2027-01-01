// Ramo 3D de lirios y tulipanes, generado con matemáticas y dibujado en píxeles (WebGL puro).

// ---------- Vectores ----------
const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const largo = (a) => Math.hypot(a[0], a[1], a[2]);
const unidad = (a) => por(a, 1 / (largo(a) || 1));
const mezcla = (a, b, t) => a + (b - a) * t;
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

let semilla = 20270101;
const azar = (a = 0, b = 1) => {
  semilla = (semilla * 1664525 + 1013904223) >>> 0;
  return a + (b - a) * (semilla / 4294967296);
};

// Lleva un punto local (z = eje de la flor) a la escena.
function marco(origen, eje, giro = 0) {
  const z = unidad(eje);
  const x0 = unidad(cruz(Math.abs(z[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], z));
  const y0 = cruz(z, x0);
  const c = Math.cos(giro), s = Math.sin(giro);
  const x = suma(por(x0, c), por(y0, s)), y = suma(por(x0, -s), por(y0, c));
  return (p) => suma(origen, suma(suma(por(x, p[0]), por(y, p[1])), por(z, p[2])));
}

// ---------- Mallas ----------
const LISO = 0, LIRIO = 1, TULIPAN = 2, HOJA = 3, PAPEL = 4, ALA = 5;
const CAMPOS = 17; // pos3 normal3 uv2 color3 tipo1 nace1 dura1 pivote3

// f(u, v) con u, v en 0..1. `nace` puede ser número o función (u, v).
function superficie(salida, f, nu, nv, { color, tipo = LISO, nace = 0, dura = 0, pivote = [0, 0, 0], luz = () => 1 }) {
  const P = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(f(i / nu, j / nv));
  const id = (i, j) => i * (nv + 1) + j;
  const V = P.map((p, k) => {
    const i = Math.floor(k / (nv + 1)), j = k % (nv + 1);
    const du = resta(P[id(Math.min(nu, i + 1), j)], P[id(Math.max(0, i - 1), j)]);
    const dv = resta(P[id(i, Math.min(nv, j + 1))], P[id(i, Math.max(0, j - 1))]);
    const n = unidad(cruz(du, dv)), u = i / nu, v = j / nv, l = luz(p, u, v);
    return [...p, ...n, u, v * 2 - 1, color[0] * l, color[1] * l, color[2] * l, tipo,
      typeof nace === "function" ? nace(u, v) : nace, dura, ...pivote];
  });
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = V[id(i, j)], b = V[id(i + 1, j)], c = V[id(i + 1, j + 1)], d = V[id(i, j + 1)];
    salida.push(a, b, c, a, c, d);
  }
}

function tubo(salida, curva, radio, opciones, nu = 12, nv = 6) {
  superficie(salida, (u, v) => {
    const p = curva(u), q = curva(Math.min(1, u + 0.02)), o = curva(Math.max(0, u - 0.02));
    const a = v * Math.PI * 2, r = typeof radio === "function" ? radio(u) : radio;
    return marco(p, resta(q, o))([Math.cos(a) * r, Math.sin(a) * r, 0]);
  }, nu, nv, opciones);
}

function elipsoide(salida, a, centro, [rx, ry, rz], opciones, nu = 6, nv = 8) {
  superficie(salida, (u, v) => {
    const t = u * Math.PI, f = v * Math.PI * 2;
    return a([centro[0] + rx * Math.sin(t) * Math.cos(f), centro[1] + ry * Math.sin(t) * Math.sin(f), centro[2] + rz * Math.cos(t)]);
  }, nu, nv, opciones);
}

// ---------- Flores ----------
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
    for (let i = 1; i <= 40; i++) {
      const th = mezcla(0.55, 2.25 + abre, Math.pow(i / 40, 1.15));
      const [r, h] = perfil[i - 1];
      perfil.push([r + (Math.sin(th) * L) / 40, h + (Math.cos(th) * L) / 40]);
    }
    superficie(salida, (u, v) => {
      const s = v * 2 - 1, [r, h] = perfil[Math.round(u * 40)];
      const w = ancho * Math.pow(Math.sin(Math.PI * Math.min(1, 0.07 + 0.93 * Math.pow(u, 0.82))), 0.85);
      const z = h + 0.1 * tam * s * s * Math.sin(Math.PI * u) + 0.022 * tam * s * s * Math.sin(u * 17 + fase + s * 2);
      const x = r, y = s * w;
      return a([x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang), z - (k % 2) * 0.02]);
    }, 20, 10, { color, tipo: LIRIO, nace: nace + k * 0.09, dura: 1.3, pivote: origen, luz: (p) => Math.max(0.6, sombra(p)) });
  }
  // Estambres con anteras naranjas y el pistilo.
  for (let k = 0; k < 7; k++) {
    const pistilo = k === 6, ang = (k + 0.5) * Math.PI / 3, r = pistilo ? 0.05 : 0.23 * tam, h = (pistilo ? 0.66 : 0.52) * tam;
    const curva = (u) => a([Math.cos(ang) * r * u * u, Math.sin(ang) * r * u * u, h * u]);
    const op = { nace: nace + 0.7, dura: 0.9, pivote: origen };
    tubo(salida, curva, 0.013 * tam, { ...op, color: rgb("#dfe8ae") }, 5, 5);
    const punta = [Math.cos(ang) * r, Math.sin(ang) * r, h];
    elipsoide(salida, a, punta, pistilo ? [0.035, 0.035, 0.03] : [0.036 * tam, 0.036 * tam, 0.075 * tam].map((x) => x * 1.05),
      { ...op, color: rgb(pistilo ? "#b9c77a" : "#b8481a") });
  }
}

function tulipan(salida, origen, eje, tam, color, nace, giro) {
  const a = marco(origen, eje, giro);
  for (let k = 0; k < 6; k++) {
    const fuera = k % 2, ang = (k * Math.PI) / 3, abre = azar(0.0, 0.07), alto = azar(0.94, 1.05) * (fuera ? 0.97 : 1);
    superficie(salida, (u, v) => {
      const s = v * 2 - 1;
      const R = (0.03 + 0.315 * Math.pow(Math.sin(Math.PI * (0.02 + 0.76 * u)), 0.62) + fuera * 0.022 + abre * u * u) * (1 - 0.07 * s * s * u);
      const f = ang + s * 0.86 * Math.pow(Math.max(0, 1 - Math.pow(u, 3.4)), 0.62);
      return a([tam * R * Math.cos(f), tam * R * Math.sin(f), tam * alto * 0.84 * (u - 0.05 * s * s * u)]);
    }, 16, 10, { color, tipo: TULIPAN, nace: nace + k * 0.07, dura: 1.2, pivote: origen, luz: (p) => Math.max(0.55, sombra(p)) });
  }
}

function hoja(salida, origen, eje, L, W, color, nace, giro) {
  const a = marco(origen, eje, giro), cae = azar(0.15, 0.5);
  superficie(salida, (u, v) => {
    const s = v * 2 - 1, w = W * Math.pow(Math.sin(Math.PI * Math.min(1, 0.05 + 0.95 * u)), 0.9);
    return a([s * w, cae * L * u * u + Math.abs(s) * w * 0.35, L * u]);
  }, 12, 4, { color, tipo: HOJA, nace, dura: 1.1, pivote: origen, luz: sombra });
}

function construir() {
  const m = [];
  // Dirección en la cúpula: polar desde arriba, azimut 0 = hacia la cámara.
  const dir = (polar, az) => {
    const p = (polar * Math.PI) / 180, z = (az * Math.PI) / 180;
    return [Math.sin(p) * Math.sin(z), Math.cos(p), Math.sin(p) * Math.cos(z)];
  };

  const ROSA = rgb("#e0337c"), BLANCO = rgb("#f7e3e4");
  const CORAL = rgb("#f2603f"), CREMA = rgb("#f9dc9a"), LILA = rgb("#a86bd6"), FRESA = rgb("#e23a5e");
  // [tipo, polar, azimut, color, tamaño]
  const FLORES = [
    ["t", 6, 0, CORAL, 1.05], ["l", 42, 4, ROSA, 1], ["t", 47, -52, LILA, 1], ["l", 78, -33, ROSA, 1.04],
    ["t", 47, 58, CREMA, 1], ["l", 84, 20, BLANCO, 1], ["t", 72, 66, CORAL, 1], ["l", 78, -84, BLANCO, 0.98],
    ["l", 74, 108, ROSA, 0.98], ["t", 46, -112, FRESA, 1], ["t", 44, 118, LILA, 1], ["l", 42, 180, ROSA, 1],
    ["t", 76, -126, CREMA, 1], ["l", 78, 154, BLANCO, 1], ["l", 78, -164, ROSA, 1],
  ];
  FLORES.forEach(([tipo, polar, az, color, tam], i) => {
    const d = dir(polar, az), nace = 3 + i * 0.42, giro = azar(0, 6.28);
    const esLirio = tipo === "l";
    const base = suma(CENTRO, por(d, esLirio ? 1.02 : 0.92));
    const eje = esLirio ? suma(d, [0, 0.12, 0]) : suma(por(d, 0.75), [0, 0.62, 0]);
    (esLirio ? lirio : tulipan)(m, base, eje, tam * (esLirio ? 0.84 : 0.86), color, nace, giro);
    // Tallo: nace abajo, pasa por el amarre y sube hasta la flor.
    const pie = [-d[0] * 0.3 + azar(-0.08, 0.08), -0.98 + azar(-0.1, 0.1), -d[2] * 0.3];
    const nudo = [d[0] * 0.08, 0.05, d[2] * 0.08];
    const curva = (u) => {
      const a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u;
      const medio = suma(por(nudo, 2), por(suma(pie, base), -0.5));
      return [0, 1, 2].map((k) => a * pie[k] + b * mezcla(medio[k], nudo[k], 0.6) + c * base[k]);
    };
    tubo(m, curva, 0.034, { color: rgb("#4f8a45"), nace: (u) => i * 0.05 + u * 2 }, 18, 6);
  });

  // Hojas entre las flores.
  const verdes = ["#2f7a45", "#3f8f4a", "#286247", "#5a9a4c"].map(rgb);
  for (let i = 0; i < 46; i++) {
    const polar = mezcla(18, 104, Math.sqrt((i + 0.5) / 46)), az = i * 137.5;
    const d = dir(polar, az), grande = azar(0.72, 0.98);
    hoja(m, suma(CENTRO, por(d, 0.62)), suma(d, [azar(-0.25, 0.25), azar(0, 0.35), azar(-0.25, 0.25)]),
      grande, azar(0.1, 0.17), verdes[i % 4], 1.5 + i * 0.05, azar(0, 6.28));
  }
  // Fondo de follaje para que no se vea hueco.
  superficie(m, (u, v) => {
    const t = u * 2.2, f = v * Math.PI * 2, r = 0.9 + 0.07 * Math.sin(f * 9 + t * 11) * Math.sin(t * 8);
    return suma(CENTRO, [r * Math.sin(t) * Math.cos(f), r * Math.cos(t), r * Math.sin(t) * Math.sin(f)]);
  }, 26, 44, { color: rgb("#173a2a"), nace: 2.2, dura: 1.6, pivote: [0, 1.2, 0] });

  // Nube de florecitas blancas.
  for (let i = 0; i < 64; i++) {
    const d = dir(mezcla(14, 96, Math.sqrt(azar())), azar(0, 360)), p = suma(CENTRO, por(d, azar(1.36, 1.62)));
    const a = marco(p, d), nace = 8 + azar(0, 1.4);
    elipsoide(m, a, [0, 0, 0], [0.036, 0.036, 0.03], { color: rgb("#fff4ea"), nace, dura: 0.5, pivote: p }, 4, 6);
  }

  // Papel: dos hojas que se enrollan desde atrás hacia el frente.
  const cono = (radio, giro, alto) => (u, v) => {
    const f = v * Math.PI * 2 + Math.PI, frente = 0.5 + 0.5 * Math.cos(f);
    const puntas = Math.pow(Math.abs(Math.cos(f * 2.5 + giro)), 3);
    const H = mezcla(2.42, 1.72, suave(0, 1, frente)) + alto + 0.26 * puntas;
    const pliegue = Math.sin(f * 11) * 0.022 + Math.sin(f * 5) * 0.035;
    const y = u * H, q = y / 2.3;
    const r = 0.17 + radio * Math.pow(q, 0.86) + pliegue * q * 1.6 + 0.13 * Math.pow(u, 7);
    return [Math.sin(f) * r, y, Math.cos(f) * r];
  };
  const enrolla = (inicio) => (u, v) => inicio + v * 1.7 + u * 0.35;
  superficie(m, cono(1.62, 0.9, 0.12), 22, 120, { color: rgb("#f3e2d3"), tipo: PAPEL, nace: enrolla(9.3) });
  superficie(m, cono(1.74, 0, 0), 22, 120, { color: rgb("#cf7f95"), tipo: PAPEL, nace: enrolla(9.9) });
  superficie(m, (u, v) => {
    const f = v * Math.PI * 2, r = 0.2 + 0.36 * Math.pow(u, 0.8) + Math.sin(f * 9) * 0.045 * u;
    return [Math.sin(f) * r, -u * (0.66 + 0.1 * Math.pow(Math.abs(Math.cos(f * 2.5)), 2)), Math.cos(f) * r];
  }, 10, 90, { color: rgb("#c47089"), tipo: PAPEL, nace: (u) => 11.2 + u * 0.6 });

  // Lazo de satén.
  const SATEN = rgb("#f8efe6");
  superficie(m, (u, v) => {
    const f = v * Math.PI * 2, r = 0.27 + 0.02 * Math.sin(u * Math.PI);
    return [Math.sin(f) * r, mezcla(-0.1, 0.1, u), Math.cos(f) * r];
  }, 5, 40, { color: SATEN, nace: (u, v) => 11.7 + v * 0.5 });
  const nudo = [0, 0, 0.33], op = { color: SATEN, dura: 0.9, pivote: nudo };
  for (const lado of [-1, 1]) {
    superficie(m, (u, v) => {
      const s = v * 2 - 1, t = Math.sin(Math.PI * u), w = 0.05 + 0.17 * Math.pow(t, 1.2);
      return [lado * 0.74 * Math.pow(t, 0.85), 0.1 * t + s * w, 0.34 + 0.15 * Math.sin(u * Math.PI * 2) + 0.03 * Math.sin(s * 5) * t];
    }, 24, 8, { ...op, nace: 12.2 });
    superficie(m, (u, v) => {
      const s = v * 2 - 1, w = 0.05 + 0.07 * u;
      return [lado * (0.06 + 0.34 * u + 0.05 * Math.sin(u * 6)) + s * w, -0.95 * u + s * lado * 0.07 * u * u, 0.36 + 0.26 * Math.sin(u * 1.9) + 0.03 * Math.sin(u * 9)];
    }, 18, 4, { ...op, nace: 12.5 });
  }
  elipsoide(m, (p) => suma(nudo, p), [0, 0, 0.02], [0.11, 0.1, 0.08], { ...op, nace: 12.1 }, 8, 12);

  // Mariposa, en su propio espacio: cuerpo sobre el eje z.
  const b = [];
  for (const lado of [-1, 1]) {
    for (const [cx, cz, rx, rz, g] of [[0.23, 0.12, 0.26, 0.17, 0.5], [0.16, -0.12, 0.18, 0.15, -0.5]]) {
      superficie(b, (u, v) => {
        const f = v * Math.PI * 2, r = u * (1 + 0.12 * Math.cos(f * 3));
        const x = Math.cos(f) * r * rx, z = Math.sin(f) * r * rz;
        return [lado * Math.max(0.01, cx + x * Math.cos(g) - z * Math.sin(g)), 0, cz + x * Math.sin(g) + z * Math.cos(g)];
      }, 6, 20, { color: rgb("#3fa9f0"), tipo: ALA });
    }
  }
  elipsoide(b, (p) => p, [0, 0.01, 0], [0.026, 0.03, 0.2], { color: rgb("#3a4668") });

  const plano = new Float32Array((m.length + b.length) * CAMPOS);
  [...m, ...b].forEach((v, i) => plano.set(v, i * CAMPOS));
  return { datos: plano, ramo: m.length, mariposa: b.length };
}

// ---------- Shaders ----------
const VERT = `
attribute vec3 aPos, aNor, aCol, aPiv; attribute vec2 aUv; attribute float aTipo, aNace, aDura;
uniform float uT, uGiro, uAlto, uAletea, uVuela, uRumbo; uniform vec2 uEscala; uniform vec3 uLugar;
varying vec3 vNor, vCol; varying vec2 vUv; varying float vTipo, vEdad, vVer;
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
void main(){
  float edad = uT - aNace, k = 1.0;
  if (aDura > 0.0) { float g = clamp(edad / aDura, 0.0, 1.0) - 1.0; k = 1.0 + 2.1*g*g*g + 1.1*g*g; }
  vec3 p = mix(aPiv, aPos, k), n = aNor;
  if (uVuela > 0.5) {
    edad = 9.0;
    float l = sign(p.x) * uAletea;
    if (aTipo > 4.5) { p.xy = rot(l) * p.xy; n.xy = rot(l) * n.xy; }
    p.yz = rot(0.95) * p.yz; n.yz = rot(0.95) * n.yz;
    p.xy = rot(uRumbo) * p.xy; n.xy = rot(uRumbo) * n.xy;
    p += uLugar;
  }
  p.y -= 1.42;
  p.xz = rot(uGiro) * p.xz; n.xz = rot(uGiro) * n.xz;
  p.yz = rot(uAlto) * p.yz; n.yz = rot(uAlto) * n.yz;
  float w = 9.0 - p.z;
  gl_Position = vec4(p.xy * uEscala * 9.0, (17.0*w - 2.0*13.0*4.0) / 9.0, w);
  vNor = n; vCol = aCol; vUv = aUv; vTipo = aTipo; vEdad = edad; vVer = edad;
}`;

const FRAG = `
precision highp float;
varying vec3 vNor, vCol; varying vec2 vUv; varying float vTipo, vEdad, vVer;
float azar(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
void main(){
  if (vVer < 0.0) discard;
  vec3 n = normalize(vNor); if (n.z < 0.0) n = -n;
  vec3 c = vCol; float u = vUv.x, s = abs(vUv.y), brillo = 0.12;
  if (vTipo > 4.5) {
    float borde = smoothstep(0.62, 0.9, u);
    c = mix(mix(vec3(0.62,0.9,1.0), vCol, smoothstep(0.0,0.6,u)), vec3(0.05,0.09,0.2), borde);
    brillo = 0.3;
  } else if (vTipo > 3.5) {
    c *= 0.94 + 0.06 * sin(vUv.y * 180.0); c = mix(c, vec3(1.0,0.93,0.9) * (vCol.r), 0.35*smoothstep(0.965, 0.98, u)); brillo = 0.16;
  } else if (vTipo > 2.5) {
    c = mix(c * 1.45, c, smoothstep(0.0, 0.16, s)); c *= 0.75 + 0.4*u;
  } else if (vTipo > 1.5) {
    c = mix(c, c * 1.1 + 0.12, smoothstep(0.35, 1.0, s));
    c *= 0.93 + 0.09 * sin(vUv.y * 24.0 + u * 3.0);
    c = mix(vec3(0.84, 0.86, 0.5), c, smoothstep(0.0, 0.24, u)); c *= 0.72 + 0.36*u; brillo = 0.2;
  } else if (vTipo > 0.5) {
    float l = max(vCol.r, 0.01);
    vec3 filo = vec3(1.0, 0.93, 0.94) * clamp(l * 1.1, 0.0, 1.0);
    vec3 nervio = mix(vCol * 0.72, vec3(0.93,0.88,0.62) * l, step(0.5, vCol.g / l));
    c = mix(vCol, filo, smoothstep(0.45, 0.95, s + 0.22 * smoothstep(0.75, 1.0, u)));
    c = mix(nervio, c, smoothstep(0.02, 0.2, s));
    vec2 q = vec2(u * 24.0, vUv.y * 6.0), e = fract(q) - 0.5;
    float peca = step(0.58, azar(floor(q))) * (1.0 - smoothstep(0.2, 0.34, length(e)));
    c = mix(c, vec3(0.5, 0.04, 0.2) * l, 0.75 * peca * smoothstep(0.12, 0.2, u) * (1.0 - smoothstep(0.5, 0.62, u)) * (1.0 - step(0.72, s)));
    c = mix(vec3(0.7, 0.8, 0.38) * l, c, smoothstep(0.02, 0.2, u)); c *= 0.68 + 0.4 * smoothstep(0.0, 0.5, u); brillo = 0.2;
  }
  vec3 luz = normalize(vec3(-0.45, 0.75, 0.62));
  float d = max(0.0, dot(n, luz) * 0.75 + 0.25);
  float esp = pow(max(0.0, dot(n, normalize(luz + vec3(0.0,0.0,1.0)))), 22.0);
  float frente = max(0.0, dot(n, normalize(vec3(0.35, -0.25, 0.9))));
  vec3 col = c * (vec3(0.30,0.29,0.35) + vec3(0.86,0.81,0.74) * d + vec3(0.34,0.31,0.32) * frente) + esp * brillo;
  // Lo recién creado aparece encendido.
  col += vec3(0.55, 0.34, 0.42) * exp(-max(vEdad, 0.0) * 3.5);
  gl_FragColor = vec4(col, 1.0);
}`;

const VERT_FINAL = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;
const FRAG_FINAL = `
precision highp float;
uniform sampler2D uTex; uniform vec2 uCeldas; uniform float uCelda;
void main(){
  vec2 q = gl_FragCoord.xy / uCelda, celda = floor(q), e = fract(q);
  // La textura tiene 2x2 muestras por celda: leer en el centro las promedia.
  vec4 c = texture2D(uTex, (celda + 0.5) / uCeldas);
  if (c.a < 0.3) discard;
  vec3 col = c.rgb / c.a;
  // Trama de tejido: cada celda es una puntada inclinada.
  float lado = mod(celda.x, 2.0) * 2.0 - 1.0;
  float hilo = abs(fract(e.y + lado * (e.x - 0.5) * 0.5) - 0.5) * 2.0;
  col *= 1.05 - 0.2 * hilo * hilo;
  gl_FragColor = vec4(col, 1.0);
}`;

function programa(gl, v, f) {
  const p = gl.createProgram();
  for (const [tipo, codigo] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, codigo); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "programa");
  return p;
}

// ---------- Escena ----------
export function crearRamo(canvas, { alAvanzar = () => {}, quieto = false } = {}) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) throw new Error("WebGL no está disponible");
  let prog, fin, malla, cuadro, fbo, tex, prof, celda = 2, cols = 1, filas = 1;
  const modelo = construir();
  const ATRIB = [["aPos", 3], ["aNor", 3], ["aUv", 2], ["aCol", 3], ["aTipo", 1], ["aNace", 1], ["aDura", 1], ["aPiv", 3]];
  const U = {};

  const preparar = () => {
    prog = programa(gl, VERT, FRAG); fin = programa(gl, VERT_FINAL, FRAG_FINAL);
    for (const n of ["uT", "uGiro", "uAlto", "uAletea", "uVuela", "uRumbo", "uEscala", "uLugar"]) U[n] = gl.getUniformLocation(prog, n);
    for (const n of ["uTex", "uCeldas", "uCelda"]) U[n] = gl.getUniformLocation(fin, n);
    malla = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, malla); gl.bufferData(gl.ARRAY_BUFFER, modelo.datos, gl.STATIC_DRAW);
    cuadro = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cuadro); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    fbo = gl.createFramebuffer(); tex = gl.createTexture(); prof = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  const medir = () => {
    const dpr = Math.min(3, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    celda = Math.max(2, Math.round((w < 520 ? 1.7 : 2.4) * dpr));
    cols = Math.ceil((w * dpr) / celda); filas = Math.ceil((h * dpr) / celda);
    canvas.width = cols * celda; canvas.height = filas * celda;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols * 2, filas * 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, prof);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, cols * 2, filas * 2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, prof);
  };

  const dibujar = (t, giro) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, cols * 2, filas * 2);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, malla);
    let salto = 0;
    for (const [nombre, n] of ATRIB) {
      const l = gl.getAttribLocation(prog, nombre);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, n, gl.FLOAT, false, CAMPOS * 4, salto * 4);
      salto += n;
    }
    // Encuadre: el ramo mide unas 2.15 x 2.6 unidades desde el centro.
    const a = cols / filas, medioAlto = Math.max(2.72, 2.12 / a);
    gl.uniform2f(U.uEscala, 1 / (medioAlto * a), 1 / medioAlto);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uGiro, giro); gl.uniform1f(U.uAlto, 0.2);
    gl.uniform1f(U.uVuela, 0);
    gl.drawArrays(gl.TRIANGLES, 0, modelo.ramo);
    if (t > 13) {
      // Llega volando y se posa sobre una flor.
      const v = suave(13, 16.5, t), r = 1 - v;
      gl.uniform1f(U.uVuela, 1);
      gl.uniform3f(U.uLugar, -1.0 - r * 2.6 + Math.sin(t * 2.3) * 0.3 * r, 3.3 + r * 1.1 + Math.sin(t * 4) * 0.28 * r, 0.95 + r);
      gl.uniform1f(U.uRumbo, 0.45 - r * 0.9);
      gl.uniform1f(U.uAletea, r > 0.01 ? 0.5 + 0.7 * Math.sin(t * 19) : 0.55 + 0.4 * Math.sin(t * 2.2));
      gl.drawArrays(gl.TRIANGLES, modelo.ramo, modelo.mariposa);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
    for (const [nombre] of ATRIB) gl.disableVertexAttribArray(gl.getAttribLocation(prog, nombre));
    gl.useProgram(fin);
    gl.bindBuffer(gl.ARRAY_BUFFER, cuadro);
    const l = gl.getAttribLocation(fin, "aPos");
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(U.uTex, 0); gl.uniform2f(U.uCeldas, cols, filas); gl.uniform1f(U.uCelda, celda);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // Girar con el dedo o el mouse, con un poco de inercia.
  let giroMano = 0, impulso = 0, agarrado = null;
  canvas.addEventListener("pointerdown", (e) => { agarrado = e.clientX; impulso = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => {
    if (agarrado === null) return;
    impulso = -(e.clientX - agarrado) * 0.009; giroMano += impulso; agarrado = e.clientX;
  });
  for (const ev of ["pointerup", "pointercancel"]) canvas.addEventListener(ev, () => { agarrado = null; });

  let t = quieto ? 17 : 0, antes = 0, perdido = false;
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); perdido = true; });
  canvas.addEventListener("webglcontextrestored", () => { preparar(); medir(); perdido = false; });

  preparar(); medir();
  new ResizeObserver(medir).observe(canvas);
  const paso = (ahora) => {
    const dt = antes ? Math.min(0.05, (ahora - antes) / 1000) : 0;
    antes = ahora;
    if (!quieto) t += dt;
    if (agarrado === null) { giroMano += impulso; impulso *= 0.94; }
    if (!perdido) dibujar(t, giroMano + (quieto ? 0 : 0.3 * Math.sin(t * 0.33)));
    alAvanzar(t);
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
