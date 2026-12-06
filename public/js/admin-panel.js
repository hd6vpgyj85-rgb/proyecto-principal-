const token = localStorage.getItem("admin_token");
if (!token) window.location.href = "/admin/login.html";

const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
};

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

async function handleAuthFailure(res) {
  if (res.status === 401) {
    localStorage.removeItem("admin_token");
    window.location.href = "/admin/login.html";
    return true;
  }
  return false;
}

document.getElementById("logout-btn").addEventListener("click", () => {
  localStorage.removeItem("admin_token");
  window.location.href = "/admin/login.html";
});

const createForm = document.getElementById("create-form");
const formError = document.getElementById("form-error");
const formSuccess = document.getElementById("form-success");
const businessRows = document.getElementById("business-rows");

async function loadBusinesses() {
  const res = await fetch("/api/admin/businesses", { headers: authHeaders });
  if (await handleAuthFailure(res)) return;
  const { businesses } = await res.json();

  if (!businesses.length) {
    businessRows.innerHTML = `<tr><td colspan="5" class="loading">Aún no hay negocios registrados.</td></tr>`;
    return;
  }

  businessRows.innerHTML = businesses
    .map(
      (b) => `
      <tr>
        <td>${escapeHtml(b.name)}</td>
        <td>${escapeHtml(b.category)}</td>
        <td>${escapeHtml(b.email)}</td>
        <td><span class="badge ${b.active ? "active" : "inactive"}">${b.active ? "Activo" : "Inactivo"}</span></td>
        <td>
          <div class="row-actions">
            <a class="btn btn-secondary btn-sm" href="/tienda.html?negocio=${encodeURIComponent(b.slug)}" target="_blank" rel="noopener">Ver tienda</a>
            <button class="btn btn-secondary btn-sm" data-toggle="${b.id}" data-active="${b.active}">
              ${b.active ? "Desactivar" : "Activar"}
            </button>
            <button class="btn btn-danger btn-sm" data-delete="${b.id}">Eliminar</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");

  businessRows.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const res = await fetch(`/api/admin/businesses/${btn.dataset.toggle}`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ active: btn.dataset.active !== "1" }),
      });
      if (await handleAuthFailure(res)) return;
      loadBusinesses();
    });
  });

  businessRows.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("¿Eliminar este negocio y todos sus productos?")) return;
      const res = await fetch(`/api/admin/businesses/${btn.dataset.delete}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      if (await handleAuthFailure(res)) return;
      loadBusinesses();
    });
  });
}

createForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  formError.style.display = "none";
  formSuccess.style.display = "none";

  const payload = {
    name: document.getElementById("b-name").value.trim(),
    category: document.getElementById("b-category").value.trim(),
    email: document.getElementById("b-email").value.trim(),
    password: document.getElementById("b-password").value,
    phone: document.getElementById("b-phone").value.trim(),
    address: document.getElementById("b-address").value.trim(),
  };

  const res = await fetch("/api/admin/businesses", {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify(payload),
  });
  if (await handleAuthFailure(res)) return;
  const data = await res.json();

  if (!res.ok) {
    formError.textContent = data.error || "No se pudo crear el negocio";
    formError.style.display = "block";
    return;
  }

  formSuccess.textContent = `Negocio creado. Comparte estas credenciales: ${payload.email} / ${payload.password}`;
  formSuccess.style.display = "block";
  createForm.reset();
  loadBusinesses();
});

loadBusinesses();
