import { json, error } from "../../_lib/response.js";
import { pgSelect, pgInsert } from "../../_lib/db.js";

export async function onRequestGet({ env, data }) {
  const rows = await pgSelect(env, "products", [
    ["select", "*"],
    ["business_id", `eq.${data.businessId}`],
    ["order", "created_at.desc"],
  ]);
  return json({ products: rows });
}

export async function onRequestPost({ request, env, data }) {
  const body = await request.json().catch(() => null);
  if (!body?.name || body.price == null) return error("Faltan campos obligatorios", 400);

  const product = await pgInsert(env, "products", {
    business_id: data.businessId,
    name: body.name,
    description: body.description || "",
    price: Number(body.price),
    image_url: body.image_url || "",
    category: body.category || "",
    stock: Number(body.stock) || 0,
  });

  return json({ id: product.id }, 201);
}
