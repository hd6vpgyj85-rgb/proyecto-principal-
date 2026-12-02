import { json, error } from "../../_lib/response.js";

export async function onRequestGet({ env, data }) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM products WHERE business_id = ? ORDER BY created_at DESC"
  )
    .bind(data.businessId)
    .all();

  return json({ products: results });
}

export async function onRequestPost({ request, env, data }) {
  const body = await request.json().catch(() => null);
  if (!body?.name || body.price == null) return error("Faltan campos obligatorios", 400);

  const result = await env.DB.prepare(
    `INSERT INTO products (business_id, name, description, price, image_url, category, stock)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      data.businessId,
      body.name,
      body.description || "",
      Number(body.price),
      body.image_url || "",
      body.category || "",
      Number(body.stock) || 0
    )
    .run();

  return json({ id: result.meta.last_row_id }, 201);
}
