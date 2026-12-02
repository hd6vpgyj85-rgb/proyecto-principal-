import { json } from "../_lib/response.js";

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

  let sql = `
    SELECT p.id, p.name, p.description, p.price, p.image_url, p.category,
           b.name AS business_name, b.slug AS business_slug, b.logo_url AS business_logo
    FROM products p
    JOIN businesses b ON b.id = p.business_id
    WHERE p.active = 1 AND b.active = 1
  `;
  const params = [];

  if (q) {
    sql += " AND (p.name LIKE ? OR p.description LIKE ?)";
    params.push(`%${q}%`, `%${q}%`);
  }
  if (category) {
    sql += " AND p.category = ?";
    params.push(category);
  }
  if (businessSlug) {
    sql += " AND b.slug = ?";
    params.push(businessSlug);
  }
  if (minPrice) {
    sql += " AND p.price >= ?";
    params.push(Number(minPrice));
  }
  if (maxPrice) {
    sql += " AND p.price <= ?";
    params.push(Number(maxPrice));
  }

  sql += " ORDER BY p.created_at DESC LIMIT ? OFFSET ?";
  params.push(pageSize, offset);

  const { results } = await env.DB.prepare(sql).bind(...params).all();
  return json({ products: results, page });
}
