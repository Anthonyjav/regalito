// Motor 3D mínimo (WebGL puro): mallas, materiales y el acabado de píxeles tejidos.

// ---------- Vectores ----------
export const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const largo = (a) => Math.hypot(a[0], a[1], a[2]);
export const unidad = (a) => por(a, 1 / (largo(a) || 1));
export const mezcla = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

let semilla = 20270101;
export const azar = (a = 0, b = 1) => {
  semilla = (semilla * 1664525 + 1013904223) >>> 0;
  return a + (b - a) * (semilla / 4294967296);
};

// Lleva un punto local (z = eje) a la escena.
export function marco(origen, eje, giro = 0) {
  const z = unidad(eje);
  const x0 = unidad(cruz(Math.abs(z[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], z));
  const y0 = cruz(z, x0), c = Math.cos(giro), s = Math.sin(giro);
  const x = suma(por(x0, c), por(y0, s)), y = suma(por(x0, -s), por(y0, c));
  return (p) => suma(origen, suma(suma(por(x, p[0]), por(y, p[1])), por(z, p[2])));
}

// Matriz Rz * Ry * Rx con escala, por columnas.
export function matriz(rx = 0, ry = 0, rz = 0, k = 1) {
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
  return [e * c, f * c, -d, e * d * b - f * a, f * d * b + e * a, c * b, e * d * a + f * b, f * d * a - e * b, c * a].map((v) => v * k);
}

// ---------- Mallas ----------
export const T = {
  LISO: 0, LIRIO: 1, TULIPAN: 2, HOJA: 3, PAPEL: 4, ALA: 5, ROSA: 6, REGALO: 7, SATEN: 8, ETIQUETA: 9, LUZ: 10,
  LLUVIA: 20, CHISPA: 21, TOQUE: 22,
};
const CAMPOS = 17; // pos3 normal3 uv2 color3 tipo1 nace1 dura1 pivote3
const nada = () => 1;

// f(u, v) con u, v en 0..1. `nace` puede ser número o función (u, v).
export function superficie(salida, f, nu, nv, { color, tipo = T.LISO, nace = 0, dura = 0, pivote = [0, 0, 0], luz = nada }) {
  const P = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(f(i / nu, j / nv));
  const id = (i, j) => i * (nv + 1) + j;
  const V = P.map((p, k) => {
    const i = Math.floor(k / (nv + 1)), j = k % (nv + 1);
    const du = resta(P[id(Math.min(nu, i + 1), j)], P[id(Math.max(0, i - 1), j)]);
    const dv = resta(P[id(i, Math.min(nv, j + 1))], P[id(i, Math.max(0, j - 1))]);
    const n = unidad(cruz(du, dv)), u = i / nu, v = j / nv, l = luz(p, u, v);
    return [p[0], p[1], p[2], n[0], n[1], n[2], u, v * 2 - 1, color[0] * l, color[1] * l, color[2] * l, tipo,
      typeof nace === "function" ? nace(u, v) : nace, dura, pivote[0], pivote[1], pivote[2]];
  });
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = V[id(i, j)], b = V[id(i + 1, j)], c = V[id(i + 1, j + 1)], d = V[id(i, j + 1)];
    salida.push(a, b, c, a, c, d);
  }
}

export function tubo(salida, curva, radio, opciones, nu = 12, nv = 6) {
  superficie(salida, (u, v) => {
    const a = v * Math.PI * 2;
    return marco(curva(u), resta(curva(Math.min(1, u + 0.02)), curva(Math.max(0, u - 0.02))))([Math.cos(a) * radio, Math.sin(a) * radio, 0]);
  }, nu, nv, opciones);
}

export function elipsoide(salida, a, centro, [rx, ry, rz], opciones, nu = 6, nv = 8) {
  superficie(salida, (u, v) => {
    const t = u * Math.PI, f = v * Math.PI * 2;
    return a([centro[0] + rx * Math.sin(t) * Math.cos(f), centro[1] + ry * Math.sin(t) * Math.sin(f), centro[2] + rz * Math.cos(t)]);
  }, nu, nv, opciones);
}

