import { useId, useMemo } from "react";

// Ilustración de cada planta dibujada en código, como las paletas de GARHEL.
// Se dibuja por especie (forma de hoja, colores, variegación) y por etapa:
//   in-vitro   → frasco del laboratorio con la plántula en el medio
//   aclimatada → maceta chica con sustrato y perlita
//   terminada  → maceta de barro con la planta desarrollada

const W = 400;
const H = 500;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n) => Math.round(n * 10) / 10;
const P = (...pts) => pts.map(r1).join(" ");

// ---------- Formas de hoja (base en 0,0, punta hacia arriba en 0,-L) ----------

function mitad(L, pts) {
  // pts: puntos del lado derecho [[x,y,cx1,cy1,cx2,cy2]...] en fracciones de L
  return pts;
}

function contorno(tipo, L, rnd) {
  const s = (x) => x * L;
  switch (tipo) {
    case "corazon":
      return `M0 0 C ${P(s(0.16), s(0.16), s(0.44), s(0.1), s(0.45), s(-0.24))} C ${P(s(0.46), s(-0.56), s(0.2), s(-0.86), 0, -L)} C ${P(
        s(-0.2), s(-0.86), s(-0.46), s(-0.56), s(-0.45), s(-0.24)
      )} C ${P(s(-0.44), s(0.1), s(-0.16), s(0.16), 0, 0)} Z`;
    case "sagitada":
      return `M0 0 C ${P(s(0.1), s(0.06), s(0.24), s(0.2), s(0.34), s(0.24))} C ${P(s(0.44), s(0.06), s(0.44), s(-0.3), s(0.24), s(-0.66))} C ${P(
        s(0.14), s(-0.84), s(0.05), s(-0.94), 0, -L
      )} C ${P(s(-0.05), s(-0.94), s(-0.14), s(-0.84), s(-0.24), s(-0.66))} C ${P(s(-0.44), s(-0.3), s(-0.44), s(0.06), s(-0.34), s(0.24))} C ${P(
        s(-0.24), s(0.2), s(-0.1), s(0.06), 0, 0
      )} Z`;
    case "escamas":
      return `M0 0 C ${P(s(0.22), s(0.14), s(0.5), s(0.04), s(0.48), s(-0.34))} C ${P(s(0.46), s(-0.7), s(0.16), s(-0.94), 0, -L)} C ${P(
        s(-0.16), s(-0.94), s(-0.46), s(-0.7), s(-0.48), s(-0.34)
      )} C ${P(s(-0.5), s(0.04), s(-0.22), s(0.14), 0, 0)} Z`;
    case "deliciosa":
      return `M0 0 C ${P(s(0.2), s(0.14), s(0.58), s(0.06), s(0.58), s(-0.36))} C ${P(s(0.58), s(-0.76), s(0.22), s(-0.98), 0, -L)} C ${P(
        s(-0.22), s(-0.98), s(-0.58), s(-0.76), s(-0.58), s(-0.36)
      )} C ${P(s(-0.58), s(0.06), s(-0.2), s(0.14), 0, 0)} Z`;
    case "ovalada":
      // Hoya: hoja ovalada, gruesa y con punta corta
      return `M0 0 C ${P(s(0.3), s(-0.02), s(0.4), s(-0.4), s(0.32), s(-0.7))} C ${P(s(0.24), s(-0.92), s(0.06), s(-0.98), 0, -L)} C ${P(
        s(-0.06), s(-0.98), s(-0.24), s(-0.92), s(-0.32), s(-0.7)
      )} C ${P(s(-0.4), s(-0.4), s(-0.3), s(-0.02), 0, 0)} Z`;
    case "lanceolada":
      // Monstera lechleriana / ZZ: ovalada alargada
      return `M0 0 C ${P(s(0.22), s(-0.06), s(0.3), s(-0.42), s(0.24), s(-0.7))} C ${P(s(0.18), s(-0.9), s(0.05), s(-0.98), 0, -L)} C ${P(
        s(-0.05), s(-0.98), s(-0.18), s(-0.9), s(-0.24), s(-0.7)
      )} C ${P(s(-0.3), s(-0.42), s(-0.22), s(-0.06), 0, 0)} Z`;
    case "violin":
      // Ficus pandurata: ancha arriba, cintura en medio
      return `M0 0 C ${P(s(0.18), s(-0.02), s(0.26), s(-0.2), s(0.22), s(-0.38))} C ${P(s(0.18), s(-0.52), s(0.4), s(-0.6), s(0.38), s(-0.82))} C ${P(
        s(0.36), s(-0.98), s(0.12), s(-1.02), 0, -L
      )} C ${P(s(-0.12), s(-1.02), s(-0.36), s(-0.98), s(-0.38), s(-0.82))} C ${P(s(-0.4), s(-0.6), s(-0.18), s(-0.52), s(-0.22), s(-0.38))} C ${P(
        s(-0.26), s(-0.2), s(-0.18), s(-0.02), 0, 0
      )} Z`;
    case "platano":
      return `M0 0 C ${P(s(0.2), s(-0.04), s(0.24), s(-0.62), s(0.07), s(-0.98))} C ${P(s(0.03), s(-1.02), s(-0.03), s(-1.02), s(-0.07), s(-0.98))} C ${P(
        s(-0.24), s(-0.62), s(-0.2), s(-0.04), 0, 0
      )} Z`;
    case "flama":
    case "fuego": {
      // Hoja partida en lóbulos angostos, como flamas.
      const n = tipo === "fuego" ? 7 : 5;
      const lado = (sg) => {
        let d = "";
        for (let i = 0; i < n; i++) {
          const y0 = -L * (0.06 + (i / n) * 0.84);
          const y1 = -L * (0.06 + ((i + 1) / n) * 0.84);
          const largo = L * (tipo === "fuego" ? 0.22 + 0.14 * Math.sin((i / (n - 1)) * Math.PI) + rnd() * 0.06 : 0.3 + 0.12 * Math.sin((i / (n - 1)) * Math.PI));
          const ang = (tipo === "fuego" ? 0.55 : 0.7) + (i / n) * 0.5;
          const tx = sg * largo * Math.cos(ang);
          const ty = y0 - largo * Math.sin(ang) * 0.9;
          const ancho = L * (tipo === "fuego" ? 0.035 : 0.05);
          d += ` Q ${P(sg * L * 0.08, y0 + ancho, tx - sg * ancho, ty + ancho * 1.6)} L ${P(tx, ty)} Q ${P(tx - sg * ancho * 0.2, ty + ancho * 2.4, sg * L * 0.05, y1 + ancho * 0.6)}`;
        }
        return d;
      };
      const der = lado(1);
      // lado izquierdo: mismos puntos espejados, recorridos de arriba hacia abajo
      const izq = lado(-1);
      return `M0 0 ${der} Q ${P(L * 0.04, -L * 0.94, 0, -L)} Q ${P(-L * 0.04, -L * 0.94, -L * 0.05, -L * 0.9)} Z M0 0 ${izq} Q ${P(-L * 0.04, -L * 0.94, 0, -L)} L 0 0 Z`;
    }
    default:
      return contorno("corazon", L, rnd);
  }
}

