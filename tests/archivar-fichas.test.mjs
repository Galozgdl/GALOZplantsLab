import test from "node:test";
import assert from "node:assert/strict";
import { ETAPAS, PLANTAS, PLANTAS_BASE } from "../src/data/plantas.js";
import { aplicarFichas, plantasAdministrables } from "../src/lib/fichas-catalogo.mjs";

const base = PLANTAS[0];
const archivada = { planta: base.planta, nombre: "Ficha modificada", nueva: false, revision: 3, archivada: true };
const nueva = { planta: "planta-ficticia", nombre: "Planta ficticia", nueva: true, revision: 2, archivada: true };
const rows = [archivada, nueva];

test("retirar plantas base y nuevas elimina sus tres etapas y fotos del catálogo, no las demás", () => {
  const catalogo = aplicarFichas(PLANTAS, rows, [], ETAPAS, base, PLANTAS);
  assert.ok(!catalogo.some(p => p.planta === base.planta || p.planta === nueva.planta));
  assert.equal(catalogo.length, PLANTAS.filter(p => p.planta !== base.planta).length);
  const admin = plantasAdministrables(PLANTAS_BASE, rows);
  assert.ok(admin.find(p => p.slug === base.planta).archivada);
  assert.ok(admin.find(p => p.slug === nueva.planta).archivada);
});

test("restaurar recupera la identidad y respeta fotos retiradas previamente", () => {
  const foto = PLANTAS.find(p => p.planta === base.planta && p.fotos?.length);
  assert.ok(foto);
  const restauradas = rows.map(f => ({ ...f, archivada: false }));
  const fotos = [{ planta: base.planta, etapa: foto.etapa, ruta: foto.fotos[0], origen: "base", oculta: true }];
  const catalogo = aplicarFichas(PLANTAS, restauradas, fotos, ETAPAS, base, PLANTAS);
  assert.equal(catalogo.find(p => p.id === base.id).nombre, archivada.nombre);
  assert.equal(catalogo.filter(p => p.planta === nueva.planta).length, 3);
  assert.ok(!catalogo.find(p => p.id === foto.id).fotos.includes(foto.fotos[0]));
});