// Moño de satén. `a` coloca los puntos en la escena; el nudo queda en su origen.
export function lazo(salida, a, op, { colas = true, nace = 0 } = {}) {
  for (const lado of [-1, 1]) {
    superficie(salida, (u, v) => {
      const s = v * 2 - 1, t = Math.sin(Math.PI * u), w = 0.05 + 0.18 * Math.pow(t, 1.2);
      return a([lado * 0.74 * Math.pow(t, 0.85), 0.12 * t + s * w, 0.01 + 0.15 * Math.sin(u * Math.PI * 2) + 0.03 * Math.sin(s * 5) * t]);
    }, 26, 8, { ...op, tipo: T.SATEN, nace });
    if (colas) superficie(salida, (u, v) => {
      const s = v * 2 - 1, w = 0.05 + 0.07 * u;
      // La punta termina en V.
      const corte = 0.1 * (1 - Math.abs(s)) * Math.pow(u, 8);
      return a([lado * (0.06 + 0.34 * u + 0.05 * Math.sin(u * 6)) + s * w, -0.97 * u + corte + s * lado * 0.05 * u * u, 0.03 + 0.26 * Math.sin(u * 1.9) + 0.03 * Math.sin(u * 9)]);
    }, 20, 6, { ...op, tipo: T.SATEN, nace: nace + 0.3 });
  }
  elipsoide(salida, a, [0, 0, 0.02], [0.11, 0.1, 0.08], { ...op, tipo: T.SATEN, nace }, 8, 12);
}

// Partículas que se mueven solas en el shader: pétalos que caen, luciérnagas y el estallido al tocar.
export function particulas(salida, { lluvia = 0, desde = 0, chispas = 0, toque = 0 }) {
  const tonos = ["#ff8fb6", "#f9c9d6", "#f2603f", "#fff0ea", "#c48be8"].map(rgb);
  const petalo = (tipo, k, tam) => superficie(salida, (u, v) => {
    const s = v * 2 - 1;
    return [s * tam * 0.62 * Math.sin(Math.PI * (0.06 + 0.94 * u)), (u - 0.5) * tam * 1.5, tam * 0.5 * (s * s * 0.6 + (u - 0.5) ** 2 * 2)];
  }, 4, 4, { color: tonos[k % 5], tipo, nace: desde, pivote: [azar(), azar(), azar()] });
  for (let i = 0; i < lluvia; i++) petalo(T.LLUVIA, i, azar(0.07, 0.13));
  for (let i = 0; i < toque; i++) petalo(T.TOQUE, i, azar(0.06, 0.12));
  for (let i = 0; i < chispas; i++) {
    const r = azar(0.02, 0.042);
    superficie(salida, (u, v) => [(u * 2 - 1) * r, (v * 2 - 1) * r, 0], 1, 1,
      { color: rgb("#ffd98a"), tipo: T.CHISPA, nace: desde, pivote: [azar(), azar(), azar()] });
  }
}

