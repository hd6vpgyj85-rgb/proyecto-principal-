import { json, error } from "../../_lib/response.js";
import { pgSelect, pgUpdate } from "../../_lib/db.js";

export async function onRequestGet({ env, data }) {
  const rows = await pgSelect(env, "businesses", [
    ["select", "id,slug,name,category,description,logo_url,phone,address,email"],
    ["id", `eq.${data.businessId}`],
  ]);
  return json({ business: rows[0] || null });
}

export async function onRequestPatch({ request, env, data }) {
  const body = await request.json().catch(() => null);
  if (!body?.name || !body?.category) return error("Faltan campos obligatorios", 400);

  await pgUpdate(env, "businesses", [["id", `eq.${data.businessId}`]], {
    name: body.name,
    category: body.category,
    description: body.description || "",
    logo_url: body.logo_url || "",
    phone: body.phone || "",
    address: body.address || "",
  });

  return json({ ok: true });
}