// Ancho aproximado de media hoja a la altura y (fracción de L, negativa hacia arriba)
function medioAncho(tipo, t) {
  // t de 0 (base) a 1 (punta)
  const k = { ovalada: 0.38, lanceolada: 0.28, violin: 0.34, corazon: 0.45, sagitada: 0.4, escamas: 0.48, deliciosa: 0.58, platano: 0.22, flama: 0.38, fuego: 0.32 }[tipo] || 0.45;
  return k * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.95)) * (tipo === "platano" ? 1 : 1);
}

// Cortes de la Monstera: rajaduras desde el borde y agujeros junto a la vena
function cortes(tipo, L, rnd, madurez) {
  if (tipo === "lanceolada" && madurez >= 0.5) {
    // Monstera lechleriana: solo agujeros alargados junto a la vena
    const out = [];
    for (const sg of [1, -1])
      for (let i = 0; i < 4; i++) {
        const hy = -L * (0.2 + i * 0.17 + rnd() * 0.04);
        const hx = sg * L * (0.1 + rnd() * 0.04);
        out.push(`M${P(hx - L * 0.035, hy)} a ${P(L * 0.035, L * 0.014)} 0 1 0 ${r1(L * 0.07)} 0 a ${P(L * 0.035, L * 0.014)} 0 1 0 ${r1(-L * 0.07)} 0 Z`);
      }
    return out;
  }
  if (tipo !== "deliciosa" || madurez < 0.5) return [];
  const out = [];
  const n = 4;
  for (const sg of [1, -1]) {
    for (let i = 0; i < n; i++) {
      const t = 0.22 + (i / n) * 0.62 + rnd() * 0.04;
      const y = -L * t;
      const x0 = sg * L * (0.13 + rnd() * 0.05);
      const x1 = sg * L * 0.7;
      const g = L * (0.012 + rnd() * 0.01);
      out.push(`M${P(x0, y)} L ${P(x1, y - L * 0.12 - g * 2)} L ${P(x1, y - L * 0.12 + g * 3)} Z`);
      if (madurez > 0.8 && rnd() > 0.35) {
        const hx = sg * L * (0.2 + rnd() * 0.06);
        const hy = y - L * 0.07;
        out.push(
          `M${P(hx - L * 0.035, hy)} a ${P(L * 0.035, L * 0.018)} 0 1 0 ${r1(L * 0.07)} 0 a ${P(L * 0.035, L * 0.018)} 0 1 0 ${r1(-L * 0.07)} 0 Z`
        );
      }
    }
  }
  return out;
}

