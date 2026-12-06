import { json, error } from "../_lib/response.js";
import { verifyPassword, signToken } from "../_lib/auth.js";
import { pgSelect } from "../_lib/db.js";

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body?.email || !body?.password) return error("Faltan credenciales", 400);

  const rows = await pgSelect(env, "businesses", [
    ["select", "*"],
    ["email", `eq.${body.email}`],
  ]);
  const business = rows[0];

  if (!business || !business.active) return error("Credenciales incorrectas", 401);

  const valid = await verifyPassword(body.password, business.password_hash);
  if (!valid) return error("Credenciales incorrectas", 401);

  const token = await signToken(
    { role: "business", sub: business.id, slug: business.slug },
    env.JWT_SECRET
  );

  return json({
    token,
    business: { id: business.id, name: business.name, slug: business.slug },
  });
}
