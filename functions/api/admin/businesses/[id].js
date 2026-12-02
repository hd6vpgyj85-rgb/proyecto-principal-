import { json, error } from "../../../_lib/response.js";

export async function onRequestPatch({ request, params, env }) {
  const body = await request.json().catch(() => null);
  if (body?.active === undefined) return error("Falta el campo active", 400);

  await env.DB.prepare("UPDATE businesses SET active = ? WHERE id = ?")
    .bind(body.active ? 1 : 0, params.id)
    .run();

  return json({ ok: true });
}

export async function onRequestDelete({ params, env }) {
  await env.DB.prepare("DELETE FROM products WHERE business_id = ?").bind(params.id).run();
  await env.DB.prepare("DELETE FROM businesses WHERE id = ?").bind(params.id).run();
  return json({ ok: true });
}