function venas(tipo, L) {
  const v = [`M0 0 Q ${P(L * 0.02, -L * 0.5, 0, -L * 0.97)}`];
  if (tipo === "platano") {
    for (let i = 1; i < 16; i++) {
      const y = -L * (i / 16) * 0.95;
      const w = L * 0.22 * Math.sin(Math.PI * Math.min(1, 0.1 + (i / 16) * 0.95));
      v.push(`M0 ${r1(y)} L ${P(w, y - L * 0.05)}`, `M0 ${r1(y)} L ${P(-w, y - L * 0.05)}`);
    }
    return v;
  }
  if (tipo === "flama" || tipo === "fuego") return v;
  const n = tipo === "escamas" ? 6 : 5;
  for (let i = 0; i < n; i++) {
    const t = 0.12 + (i / n) * 0.72;
    const y = -L * t;
    const w = L * medioAncho(tipo, t) * 0.9;
    v.push(`M0 ${r1(y)} Q ${P(w * 0.5, y - L * 0.06, w, y - L * 0.16)}`, `M0 ${r1(y)} Q ${P(-w * 0.5, y - L * 0.06, -w, y - L * 0.16)}`);
  }
  return v;
}

// ---------- Variegación ----------

function variegacion(ilu, L, rnd) {
  const { varieg, crema } = ilu;
  const formas = [];
  if (!varieg) return formas;
  const blob = (x, y, rx, ry, rot, fill, op = 1) => ({ t: "e", x, y, rx, ry, rot, fill, op });
  if (varieg === "blanca") {
    const sg = rnd() > 0.5 ? 1 : -1;
    const modo = rnd();
    if (modo < 0.55) {
      // media luna: media hoja blanca
      formas.push({ t: "p", d: `M0 ${r1(L * 0.2)} L ${P(sg * L, L * 0.2)} L ${P(sg * L, -L * 1.1)} L 0 ${r1(-L * 1.1)} Z`, fill: crema, op: 1 });
      formas.push({ t: "p", d: `M0 ${r1(-L * (0.3 + rnd() * 0.3))} q ${P(-sg * L * 0.12, -L * 0.1, -sg * L * 0.06, -L * 0.3)} L 0 ${r1(-L)} Z`, fill: crema, op: 0.9 });
    } else {
      for (let i = 0; i < 5 + Math.floor(rnd() * 5); i++) {
        const t = rnd();
        formas.push(blob((rnd() - 0.5) * L * 0.7, -L * (0.1 + t * 0.8), L * (0.06 + rnd() * 0.14), L * (0.03 + rnd() * 0.07), rnd() * 180, crema, 0.95));
      }
    }
    for (let i = 0; i < 14; i++) formas.push(blob((rnd() - 0.5) * L * 0.8, -L * rnd(), L * 0.02 * (1 + rnd()), L * 0.006, rnd() * 180, crema, 0.85));
  } else if (varieg === "marmol") {
    for (let i = 0; i < 70; i++) formas.push(blob((rnd() - 0.5) * L, -L * rnd(), L * (0.01 + rnd() * 0.035), L * (0.004 + rnd() * 0.01), -30 + rnd() * 60, crema, 0.55 + rnd() * 0.4));
  } else if (varieg === "galaxia") {
    if (rnd() > 0.55) {
      const sg = rnd() > 0.5 ? 1 : -1;
      formas.push({ t: "p", d: `M0 ${r1(L * 0.2)} L ${P(sg * L * 0.6, L * 0.2)} L ${P(sg * L * 0.6, -L * 0.7)} L 0 ${r1(-L * 1.05)} Z`, fill: crema, op: 0.95 });
    }
    for (let i = 0; i < 60; i++) formas.push(blob((rnd() - 0.5) * L * 0.9, -L * rnd(), L * (0.006 + rnd() * 0.016), L * (0.006 + rnd() * 0.012), 0, crema, 0.7 + rnd() * 0.3));
  } else if (varieg === "fuego") {
    // Ring of Fire: la hoja cambia de verde a crema, naranja y rojo
    const tonos = ["#E9C46A", "#E07A3F", "#C8553D", "#F1DFA8"];
    for (let i = 0; i < 10; i++) {
      const c = tonos[Math.floor(rnd() * tonos.length)];
      formas.push(blob((rnd() - 0.5) * L * 0.8, -L * (0.2 + rnd() * 0.8), L * (0.05 + rnd() * 0.15), L * (0.03 + rnd() * 0.08), rnd() * 180, c, 0.8));
    }
  } else if (varieg === "rosa-menta") {
    // Polly Pink Mint: hojas con zonas rosas y verde menta
    const sg = rnd() > 0.5 ? 1 : -1;
    if (rnd() > 0.4) formas.push({ t: "p", d: `M0 ${r1(L * 0.2)} L ${P(sg * L, L * 0.2)} L ${P(sg * L, -L * 1.1)} L 0 ${r1(-L * 1.1)} Z`, fill: crema, op: 0.95 });
    for (let i = 0; i < 40; i++) formas.push(blob((rnd() - 0.5) * L * 0.9, -L * rnd(), L * (0.01 + rnd() * 0.04), L * (0.006 + rnd() * 0.015), rnd() * 180, rnd() > 0.5 ? crema : "#BFE3C8", 0.8));
  } else if (varieg === "rayas-rosa") {
    for (let i = 0; i < 18; i++) {
      const y = -L * (0.05 + rnd() * 0.9);
      const sg = rnd() > 0.5 ? 1 : -1;
      const w = L * (0.008 + rnd() * 0.03);
      const c = rnd() > 0.4 ? crema : "#F6F0E6";
      formas.push({ t: "p", d: `M0 ${r1(y)} L ${P(sg * L * 0.3, y - L * 0.07)} L ${P(sg * L * 0.3, y - L * 0.07 - w)} L 0 ${r1(y - w)} Z`, fill: c, op: 0.95 });
    }
  }
  return formas;
}

