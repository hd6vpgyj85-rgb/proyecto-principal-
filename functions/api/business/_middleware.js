import { error } from "../../_lib/response.js";
import { verifyToken } from "../../_lib/auth.js";

export async function onRequest({ request, env, next, data }) {
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.replace("Bearer ", "");
  const payload = token ? await verifyToken(token, env.JWT_SECRET) : null;

  if (!payload || payload.role !== "business") {
    return error("No autorizado", 401);
  }

  data.businessId = payload.sub;
  return next();
}
