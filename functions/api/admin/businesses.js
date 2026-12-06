import { json, error } from "../../_lib/response.js";
import { hashPassword } from "../../_lib/auth.js";
import { pgSelect, pgInsert } from "../../_lib/db.js";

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
  const rows = await pgSelect(env, "businesses", [
    ["select", "id,slug,name,category,email,phone,active,created_at"],
    ["order", "created_at.desc"],
  ]);
  return json({ businesses: rows });
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body?.name || !body?.email || !body?.password || !body?.category) {
    return error("Faltan campos obligatorios", 400);
  }

  const baseSlug = slugify(body.name) || "tienda";
  let slug = baseSlug;
  let suffix = 1;
  while (true) {
    const existing = await pgSelect(env, "businesses", [
      ["select", "id"],
      ["slug", `eq.${slug}`],
    ]);
    if (!existing.length) break;
    suffix += 1;
    slug = `${baseSlug}-${suffix}`;
  }

  const passwordHash = await hashPassword(body.password);

  try {
    const business = await pgInsert(env, "businesses", {
      slug,
      name: body.name,
      category: body.category,
      description: body.description || "",
      logo_url: body.logo_url || "",
      phone: body.phone || "",
      address: body.address || "",
      email: body.email,
      password_hash: passwordHash,
    });
    return json({ slug: business.slug }, 201);
  } catch (e) {
    if (e.status === 409) return error("Ese correo ya está registrado", 409);
    throw e;
  }
}
