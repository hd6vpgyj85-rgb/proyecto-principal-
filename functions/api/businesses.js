import { json } from "../_lib/response.js";
import { pgSelect } from "../_lib/db.js";

export async function onRequestGet({ env }) {
  const rows = await pgSelect(env, "businesses", [
    ["select", "slug,name,category,logo_url"],
    ["active", "eq.true"],
    ["order", "name.asc"],
  ]);
  return json({ businesses: rows });
}
