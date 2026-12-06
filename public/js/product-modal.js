let modalOverlay = null;

function escapeHtmlModal(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function formatPriceModal(price) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(price);
}

function ensureModal() {
  if (modalOverlay) return;
  modalOverlay = document.getElementById("product-modal");
  if (!modalOverlay) return;

  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeProductModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modalOverlay.hidden) closeProductModal();
  });
}

function openProductModal(product, opts = {}) {
  ensureModal();
  if (!modalOverlay) return;

  const image = product.image_url
    ? `<img src="${escapeHtmlModal(product.image_url)}" alt="${escapeHtmlModal(product.name)}" />`
    : `<div class="modal-image-wrap empty">Sin imagen</div>`;
  const imageWrap = product.image_url ? `<div class="modal-image-wrap">${image}</div>` : image;

  const businessLink = opts.businessName
    ? `<a href="/tienda.html?negocio=${encodeURIComponent(opts.businessSlug)}" class="modal-business">${escapeHtmlModal(opts.businessName)}</a>`
    : "";

  modalOverlay.innerHTML = `
    <div class="modal-box" role="dialog" aria-modal="true" aria-label="${escapeHtmlModal(product.name)}">
      <button class="modal-close" type="button" aria-label="Cerrar">✕</button>
      ${imageWrap}
      <div class="modal-body">
        ${businessLink}
        <h2>${escapeHtmlModal(product.name)}</h2>
        ${product.category ? `<span class="store-category">${escapeHtmlModal(product.category)}</span>` : ""}
        <p class="modal-desc">${escapeHtmlModal(product.description || "Sin descripción.")}</p>
        <span class="modal-price">${formatPriceModal(product.price)}</span>
      </div>
    </div>
  `;

  modalOverlay.querySelector(".modal-close").addEventListener("click", closeProductModal);
  modalOverlay.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeProductModal() {
  if (!modalOverlay || modalOverlay.hidden) return;
  modalOverlay.hidden = true;
  modalOverlay.innerHTML = "";
  document.body.style.overflow = "";
}
