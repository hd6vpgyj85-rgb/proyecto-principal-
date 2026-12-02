import { error } from "../../_lib/response.js";
import { verifyToken } from "../../_lib/auth.js";

export async function onRequest({ request, env, next }) {
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.replace("Bearer ", "");
  const payload = token ? await verifyToken(token, env.JWT_SECRET) : null;

  if (!payload || payload.role !== "admin") {
    return error("No autorizado", 401);
  }

  return next();
}
