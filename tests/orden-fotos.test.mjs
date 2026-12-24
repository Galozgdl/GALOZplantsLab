import { test } from "node:test";
import assert from "node:assert/strict";
import { PLANTAS, ETAPAS } from "../src/data/plantas.js";
import { aplicarFichas, imagenesDeEtapa, moverImagen, claveIlustracion } from "../src/lib/fichas-catalogo.mjs";
const original = PLANTAS.find(p => p.fotos.length > 1);
const foto = original.fotos[0], otra = original.fotos[1];
const nueva = { planta:original.planta, etapa:original.etapa, ruta:"nueva.jpg", origen:"subida", oculta:false, url:"https://example.test/primera" };
const orden = [nueva.ruta, otra, claveIlustracion, foto];
const aplicar = (filas, ordenes = []) => aplicarFichas(PLANTAS, [], filas, ETAPAS, original, PLANTAS, ordenes).find(p => p.id === original.id);
const registro = { planta:original.planta, etapa:original.etapa, orden, revision:1 };

test("la ilustración existe siempre y puede cambiar de lugar sin eliminarse", () => {
  assert.equal(aplicar([]).imagenes[0].ruta, claveIlustracion);
  const p = aplicar([nueva], [registro]);
  assert.deepEqual(p.imagenes.slice(0,4).map(f => f.ruta), orden);
  assert.equal(p.fotos[0], nueva.url);
  assert.equal(p.imagenes.filter(f => f.ruta === claveIlustracion).length, 1);
  const intentarQuitar = {...registro, orden:[nueva.ruta, nueva.ruta, "no-existe"]};
  assert.equal(aplicar([nueva], [intentarQuitar]).imagenes.filter(f => f.ruta === claveIlustracion).length, 1);
  assert.equal(aplicar(null, [registro]).imagenes[0].ruta, claveIlustracion);
});
test("la etapa determina el orden; una foto agregada se suma al final", () => {
  const otraNueva = {...nueva, ruta:"mas.jpg", url:"https://example.test/mas"};
  const p = aplicar([nueva, otraNueva], [registro]);
  assert.equal(p.imagenes.at(-1).ruta, otraNueva.ruta);
  const siguiente = {...nueva, etapa: ETAPAS.find(e => e.id !== original.etapa).id};
  const q = aplicar([siguiente], [registro]);
  assert.ok(!q.imagenes.some(f => f.ruta === siguiente.ruta));
});
test("retirar y restaurar no borra ilustración ni cambia posición; URL firmada puede renovarse", () => {
  const retirada = {...nueva, oculta:true};
  assert.ok(!aplicar([retirada], [registro]).imagenes.some(f => f.ruta === nueva.ruta));
  assert.equal(imagenesDeEtapa(original, [retirada], orden, true)[0].oculta, true);
  const renovada = {...nueva,url:"https://example.test/nueva-firma"};
  assert.equal(aplicar([renovada],[registro]).fotos[0], renovada.url);
  const baseRetirada = {planta:original.planta, etapa:original.etapa, origen:"base", ruta:otra, oculta:true};
  assert.ok(!aplicar([nueva,baseRetirada],[registro]).fotos.includes(otra));
});
test("flechas cambian una posición sin duplicar ni perder imágenes", () => {
  const fotos = imagenesDeEtapa(original, [nueva], orden, true);
  assert.equal(moverImagen(fotos, nueva.ruta,-1), fotos);
  assert.equal(moverImagen(fotos, "no-existe",1), fotos);
  const movidas = moverImagen(fotos, claveIlustracion,-1);
  assert.equal(movidas[1].ruta, claveIlustracion);
  assert.equal(movidas.length, fotos.length);
  assert.equal(new Set(movidas.map(f => f.ruta)).size, fotos.length);
});
