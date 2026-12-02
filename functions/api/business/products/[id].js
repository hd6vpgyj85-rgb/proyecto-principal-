import { json, error } from "../../../_lib/response.js";

async function findOwnedProduct(env, id, businessId) {
  return env.DB.prepare("SELECT id FROM products WHERE id = ? AND business_id = ?")
    .bind(id, businessId)
    .first();
}

export async function onRequestPatch({ request, params, env, data }) {
  const owned = await findOwnedProduct(env, params.id, data.businessId);
  if (!owned) return error("Producto no encontrado", 404);

  const body = await request.json().catch(() => null);
  if (!body?.name || body.price == null) return error("Faltan campos obligatorios", 400);

  await env.DB.prepare(
    `UPDATE products SET name = ?, description = ?, price = ?, image_url = ?, category = ?, stock = ?, active = ?
     WHERE id = ?`
  )
    .bind(
      body.name,
      body.description || "",
      Number(body.price),
      body.image_url || "",
      body.category || "",
      Number(body.stock) || 0,
      body.active ? 1 : 0,
      params.id
    )
    .run();

  return json({ ok: true });
}

export async function onRequestDelete({ params, env, data }) {
  const owned = await findOwnedProduct(env, params.id, data.businessId);
  if (!owned) return error("Producto no encontrado", 404);

  await env.DB.prepare("DELETE FROM products WHERE id = ?").bind(params.id).run();
  return json({ ok: true });
}