// ---------- Shaders ----------
const VERT = `
attribute vec3 aPos, aNor, aCol, aPiv; attribute vec2 aUv; attribute float aTipo, aNace, aDura;
uniform float uT, uGiro, uAlto, uCentro, uAletea, uLocal, uPulso, uToque, uFuerza;
uniform float uCorre; uniform vec2 uEscala; uniform vec3 uLugar, uOrigen; uniform mat3 uMat;
varying vec3 vNor, vCol; varying vec2 vUv; varying float vTipo, vEdad, vW;
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
void main(){
  float edad = uT - aNace; vec3 p = aPos, n = aNor;
  if (aTipo > 19.5) {
    // Partículas: viven en el espacio de la cámara.
    float g = uT * (0.8 + aPiv.z * 1.6) + aPiv.x * 40.0;
    vec3 lugar;
    if (aTipo > 21.5) {
      float a = uT - uToque, f = aPiv.x * 6.283, v = uFuerza * (0.5 + aPiv.y);
      lugar = uOrigen + vec3(cos(f) * v * 0.8, v * (0.5 + aPiv.z * 0.9), sin(f) * v * 0.5) * (1.0 - exp(-2.2 * a)) * 0.75 - vec3(0.0, 0.62 * a * a, 0.0);
      p *= smoothstep(2.6, 1.6, a) * smoothstep(0.0, 0.15, a); g *= 3.0;
      edad = (a < 0.0 || a > 2.6) ? -1.0 : 9.0;
    } else if (aTipo > 20.5) {
      lugar = vec3((aPiv.x - 0.5) * 2.0 / uEscala.x + 0.3 * sin(g * 0.5), (aPiv.y - 0.5) * 2.0 / uEscala.y + 0.25 * sin(g * 0.37), (aPiv.z - 0.5) * 4.0);
      p *= 0.5 + 0.5 * sin(g * 1.3); g = 0.0;
    } else {
      float fase = (uT - aNace) * (0.055 + 0.05 * aPiv.z) - aPiv.y;
      edad = fase < 0.0 ? -1.0 : 9.0;
      lugar = vec3((aPiv.x - 0.5) * 2.5 / uEscala.x + 0.45 * sin(g * 0.45), mix(1.3, -1.3, fract(fase)) / uEscala.y, (aPiv.z - 0.5) * 5.0);
    }
    if (aTipo < 20.5 || aTipo > 21.5) { p.xy = rot(g * 0.6) * p.xy; n.xy = rot(g * 0.6) * n.xy; p.yz = rot(g) * p.yz; n.yz = rot(g) * n.yz; }
    p += lugar;
  } else {
    if (uLocal > 0.5) {
      edad = 9.0;
      if (abs(aTipo - 5.0) < 0.5) { float l = sign(p.x) * uAletea; p.xy = rot(l) * p.xy; n.xy = rot(l) * n.xy; }
      p = uMat * p + uLugar; n = uMat * n;
    } else if (aDura > 0.0) {
      float g = clamp(edad / aDura, 0.0, 1.0), h = g - 1.0;
      vec3 d = aPos - aPiv;
      if (aTipo > 0.5 && aTipo < 2.5 || abs(aTipo - 6.0) < 0.5) {
        // Capullo que se abre: al inicio los pétalos van pegados al eje de la flor.
        vec3 eje = normalize(aPiv - vec3(0.0, 1.75, 0.0));
        float a = dot(d, eje), abre = smoothstep(0.3, 1.0, g);
        vec3 capullo = eje * length(d) * 0.92 + (d - eje * a) * 0.16;
        d = mix(capullo, d, abre * (1.0 + 0.10 * sin(abre * 3.1416)));
        d *= smoothstep(0.0, 0.55, g);
      } else d *= 1.0 + 2.1*h*h*h + 1.1*h*h;
      p = aPiv + d;
      // Brisa suave y temblor al tocar.
      float alto = smoothstep(0.4, 1.7, aPiv.y);
      p += alto * 0.022 * vec3(sin(uT*1.3 + aPiv.x*2.0 + aPiv.y), 0.5*cos(uT*1.7 + aPiv.z*3.0), sin(uT*1.1 + aPiv.z*2.0));
      p += alto * uPulso * 0.06 * vec3(sin(uT*13.0 + aPiv.x*5.0), cos(uT*15.0 + aPiv.z*6.0), 0.0);
    }
    p.y -= uCentro;
    p.xz = rot(uGiro) * p.xz; n.xz = rot(uGiro) * n.xz;
    p.yz = rot(uAlto) * p.yz; n.yz = rot(uAlto) * n.yz;
  }
  float w = 9.0 - p.z;
  gl_Position = vec4(p.xy * uEscala * 9.0, (17.0*w - 104.0) / 9.0, w);
  if (aTipo < 19.5 || aTipo > 21.5) gl_Position.x += uCorre * w;
  vNor = n; vCol = aCol; vUv = aUv; vTipo = aTipo; vEdad = edad; vW = w;
}`;

