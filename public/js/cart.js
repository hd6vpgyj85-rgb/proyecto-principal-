(function () {
  const CART_KEY = "ml_cart";
  const ICON_CLOSE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateBadge();
  }

  function escapeHtmlCart(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  function formatPriceCart(price) {
    return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(price);
  }

  function addToCart(item) {
    const items = getCart();
    const existing = items.find((i) => i.productId === item.productId);
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({ ...item, qty: 1 });
    }
    saveCart(items);
    renderDrawer();
  }

  function setQty(productId, qty) {
    let items = getCart();
    if (qty <= 0) {
      items = items.filter((i) => i.productId !== productId);
    } else {
      const it = items.find((i) => i.productId === productId);
      if (it) it.qty = qty;
    }
    saveCart(items);
    renderDrawer();
  }

  function removeItem(productId) {
    setQty(productId, 0);
  }

  function totalCount(items) {
    return items.reduce((sum, i) => sum + i.qty, 0);
  }

  function updateBadge() {
    const badge = document.getElementById("cart-badge");
    if (!badge) return;
    const count = totalCount(getCart());
    badge.textContent = String(count);
    badge.style.display = count > 0 ? "flex" : "none";
  }

  function buildWhatsappLink(businessWhatsapp, businessName, groupItems) {
    const digits = (businessWhatsapp || "").replace(/\D/g, "");
    if (!digits) return null;

    const lines = groupItems.map((i) => `- ${i.qty}x ${i.productName} (${formatPriceCart(i.price)} c/u)`);
    const total = groupItems.reduce((sum, i) => sum + i.qty * i.price, 0);
    const text =
      `Hola ${businessName}! Quiero comprar:\n\n` +
      lines.join("\n") +
      `\n\nTotal: ${formatPriceCart(total)}\n\n(Pedido generado desde Mercado Local)`;

    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }

  function groupByBusiness(items) {
    const groups = new Map();
    for (const item of items) {
      if (!groups.has(item.businessSlug)) {
        groups.set(item.businessSlug, {
          businessSlug: item.businessSlug,
          businessName: item.businessName,
          businessWhatsapp: item.businessWhatsapp,
          items: [],
        });
      }
      groups.get(item.businessSlug).items.push(item);
    }
    return [...groups.values()];
  }

  function renderDrawer() {
    const body = document.getElementById("cart-drawer-body");
    if (!body) return;
    const items = getCart();

    if (!items.length) {
      body.innerHTML = `<p class="cart-empty">Tu carrito está vacío.</p>`;
      return;
    }

    const groups = groupByBusiness(items);

    body.innerHTML = groups
      .map((g) => {
        const subtotal = g.items.reduce((sum, i) => sum + i.qty * i.price, 0);
        const link = buildWhatsappLink(g.businessWhatsapp, g.businessName, g.items);

        const rows = g.items
          .map(
            (i) => `
            <div class="cart-item">
              <div class="cart-item-info">
                <span class="cart-item-name">${escapeHtmlCart(i.productName)}</span>
                <span class="cart-item-price">${formatPriceCart(i.price)}</span>
              </div>
              <div class="cart-item-qty">
                <button type="button" data-qty-down="${i.productId}" aria-label="Quitar uno">−</button>
                <span>${i.qty}</span>
                <button type="button" data-qty-up="${i.productId}" aria-label="Agregar uno">+</button>
              </div>
              <button type="button" class="cart-item-remove" data-remove="${i.productId}" aria-label="Quitar producto">${ICON_CLOSE}</button>
            </div>
          `
          )
          .join("");

        return `
          <div class="cart-group">
            <div class="cart-group-header">
              <a href="/tienda.html?negocio=${encodeURIComponent(g.businessSlug)}">${escapeHtmlCart(g.businessName)}</a>
            </div>
            ${rows}
            <div class="cart-group-footer">
              <span class="cart-subtotal">Subtotal: ${formatPriceCart(subtotal)}</span>
              ${
                link
                  ? `<a class="btn btn-whatsapp" href="${link}" target="_blank" rel="noopener">Comprar ahora</a>`
                  : `<span class="cart-no-whatsapp">Este negocio no configuró WhatsApp todavía</span>`
              }
            </div>
          </div>
        `;
      })
      .join("");

    body.querySelectorAll("[data-qty-up]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const it = getCart().find((i) => i.productId === btn.dataset.qtyUp);
        if (it) setQty(it.productId, it.qty + 1);
      })
    );
    body.querySelectorAll("[data-qty-down]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const it = getCart().find((i) => i.productId === btn.dataset.qtyDown);
        if (it) setQty(it.productId, it.qty - 1);
      })
    );
    body.querySelectorAll("[data-remove]").forEach((btn) =>
      btn.addEventListener("click", () => removeItem(btn.dataset.remove))
    );
  }

  function openDrawer() {
    const overlay = document.getElementById("cart-overlay");
    if (!overlay) return;
    renderDrawer();
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    const overlay = document.getElementById("cart-overlay");
    if (!overlay) return;
    overlay.hidden = true;
    document.body.style.overflow = "";
  }

  function injectMarkup() {
    const html = `
      <div class="cart-overlay" id="cart-overlay" hidden>
        <div class="cart-drawer" role="dialog" aria-modal="true" aria-label="Carrito de compras">
          <div class="cart-drawer-header">
            <h2>Tu carrito</h2>
            <button type="button" id="cart-close" class="cart-close" aria-label="Cerrar">${ICON_CLOSE}</button>
          </div>
          <div class="cart-drawer-body" id="cart-drawer-body"></div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", html);

    const toggle = document.getElementById("cart-toggle");
    if (toggle) toggle.addEventListener("click", openDrawer);
    document.getElementById("cart-close").addEventListener("click", closeDrawer);
    document.getElementById("cart-overlay").addEventListener("click", (e) => {
      if (e.target.id === "cart-overlay") closeDrawer();
    });
    document.addEventListener("keydown", (e) => {
      const overlay = document.getElementById("cart-overlay");
      if (e.key === "Escape" && overlay && !overlay.hidden) closeDrawer();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    injectMarkup();
    updateBadge();
  });

  window.addToCart = addToCart;
})();
