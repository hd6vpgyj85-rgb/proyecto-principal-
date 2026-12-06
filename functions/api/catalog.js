import { json } from "../_lib/response.js";
import { pgSelect } from "../_lib/db.js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();
  const category = url.searchParams.get("category") || "";
  const businessSlug = url.searchParams.get("negocio") || "";
  const minPrice = url.searchParams.get("min");
  const maxPrice = url.searchParams.get("max");
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  const pageSize = 24;
  const offset = (page - 1) * pageSize;

  const entries = [
    ["select", "id,name,description,price,image_url,category,businesses!inner(id,name,slug,logo_url,whatsapp,active)"],
    ["active", "eq.true"],
    ["businesses.active", "eq.true"],
    ["order", "created_at.desc"],
    ["limit", String(pageSize)],
    ["offset", String(offset)],
  ];

  const safeQ = q.replace(/[,()*]/g, " ").trim();
  if (safeQ) entries.push(["or", `(name.ilike.*${safeQ}*,description.ilike.*${safeQ}*)`]);
  if (category) entries.push(["category", `eq.${category}`]);
  if (businessSlug) entries.push(["businesses.slug", `eq.${businessSlug}`]);
  if (minPrice) entries.push(["price", `gte.${Number(minPrice)}`]);
  if (maxPrice) entries.push(["price", `lte.${Number(maxPrice)}`]);

  const rows = await pgSelect(env, "products", entries);

  const products = rows.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    image_url: p.image_url,
    category: p.category,
    business_id: p.businesses?.id,
    business_name: p.businesses?.name,
    business_slug: p.businesses?.slug,
    business_logo: p.businesses?.logo_url,
    business_whatsapp: p.businesses?.whatsapp,
  }));

  return json({ products, page });
}
