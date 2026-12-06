const grid = document.getElementById("product-grid");
const resultsCount = document.getElementById("results-count");
const searchInput = document.getElementById("search-input");
const categorySelect = document.getElementById("filter-category");
const businessSelect = document.getElementById("filter-business");
const minInput = document.getElementById("filter-min");
const maxInput = document.getElementById("filter-max");

function formatPrice(price) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(price);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function renderProducts(products) {
  if (!products.length) {
    grid.innerHTML = `<div class="empty-state">No encontramos productos con esos filtros.</div>`;
    resultsCount.textContent = "";
    return;
  }

  resultsCount.textContent = `${products.length} producto${products.length === 1 ? "" : "s"}`;

  grid.innerHTML = products
    .map((p) => {
      const image = p.image_url
        ? `<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" loading="lazy" />`
        : `<div class="product-image empty">Sin imagen</div>`;

      return `
        <div class="product-card" data-id="${p.id}" role="button" tabindex="0">
          <div class="product-image">${image}</div>
          <div class="product-body">
            <a href="/tienda.html?negocio=${encodeURIComponent(p.business_slug)}" class="product-business">${escapeHtml(p.business_name)}</a>
            <span class="product-name">${escapeHtml(p.name)}</span>
            <p class="product-desc">${escapeHtml(p.description || "")}</p>
            <span class="product-price">${formatPrice(p.price)}</span>
            <button type="button" class="btn btn-secondary btn-sm btn-add-cart" data-add="${p.id}">Agregar al carrito</button>
          </div>
        </div>
      `;
    })
    .join("");

  grid.querySelectorAll(".product-card").forEach((card) => {
    const openModal = () => {
      const p = products.find((x) => String(x.id) === card.dataset.id);
      if (p)
        openProductModal(p, {
          businessName: p.business_name,
          businessSlug: p.business_slug,
          businessWhatsapp: p.business_whatsapp,
        });
    };
    card.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      openModal();
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal();
      }
    });
  });

  grid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const p = products.find((x) => String(x.id) === btn.dataset.add);
      if (!p) return;
      addToCart({
        productId: String(p.id),
        productName: p.name,
        price: p.price,
        businessSlug: p.business_slug,
        businessName: p.business_name,
        businessWhatsapp: p.business_whatsapp,
      });
      const original = btn.textContent;
      btn.textContent = "Agregado ✓";
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 1200);
    });
  });
}

async function loadFilters() {
  const [catRes, bizRes] = await Promise.all([
    fetch("/api/categories").then((r) => r.json()),
    fetch("/api/businesses").then((r) => r.json()),
  ]);

  categorySelect.innerHTML =
    `<option value="">Todas las categorías</option>` +
    catRes.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");

  businessSelect.innerHTML =
    `<option value="">Todos los negocios</option>` +
    bizRes.businesses
      .map((b) => `<option value="${escapeHtml(b.slug)}">${escapeHtml(b.name)}</option>`)
      .join("");
}

async function loadProducts() {
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set("q", searchInput.value.trim());
  if (categorySelect.value) params.set("category", categorySelect.value);
  if (businessSelect.value) params.set("negocio", businessSelect.value);
  if (minInput.value) params.set("min", minInput.value);
  if (maxInput.value) params.set("max", maxInput.value);

  grid.innerHTML = `<div class="loading">Cargando productos...</div>`;

  const res = await fetch(`/api/catalog?${params.toString()}`);
  const data = await res.json();
  renderProducts(data.products || []);
}

let debounceTimer;
function scheduleReload() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(loadProducts, 300);
}

searchInput.addEventListener("input", scheduleReload);
minInput.addEventListener("input", scheduleReload);
maxInput.addEventListener("input", scheduleReload);
categorySelect.addEventListener("change", loadProducts);
businessSelect.addEventListener("change", loadProducts);

loadFilters();
loadProducts();
