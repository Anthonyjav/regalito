// Dibuja el papel antiguo de la carta: borde irregular, manchas, marco y guirnaldas.
const SEPIA = "#a9814a", ROSAS = ["#c4607e", "#d98a6a", "#9c6aa8"], VERDE = "#7f8f5c";

function azarFijo(n) { return () => ((n = (n * 16807) % 2147483647) / 2147483647); }

function contorno(x, W, H) {
  const r = azarFijo(77), M = 7, puntos = [];
  const lado = (x0, y0, x1, y1, nx, ny) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 9), f = r() * 6;
    for (let i = 0; i < n; i++) {
      const q = i / n, d = 2.4 * Math.sin(q * L * 0.021 + f) + (r() - 0.5) * 3.4 + (r() > 0.965 ? 5 : 0);
      puntos.push([x0 + (x1 - x0) * q + nx * d, y0 + (y1 - y0) * q + ny * d]);
    }
  };
  // Esquinas gastadas: cada lado empieza y termina un poco adentro.
  const c = 15;
  lado(M + c, M, W - M - c, M, 0, 1); lado(W - M - c, M, W - M, M + c, -0.7, 0.7);
  lado(W - M, M + c, W - M, H - M - c, -1, 0); lado(W - M, H - M - c, W - M - c, H - M, -0.7, -0.7);
  lado(W - M - c, H - M, M + c, H - M, 0, -1); lado(M + c, H - M, M, H - M - c, 0.7, -0.7);
  lado(M, H - M - c, M, M + c, 1, 0); lado(M, M + c, M + c, M, 0.7, 0.7);
  x.beginPath();
  puntos.forEach((p, i) => {
    const q = puntos[(i + 1) % puntos.length];
    x[i ? "quadraticCurveTo" : "moveTo"](...(i ? [p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2] : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]));
  });
  x.closePath();
}

function hojita(x, px, py, ang, l) {
  x.save(); x.translate(px, py); x.rotate(ang);
  x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0); x.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0);
  x.fillStyle = VERDE; x.globalAlpha = 0.62; x.fill();
  x.globalAlpha = 0.5; x.strokeStyle = "#55613a"; x.lineWidth = 0.6; x.beginPath(); x.moveTo(0, 0); x.lineTo(l * 0.85, 0); x.stroke();
  x.restore();
}

// Flor de seis pétalos puntiagudos, como un lirio visto de frente.
function lirio(x, px, py, r, color, giro) {
  x.save(); x.translate(px, py); x.rotate(giro);
  for (let k = 0; k < 6; k++) {
    x.save(); x.rotate((k * Math.PI) / 3);
    const l = k % 2 ? r * 0.92 : r, w = k % 2 ? 0.24 : 0.34;
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(l * 0.3, -l * w, l * 0.7, -l * w, l, 0); x.bezierCurveTo(l * 0.7, l * w, l * 0.3, l * w, 0, 0);
    x.globalAlpha = 0.72; x.fillStyle = color; x.fill();
    x.globalAlpha = 0.65; x.strokeStyle = "#6d2c42"; x.lineWidth = 0.7; x.stroke();
    x.beginPath(); x.moveTo(l * 0.15, 0); x.lineTo(l * 0.8, 0); x.stroke();
    x.restore();
  }
  x.globalAlpha = 0.9; x.fillStyle = "#c98a2e";
  for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(Math.cos(k * 1.047 + 0.5) * r * 0.3, Math.sin(k * 1.047 + 0.5) * r * 0.3, r * 0.055, 0, 7); x.fill(); }
  x.restore();
}

function tulipan(x, px, py, r, color, giro) {
  x.save(); x.translate(px, py); x.rotate(giro); x.fillStyle = color; x.strokeStyle = "#6d2c42"; x.lineWidth = 0.7;
  for (const d of [-1, 1, 0]) {
    x.beginPath(); x.moveTo(0, 0);
    x.bezierCurveTo(-r * 0.55 + d * r * 0.3, -r * 0.1, -r * 0.45 + d * r * 0.35, -r * 0.9, d * r * 0.42, -r * (d ? 1.12 : 1.05));
    x.bezierCurveTo(r * 0.45 + d * r * 0.35, -r * 0.9, r * 0.55 + d * r * 0.3, -r * 0.1, 0, 0);
    x.globalAlpha = 0.66; x.fill(); x.globalAlpha = 0.6; x.stroke();
  }
  x.restore();
}

