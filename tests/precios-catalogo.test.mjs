import { test } from "node:test";
import assert from "node:assert/strict";
import { aplicarPrecios, indexarPrecios, leerCentavos } from "../src/lib/precios-catalogo.mjs";
import { precioUnitario, totales, mxn } from "../src/lib/precio.js";

test("pesos mexicanos, decimales exactos y vacío significa cotizar", () => {
  assert.equal(leerCentavos(" 350,05 "), 35005);
  assert.equal(leerCentavos("0.01"), 1);
  assert.equal(leerCentavos("9999999.99"), 999999999);
  assert.equal(leerCentavos(" "), null);
  for (const invalid of ["0", "-10", "1e3", "12.123", "10000000", "$300", "NaN"]) assert.throws(() => leerCentavos(invalid));
});

test("respeta planta/etapa, no descuenta tarifa anterior y la cotización coincide", () => {
  const base = [
    { planta:"monstera", etapa:"in-vitro", precio:100, precio_mayoreo:60, mayoreo_min:2 },
    { planta:"monstera", etapa:"aclimatada", precio:200 },
    { planta:"otra", etapa:"in-vitro", precio:300 },
  ];
  const precios = indexarPrecios([
    { planta:"monstera", etapa:"in-vitro", precio_centavos:12750 },
    { planta:"monstera", etapa:"aclimatada", precio_centavos:null },
  ]);
  const [a,b,c] = aplicarPrecios(base, precios, true);
  assert.equal(precioUnitario(a, 2), 127.5);
  assert.match(mxn(a.precio), /127[.,]50|127[.,]5/);
  assert.equal(totales([{p:a,qty:2}], {envio:50}).total, 305);
  assert.equal(b.precio, null);
  assert.equal(totales([{p:b,qty:1}], {envio:50}).porDefinir, 1);
  assert.equal(c, base[2]);
  assert.equal(base[0].precio, 100);
  assert.ok(aplicarPrecios(base, precios, false).every(p => p.precio === null));
});
