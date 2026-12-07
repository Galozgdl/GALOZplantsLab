// Bloque de color en lugar de foto. Cada planta usa sus dos colores
// y una silueta sencilla según su forma. Se reemplazará por las plantas dinámicas.
const SILUETAS = {
  hoja: "M50 12 C 78 30, 82 62, 50 90 C 18 62, 22 30, 50 12 Z",
  "hoja-larga": "M50 6 C 70 30, 66 70, 50 96 C 34 70, 30 30, 50 6 Z",
  corazon: "M50 90 C 18 66, 14 38, 30 26 C 40 19, 48 24, 50 34 C 52 24, 60 19, 70 26 C 86 38, 82 66, 50 90 Z",
  monstera: "M50 10 C 82 18, 90 52, 56 90 L 50 92 L 44 90 C 10 52, 18 18, 50 10 Z",
  jarra: "M40 20 h20 l-2 8 c10 10 12 34 2 56 c-4 8 -16 8 -20 0 c-10 -22 -8 -46 2 -56 Z",
  trampa: "M20 50 C 30 26, 70 26, 80 50 C 70 74, 30 74, 20 50 Z",
  drosera: "M48 92 L48 30 M48 40 C 30 34, 24 22, 28 14 M48 52 C 66 46, 74 34, 70 24 M48 64 C 30 60, 22 50, 24 40",
  tillandsia:
    "M50 88 C 46 60, 30 40, 14 30 M50 88 C 50 60, 50 36, 50 12 M50 88 C 54 60, 70 40, 86 30 M50 88 C 44 66, 22 60, 10 58 M50 88 C 56 66, 78 60, 90 58",
  matraz: "M42 12 h16 v22 l18 40 c4 10 -2 16 -10 16 H34 c-8 0 -14 -6 -10 -16 l18 -40 Z",
  bolsa: "M26 24 h48 l6 66 H20 Z",
  maceta: "M22 40 h56 l-8 50 H30 Z M18 32 h64 v10 H18 Z",
};

const LINEALES = new Set(["drosera", "tillandsia"]);

export default function PlantaArte({ planta, className = "" }) {
  const { color = "#5F6447", color2 = "#B3B794", forma = "hoja", id } = planta;
  const d = SILUETAS[forma] || SILUETAS.hoja;
  const lineal = LINEALES.has(forma);
  const gid = `g-${id}`;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(150deg, ${color2} 0%, ${color} 100%)` }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 m-auto h-3/4 w-3/4" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={color} />
            <stop offset="1" stopColor={color2} />
          </linearGradient>
        </defs>
        {lineal ? (
          <path d={d} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" opacity="0.9" />
        ) : (
          <>
            <path d={d} fill={`url(#${gid})`} stroke={color} strokeWidth="1.5" fillRule="evenodd" opacity="0.92" />
            {forma === "monstera" && (
              <path d="M26 34 L 47 40 M77 46 L 53 50 M28 64 L 47 61 M71 72 L 53 67" stroke={color2} strokeWidth="4" strokeLinecap="round" />
            )}
            {(forma === "hoja" || forma === "hoja-larga" || forma === "corazon" || forma === "monstera") && (
              <path d="M50 30 L50 88" stroke={color2} strokeWidth="1.6" opacity="0.7" />
            )}
          </>
        )}
      </svg>
      <span className="absolute right-3 bottom-2 text-[9px] font-semibold tracking-[0.2em] text-white/70 uppercase">Foto próximamente</span>
    </div>
  );
}
