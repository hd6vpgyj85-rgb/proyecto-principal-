import { json, error } from "../../../_lib/response.js";
import { pgSelect, pgDelete } from "../../../_lib/db.js";

export async function onRequestDelete({ params, env, data }) {
  const rows = await pgSelect(env, "reviews", [
    ["select", "id"],
    ["id", `eq.${params.id}`],
    ["business_id", `eq.${data.businessId}`],
  ]);
  if (!rows[0]) return error("Reseña no encontrada", 404);

  await pgDelete(env, "reviews", [["id", `eq.${params.id}`]]);
  return json({ ok: true });
}
