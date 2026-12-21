import { test } from "node:test";
import assert from "node:assert/strict";
import { PLANTAS, PLANTAS_BASE, ETAPAS } from "../src/data/plantas.js";
import { aplicarFichas, plantasAdministrables, slugPlanta, urlFoto, firmarFotos, filasFotosCompletas, codificarFoto } from "../src/lib/fichas-catalogo.mjs";
import { aplicarPrecios, indexarPrecios } from "../src/lib/precios-catalogo.mjs";
import { totales } from "../src/lib/precio.js";

const original = PLANTAS[0];
const edicion = { planta:original.planta, nombre:"Ficha de prueba", cientifico:"Nombre D", etiqueta:"Etiqueta", nueva:false, revision:2 };
const alta = { planta:"hoya-ficticia", nombre:"Hoya ficticia", cientifico:"", etiqueta:"", nueva:true, revision:1 };

test("editar nombre preserva el identificador del carrito y la llave de inventario", () => {
  const fichas = aplicarFichas(PLANTAS, [edicion], [], ETAPAS, original);
  assert.equal(fichas[0].id, original.id);
  assert.equal(fichas[0].planta, original.planta);
  assert.equal(fichas[0].nombre,"Ficha de prueba");
  assert.equal(fichas[0].fotos.length,original.fotos.length);
  assert.equal(plantasAdministrables(PLANTAS_BASE,[edicion])[0].nombre, "Ficha de prueba");
});

test("una nueva planta aparece en tres etapas, en inventario y con precios independientes", () => {
  assert.equal(slugPlanta("  Hóya Ficticia  "), alta.planta);
  const admin = plantasAdministrables(PLANTAS_BASE, [alta, edicion]);
  assert.equal(admin.length, PLANTAS_BASE.length + 1);
  assert.ok(admin.some(p=>p.slug === alta.planta));
  const fichas = aplicarFichas(PLANTAS, [alta,edicion], [], ETAPAS, original);
  const salida = aplicarPrecios(fichas,indexarPrecios([{planta:alta.planta,etapa:"terminada",precio_centavos:42050}]),true)
    .filter(p=>p.planta === alta.planta);
  assert.deepEqual(salida.map(p=>p.etapa), ETAPAS.map(e=>e.id));
  assert.deepEqual(salida.map(p=>p.precio), [null,null,420.5]);
  assert.equal(new Set(salida.map(p=>p.id)).size,3);
});

test("se retira una foto original y se muestra la subida solo en su planta y etapa", () => {
  const ruta = original.fotos[0];
  const fila = {planta:original.planta,etapa:original.etapa,ruta,origen:"base",oculta:true};
  const nueva = {planta:alta.planta,etapa:"terminada",ruta:"archivo",url:"https://archivo.invalid/foto.webp",origen:"subida",oculta:false};
  const resultado = aplicarFichas(PLANTAS,[alta],[fila,nueva],ETAPAS,original);
  assert.ok(!resultado[0].fotos.includes(ruta));
  assert.equal(resultado.filter(p=>p.fotos.includes(nueva.url)).length,1);
  assert.equal(resultado.find(p=>p.fotos.includes(nueva.url)).etapa,"terminada");
  const repuesto = aplicarFichas(PLANTAS,[alta],[{...fila,oculta:false},{...nueva,oculta:true}],ETAPAS,original);
  assert.ok(repuesto[0].fotos.includes(ruta));
  assert.ok(!repuesto.some(p=>p.fotos.includes(nueva.url)));
  assert.equal(urlFoto(ruta,"/GalozPlantsLab/"),"/GalozPlantsLab"+ruta);
});

test("solo solicita URLs para las subidas y conserva fotos originales por ruta", async () => {
  const fila = {ruta:original.fotos[0],origen:"base",oculta:true};
  const nueva = {ruta:"hoya-ficticia/terminada/prueba.webp",origen:"subida",oculta:false};
  const r = await firmarFotos({storage:{from:(bucket)=>({createSignedUrls:async (rutas, segundos)=>{
    assert.equal(bucket,"galoz-fotos-catalogo");
    assert.deepEqual(rutas,[nueva.ruta]);
    assert.equal(segundos,900);
    return {data:[{path:nueva.ruta,signedUrl:"https://archivo.invalid/firmada"}]};
  }})}}, [fila,nueva]);
  assert.equal(r[0].url,fila.ruta);
  assert.equal(r[1].url,"https://archivo.invalid/firmada");
});

test("el carrito respeta el mínimo exacto aun con precios decimales", () => {
  for (const [precio, subtotal, faltante] of [[305.02,499.99,.01],[305.03,500,0],[305.04,500.01,0]]) {
    const t = totales([{p:{precio:64.99},qty:3},{p:{precio},qty:1}],{minimo:500,envio:30.25});
    assert.equal(t.subtotal,subtotal);
    assert.equal(t.faltaMinimo,faltante);
  }
});

test("una vista nueva no muestra fotos antes de confirmar una lectura completa", () => {
  const ruta = original.fotos[0];
  const fila = { planta: original.planta, etapa: original.etapa, ruta, origen: "base", oculta: true };
  for (const respuesta of [{error: true}, {data: [], count: 1}, {data: [], count: null}]) {
    assert.equal(filasFotosCompletas(respuesta), null);
    const [p] = aplicarFichas(PLANTAS, [edicion], filasFotosCompletas(respuesta), ETAPAS, original);
    assert.equal(p.nombre, edicion.nombre);
    assert.deepEqual(p.fotos, []);
  }
  const ver = (data) => aplicarFichas(PLANTAS, [], filasFotosCompletas({ data, count: data.length }), ETAPAS, original)[0].fotos;
  assert.ok(!ver([fila]).includes(ruta));
  assert.ok(ver([{ ...fila, oculta: false }]).includes(ruta));
  assert.ok(ver([]).includes(ruta));
});

test("el codificador conserva WebP y convierte el fallback PNG real a JPEG acotado", async () => {
  for (const target of ["image/webp", "image/jpeg", "rechazo"]) {
    const pedidas = [];
    let fondos = 0;
    const lienzo = { width: 10, height: 10,
      getContext: () => ({ save() {}, restore() {}, fillRect() { fondos++; } }),
      toBlob(cb, tipo, calidad) {
        pedidas.push([tipo, calidad]);
        cb({ type: tipo === "image/webp" && target !== tipo ? "image/png" : tipo,
          size: tipo === "image/jpeg" && (calidad === 0.8 || target === "rechazo") ? 3 * 1024 * 1024 : 100_000 });
      },
    };
    if (target === "rechazo") await assert.rejects(codificarFoto(lienzo), /2 MB/);
    else assert.equal((await codificarFoto(lienzo)).type, target);
    assert.deepEqual(pedidas.map(([t]) => t), target === "image/webp"
      ? ["image/webp"] : ["image/webp", "image/jpeg", "image/jpeg"]);
    assert.equal(fondos, target === "image/webp" ? 0 : 1);
  }
});
