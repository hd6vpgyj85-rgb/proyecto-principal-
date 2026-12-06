function restUrl(env, table, entries) {
  const url = new URL(`${env.SUPABASE_URL}/rest/v1/${table}`);
  for (const [key, value] of entries || []) {
    if (value !== undefined) url.searchParams.append(key, value);
  }
  return url.toString();
}

function baseHeaders(env, extra = {}) {
  return {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

async function throwIfNotOk(res) {
  if (res.ok) return;
  const text = await res.text().catch(() => "");
  const err = new Error(`Supabase error (${res.status}): ${text}`);
  err.status = res.status;
  err.body = text;
  throw err;
}

export async function pgSelect(env, table, entries) {
  const res = await fetch(restUrl(env, table, entries), { headers: baseHeaders(env) });
  await throwIfNotOk(res);
  return res.json();
}

export async function pgInsert(env, table, row) {
  const res = await fetch(restUrl(env, table), {
    method: "POST",
    headers: baseHeaders(env, { Prefer: "return=representation" }),
    body: JSON.stringify(row),
  });
  await throwIfNotOk(res);
  const data = await res.json();
  return Array.isArray(data) ? data[0] : data;
}

export async function pgUpdate(env, table, entries, patch) {
  const res = await fetch(restUrl(env, table, entries), {
    method: "PATCH",
    headers: baseHeaders(env, { Prefer: "return=representation" }),
    body: JSON.stringify(patch),
  });
  await throwIfNotOk(res);
  return res.json();
}

export async function pgDelete(env, table, entries) {
  const res = await fetch(restUrl(env, table, entries), {
    method: "DELETE",
    headers: baseHeaders(env),
  });
  await throwIfNotOk(res);
}