// ---------- Hoja completa ----------

function Hoja({ uid, ilu, L, x, y, ang, rnd, madurez = 1, tipo: forzado }) {
  const tipo = forzado || ilu.hoja;
  const d = contorno(tipo, L, rnd);
  const cs = cortes(tipo, L, rnd, madurez);
  const vs = venas(tipo, L);
  const vg = variegacion(ilu, L, rnd);
  const id = `${uid}-${Math.floor(rnd() * 1e9)}`;
  const venaColor = ilu.varieg === "galaxia" ? "#5A4F44" : ilu.vena;
  const grosor = tipo === "escamas" ? L * 0.018 : L * 0.009;
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)})`}>
      <defs>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x={-L} y={-L * 1.2} width={L * 2} height={L * 1.6}>
          <path d={d} fill="#fff" fillRule={tipo === "flama" || tipo === "fuego" ? "nonzero" : "evenodd"} />
          {cs.map((c, i) => (
            <path key={i} d={c} fill="#000" />
          ))}
        </mask>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <g mask={`url(#m${id})`}>
        <rect x={-L} y={-L * 1.2} width={L * 2} height={L * 1.6} fill={ilu.verde} />
        {vg.map((f, i) =>
          f.t === "e" ? (
            <ellipse key={i} cx={r1(f.x)} cy={r1(f.y)} rx={r1(f.rx)} ry={r1(f.ry)} transform={`rotate(${r1(f.rot)} ${r1(f.x)} ${r1(f.y)})`} fill={f.fill} opacity={f.op} />
          ) : (
            <path key={i} d={f.d} fill={f.fill} opacity={f.op} />
          )
        )}
        {tipo === "escamas" &&
          Array.from({ length: 22 }, (_, i) => {
            const t = 0.1 + rnd() * 0.8;
            const xx = (rnd() - 0.5) * L * 0.8;
            return <path key={`e${i}`} d={`M${P(xx - L * 0.05, -L * t)} q ${P(L * 0.05, -L * 0.04, L * 0.1, 0)}`} stroke="#000" strokeOpacity="0.18" strokeWidth={L * 0.006} fill="none" />;
          })}
        {vs.map((v, i) => (
          <path key={`v${i}`} d={v} stroke={venaColor} strokeWidth={i === 0 ? grosor * 1.8 : grosor} fill="none" strokeLinecap="round" opacity={tipo === "escamas" ? 0.9 : 0.75} />
        ))}
        <rect x={-L} y={-L * 1.2} width={L * 2} height={L * 1.6} fill={`url(#s${id})`} />
      </g>
    </g>
  );
}

