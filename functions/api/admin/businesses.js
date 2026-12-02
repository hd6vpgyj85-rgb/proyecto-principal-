import { json, error } from "../../_lib/response.js";
import { hashPassword } from "../../_lib/auth.js";

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    `SELECT id, slug, name, category, email, phone, active, created_at
     FROM businesses ORDER BY created_at DESC`
  ).all();
  return json({ businesses: results });
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body?.name || !body?.email || !body?.password || !body?.category) {
    return error("Faltan campos obligatorios", 400);
  }

  const baseSlug = slugify(body.name) || "tienda";
  let slug = baseSlug;
  let suffix = 1;
  while (
    await env.DB.prepare("SELECT id FROM businesses WHERE slug = ?").bind(slug).first()
  ) {
    suffix += 1;
    slug = `${baseSlug}-${suffix}`;
  }

  const passwordHash = await hashPassword(body.password);

  try {
    await env.DB.prepare(
      `INSERT INTO businesses (slug, name, category, description, logo_url, phone, address, email, password_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        slug,
        body.name,
        body.category,
        body.description || "",
        body.logo_url || "",
        body.phone || "",
        body.address || "",
        body.email,
        passwordHash
      )
      .run();
  } catch (e) {
    return error("Ese correo ya está registrado", 409);
  }

  return json({ slug }, 201);
}