const FRAG = `
precision highp float;
uniform sampler2D uNombre; uniform float uT;
varying vec3 vNor, vCol; varying vec2 vUv; varying float vTipo, vEdad, vW;
float azar(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
bool es(float k){ return abs(vTipo - k) < 0.5; }
void main(){
  if (vEdad < 0.0) discard;
  vec3 n = normalize(vNor); if (n.z < 0.0) n = -n;
  vec3 c = vCol; float u = vUv.x, v = vUv.y, s = abs(v), brillo = 0.12, filoso = 22.0, propia = 0.0;
  if (es(1.0)) { // lirio
    float l = max(vCol.r, 0.01);
    vec3 filo = vec3(1.0, 0.94, 0.95) * clamp(l * 1.1, 0.0, 1.0);
    vec3 nervio = mix(vCol * 0.68, vec3(0.93,0.88,0.62) * l, step(0.5, vCol.g / l));
    c = mix(vCol, filo, smoothstep(0.42, 0.95, s + 0.22 * smoothstep(0.75, 1.0, u)));
    c *= 0.94 + 0.08 * sin(v * 34.0 + sin(u * 9.0) * 1.5);
    c = mix(nervio, c, smoothstep(0.02, 0.17, s));
    vec2 q = vec2(u * 30.0, v * 8.0), e = fract(q) - 0.5;
    float peca = step(0.52, azar(floor(q))) * (1.0 - smoothstep(0.2, 0.36, length(e)));
    c = mix(c, vec3(0.45, 0.03, 0.18) * l, 0.8 * peca * smoothstep(0.1, 0.2, u) * (1.0 - smoothstep(0.5, 0.64, u)) * (1.0 - step(0.74, s)));
    c = mix(vec3(0.7, 0.8, 0.38) * l, c, smoothstep(0.02, 0.2, u)); c *= 0.66 + 0.42 * smoothstep(0.0, 0.5, u); brillo = 0.22;
  } else if (es(2.0)) { // tulipán
    c = mix(c, c * 1.12 + 0.14, smoothstep(0.35, 1.0, s + 0.25 * smoothstep(0.7, 1.0, u)));
    float flama = smoothstep(0.55, 0.0, s + 0.12 * sin(u * 26.0)) * smoothstep(0.95, 0.3, u);
    c = mix(c, c * vec3(0.86, 0.66, 0.74), 0.55 * flama);
    c *= 0.95 + 0.06 * sin(v * 30.0 + u * 3.0);
    c = mix(vec3(0.84, 0.86, 0.5), c, smoothstep(0.0, 0.24, u)); c *= 0.7 + 0.38 * u; brillo = 0.24;
  } else if (es(3.0)) { // hoja
    float venas = smoothstep(0.75, 1.0, sin((u * 22.0 - s * 7.0)));
    c *= 1.0 + 0.22 * venas; c = mix(c * 1.5, c, smoothstep(0.0, 0.14, s)); c *= 0.75 + 0.4 * u; brillo = 0.22;
  } else if (es(4.0)) { // papel con puntitos y filo dorado
    c *= 0.95 + 0.05 * sin(v * 180.0);
    vec2 q = vec2(u * 15.0, v * 22.0); q.y += 0.5 * mod(floor(q.x), 2.0);
    vec3 oro = vec3(1.0, 0.82, 0.5);
    float punto = (1.0 - smoothstep(0.13, 0.2, length(fract(q) - 0.5))) * smoothstep(0.3, 0.45, u);
    c = mix(c, oro * (0.55 + 0.45 * vCol.r), 0.65 * punto);
    c = mix(c, oro, smoothstep(0.972, 0.982, u)); brillo = 0.16;
  } else if (es(5.0)) { // ala
    float borde = smoothstep(0.6, 0.86, u), f = v * 3.1416;
    c = mix(mix(vCol * 0.4 + 0.58, vCol, smoothstep(0.0, 0.6, u)), vec3(0.05, 0.08, 0.17), borde);
    c = mix(c, vec3(0.05, 0.08, 0.17), 0.55 * smoothstep(0.9, 1.0, sin(f * 9.0)) * smoothstep(0.2, 0.6, u));
    c = mix(c, vec3(1.0), smoothstep(0.55, 0.8, sin(f * 12.0)) * smoothstep(0.84, 0.88, u) * (1.0 - smoothstep(0.93, 0.97, u)));
    brillo = 0.3; propia = 0.2;
  } else if (es(6.0)) { // rosa
    c = mix(c * vec3(0.72, 0.5, 0.56), c, smoothstep(0.0, 0.75, u));
    c = mix(c, c * 1.1 + 0.1, smoothstep(0.86, 1.0, max(u, s * 0.97))); brillo = 0.14;
  } else if (es(7.0)) { // papel de la caja, con florecitas
    vec2 q = vec2(v * 3.0, u * 4.0); q.x += 0.5 * mod(floor(q.y), 2.0);
    vec2 e = fract(q) - 0.5; float r = length(e), a = atan(e.y, e.x) + azar(floor(q)) * 6.0;
    float flor = 1.0 - smoothstep(0.0, 0.035, r - 0.17 - 0.07 * cos(a * 5.0));
    c = mix(c, vec3(1.0, 0.92, 0.9), 0.9 * flor);
    c = mix(c, vec3(0.95, 0.68, 0.3), 1.0 - smoothstep(0.055, 0.085, r));
  } else if (es(8.0)) { // satén
    c *= 0.93 + 0.07 * sin(v * 9.0 + u * 5.0); c *= 1.0 - 0.14 * smoothstep(0.84, 0.9, s) * (1.0 - smoothstep(0.93, 0.97, s));
    brillo = 0.45; filoso = 12.0;
  } else if (es(9.0)) { // tarjetita con su nombre
    c = texture2D(uNombre, vec2(v * 0.5 + 0.5, 1.0 - u)).rgb; propia = 0.25;
  } else if (es(10.0)) { c *= 1.1 - 0.5 * length(vec2(u * 2.0 - 1.0, v)); propia = 1.0; }
  else if (vTipo > 21.5 || es(20.0)) { c = mix(c * 0.75, c * 1.05 + 0.05, u); propia = 0.25; }
  else if (es(21.0)) { if (length(vec2(u * 2.0 - 1.0, v)) > 1.0) discard; propia = 1.0; }

  // Gotitas de rocío que titilan sobre los pétalos.
  if (es(1.0) || es(2.0) || es(6.0)) {
    vec2 q = vec2(u * 15.0, v * 5.0), e = fract(q) - 0.5; float a = azar(floor(q) + floor(vCol.rg * 90.0));
    brillo += step(0.95, a) * (1.0 - smoothstep(0.16, 0.3, length(e))) * (0.9 + 0.9 * sin(uT * 2.2 + a * 900.0));
    filoso = mix(filoso, 5.0, step(0.95, a) * step(length(e), 0.3));
  }
  vec3 luz = normalize(vec3(-0.45, 0.75, 0.62));
  float d = max(0.0, dot(n, luz) * 0.75 + 0.25);
  float frente = max(0.0, dot(n, normalize(vec3(0.35, -0.25, 0.9))));
  float esp = pow(max(0.0, dot(n, normalize(luz + vec3(0.0, 0.0, 1.0)))), filoso);
  float orilla = pow(1.0 - abs(n.z), 3.0);
  vec3 col = c * (vec3(0.31,0.27,0.34) + vec3(0.88,0.81,0.73) * d + vec3(0.36,0.32,0.33) * frente) + esp * brillo;
  col += c * orilla * vec3(0.34, 0.2, 0.3);
  col = mix(col, c, propia);
  col += vec3(0.55, 0.34, 0.42) * exp(-vEdad * 3.5) * step(vTipo, 19.5); // lo recién creado aparece encendido
  // El alfa guarda la profundidad: 1 = cerca, 0.5 = lejos.
  gl_FragColor = vec4(col, 1.0 - 0.5 * clamp((vW - 6.0) / 6.0, 0.0, 1.0));
}`;