// ---------- Recipientes ----------

function Maceta({ cx, base, ancho, alto, barro = true }) {
  const top = base - alto;
  const w2 = ancho / 2;
  const fondo = w2 * 0.74;
  return (
    <g>
      <ellipse cx={cx} cy={base + 6} rx={w2 * 1.05} ry={10} fill="#2A2411" opacity="0.18" />
      <path d={`M${P(cx - w2 * 0.94, top + 14)} L ${P(cx - fondo, base)} Q ${P(cx, base + 8, cx + fondo, base)} L ${P(cx + w2 * 0.94, top + 14)} Z`} fill={barro ? "#B5643A" : "#2B2B2B"} />
      <path d={`M${P(cx + w2 * 0.2, top + 14)} L ${P(cx + fondo * 0.4, base)} L ${P(cx + fondo, base)} L ${P(cx + w2 * 0.94, top + 14)} Z`} fill="#000" opacity="0.14" />
      <path d={`M${P(cx - w2 * 0.7, top + 18)} L ${P(cx - fondo * 0.8, base - 6)}`} stroke="#fff" strokeOpacity="0.18" strokeWidth="6" strokeLinecap="round" />
      <rect x={cx - w2} y={top} width={ancho} height={alto * 0.2} rx="5" fill={barro ? "#C47447" : "#353535"} />
      <rect x={cx - w2} y={top + alto * 0.2 - 4} width={ancho} height="4" fill="#000" opacity="0.15" />
      <ellipse cx={cx} cy={top + 3} rx={w2 * 0.92} ry={8} fill="#3A2A1D" />
    </g>
  );
}

