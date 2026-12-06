import { json, error } from "../../../_lib/response.js";
import { pgUpdate, pgDelete } from "../../../_lib/db.js";

export async function onRequestPatch({ request, params, env }) {
  const body = await request.json().catch(() => null);
  if (body?.active === undefined) return error("Falta el campo active", 400);

  await pgUpdate(env, "businesses", [["id", `eq.${params.id}`]], { active: !!body.active });
  return json({ ok: true });
}

export async function onRequestDelete({ params, env }) {
  // Los productos del negocio se eliminan en cascada (ON DELETE CASCADE en el schema).
  await pgDelete(env, "businesses", [["id", `eq.${params.id}`]]);
  return json({ ok: true });
}
