import { json, error } from "../../../_lib/response.js";
import { pgSelect } from "../../../_lib/db.js";

export async function onRequestGet({ params, env }) {
  const rows = await pgSelect(env, "businesses", [
    [
      "select",
      "id,slug,name,category,description,logo_url,phone,address,whatsapp,schedule,delivery_info,complaints_info,links",
    ],
    ["slug", `eq.${params.slug}`],
    ["active", "eq.true"],
  ]);
  const business = rows[0];
  if (!business) return error("Negocio no encontrado", 404);

  const [products, reviews] = await Promise.all([
    pgSelect(env, "products", [
      ["select", "id,name,description,price,image_url,category"],
      ["business_id", `eq.${business.id}`],
      ["active", "eq.true"],
      ["order", "created_at.desc"],
    ]),
    pgSelect(env, "reviews", [
      ["select", "id,author_name,rating,comment,created_at"],
      ["business_id", `eq.${business.id}`],
      ["order", "created_at.desc"],
      ["limit", "100"],
    ]),
  ]);

  const ratingCount = reviews.length;
  const ratingAvg = ratingCount ? reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount : 0;

  delete business.id;
  return json({ business, products, reviews, rating_avg: ratingAvg, rating_count: ratingCount });
}