function Sustrato({ cx, y, rx, rnd }) {
  return (
    <g>
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={r1(cx + (rnd() - 0.5) * rx * 1.7)} cy={r1(y + (rnd() - 0.5) * 8)} r={r1(1.2 + rnd() * 2.2)} fill={rnd() > 0.4 ? "#EDE8DC" : "#8C6B4A"} />
      ))}
    </g>
  );
}

function Frasco({ children }) {
  // Matraz Erlenmeyer con medio de cultivo
  const cuerpo = "M168 150 L168 226 L92 410 Q84 440 116 446 L284 446 Q316 440 308 410 L232 226 L232 150 Z";
  return (
    <g>
      <ellipse cx="200" cy="452" rx="120" ry="12" fill="#2A2411" opacity="0.15" />
      <path d={cuerpo} fill="#E8F0EE" opacity="0.45" />
      <path d="M104 384 L296 384 L308 410 Q316 440 284 446 L116 446 Q84 440 92 410 Z" fill="#E9D9A6" opacity="0.85" />
      <path d="M104 384 L296 384" stroke="#D6C17E" strokeWidth="2" />
      {children}
      <path d={cuerpo} fill="none" stroke="#9FB3AE" strokeWidth="3" />
      <path d="M180 160 L180 226 L112 392" stroke="#fff" strokeOpacity="0.55" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="160" y="118" width="80" height="38" rx="6" fill="#F3EEE7" stroke="#C9C2B0" strokeWidth="2" />
      <rect x="160" y="146" width="80" height="6" fill="#000" opacity="0.08" />
    </g>
  );
}

// ---------- Composición por etapa ----------

function componer(ilu, etapa, seed) {
  const rnd = rng(seed);
  const hojas = [];
  const tallos = [];
  const raices = [];
  const tallo = ilu.hoja === "platano" ? "#C98F8F" : ilu.varieg === "galaxia" ? "#6B3A45" : "#5E7F45";

  const agregar = (n, L0, Lvar, ox, oy, abanico, alturaTallo, madurez) => {
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1) - 0.5;
      const ang = t * abanico + (rnd() - 0.5) * 10;
      const rad = (ang * Math.PI) / 180;
      const h = alturaTallo * (0.75 + rnd() * 0.4) * (1 - Math.abs(t) * 0.35);
      const ex = ox + Math.sin(rad) * h * 0.9;
      const ey = oy - Math.cos(rad) * h;
      const L = L0 + rnd() * Lvar;
      tallos.push({ d: `M${P(ox + (rnd() - 0.5) * 6, oy)} Q ${P(ox + Math.sin(rad) * h * 0.2, oy - h * 0.6, ex, ey)}`, w: Math.max(2, L * 0.035) });
      hojas.push({ L, x: ex, y: ey, ang: ang * 1.15 + (rnd() - 0.5) * 12, madurez, orden: -Math.abs(t) });
    }
  };

  const especial = (escala, oy) => {
    if (ilu.forma === "zz") {
      const n = Math.round(3 + escala * 2);
      for (let k = 0; k < n; k++) {
        const t = n === 1 ? 0 : k / (n - 1) - 0.5;
        const alto = (150 + rnd() * 70) * escala;
        const ex = 200 + t * 170 * escala;
        const ey = oy - alto;
        tallos.push({ d: `M${P(200 + t * 20, oy)} Q ${P(200 + t * 50 * escala, oy - alto * 0.5, ex, ey)}`, w: 5 * escala + 1 });
        const pares = Math.round(3 + escala * 2);
        for (let j = 0; j < pares; j++) {
          const u = 0.3 + (j / pares) * 0.7;
          const px = 200 + t * 20 + (ex - 200 - t * 20) * u * u;
          const py = oy - alto * u;
          for (const sg of [1, -1]) hojas.push({ L: (34 + rnd() * 8) * (0.5 + escala * 0.5), x: px, y: py, ang: t * 30 + sg * (55 - u * 20), madurez: 1, orden: u, tipo: "lanceolada" });
        }
        hojas.push({ L: 36 * (0.5 + escala * 0.5), x: ex, y: ey, ang: t * 30, madurez: 1, orden: 1, tipo: "lanceolada" });
      }
      return true;
    }
    if (ilu.forma === "ficus" && escala > 0.6) {
      const alto = 205 * escala;
      tallos.push({ d: `M200 ${oy} Q 196 ${r1(oy - alto * 0.5)} 202 ${r1(oy - alto)}`, w: 9 });
      const n = Math.round(3 + escala * 3);
      for (let j = 0; j < n; j++) {
        const u = 0.25 + (j / n) * 0.8;
        const sg = j % 2 ? 1 : -1;
        const py = oy - alto * u;
        hojas.push({ L: (92 + rnd() * 18) * escala, x: 200, y: py, ang: sg * (68 - u * 45) + (rnd() - 0.5) * 10, madurez: 1, orden: u });
      }
      return true;
    }
    return false;
  };

  if (etapa === "in-vitro") {
    if (!especial(0.4, 386)) agregar(ilu.hoja === "platano" ? 2 : 3, 38, 16, 200, 386, 80, 70, 0.3);
    for (let i = 0; i < 6; i++) raices.push(`M${P(196 + (rnd() - 0.5) * 10, 388)} q ${P((rnd() - 0.5) * 40, 20, (rnd() - 0.5) * 60, 40 + rnd() * 10)}`);
  } else if (etapa === "aclimatada") {
    if (!especial(0.65, 392)) {
      if (ilu.hoja === "platano") tallos.push({ d: "M200 392 L200 330", w: 14 });
      agregar(3, 62, 22, 200, ilu.hoja === "platano" ? 336 : 392, 90, ilu.hoja === "platano" ? 40 : 80, 0.55);
    }
  } else {
    if (especial(1, 372)) {
    } else if (ilu.hoja === "platano") {
      tallos.push({ d: "M200 372 L200 262", w: 24 });
      agregar(5, 128, 26, 200, 268, 130, 60, 1);
    } else {
      agregar(ilu.hoja === "deliciosa" ? 5 : 6, ilu.hoja === "deliciosa" ? 100 : 86, 28, 200, 372, 116, 138, 1);
    }
  }
  hojas.sort((a, b) => a.orden - b.orden);
  return { hojas, tallos, raices, tallo, rnd };
}

