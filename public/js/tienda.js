const storeInfo = document.getElementById("store-info");
const grid = document.getElementById("product-grid");
const resultsCount = document.getElementById("results-count");

function formatPrice(price) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(price);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function renderStore(business) {
  document.title = `${business.name} — Mercado Local`;

  const logo = business.logo_url
    ? `<img src="${escapeHtml(business.logo_url)}" alt="${escapeHtml(business.name)}" class="store-logo" />`
    : `<div class="store-logo empty"></div>`;

  storeInfo.innerHTML = `
    <div class="store-header">
      ${logo}
      <div>
        <h1>${escapeHtml(business.name)}</h1>
        <span class="store-category">${escapeHtml(business.category)}</span>
        ${business.description ? `<p class="store-desc">${escapeHtml(business.description)}</p>` : ""}
        <div class="store-contact">
          ${business.phone ? `<span>${escapeHtml(business.phone)}</span>` : ""}
          ${business.address ? `<span>${escapeHtml(business.address)}</span>` : ""}
        </div>
      </div>
    </div>
  `;
}

function renderProducts(products) {
  if (!products.length) {
    grid.innerHTML = `<div class="empty-state">Esta tienda aún no tiene productos publicados.</div>`;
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
            <span class="product-name">${escapeHtml(p.name)}</span>
            <p class="product-desc">${escapeHtml(p.description || "")}</p>
            <span class="product-price">${formatPrice(p.price)}</span>
          </div>
        </div>
      `;
    })
    .join("");

  grid.querySelectorAll(".product-card").forEach((card) => {
    const openModal = () => {
      const p = products.find((x) => String(x.id) === card.dataset.id);
      if (p) openProductModal(p);
    };
    card.addEventListener("click", openModal);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal();
      }
    });
  });
}

async function load() {
  const slug = new URLSearchParams(window.location.search).get("negocio");
  if (!slug) {
    storeInfo.innerHTML = `<div class="empty-state">Negocio no especificado.</div>`;
    return;
  }

  const res = await fetch(`/api/tienda/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    storeInfo.innerHTML = `<div class="empty-state">No encontramos esta tienda.</div>`;
    return;
  }

  const { business, products } = await res.json();
  renderStore(business);
  renderProducts(products);
}

load();
