// Pruebas del catálogo, precios, inventario y fotos. Correr con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { PLANTAS, PLANTAS_BASE, PLANTA_PRINCIPAL, ETAPAS } from "../src/data/plantas.js";
import { textoPrecio, totales, tienePrecio } from "../src/lib/precio.js";
import { INVENTARIO_INICIAL, textoInventario } from "../src/data/inventario.js";

test("24 plantas en 3 etapas = 72 productos con id único", () => {
  assert.equal(PLANTAS_BASE.length, 24);
  assert.equal(PLANTAS.length, PLANTAS_BASE.length * ETAPAS.length);
  assert.equal(new Set(PLANTAS.map((p) => p.id)).size, PLANTAS.length);
});

test("la planta principal existe", () => {
  assert.ok(PLANTAS_BASE.some((p) => p.slug === PLANTA_PRINCIPAL));
});

test("cada foto referenciada existe en public/img/plantas", () => {
  const faltan = PLANTAS.flatMap((p) => p.fotos).filter((f) => !existsSync(new URL(`../public${f}`, import.meta.url)));
  assert.deepEqual(faltan, []);
});

test("sin precio se muestra Cotizar y el total queda a cotizar", () => {
  const p = PLANTAS[0];
  assert.equal(tienePrecio(p), false);
  assert.equal(textoPrecio(null), "Cotizar");
  const t = totales([{ p, qty: 2 }], { envio: 0, minimo: 0 });
  assert.equal(t.porDefinir, 1);
  assert.equal(t.faltaMinimo, 0);
});

test("inventario inicial: todas en proceso, in vitro", () => {
  assert.equal(INVENTARIO_INICIAL.length, PLANTAS_BASE.length);
  assert.ok(INVENTARIO_INICIAL.every((f) => f.etapa === "in-vitro" && f.estado === "en-proceso"));
  assert.equal(textoInventario([INVENTARIO_INICIAL[0]]).texto, "En proceso");
});

test("textoInventario suma disponibles y marca agotado", () => {
  assert.equal(textoInventario([{ estado: "disponible", cantidad: 2 }, { estado: "disponible", cantidad: 3 }]).texto, "5 disponibles");
  assert.equal(textoInventario([{ estado: "agotado", cantidad: 0 }]).texto, "Agotado");
  assert.equal(textoInventario([]), null);
});
