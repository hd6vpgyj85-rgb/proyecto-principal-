import { json } from "../_lib/response.js";

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    `SELECT slug, name, category, logo_url FROM businesses WHERE active = 1 ORDER BY name`
  ).all();
  return json({ businesses: results });
}