export default function Ilustracion({ ilustracion, etapa = "terminada", className = "", sombra = true }) {
  const uid = useId().replace(/:/g, "");
  const { hojas, tallos, raices, tallo, rnd } = useMemo(() => componer(ilustracion, etapa, ilustracion.semilla * 7 + etapa.length), [ilustracion, etapa]);
  // rnd ya avanzó en componer; cada render usa la misma secuencia porque useMemo lo conserva
  const planta = (
    <g>
      {tallos.map((t, i) => (
        <path key={i} d={t.d} stroke={tallo} strokeWidth={t.w} fill="none" strokeLinecap="round" />
      ))}
      {hojas.map((h, i) => (
        <Hoja key={i} uid={uid} ilu={ilustracion} rnd={rng(ilustracion.semilla * 100 + i + etapa.length)} {...h} />
      ))}
    </g>
  );

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-hidden="true" style={sombra ? { filter: "drop-shadow(0 24px 30px rgb(39 55 32 / .22))" } : undefined}>
      {etapa === "in-vitro" ? (
        <Frasco>
          {raices.map((d, i) => (
            <path key={i} d={d} stroke="#E8E0C8" strokeWidth="2" fill="none" opacity="0.9" />
          ))}
          {planta}
        </Frasco>
      ) : etapa === "aclimatada" ? (
        <g>
          {planta}
          <Maceta cx={200} base={470} ancho={150} alto={90} barro={false} />
          <Sustrato cx={200} y={394} rx={60} rnd={rng(ilustracion.semilla + 3)} />
        </g>
      ) : (
        <g>
          {planta}
          <Maceta cx={200} base={480} ancho={190} alto={120} />
          <Sustrato cx={200} y={374} rx={78} rnd={rng(ilustracion.semilla + 4)} />
        </g>
      )}
    </svg>
  );
}
