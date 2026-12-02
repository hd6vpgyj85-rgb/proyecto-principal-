import { json, error } from "../../_lib/response.js";

export async function onRequestGet({ env, data }) {
  const business = await env.DB.prepare(
    `SELECT id, slug, name, category, description, logo_url, phone, address, email
     FROM businesses WHERE id = ?`
  )
    .bind(data.businessId)
    .first();

  return json({ business });
}

export async function onRequestPatch({ request, env, data }) {
  const body = await request.json().catch(() => null);
  if (!body?.name || !body?.category) return error("Faltan campos obligatorios", 400);

  await env.DB.prepare(
    `UPDATE businesses SET name = ?, category = ?, description = ?, logo_url = ?, phone = ?, address = ?
     WHERE id = ?`
  )
    .bind(
      body.name,
      body.category,
      body.description || "",
      body.logo_url || "",
      body.phone || "",
      body.address || "",
      data.businessId
    )
    .run();

  return json({ ok: true });
}
