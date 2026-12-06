import { json, error } from "../../../_lib/response.js";
import { pgSelect, pgUpdate, pgDelete } from "../../../_lib/db.js";

async function findOwnedProduct(env, id, businessId) {
  const rows = await pgSelect(env, "products", [
    ["select", "id"],
    ["id", `eq.${id}`],
    ["business_id", `eq.${businessId}`],
  ]);
  return rows[0];
}

export async function onRequestPatch({ request, params, env, data }) {
  const owned = await findOwnedProduct(env, params.id, data.businessId);
  if (!owned) return error("Producto no encontrado", 404);

  const body = await request.json().catch(() => null);
  if (!body?.name || body.price == null) return error("Faltan campos obligatorios", 400);

  await pgUpdate(env, "products", [["id", `eq.${params.id}`]], {
    name: body.name,
    description: body.description || "",
    price: Number(body.price),
    image_url: body.image_url || "",
    category: body.category || "",
    stock: Number(body.stock) || 0,
    active: !!body.active,
  });

  return json({ ok: true });
}

export async function onRequestDelete({ params, env, data }) {
  const owned = await findOwnedProduct(env, params.id, data.businessId);
  if (!owned) return error("Producto no encontrado", 404);

  await pgDelete(env, "products", [["id", `eq.${params.id}`]]);
  return json({ ok: true });
}
