const token = localStorage.getItem("negocio_token");
if (!token) window.location.href = "/negocio/login.html";

const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
};

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function formatPrice(price) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(price);
}

async function handleAuthFailure(res) {
  if (res.status === 401) {
    localStorage.removeItem("negocio_token");
    window.location.href = "/negocio/login.html";
    return true;
  }
  return false;
}

async function uploadImage(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/business/upload", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (await handleAuthFailure(res)) throw new Error("Sesión expirada");
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "No se pudo subir la imagen");
  return data.url;
}

function setupImageUpload({ fileInputId, hiddenInputId, previewId, statusId }) {
  const fileInput = document.getElementById(fileInputId);
  const hiddenInput = document.getElementById(hiddenInputId);
  const preview = document.getElementById(previewId);
  const status = document.getElementById(statusId);

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) return;

    status.textContent = "Subiendo...";
    try {
      const url = await uploadImage(file);
      hiddenInput.value = url;
      preview.src = url;
      preview.style.display = "block";
      status.textContent = "Imagen subida.";
    } catch (err) {
      status.textContent = err.message;
    } finally {
      fileInput.value = "";
    }
  });
}

setupImageUpload({
  fileInputId: "s-logo-file",
  hiddenInputId: "s-logo",
  previewId: "s-logo-preview",
  statusId: "s-logo-status",
});

setupImageUpload({
  fileInputId: "p-image-file",
  hiddenInputId: "p-image",
  previewId: "p-image-preview",
  statusId: "p-image-status",
});

function showPreviewIfAny(previewId, url) {
  const preview = document.getElementById(previewId);
  if (url) {
    preview.src = url;
    preview.style.display = "block";
  } else {
    preview.style.display = "none";
    preview.src = "";
  }
}

document.getElementById("logout-btn").addEventListener("click", () => {
  localStorage.removeItem("negocio_token");
  window.location.href = "/negocio/login.html";
});

// --- Datos de la tienda ---
const storeForm = document.getElementById("store-form");
const storeError = document.getElementById("store-error");
const storeSuccess = document.getElementById("store-success");

async function loadStore() {
  const res = await fetch("/api/business/me", { headers: authHeaders });
  if (await handleAuthFailure(res)) return;
  const { business } = await res.json();

  document.getElementById("business-name").textContent = business.name;
  document.getElementById("view-store-link").href = `/tienda.html?negocio=${encodeURIComponent(business.slug)}`;
  document.getElementById("s-name").value = business.name || "";
  document.getElementById("s-category").value = business.category || "";
  document.getElementById("s-description").value = business.description || "";
  document.getElementById("s-logo").value = business.logo_url || "";
  document.getElementById("s-phone").value = business.phone || "";
  document.getElementById("s-address").value = business.address || "";
  document.getElementById("s-whatsapp").value = business.whatsapp || "";
  document.getElementById("s-schedule").value = business.schedule || "";
  document.getElementById("s-delivery").value = business.delivery_info || "";
  document.getElementById("s-complaints").value = business.complaints_info || "";
  document.getElementById("s-links").value = business.links || "";
  showPreviewIfAny("s-logo-preview", business.logo_url);
}

storeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  storeError.style.display = "none";
  storeSuccess.style.display = "none";

  const payload = {
    name: document.getElementById("s-name").value.trim(),
    category: document.getElementById("s-category").value.trim(),
    description: document.getElementById("s-description").value.trim(),
    logo_url: document.getElementById("s-logo").value.trim(),
    phone: document.getElementById("s-phone").value.trim(),
    address: document.getElementById("s-address").value.trim(),
    whatsapp: document.getElementById("s-whatsapp").value.trim(),
    schedule: document.getElementById("s-schedule").value.trim(),
    delivery_info: document.getElementById("s-delivery").value.trim(),
    complaints_info: document.getElementById("s-complaints").value.trim(),
    links: document.getElementById("s-links").value.trim(),
  };

  const res = await fetch("/api/business/me", {
    method: "PATCH",
    headers: authHeaders,
    body: JSON.stringify(payload),
  });
  if (await handleAuthFailure(res)) return;
  const data = await res.json();

  if (!res.ok) {
    storeError.textContent = data.error || "No se pudo guardar";
    storeError.style.display = "block";
    return;
  }

  document.getElementById("business-name").textContent = payload.name;
  storeSuccess.textContent = "Cambios guardados.";
  storeSuccess.style.display = "block";
});

// --- Productos ---
const productForm = document.getElementById("product-form");
const productError = document.getElementById("product-error");
const productRows = document.getElementById("product-rows");
const productSubmitBtn = document.getElementById("product-submit-btn");
const productCancelBtn = document.getElementById("product-cancel-btn");
const productFormTitle = document.getElementById("product-form-title");

function resetProductForm() {
  productForm.reset();
  document.getElementById("p-id").value = "";
  document.getElementById("p-active").checked = true;
  document.getElementById("p-image-status").textContent = "";
  showPreviewIfAny("p-image-preview", "");
  productFormTitle.textContent = "Agregar producto";
  productSubmitBtn.textContent = "Agregar producto";
  productCancelBtn.style.display = "none";
}

