import { json } from "../../_lib/response.js";
import { pgSelect } from "../../_lib/db.js";

export async function onRequestGet({ env, data }) {
  const rows = await pgSelect(env, "reviews", [
    ["select", "id,author_name,rating,comment,created_at"],
    ["business_id", `eq.${data.businessId}`],
    ["order", "created_at.desc"],
  ]);
  return json({ reviews: rows });
}