const VERT_FINAL = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;
const FRAG_FINAL = `
precision highp float;
uniform sampler2D uTex; uniform vec2 uCeldas; uniform float uCelda;
void main(){
  vec2 q = gl_FragCoord.xy / uCelda, celda = floor(q), e = fract(q);
  // La textura tiene 2x2 muestras por celda: leer en el centro las promedia.
  vec2 uv = (celda + 0.5) / uCeldas;
  vec4 c = texture2D(uTex, uv);
  if (c.a < 0.28) discard;
  // Sombra de contacto: oscurece lo que tiene algo delante muy cerca.
  float o = 0.0;
  for (int i = 0; i < 10; i++) {
    float a = float(i) * 2.4, r = uCeldas.y * (0.004 + 0.0016 * float(i));
    float cerca = (texture2D(uTex, uv + vec2(cos(a), sin(a) + 0.35) * r / uCeldas).a - c.a) * 12.0;
    o += smoothstep(0.07, 0.3, cerca) * (1.0 - smoothstep(0.9, 1.8, cerca));
  }
  vec3 col = c.rgb * (1.0 - 0.62 * o / 10.0);
  // Trama de tejido: cada celda es una puntada inclinada.
  float lado = mod(celda.x, 2.0) * 2.0 - 1.0;
  float hilo = abs(fract(e.y + lado * (e.x - 0.5) * 0.5) - 0.5) * 2.0;
  gl_FragColor = vec4(col * (1.06 - 0.16 * hilo * hilo), 1.0);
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

// Junta varias mallas en un solo arreglo y recuerda dónde empieza cada una.
export function empacar(mallas) {
  const grupos = {};
  let total = 0;
  for (const [nombre, m] of Object.entries(mallas)) { grupos[nombre] = [total, m.length]; total += m.length; }
  const datos = new Float32Array(total * CAMPOS);
  let i = 0;
  for (const m of Object.values(mallas)) for (const v of m) datos.set(v, CAMPOS * i++);
  return { datos, grupos };
}

// ---------- Motor ----------
const ATRIB = [["aPos", 3], ["aNor", 3], ["aUv", 2], ["aCol", 3], ["aTipo", 1], ["aNace", 1], ["aDura", 1], ["aPiv", 3]];
const QUIETA = matriz();

export function crearMotor(canvas, modelo, { ancho, alto, centro, inclina, etiqueta = null, corre = 0 }) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) throw new Error("WebGL no está disponible");
  let prog, fin, malla, cuadro, fbo, tex, prof, nombre, U, celda = 2, cols = 0, filas = 0, perdido = false, ahorro = 1, lado = 0;
  const escala = [1, 1];

  const textura = (t) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  };
  const preparar = () => {
    prog = programa(gl, VERT, FRAG); fin = programa(gl, VERT_FINAL, FRAG_FINAL);
    U = {};
    for (const p of [prog, fin]) for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i); U[name] = gl.getUniformLocation(p, name);
    }
    malla = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, malla); gl.bufferData(gl.ARRAY_BUFFER, modelo.datos, gl.STATIC_DRAW);
    cuadro = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cuadro); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    fbo = gl.createFramebuffer(); prof = gl.createRenderbuffer();
    nombre = gl.createTexture(); textura(nombre);
    if (etiqueta) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, etiqueta);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    tex = gl.createTexture(); textura(tex);
  };
  const medir = () => {
    const dpr = Math.min(3, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || perdido) return;
    celda = Math.max(2, Math.round((w < 520 ? 1.05 : 1.5) * dpr * ahorro));
    cols = Math.ceil((w * dpr) / celda); filas = Math.ceil((h * dpr) / celda);
    canvas.width = cols * celda; canvas.height = filas * celda;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols * 2, filas * 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, prof);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, cols * 2, filas * 2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, prof);
    const a = cols / filas, medio = Math.max(alto, ancho / a);
    escala[0] = 1 / (medio * a); escala[1] = 1 / medio;
    lado = a > 1.2 ? corre : 0; // en pantallas anchas deja sitio al texto
  };
  const unir = (p, lista, paso) => {
    let salto = 0;
    for (const [n, k] of lista) {
      const l = gl.getAttribLocation(p, n);
      if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, paso * 4, salto * 4); }
      salto += k;
    }
  };

  let toque = -99, origen = [0, 0, 0], fuerza = 1;
  const estallar = (t, donde, f = 1) => { toque = t; origen = donde; fuerza = f; };
  // De un punto de la pantalla (-1..1) al espacio de la cámara, un poco delante del ramo.
  const punto = (x, y, z = 1.6) => [(x * (9 - z)) / (9 * escala[0]), (y * (9 - z)) / (9 * escala[1]), z];

  // partes: [{ grupo, mat?, lugar?, aletea? }]; sin `mat` se dibuja en su sitio.
  const dibujar = (t, { giro = 0, pulso = 0 }, partes) => {
    if (perdido || !cols) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, cols * 2, filas * 2);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, malla); unir(prog, ATRIB, CAMPOS);
    gl.bindTexture(gl.TEXTURE_2D, nombre); gl.uniform1i(U.uNombre, 0);
    gl.uniform2f(U.uEscala, escala[0], escala[1]);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uGiro, giro); gl.uniform1f(U.uAlto, inclina); gl.uniform1f(U.uCentro, centro); gl.uniform1f(U.uCorre, lado);
    gl.uniform1f(U.uPulso, pulso); gl.uniform1f(U.uToque, toque); gl.uniform1f(U.uFuerza, fuerza); gl.uniform3fv(U.uOrigen, origen);
    for (const { grupo, mat, lugar = [0, 0, 0], aletea = 0 } of partes) {
      gl.uniform1f(U.uLocal, mat ? 1 : 0); gl.uniformMatrix3fv(U.uMat, false, mat || QUIETA);
      gl.uniform3fv(U.uLugar, lugar); gl.uniform1f(U.uAletea, aletea);
      gl.drawArrays(gl.TRIANGLES, ...modelo.grupos[grupo]);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
    for (const [n] of ATRIB) { const l = gl.getAttribLocation(prog, n); if (l >= 0) gl.disableVertexAttribArray(l); }
    gl.useProgram(fin);
    gl.bindBuffer(gl.ARRAY_BUFFER, cuadro); unir(fin, [["aPos", 2]], 2);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.uTex, 0);
    gl.uniform2f(U.uCeldas, cols, filas); gl.uniform1f(U.uCelda, celda);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); perdido = true; });
  canvas.addEventListener("webglcontextrestored", () => { perdido = false; preparar(); medir(); });
  preparar(); medir();
  const talla = new ResizeObserver(medir); talla.observe(canvas);

  // Repite `cuadroNuevo(dt)` solo mientras el dibujo está a la vista.
  const animar = (cuadroNuevo) => {
    let antes = 0, visible = true, vivo = true, lentos = 0;
    const ojo = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; }); ojo.observe(canvas);
    const paso = (ahora) => {
      if (!vivo) return;
      const dt = antes ? Math.min(0.1, (ahora - antes) / 1000) : 0;
      antes = ahora;
      if (visible) cuadroNuevo(dt);
      // Si el teléfono va justo, puntadas más grandes y menos trabajo.
      lentos = visible && dt > 0.045 ? lentos + 1 : Math.max(0, lentos - 0.5);
      if (lentos > 70 && ahorro === 1) { ahorro = 1.34; lentos = 0; medir(); }
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
    return () => { vivo = false; ojo.disconnect(); talla.disconnect(); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  };
  return { dibujar, animar, estallar, punto };
}
