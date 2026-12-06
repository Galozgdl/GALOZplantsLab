// Punto dentro de polígono (ray casting). Coordenadas [lat, lng].
export function dentro([lat, lng], poligono) {
  let adentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [yi, xi] = poligono[i];
    const [yj, xj] = poligono[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) adentro = !adentro;
  }
  return adentro;
}

export const zonaDe = (punto, zonas) => zonas.find((z) => dentro(punto, z.poligono)) || null;