// Guirnalda de una esquina; se refleja para las otras tres.
function esquina(x, l, colores) {
  const rama = (f) => {
    x.globalAlpha = 0.75; x.strokeStyle = "#6f7d4c"; x.lineWidth = 1.2; x.beginPath();
    for (let i = 0; i <= 40; i++) x[i ? "lineTo" : "moveTo"](...f(i / 40));
    x.stroke();
    for (let i = 2; i < 10; i++) {
      const q = i / 10, a = f(q), b = f(q + 0.02), d = Math.atan2(b[1] - a[1], b[0] - a[0]);
      hojita(x, a[0], a[1], d + (i % 2 ? 0.75 : -0.75), l * (0.17 - q * 0.07));
    }
  };
  const ancho = (q) => [l * 0.12 + q * l * 1.2, l * 0.13 + Math.sin(q * 5.5) * l * 0.065];
  const alto = (q) => [l * 0.13 + Math.sin(q * 5.5) * l * 0.065, l * 0.12 + q * l * 1.2];
  rama(ancho); rama(alto);
  tulipan(x, ...ancho(1), l * 0.15, colores[1], 1.5); tulipan(x, ...alto(1), l * 0.15, colores[2], 3.2);
  lirio(x, l * 0.2, l * 0.2, l * 0.27, colores[0], 0.35);
}

export function dibujarPergamino(canvas) {
  const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(3, devicePixelRatio || 1);
  if (!W || !H) return;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const x = canvas.getContext("2d"), r = azarFijo(2027);
  x.scale(dpr, dpr);

  contorno(x, W, H); x.save(); x.clip();
  x.fillStyle = "#f1e0bf"; x.fillRect(0, 0, W, H);
  // Manchas del tiempo.
  for (let i = 0; i < 26; i++) {
    const px = r() * W, py = r() * H, R = 40 + r() * 130, g = x.createRadialGradient(px, py, 0, px, py, R);
    g.addColorStop(0, i % 3 ? "rgba(255,246,222,.4)" : "rgba(184,130,66,.1)"); g.addColorStop(1, "rgba(200,150,80,0)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  // Fibras.
  x.lineWidth = 0.5;
  for (let i = 0; i < (W * H) / 900; i++) {
    const px = r() * W, py = r() * H, a = r() * 6.3, l = 3 + r() * 9;
    x.strokeStyle = r() > 0.5 ? "rgba(120,82,40,.16)" : "rgba(255,252,238,.4)";
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l, py + Math.sin(a) * l, px + Math.cos(a + 0.6) * l * 1.6, py + Math.sin(a + 0.6) * l * 1.6); x.stroke();
  }
  // Dobleces de haber estado en el sobre.
  for (const q of [1 / 3, 2 / 3]) {
    const g = x.createLinearGradient(0, H * q - 9, 0, H * q + 9);
    g.addColorStop(0, "rgba(120,80,40,0)"); g.addColorStop(0.48, "rgba(120,80,40,.15)"); g.addColorStop(0.52, "rgba(255,250,232,.55)"); g.addColorStop(1, "rgba(255,250,232,0)");
    x.fillStyle = g; x.fillRect(0, H * q - 9, W, 18);
  }
  // Orilla tostada: trazos cada vez más finos sobre el borde.
  contorno(x, W, H);
  for (let a = 54; a > 2; a *= 0.9) { x.lineWidth = a; x.strokeStyle = "rgba(140,84,34,.032)"; x.stroke(); }
  x.lineWidth = 2.5; x.strokeStyle = "rgba(120,68,26,.5)"; x.stroke();
  x.restore();

  // Marco doble con esquinas cóncavas.
  const marco = (m, R, grosor) => {
    x.beginPath(); x.moveTo(m + R, m); x.lineTo(W - m - R, m); x.arc(W - m, m, R, Math.PI, Math.PI / 2, true);
    x.lineTo(W - m, H - m - R); x.arc(W - m, H - m, R, -Math.PI / 2, Math.PI, true);
    x.lineTo(m + R, H - m); x.arc(m, H - m, R, 0, -Math.PI / 2, true);
    x.lineTo(m, m + R); x.arc(m, m, R, Math.PI / 2, 0, true);
    x.strokeStyle = SEPIA; x.lineWidth = grosor; x.stroke();
  };
  const m = W < 440 ? 20 : 26, l = W < 440 ? 74 : 98;
  x.globalAlpha = 0.85; marco(m, 20, 1.5); marco(m + 5, 20, 0.7);
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sy], i) => {
    x.save(); x.translate(sx > 0 ? m - 8 : W - m + 8, sy > 0 ? m - 8 : H - m + 8); x.scale(sx, sy);
    esquina(x, l, [0, 1, 2].map((k) => ROSAS[(k + (i === 1 || i === 2 ? 1 : 0)) % 3])); x.restore();
  });
}
