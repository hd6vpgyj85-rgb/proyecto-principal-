import { json, error } from "../../_lib/response.js";

const BUCKET = "mercado-local";
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function onRequestPost({ request, env, data }) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");

  if (!file || typeof file === "string") return error("Falta la imagen", 400);

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) return error("Formato de imagen no permitido. Usa JPG, PNG, WEBP o GIF", 400);
  if (file.size > MAX_SIZE) return error("La imagen no puede pesar más de 5MB", 400);

  const path = `negocios/${data.businessId}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  const uploadRes = await fetch(`${env.SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": file.type,
    },
    body: await file.arrayBuffer(),
  });

  if (!uploadRes.ok) {
    const text = await uploadRes.text().catch(() => "");
    return error(`No se pudo subir la imagen: ${text}`, 502);
  }

  const url = `${env.SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
  return json({ url });
}
