#!/usr/bin/env bash
set -euo pipefail
: "${CLIP_QA_DSN:?Base desechable obligatoria}"
psqlq() { psql "$CLIP_QA_DSN" -X -v ON_ERROR_STOP=1 "$@"; }
psqlq -f tests/clip-db-fixture.sql -f supabase/piloto-clip.sql
p=10000000-0000-4000-8000-000000000001
a=10000000-0000-4000-8000-000000000002
b=10000000-0000-4000-8000-000000000003
guardar() { echo "select public.galoz_reservar_clip('$p','$1','[{\"planta\":\"monstera-qa\",\"etapa\":\"$2\",\"cantidad\":$3}]','recoleccion',0);"; }
psqlq -c "insert into galoz_cobros.operadores values ('$p');"
# A retiene la fila hasta que B intente comprar la única unidad.
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
{ echo 'set role service_role; begin;'; guardar "$a" aclimatada 1; echo "\\! touch '$d/reservada'"; echo 'select pg_sleep(3); commit;'; } | psqlq >"$d/a" &
pa=$!
for ((i=0;i<100;i++)); do [[ -e "$d/reservada" ]] && break; sleep .05; done
[[ -e "$d/reservada" ]]
{ echo 'set role service_role;'; guardar "$b" aclimatada 1; } | psqlq >"$d/b" 2>&1 && exit 1
grep -q inventario_insuficiente "$d/b"
wait "$pa"
{ echo 'set role service_role;'; guardar "$b" in-vitro 1; } | psqlq >"$d/etapa" 2>&1 && exit 1
grep -q inventario_insuficiente "$d/etapa"
psqlq -c "set role authenticated; update public.inventario set cantidad=0 where etapa='aclimatada';" >"$d/manual" 2>&1 && exit 1
grep -q 'check constraint' "$d/manual"
psqlq -c "set role anon; select public.galoz_transicion_clip('$a','crear',p_operador=>'$p');" >"$d/noauth" 2>&1 && exit 1
grep -q 'permission denied' "$d/noauth"
psqlq -c "set role service_role; select public.galoz_transicion_clip('$a','crear',p_operador=>'$p'); select public.galoz_transicion_clip('$a','enlace','$a','https://clip-simulacion.invalid/$a');"
psqlq -c "set role service_role; select public.galoz_transicion_clip('$a','cobro_verificado','$a',null,35104,'MXN');" >"$d/importe" 2>&1 && exit 1
grep -q transicion_no_permitida "$d/importe"
for i in 1 2; do psqlq -c "set role service_role; select public.galoz_transicion_clip('$a','cobro_verificado','$a',null,35105,'MXN');"; done
[[ "$(psqlq -At -c "select cantidad,reservado_clip,estado from inventario where etapa='aclimatada';")" == "0|0|agotado" ]]
echo "OK: concurrencia, etapa, protección de reserva, permisos, importe y confirmación duplicada."
