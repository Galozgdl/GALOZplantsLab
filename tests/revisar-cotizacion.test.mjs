import test from "node:test";
import assert from "node:assert/strict";
import { aplicarFichas } from "../src/lib/fichas-catalogo.mjs";
import { firmaCotizacion, impedimentoCotizacion, revisarCotizacion } from "../src/lib/revisar-cotizacion.js";

const zona = { id:"qa", nombre:"Zona ficticia", minimo:500, envio:50 };
const planta = (id, precio) => ({ id, planta:id, nombre:id, etapa:"in-vitro", precio });
const a = planta("a", 350), b = planta("b", 200), c = planta("c", null);
const lineas = (...productos) => productos.map((p) => ({p, qty:1}));
const aYb = lineas(a,b);
const firma = firmaCotizacion(aYb,zona);
const archivar = (ids) => lineas(...aplicarFichas([a,b], ids.map(planta=>({planta,archivada:true})), [], [], a));

test("retirar una o todas las plantas impide abrir la cotización con un subtotal inválido", () => {
  assert.equal(revisarCotizacion(aYb,zona,firma),null);
  assert.equal(revisarCotizacion(archivar(["a"]),zona,firma),"debajo-del-minimo");
  assert.equal(revisarCotizacion(archivar(["a","b"]),zona,firma),"sin-plantas");
  assert.equal(revisarCotizacion(aYb,null,firma),"sin-zona");
});

test("un carrito cambiado que sigue siendo válido requiere volver a revisarlo", () => {
  const bajo = {...zona,minimo:100};
  const cambio = archivar(["a"]);
  assert.equal(revisarCotizacion(cambio,bajo,firmaCotizacion(aYb,bajo)),"cambio");
  assert.equal(revisarCotizacion(cambio,bajo,firmaCotizacion(cambio,bajo)),null);
  assert.equal(revisarCotizacion(aYb,bajo,firmaCotizacion(cambio,bajo)),"cambio");
  assert.equal(revisarCotizacion(lineas(b,a),zona,firma),null);
  assert.equal(revisarCotizacion(lineas(a,{...b,precio:215}),zona,firma),"cambio");
});

test("un precio desconocido conserva Cotizar sin saltarse la revisión", () => {
  const nueva = lineas(c);
  assert.equal(impedimentoCotizacion(nueva,zona),null);
  assert.equal(revisarCotizacion(nueva,zona,firma),"cambio");
  assert.equal(revisarCotizacion(nueva,zona,firmaCotizacion(nueva,zona)),null);
});
