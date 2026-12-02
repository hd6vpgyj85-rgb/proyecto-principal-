import { json } from "../_lib/response.js";

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    `SELECT DISTINCT category FROM products
     WHERE active = 1 AND category IS NOT NULL AND category != ''
     ORDER BY category`
  ).all();
  return json({ categories: results.map((r) => r.category) });
}
