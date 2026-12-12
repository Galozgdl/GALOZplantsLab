import test from "node:test";
import assert from "node:assert/strict";
import { camposPublicos, camposAdmin, cambiosInventario } from "../src/lib/inventario-seguro.js";
test("el catálogo pide sólo información de stock", () => {
  assert.deepEqual(camposPublicos.split(","), ["planta", "etapa", "estado", "cantidad"]);
  assert.deepEqual(camposAdmin.split(","), ["id", "nombre", "planta", "etapa", "estado", "cantidad"]);
});
test("guardar nunca manda correo u otra columna no seleccionada", () => {
  assert.deepEqual(cambiosInventario({ etapa: "in-vitro", estado: "en-proceso", cantidad: "7.8", actualizado_por: "x@example.invalid" }), {
    etapa: "in-vitro", estado: "en-proceso", cantidad: 7,
  });
  for (const v of [-1, NaN, Infinity]) assert.equal(cambiosInventario({ cantidad: v }).cantidad, 0);
  assert.equal(cambiosInventario({ cantidad: 1e50 }).cantidad, 2147483647);
});
