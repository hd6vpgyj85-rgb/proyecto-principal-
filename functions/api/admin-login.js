import { json, error } from "../_lib/response.js";
import { signToken } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body?.email || !body?.password) return error("Faltan credenciales", 400);

  if (body.email !== env.ADMIN_EMAIL || body.password !== env.ADMIN_PASSWORD) {
    return error("Credenciales incorrectas", 401);
  }

  const token = await signToken({ role: "admin", sub: "admin" }, env.JWT_SECRET);
  return json({ token });
}
