import { json, error } from "../../../_lib/response.js";
import { pgSelect, pgInsert } from "../../../_lib/db.js";

export async function onRequestPost({ request, params, env }) {
  const body = await request.json().catch(() => null);
  const rating = Number(body?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return error("La calificación debe ser un número entre 1 y 5", 400);
  }

  const rows = await pgSelect(env, "businesses", [
    ["select", "id"],
    ["slug", `eq.${params.slug}`],
    ["active", "eq.true"],
  ]);
  const business = rows[0];
  if (!business) return error("Negocio no encontrado", 404);

  const authorName = (body?.author_name || "").trim().slice(0, 60) || "Anónimo";
  const comment = (body?.comment || "").trim().slice(0, 500);

  const review = await pgInsert(env, "reviews", {
    business_id: business.id,
    author_name: authorName,
    rating,
    comment,
  });

  return json({ id: review.id }, 201);
}
