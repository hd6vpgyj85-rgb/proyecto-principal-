import { json, error } from "../../_lib/response.js";
import { pgSelect } from "../../_lib/db.js";

export async function onRequestGet({ params, env }) {
  const rows = await pgSelect(env, "businesses", [
    ["select", "id,slug,name,category,description,logo_url,phone,address"],
    ["slug", `eq.${params.slug}`],
    ["active", "eq.true"],
  ]);
  const business = rows[0];
  if (!business) return error("Negocio no encontrado", 404);

  const products = await pgSelect(env, "products", [
    ["select", "id,name,description,price,image_url,category"],
    ["business_id", `eq.${business.id}`],
    ["active", "eq.true"],
    ["order", "created_at.desc"],
  ]);

  delete business.id;
  return json({ business, products });
}
