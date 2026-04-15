/* =========================
   DetectPrice - app.js
   - Variant dropdown (Option A)
   - NO star rating
   - NO Buy button
   - Lowest-price retailer shown FIRST (highlighted)
   ========================= */

const PRODUCTS_PER_PAGE = 8;

const PRODUCTS = [
  {
    id: "iphone-17-pro-max",
    category: "mobiles",
    name: "iPhone 17 Pro Max",
    icon: "📱",
    variants: [
      {
        id: "256",
        label: "256GB",
        specs: "A19 Pro • 6.9-inch • 256GB",
        retailers: [
          { name: "Amazon", price: 197999, url: "https://www.amazon.in" },
          { name: "Flipkart", price: 196499, url: "https://www.flipkart.com" },
          { name: "Croma", price: 199990, url: "https://www.croma.com" },
          { name: "Reliance", price: 198500, url: "https://www.reliancedigital.in" },
        ],
      },
      {
        id: "512",
        label: "512GB",
        specs: "A19 Pro • 6.9-inch • 512GB",
        retailers: [
          { name: "Amazon", price: 212999, url: "https://www.amazon.in" },
          { name: "Flipkart", price: 211499, url: "https://www.flipkart.com" },
          { name: "Croma", price: 214990, url: "https://www.croma.com" },
          { name: "Reliance", price: 213500, url: "https://www.reliancedigital.in" },
        ],
      },
      {
        id: "1tb",
        label: "1TB",
        specs: "A19 Pro • 6.9-inch • 1TB",
        retailers: [
          { name: "Amazon", price: 232999, url: "https://www.amazon.in" },
          { name: "Flipkart", price: 231499, url: "https://www.flipkart.com" },
          { name: "Croma", price: 234990, url: "https://www.croma.com" },
          { name: "Reliance", price: 233500, url: "https://www.reliancedigital.in" },
        ],
      },
      {
        id: "2tb",
        label: "2TB",
        specs: "A19 Pro • 6.9-inch • 2TB",
        retailers: [
          { name: "Amazon", price: 252999, url: "https://www.amazon.in" },
          { name: "Flipkart", price: 251499, url: "https://www.flipkart.com" },
          { name: "Croma", price: 254990, url: "https://www.croma.com" },
          { name: "Reliance", price: 253500, url: "https://www.reliancedigital.in" },
        ],
      },
    ],
  },

  {
    id: "macbook-air-m3",
    category: "laptops",
    name: "MacBook Air (M3)",
    icon: "💻",
    variants: [
      {
        id: "8-256",
        label: "8GB / 256GB",
        specs: "M3 • 8GB RAM • 256GB SSD",
        retailers: [
          { name: "Amazon", price: 109990, url: "https://www.amazon.in" },
          { name: "Flipkart", price: 108990, url: "https://www.flipkart.com" },
          { name: "Croma", price: 110990, url: "https://www.croma.com" },
          { name: "Reliance", price: 110490, url: "https://www.reliancedigital.in" },
        ],
      },
      {
        id: "16-512",
        label: "16GB / 512GB",
        specs: "M3 • 16GB RAM • 512GB SSD",
        retailers: [
          { name: "Amazon", price: 139990, url: "https://www.amazon.in" },
          { name: "Flipkart", price: 138490, url: "https://www.flipkart.com" },
          { name: "Croma", price: 140990, url: "https://www.croma.com" },
          { name: "Reliance", price: 140490, url: "https://www.reliancedigital.in" },
        ],
      },
    ],
  },
];

let state = {
  query: "",
  category: "all",
  page: 1,
  selectedVariantByProductId: {}, // { [productId]: variantId }
};

function formatINR(value) {
  try { return value.toLocaleString("en-IN"); } catch { return String(value); }
}

function getLowestRetailer(retailers) {
  if (!retailers || retailers.length === 0) return null;
  return retailers.reduce((min, r) => (r.price < min.price ? r : min), retailers[0]);
}

function sortRetailersLowestFirst(retailers) {
  return [...(retailers || [])].sort((a, b) => a.price - b.price);
}

