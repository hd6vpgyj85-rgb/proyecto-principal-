const storeInfo = document.getElementById("store-info");
const grid = document.getElementById("product-grid");
const resultsCount = document.getElementById("results-count");
const reviewsContainer = document.getElementById("reviews-container");

const slug = new URLSearchParams(window.location.search).get("negocio");
let currentBusiness = null;

const ICON_CLOCK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>';
const ICON_TRUCK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>';
const ICON_MESSAGE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>';
const ICON_LINK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>';

function formatPrice(price) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(price);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function renderStars(rating) {
  const rounded = Math.round(rating);
  return "★".repeat(rounded) + "☆".repeat(5 - rounded);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
}

function parseLinks(raw) {
  return (raw || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((url) => {
      try {
        const u = new URL(url);
        return { url, label: u.hostname.replace(/^www\./, "") };
      } catch {
        return { url, label: url };
      }
    });
}

function renderStore(business) {
  document.title = `${business.name} — Mercado Local`;

  const logo = business.logo_url
    ? `<img src="${escapeHtml(business.logo_url)}" alt="${escapeHtml(business.name)}" class="store-logo" />`
    : `<div class="store-logo empty"></div>`;

  const whatsappDigits = (business.whatsapp || "").replace(/\D/g, "");
  const whatsappBtn = whatsappDigits
    ? `<a class="btn btn-whatsapp btn-sm" href="https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        `Hola ${business.name}! Vi tu tienda en Mercado Local.`
      )}" target="_blank" rel="noopener">Contactar por WhatsApp</a>`
    : "";

  const mapBtn = business.address
    ? `<a class="btn btn-secondary btn-sm" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        business.address
      )}" target="_blank" rel="noopener">Ver ubicación</a>`
    : "";

  const extras = [];
  if (business.schedule) {
    extras.push(`<div class="store-info-block"><h3>${ICON_CLOCK}Horario de atención</h3><p>${escapeHtml(business.schedule)}</p></div>`);
  }
  if (business.delivery_info) {
    extras.push(`<div class="store-info-block"><h3>${ICON_TRUCK}Zonas de entrega</h3><p>${escapeHtml(business.delivery_info)}</p></div>`);
  }
  if (business.complaints_info) {
    extras.push(`<div class="store-info-block"><h3>${ICON_MESSAGE}Quejas y sugerencias</h3><p>${escapeHtml(business.complaints_info)}</p></div>`);
  }
  const links = parseLinks(business.links);
  if (links.length) {
    extras.push(`
      <div class="store-info-block">
        <h3>${ICON_LINK}Enlaces</h3>
        <div class="store-links">
          ${links.map((l) => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label)}</a>`).join("")}
        </div>
      </div>
    `);
  }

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
        <div class="store-actions">
          ${whatsappBtn}
          ${mapBtn}
        </div>
      </div>
    </div>
    ${extras.length ? `<div class="store-info-grid">${extras.join("")}</div>` : ""}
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
            <button type="button" class="btn btn-secondary btn-sm btn-add-cart" data-add="${p.id}">Agregar al carrito</button>
          </div>
        </div>
      `;
    })
    .join("");

  const modalOpts = () => ({
    businessName: currentBusiness.name,
    businessSlug: slug,
    businessWhatsapp: currentBusiness.whatsapp,
  });

  grid.querySelectorAll(".product-card").forEach((card) => {
    const openModal = () => {
      const p = products.find((x) => String(x.id) === card.dataset.id);
      if (p) openProductModal(p, modalOpts());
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
        businessSlug: slug,
        businessName: currentBusiness.name,
        businessWhatsapp: currentBusiness.whatsapp,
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

function renderReviews(reviews, ratingAvg, ratingCount) {
  const summary = ratingCount
    ? `<span class="stars">${renderStars(ratingAvg)}</span> <strong>${ratingAvg.toFixed(1)}</strong> (${ratingCount} reseña${ratingCount === 1 ? "" : "s"})`
    : `<span class="muted">Aún no tiene reseñas. ¡Sé el primero en dejar una!</span>`;

  const list = reviews.length
    ? reviews
        .map(
          (r) => `
        <div class="review-item">
          <div class="review-item-header">
            <span class="review-author">${escapeHtml(r.author_name)}</span>
            <span class="stars">${renderStars(r.rating)}</span>
          </div>
          ${r.comment ? `<p class="review-comment">${escapeHtml(r.comment)}</p>` : ""}
          <span class="review-date">${formatDate(r.created_at)}</span>
        </div>
      `
        )
        .join("")
    : "";

  reviewsContainer.innerHTML = `
    <h2>Reseñas</h2>
    <div class="reviews-summary">${summary}</div>
    <div class="review-list">${list}</div>

    <div class="review-form-card">
      <h3>Deja tu reseña</h3>
      <div class="form-error" id="review-error"></div>
      <div class="form-success" id="review-success"></div>
      <form id="review-form">
        <div class="field">
          <label for="r-name">Tu nombre (opcional)</label>
          <input type="text" id="r-name" placeholder="Anónimo" />
        </div>
        <div class="field">
          <label>Calificación</label>
          <div class="star-picker" id="star-picker">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn" data-star="${n}">★</button>`).join("")}
          </div>
          <input type="hidden" id="r-rating" value="0" />
        </div>
        <div class="field">
          <label for="r-comment">Comentario (opcional)</label>
          <textarea id="r-comment" maxlength="500"></textarea>
        </div>
        <button type="submit" class="btn btn-primary">Enviar reseña</button>
      </form>
    </div>
  `;

  const starBtns = [...document.querySelectorAll(".star-btn")];
  const ratingInput = document.getElementById("r-rating");

  function paintStars(value) {
    starBtns.forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.star) <= value);
    });
  }

  starBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      ratingInput.value = btn.dataset.star;
      paintStars(Number(btn.dataset.star));
    });
  });

  const reviewForm = document.getElementById("review-form");
  const reviewError = document.getElementById("review-error");
  const reviewSuccess = document.getElementById("review-success");

  reviewForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    reviewError.style.display = "none";
    reviewSuccess.style.display = "none";

    const rating = Number(ratingInput.value);
    if (!rating) {
      reviewError.textContent = "Elige una calificación de 1 a 5 estrellas.";
      reviewError.style.display = "block";
      return;
    }

    const res = await fetch(`/api/tienda/${encodeURIComponent(slug)}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        author_name: document.getElementById("r-name").value.trim(),
        rating,
        comment: document.getElementById("r-comment").value.trim(),
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      reviewError.textContent = data.error || "No se pudo enviar tu reseña";
      reviewError.style.display = "block";
      return;
    }

    reviewSuccess.textContent = "¡Gracias por tu reseña!";
    reviewSuccess.style.display = "block";
    load();
  });
}

async function load() {
  if (!slug) {
    storeInfo.innerHTML = `<div class="empty-state">Negocio no especificado.</div>`;
    return;
  }

  const res = await fetch(`/api/tienda/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    storeInfo.innerHTML = `<div class="empty-state">No encontramos esta tienda.</div>`;
    return;
  }

  const { business, products, reviews, rating_avg, rating_count } = await res.json();
  currentBusiness = business;
  renderStore(business);
  renderProducts(products);
  renderReviews(reviews, rating_avg, rating_count);
}

load();