function fillProductForm(p) {
  document.getElementById("p-id").value = p.id;
  document.getElementById("p-name").value = p.name;
  document.getElementById("p-description").value = p.description || "";
  document.getElementById("p-price").value = p.price;
  document.getElementById("p-category").value = p.category || "";
  document.getElementById("p-stock").value = p.stock;
  document.getElementById("p-image").value = p.image_url || "";
  document.getElementById("p-active").checked = !!p.active;
  document.getElementById("p-image-status").textContent = "";
  showPreviewIfAny("p-image-preview", p.image_url);
  productFormTitle.textContent = "Editar producto";
  productSubmitBtn.textContent = "Guardar cambios";
  productCancelBtn.style.display = "inline-flex";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function loadProducts() {
  const res = await fetch("/api/business/products", { headers: authHeaders });
  if (await handleAuthFailure(res)) return;
  const { products } = await res.json();

  if (!products.length) {
    productRows.innerHTML = `<tr><td colspan="6" class="loading">Aún no tienes productos.</td></tr>`;
    return;
  }

  productRows.innerHTML = products
    .map(
      (p) => `
      <tr>
        <td>${escapeHtml(p.name)}</td>
        <td>${escapeHtml(p.category || "—")}</td>
        <td>${formatPrice(p.price)}</td>
        <td>${p.stock}</td>
        <td><span class="badge ${p.active ? "active" : "inactive"}">${p.active ? "Visible" : "Oculto"}</span></td>
        <td>
          <div class="row-actions">
            <button class="btn btn-secondary btn-sm" data-edit="${p.id}">Editar</button>
            <button class="btn btn-danger btn-sm" data-delete="${p.id}">Eliminar</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");

  productRows.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = products.find((x) => String(x.id) === btn.dataset.edit);
      if (p) fillProductForm(p);
    });
  });

  productRows.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("¿Eliminar este producto?")) return;
      const res = await fetch(`/api/business/products/${btn.dataset.delete}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      if (await handleAuthFailure(res)) return;
      loadProducts();
    });
  });
}

productCancelBtn.addEventListener("click", resetProductForm);

productForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  productError.style.display = "none";

  const id = document.getElementById("p-id").value;
  const payload = {
    name: document.getElementById("p-name").value.trim(),
    description: document.getElementById("p-description").value.trim(),
    price: document.getElementById("p-price").value,
    category: document.getElementById("p-category").value.trim(),
    stock: document.getElementById("p-stock").value,
    image_url: document.getElementById("p-image").value.trim(),
    active: document.getElementById("p-active").checked,
  };

  const url = id ? `/api/business/products/${id}` : "/api/business/products";
  const method = id ? "PATCH" : "POST";

  const res = await fetch(url, { method, headers: authHeaders, body: JSON.stringify(payload) });
  if (await handleAuthFailure(res)) return;
  const data = await res.json();

  if (!res.ok) {
    productError.textContent = data.error || "No se pudo guardar el producto";
    productError.style.display = "block";
    return;
  }

  resetProductForm();
  loadProducts();
});

// --- Reseñas ---
const reviewsSummary = document.getElementById("reviews-summary");
const reviewRows = document.getElementById("review-rows");

function renderStars(rating) {
  const rounded = Math.round(rating);
  return "★".repeat(rounded) + "☆".repeat(5 - rounded);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
}

async function loadReviews() {
  const res = await fetch("/api/business/reviews", { headers: authHeaders });
  if (await handleAuthFailure(res)) return;
  const { reviews } = await res.json();

  if (!reviews.length) {
    reviewsSummary.textContent = "Aún no tienes reseñas.";
    reviewRows.innerHTML = `<tr><td colspan="5" class="loading">Aún no tienes reseñas.</td></tr>`;
    return;
  }

  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  reviewsSummary.innerHTML = `<span class="stars">${renderStars(avg)}</span> ${avg.toFixed(1)} (${reviews.length} reseña${reviews.length === 1 ? "" : "s"})`;

  reviewRows.innerHTML = reviews
    .map(
      (r) => `
      <tr>
        <td>${escapeHtml(r.author_name)}</td>
        <td class="stars">${renderStars(r.rating)}</td>
        <td>${escapeHtml(r.comment || "—")}</td>
        <td>${formatDate(r.created_at)}</td>
        <td><button class="btn btn-danger btn-sm" data-delete-review="${r.id}">Eliminar</button></td>
      </tr>
    `
    )
    .join("");

  reviewRows.querySelectorAll("[data-delete-review]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("¿Eliminar esta reseña?")) return;
      const res = await fetch(`/api/business/reviews/${btn.dataset.deleteReview}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      if (await handleAuthFailure(res)) return;
      loadReviews();
    });
  });
}

loadStore();
loadProducts();
loadReviews();
