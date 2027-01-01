// Fuegos artificiales en píxeles para la portada.
const COLORES = ["#ff8fb6", "#f6ecdc", "#ffb36b", "#8fc7ff", "#d5a2ff"];
const PIXEL = 3;

export function iniciarFuegos(canvas) {
  const ctx = canvas.getContext("2d");
  let chispas = [], proximo = 0, antes = performance.now(), id = 0, W, H;

  const medir = () => {
    W = canvas.width = Math.ceil(innerWidth / PIXEL);
    H = canvas.height = Math.ceil(innerHeight / PIXEL);
  };
  const explotar = () => {
    const x = W * (0.08 + Math.random() * 0.84);
    const y = H * (Math.random() < 0.65 ? 0.08 + Math.random() * 0.2 : 0.72 + Math.random() * 0.2);
    const color = COLORES[(Math.random() * COLORES.length) | 0];
    const fuerza = 16 + Math.random() * 22;
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * Math.PI * 2;
      const v = fuerza * (0.35 + 0.65 * Math.sqrt(Math.random()));
      chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, dur: 1.3 + Math.random(), color });
    }
  };
  const paso = (ahora) => {
    const dt = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    if (ahora > proximo) { explotar(); proximo = ahora + 650 + Math.random() * 900; }
    ctx.clearRect(0, 0, W, H);
    for (const c of chispas) {
      c.vida -= dt / c.dur;
      c.vx *= 1 - 1.5 * dt;
      c.vy = c.vy * (1 - 1.5 * dt) + 9 * dt;
      c.x += c.vx * dt; c.y += c.vy * dt;
      ctx.fillStyle = c.color;
      // La chispa y una estela corta detrás de ella.
      for (let i = 0; i < 4; i++) {
        ctx.globalAlpha = Math.max(0, c.vida) * (0.9 - i * 0.22);
        ctx.fillRect((c.x - c.vx * i * 0.045) | 0, (c.y - c.vy * i * 0.045) | 0, 1, 1);
      }
    }
    chispas = chispas.filter((c) => c.vida > 0);
    id = requestAnimationFrame(paso);
  };

  medir();
  addEventListener("resize", medir);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) id = requestAnimationFrame(paso);
  return () => { cancelAnimationFrame(id); removeEventListener("resize", medir); };
}
