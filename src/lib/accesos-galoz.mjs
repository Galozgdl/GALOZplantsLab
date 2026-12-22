export const nivelesGaloz = { titular: "Titular", editor: "Editor", consulta: "Solo consulta", suspendido: "Suspendido" };
export const correoTitular = "galozgdl@gmail.com";
export function normalizarCorreo(input) {
  const email = String(input ?? "").trim().toLowerCase();
  return email.length >= 5 && email.length <= 254 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) ? email : null;
}
export function panelGaloz(nivel) {
  return nivel === "titular" ? "titular" : nivel === "editor" ? "editor" : nivel === "consulta" ? "consulta" : "sin-acceso";
}
