import { test } from "node:test";
import assert from "node:assert/strict";
import {normalizarCorreo,panelGaloz} from "../src/lib/accesos-galoz.mjs";

test("normaliza el correo y rechaza direcciones incompletas",()=>{
  assert.equal(normalizarCorreo("  Persona+Lab@Example.COM  "),"persona+lab@example.com");
  for(const correo of ["","a@b","a@@example.com","a b@example.com","a@.com", "a".repeat(250)+"@example.com"]) assert.equal(normalizarCorreo(correo),null);
});
test("el panel cierra ante un rol desconocido o suspendido",()=>{
  for(const rol of [null,"admin","suspendido"]) assert.equal(panelGaloz(rol),"sin-acceso");
  for(const rol of ["titular","editor","consulta"]) assert.equal(panelGaloz(rol),rol);
});