function matchesQuery(product, query) {
  if (!query) return true;
  return scoreProduct(product, query) > 0;
}
function matchesCategory(product, category) {
  if (!category || category === "all") return true;
  return product.category === category;
}
function getFilteredProducts() {
  // If search box is empty, show everything
  if (!state.query || !state.query.trim()) {
    return PRODUCTS.filter((p) => matchesCategory(p, state.category));
  }

  // If search box has text, apply fuzzy matching + ranking
  const list = PRODUCTS
    .filter((p) => matchesCategory(p, state.category))
    .map((p) => ({ p, score: scoreProduct(p, state.query) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);

  return list;
}

function getSelectedVariant(product) {
  const preferred = state.selectedVariantByProductId[product.id];
  const variants = product.variants || [];
  if (variants.length === 0) return null;
  return variants.find(v => v.id === preferred) || variants[0];
}

function setSelectedVariant(productId, variantId) {
  state.selectedVariantByProductId[productId] = variantId;
}
function normalizeText(s) {
  return (s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshtein(a, b) {
  a = a || ""; b = b || "";
  const m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

/* Amazon-style scoring:
   - partial words work (iph -> iphone)
   - 1-2 typos work (iphne -> iphone)
   - results are scored so best match comes first */
function scoreProduct(product, rawQuery) {
  const q = normalizeText(rawQuery);
  if (!q) return 1;

  const name = normalizeText(product.name);
  const variantText = normalizeText(
    (product.variants || []).map(v => `${v.label} ${v.specs || ""}`).join(" ")
  );

  const hay = `${name} ${variantText}`.trim();

  // Best: exact substring
  if (hay.includes(q)) return 100;

  const qTokens = q.split(" ");
  const hTokens = hay.split(" ");

  let score = 0;

  for (const qt of qTokens) {
    if (qt.length <= 1) continue;

    // Prefix match supports incomplete words: "iph" matches "iphone"
    const prefixHit = hTokens.some(ht => ht.startsWith(qt));
    if (prefixHit) {
      score += 20;
      continue;
    }

    // Typo tolerance for longer tokens
    if (qt.length >= 4) {
      let best = Infinity;

      for (const ht of hTokens) {
        if (Math.abs(ht.length - qt.length) > 2) continue;
        best = Math.min(best, levenshtein(qt, ht));
        if (best === 0) break;
      }

      if (best <= 1) score += 12;      // 1 typo
      else if (best === 2) score += 6; // 2 typos
    }
  }

  return score; // >0 means match
}
function renderProducts() {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  const filtered = getFilteredProducts();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE));

  state.page = Math.min(Math.max(1, state.page), totalPages);

  const start = (state.page - 1) * PRODUCTS_PER_PAGE;
  const items = filtered.slice(start, start + PRODUCTS_PER_PAGE);

  if (items.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding: 24px; color:#667085; font-weight:700;">
        No products found. Try a different search.
      </div>
    `;
    renderPagination(1);
    return;
  }

  grid.innerHTML = items.map((p) => {
    const v = getSelectedVariant(p);

    const retailersSorted = sortRetailersLowestFirst(v?.retailers || []);
    const lowest = retailersSorted[0] || null;

    const from = lowest ? `₹${formatINR(lowest.price)}` : "—";

    const variantOptions = (p.variants || [])
      .map(variant => `<option value="${variant.id}" ${variant.id === v?.id ? "selected" : ""}>${variant.label}</option>`)
      .join("");

    // Lowest retailer appears FIRST and highlighted with .lowest-price class
    const retailersHtml = retailersSorted.map((r, idx) => {
      const isLowest = idx === 0;
      return `
        <a class="retailer-item ${isLowest ? "lowest-price" : ""}"
           href="${r.url}"
           target="_blank"
           rel="noreferrer"
           style="text-decoration:none; color:inherit;">
          <div class="retailer-checkbox">${isLowest ? "✅" : "☐"}</div>
          <div class="retailer-name">${r.name}${isLowest ? " • Lowest" : ""}</div>
          <div class="retailer-price">₹${formatINR(r.price)}</div>
        </a>
      `;
    }).join("");

    return `
      <div class="product-card" data-product-id="${p.id}">
        <div class="product-image">${p.icon || "🛒"}</div>

        <div class="product-name">${p.name}</div>

        <div class="variant-row">
          <label class="variant-label" for="variant-${p.id}">Variant</label>
          <select class="variant-select" id="variant-${p.id}" data-product-id="${p.id}">
            ${variantOptions}
          </select>
        </div>

        <div class="product-specs">${v?.specs || ""}</div>

        <div class="price-display">Lowest Price: ${from}</div>

        <div class="retailers-list">
          ${retailersHtml}
        </div>
      </div>
    `;
  }).join("");

  // dropdown events
  grid.querySelectorAll(".variant-select").forEach((select) => {
    select.addEventListener("change", () => {
      const productId = select.getAttribute("data-product-id");
      setSelectedVariant(productId, select.value);
      renderProducts();
    });
  });

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const container = document.getElementById("pagination");
  if (!container) return;

  const page = state.page;
  const buttons = [];

  buttons.push(`<button ${page === 1 ? "disabled" : ""} data-page="${page - 1}">Prev</button>`);

  const windowSize = 2;
  const start = Math.max(1, page - windowSize);
  const end = Math.min(totalPages, page + windowSize);

  if (start > 1) {
    buttons.push(`<button data-page="1">1</button>`);
    if (start > 2) buttons.push(`<button disabled>...</button>`);
  }

  for (let p = start; p <= end; p++) {
    buttons.push(`<button class="${p === page ? "active" : ""}" data-page="${p}">${p}</button>`);
  }

  if (end < totalPages) {
    if (end < totalPages - 1) buttons.push(`<button disabled>...</button>`);
    buttons.push(`<button data-page="${totalPages}">${totalPages}</button>`);
  }

  buttons.push(`<button ${page === totalPages ? "disabled" : ""} data-page="${page + 1}">Next</button>`);

  container.innerHTML = buttons.join("");

  container.querySelectorAll("button[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = Number(btn.getAttribute("data-page"));
      if (!Number.isFinite(next)) return;
      state.page = next;
      renderProducts();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function setupSearch() {
  const input = document.getElementById("searchInput");
  const btn = document.getElementById("searchBtn");
  if (!input || !btn) return;

  const run = () => {
    state.query = input.value || "";
    state.page = 1;
    renderProducts();
  };

  btn.addEventListener("click", run);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") run();
  });

  input.addEventListener("input", () => {
    state.query = input.value || "";
    state.page = 1;
    renderProducts();
  });
}

function setupTabs() {
  const tabs = document.querySelectorAll(".tab-btn[data-category]");
  if (!tabs || tabs.length === 0) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      state.category = tab.getAttribute("data-category") || "all";
      state.page = 1;
      renderProducts();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupSearch();
  setupTabs();
  renderProducts();
});