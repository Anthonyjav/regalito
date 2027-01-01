// La caja de regalo de la portada.
import { T, rgb, superficie, lazo, particulas, empacar, crearMotor, matriz, suave } from "./motor.js";

function construir() {
  const caja = [], tapa = [], aire = [];
  const ROSA = rgb("#d9567f"), TAPA = rgb("#e46b90"), CINTA = rgb("#fbeedd");

  // Cuatro paredes y, si hace falta, la cara de arriba.
  const paredes = (m, w, y0, y1, color, tipo, ancho = w) => {
    for (let k = 0; k < 4; k++) {
      const c = Math.round(Math.cos((k * Math.PI) / 2)), s = Math.round(Math.sin((k * Math.PI) / 2));
      superficie(m, (u, v) => {
        const x = (v * 2 - 1) * ancho, z = w;
        return [x * c + z * s, y0 + (y1 - y0) * u, -x * s + z * c];
      }, 1, 4, { color, tipo });
    }
  };
  const techo = (m, w, l, y, color, tipo) => superficie(m, (u, v) => [(v * 2 - 1) * w, y, (1 - u * 2) * l], 1, 4, { color, tipo });

  paredes(caja, 1.12, -1.3, 0.3, ROSA, T.REGALO);
  paredes(caja, 1.135, -1.3, 0.3, CINTA, T.SATEN, 0.17);
  techo(caja, 1.1, 1.1, 0.02, rgb("#ffd9a0"), T.LUZ);

  paredes(tapa, 1.22, -0.2, 0.22, TAPA, T.REGALO);
  techo(tapa, 1.22, 1.22, 0.22, TAPA, T.REGALO);
  paredes(tapa, 1.235, -0.2, 0.235, CINTA, T.SATEN, 0.17);
  techo(tapa, 0.17, 1.235, 0.236, CINTA, T.SATEN); techo(tapa, 1.235, 0.17, 0.234, CINTA, T.SATEN);
  const op = { color: CINTA };
  lazo(tapa, ([x, y, z]) => [x * 1.35, 0.42 + y * 1.5 + Math.abs(x) * 0.25, z * 1.5], op, { colas: false });
  lazo(tapa, ([x, y, z]) => [z * 1.5 + x * 0.5, 0.36 + y * 1.3 + Math.abs(x) * 0.3, x * 1.05 + 0.02], op, { colas: false });

  particulas(aire, { lluvia: 34, desde: -14, chispas: 26, toque: 110 });
  return empacar({ caja, tapa, aire });
}

export function crearCaja(canvas, { quieto = false } = {}) {
  const motor = crearMotor(canvas, construir(), { ancho: 2.25, alto: 2.35, centro: 0.14, inclina: 0.42, corre: 0.4 });
  let t = 0, abre = -1;
  const parar = motor.animar((dt) => {
    t += quieto && abre < 0 ? 0 : dt;
    const a = abre < 0 ? 0 : t - abre;
    // Cada tanto la caja da un saltito, como si algo quisiera salir.
    const ciclo = t % 4.2, salto = abre < 0 && ciclo < 0.9 ? Math.sin((ciclo / 0.9) * Math.PI) : 0;
    const temblor = salto * Math.sin(ciclo * 32) * 0.035;
    const sube = suave(0, 1.5, a);
    motor.dibujar(t, { giro: -0.5 + 0.22 * Math.sin(t * 0.5) }, [
      { grupo: "caja", mat: matriz(0, 0, temblor), lugar: [0, salto * 0.07, 0] },
      { grupo: "tapa", mat: matriz(-sube * 0.5, 0, temblor * 1.6 - sube * 1.1), lugar: [sube * sube * 1.7, 0.32 + salto * 0.13 + sube * 2.9, -sube * 0.6] },
      { grupo: "aire" },
    ]);
  });
  return {
    parar,
    abrir() { abre = t; motor.estallar(t + 0.12, [0, 0.35, 0.4], 2.6); },
  };
}
