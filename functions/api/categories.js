import { json } from "../_lib/response.js";
import { pgSelect } from "../_lib/db.js";

export async function onRequestGet({ env }) {
  const rows = await pgSelect(env, "products", [
    ["select", "category"],
    ["active", "eq.true"],
  ]);

  const categories = [...new Set(rows.map((r) => (r.category || "").trim()).filter(Boolean))].sort();
  return json({ categories });
}
