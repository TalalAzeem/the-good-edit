(() => {
  "use strict";

  // Keep the storefront usable if the Flask API is offline or unreachable.
  const FALLBACK_PRODUCTS = [
    { id: "arc-headphones", name: "Arc Wireless Headphones", category: "Audio", price: 129, rating: 4.8, reviews: 248, stock: 14, featured: true, description: "Settle into rich, balanced sound with plush memory-foam cushions, a lightweight frame, and up to 36 hours of wireless listening.", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85" },
    { id: "studio-speaker", name: "Studio Mini Speaker", category: "Audio", price: 89, rating: 4.6, reviews: 183, stock: 8, description: "A surprisingly spacious soundstage in a beautifully compact speaker. Connect in seconds and bring your favorite playlists anywhere.", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85" },
    { id: "orbit-watch", name: "Orbit Everyday Watch", category: "Accessories", price: 179, rating: 4.7, reviews: 136, stock: 6, featured: true, description: "Thoughtful details meet everyday durability. A clean face, soft leather strap, and water-resistant finish make this an easy daily favorite.", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85" },
    { id: "daily-tote", name: "Everyday Canvas Tote", category: "Accessories", price: 48, rating: 4.5, reviews: 92, stock: 21, description: "Your grab-and-go carryall, made from sturdy cotton canvas with a roomy interior and an inside pocket for the little things.", image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85" },
    { id: "ceramic-vase", name: "Sculpted Ceramic Vase", category: "Home", price: 64, rating: 4.9, reviews: 74, stock: 0, featured: true, description: "A hand-finished, sculptural silhouette that looks just as lovely on its own as it does holding a few fresh stems.", image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=85" },
    { id: "linen-throw", name: "Soft Linen Throw", category: "Home", price: 98, rating: 4.7, reviews: 118, stock: 11, description: "A breathable, softly textured layer for slow mornings and cozy evenings. Woven from a relaxed linen-cotton blend.", image: "https://images.unsplash.com/photo-1600369671236-e74521d4b6ad?auto=format&fit=crop&w=900&q=85" },
    { id: "daily-cleanser", name: "Daily Face Cleanser", category: "Beauty", price: 28, rating: 4.6, reviews: 305, stock: 27, description: "A gentle, fragrance-free cleanser that rinses clean without stripping. Formulated for a calm, comfortable start and finish to your day.", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85" },
    { id: "botanical-oil", name: "Botanical Face Oil", category: "Beauty", price: 42, rating: 4.8, reviews: 167, stock: 12, featured: true, description: "A lightweight blend of botanical oils that leaves skin feeling soft and nourished, never heavy. A little goes a long way.", image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=900&q=85" },
    { id: "trail-bottle", name: "Trail Insulated Bottle", category: "Outdoors", price: 36, rating: 4.4, reviews: 89, stock: 19, description: "Keep your drink cold for hours with double-wall insulation and a leak-resistant lid. Ready for the commute, trail, or desk.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85" },
    { id: "weekender-pack", name: "Weekender Day Pack", category: "Outdoors", price: 112, rating: 4.7, reviews: 104, stock: 5, description: "A comfortable, weather-resistant day pack with smart pockets and a clean profile for weekend wandering or your everyday commute.", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85" },
    { id: "desk-lamp", name: "Arc Desk Lamp", category: "Home", price: 145, rating: 4.5, reviews: 63, stock: 9, description: "A considered lighting essential with a softly curved profile and warm, adjustable glow for focused work or a slower evening.", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85" },
    { id: "wireless-charger", name: "Wireless Charging Stand", category: "Accessories", price: 55, rating: 4.3, reviews: 51, stock: 0, description: "A tidy, stable charging stand that keeps your phone visible and powered up on your nightstand or desk.", image: "https://images.unsplash.com/photo-1591290619762-c588c1a8b7ef?auto=format&fit=crop&w=900&q=85" }
  ];
  const $ = (selector, root = document) => root.querySelector(selector);
  const els = {
    grid: $("#product-grid"), count: $("#results-count"), categoryBar: $("#filter-bar"),
    featuredCategories: $("#featured-categories"), search: $("#search-input"),
    clearSearch: $("#clear-search"), sort: $("#sort-select"), empty: $("#empty-state"),
    reset: $("#reset-filters"), menu: $("#mobile-menu"), menuToggle: $("#menu-toggle"),
    cart: $("#cart-drawer"), cartItems: $("#cart-items"), cartCount: $("#cart-count"),
    cartSubtotal: $("#cart-subtotal"), drawerCount: $("#drawer-count"), cartEmpty: $("#cart-empty"),
    cartFooter: $("#cart-footer"), overlay: $("#overlay"), modal: $("#product-modal"),
    modalContent: $("#modal-content"), toastRegion: $("#toast-region"), scrollTop: $("#scroll-top")
  };
  // Static builds opt into the bundled catalog because they have no Flask API.
  const STATIC_CATALOG = document.documentElement.dataset.staticCatalog === "true";
  // UI state stays in memory; durable shopper preferences use localStorage.
  const state = {
    products: FALLBACK_PRODUCTS,
    category: "all",
    search: "",
    sort: "featured",
    cart: (() => {
      const value = readStorage("good-edit-cart", {});
      return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    })(),
    wishlist: new Set((() => {
      const value = readStorage("good-edit-wishlist", []);
      return Array.isArray(value) ? value.filter(id => typeof id === "string") : [];
    })()),
    previousFocus: null,
    previousUrl: null,
    searchTimer: null,
    requestNumber: 0,
    toastTimer: null,
    lastModalFocus: null
  };
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const placeholder = "static/images/product-placeholder.svg";

  // Storage may be disabled or full, so callers always receive a safe fallback.
  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.warn(`Could not read ${key} from local storage.`, error);
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn(`Could not save ${key} to local storage.`, error);
      return false;
    }
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  // Only allow HTTPS product images or known local assets in rendered markup.
  function safeImage(url) {
    const value = String(url || "");
    return /^(https:\/\/|\.?\/?static\/images\/)/i.test(value) ? value : placeholder;
  }

  function imageMarkup(product, altClass = "") {
    return `<img class="${altClass}" src="${escapeHtml(safeImage(product.image))}" alt="${escapeHtml(product.name)}" loading="lazy" onerror="this.onerror=null;this.src='${placeholder}'">`;
  }

  async function fetchJson(url) {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    return response.json();
  }

  function normalizeProducts(value) {
    return Array.isArray(value) ? value.filter(product =>
      product && typeof product.id === "string" && typeof product.name === "string" &&
      typeof product.category === "string" && Number.isFinite(Number(product.price)) &&
      Number.isFinite(Number(product.rating)) && Number.isFinite(Number(product.stock))
    ) : [];
  }

  function getCategories() {
    const counts = new Map();
    state.products.forEach(product => counts.set(product.category, (counts.get(product.category) || 0) + 1));
    return Array.from(counts, ([name, count]) => ({ name, count }));
  }

  async function loadCategories() {
    if (STATIC_CATALOG) return getCategories();
    try {
      const categories = await fetchJson("/api/categories");
      if (Array.isArray(categories) && categories.every(item => item && typeof item.name === "string" && Number.isFinite(Number(item.count)))) {
        return categories;
      }
    } catch (error) {
      console.warn("Could not load categories from the API; using the local catalog.", error);
    }
    return getCategories();
  }

  async function loadProducts() {
    // Ignore stale completions if a newer catalog request has already started.
    showSkeletons();
    if (STATIC_CATALOG) {
      state.products = FALLBACK_PRODUCTS;
      renderCategories();
      renderProducts();
      return;
    }
    const requestId = ++state.requestNumber;
    try {
      const products = normalizeProducts(await fetchJson("/api/products"));
      if (requestId === state.requestNumber && products.length) state.products = products;
      else if (requestId === state.requestNumber) state.products = FALLBACK_PRODUCTS;
    } catch (error) {
      console.warn("Could not load products from the API; using the local catalog.", error);
      state.products = FALLBACK_PRODUCTS;
    }
    if (requestId !== state.requestNumber) return;
    renderCategories(await loadCategories());
    renderProducts();
  }

  function showSkeletons() {
    els.grid.setAttribute("aria-busy", "true");
    els.count.innerHTML = '<span class="loading-spinner" aria-hidden="true"></span>Finding our edit…';
    els.grid.innerHTML = Array.from({ length: 8 }, () => `
      <div class="skeleton" aria-hidden="true"><div class="skeleton-media"></div>
      <div class="skeleton-line"></div><div class="skeleton-line short"></div></div>`).join("");
  }

  function renderCategories(categories = getCategories()) {
    // One category list drives the desktop nav, mobile menu, tiles, and filters.
    const sorted = [...categories].sort((a, b) => a.name.localeCompare(b.name));
    const allCount = state.products.length;
    const links = [{ name: "All", count: allCount }, ...sorted];
    els.categoryBar.innerHTML = links.map(category => {
      const value = category.name === "All" ? "all" : category.name;
      return `<button type="button" class="filter-chip${state.category === value ? " active" : ""}" data-category="${escapeHtml(value)}" aria-pressed="${state.category === value}">${escapeHtml(category.name)}<small>${Number(category.count) || 0}</small></button>`;
    }).join("");

    $("#desktop-links").innerHTML = sorted.slice(0, 4).map(category =>
      `<a class="nav-category${state.category === category.name ? " active" : ""}" href="#shop" data-nav-category="${escapeHtml(category.name)}">${escapeHtml(category.name)}</a>`
    ).join("");
    els.menu.innerHTML = `<a href="#shop" data-nav-category="all" class="${state.category === "all" ? "active" : ""}">Shop all</a>` +
      sorted.map(category => `<a href="#shop" data-nav-category="${escapeHtml(category.name)}" class="${state.category === category.name ? "active" : ""}">${escapeHtml(category.name)} <span>(${Number(category.count) || 0})</span></a>`).join("");
    const icons = ["✳", "◒", "⌂", "✿", "↟", "◉"];
    els.featuredCategories.innerHTML = sorted.map((category, index) =>
      `<a href="#shop" class="category-tile" data-nav-category="${escapeHtml(category.name)}"><span class="category-icon" aria-hidden="true">${icons[index % icons.length]}</span><span><strong>${escapeHtml(category.name)}</strong><small>${Number(category.count) || 0} thoughtful finds</small></span></a>`
    ).join("");
  }

  function currentProducts() {
    const query = state.search.trim().toLocaleLowerCase();
    let products = state.products.filter(product => {
      const categoryMatch = state.category === "all" || product.category === state.category;
      const searchMatch = !query || `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase().includes(query);
      return categoryMatch && searchMatch;
    });
    const sorters = {
      featured: (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.rating - a.rating,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
      name: (a, b) => a.name.localeCompare(b.name)
    };
    products.sort(sorters[state.sort] || sorters.featured);
    return products;
  }

  function highlight(text, query) {
    const safeText = escapeHtml(text);
    if (!query) return safeText;
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safeText.replace(new RegExp(`(${safeQuery})`, "gi"), "<mark>$1</mark>");
  }

  function renderProducts() {
    const products = currentProducts();
    const hasFilters = state.category !== "all" || Boolean(state.search);
    els.grid.setAttribute("aria-busy", "false");
    els.count.textContent = `${products.length} ${products.length === 1 ? "lovely find" : "lovely finds"}${state.category !== "all" ? ` in ${state.category}` : ""}`;
    els.reset.hidden = !hasFilters;
    els.clearSearch.hidden = !state.search;
    els.empty.hidden = products.length > 0;
    els.grid.hidden = products.length === 0;
    if (!products.length) {
      els.grid.innerHTML = "";
      return;
    }
    els.grid.innerHTML = products.map((product, index) => {
      const outOfStock = product.stock <= 0;
      const wished = state.wishlist.has(product.id);
      return `<article class="product-card" style="animation-delay:${Math.min(index * 35, 245)}ms">
        <div class="product-media">
          <a class="product-image-link" href="#product-${encodeURIComponent(product.id)}" data-open-product="${escapeHtml(product.id)}" aria-label="View ${escapeHtml(product.name)} details">${imageMarkup(product, "product-image")}</a>
          ${product.featured ? '<span class="product-badge">A good find</span>' : ""}
          <button type="button" class="wishlist-button" data-wishlist="${escapeHtml(product.id)}" aria-label="${wished ? "Remove from" : "Add to"} wishlist: ${escapeHtml(product.name)}" aria-pressed="${wished}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 5.2-8.8 10.1-8.8 10.1S3.2 13.9 3.2 8.7A4.4 4.4 0 0 1 12 6.5a4.4 4.4 0 0 1 8.8 2.2Z"></path></svg>
          </button>
          <button type="button" class="quick-add" data-add="${escapeHtml(product.id)}" ${outOfStock ? "disabled" : ""}>${outOfStock ? "Out of stock" : "Add to bag — " + money.format(product.price)}</button>
        </div>
        <div class="product-info">
          <div class="product-meta"><span>${escapeHtml(product.category)}</span><span class="product-rating" aria-label="Rated ${Number(product.rating).toFixed(1)} out of 5">★ ${Number(product.rating).toFixed(1)} <span>(${Number(product.reviews) || 0})</span></span></div>
          <a href="#product-${encodeURIComponent(product.id)}" class="product-title" data-open-product="${escapeHtml(product.id)}">${highlight(product.name, state.search)}</a>
          <p class="product-price">${money.format(Number(product.price))}</p>
        </div>
      </article>`;
    }).join("");
  }

  function setCategory(category) {
    state.category = category || "all";
    updateFilterUrl();
    renderCategories();
    renderProducts();
    if (window.matchMedia("(max-width: 640px)").matches) closeMenu();
  }

  function setSearch(value, updateUrl = true) {
    state.search = String(value || "").slice(0, 200);
    els.search.value = state.search;
    renderProducts();
    if (updateUrl) updateFilterUrl();
  }

  function updateFilterUrl() {
    // Preserve filter/search state in the URL so it survives opening a detail view.
    const url = new URL(window.location.href);
    if (state.category === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", state.category);
    if (state.search) url.searchParams.set("search", state.search);
    else url.searchParams.delete("search");
    url.searchParams.delete("product");
    window.history.replaceState({ ...(window.history.state || {}), storefront: true }, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span class="toast-icon" aria-hidden="true">✓</span><span>${escapeHtml(message)}</span>`;
    els.toastRegion.append(toast);
    window.setTimeout(() => toast.remove(), 2600);
  }

  function addToCart(id, quantity = 1) {
    const product = state.products.find(item => item.id === id);
    if (!product || product.stock <= 0) {
      showToast(product ? "This find is currently out of stock" : "That product is no longer available");
      return;
    }
    const existing = Number(state.cart[id]) || 0;
    if (existing + quantity > product.stock) {
      showToast(`Only ${product.stock} available`);
      return;
    }
    state.cart[id] = existing + quantity;
    writeStorage("good-edit-cart", state.cart);
    renderCart();
    const button = $("#cart-toggle");
    button.classList.remove("is-bouncing");
    void button.offsetWidth;
    button.classList.add("is-bouncing");
    showToast(`${product.name} added to your bag`);
  }

  function renderCart() {
    // Remove stale or invalid stored entries before calculating the displayed total.
    let itemCount = 0;
    let subtotal = 0;
    const entries = Object.entries(state.cart).filter(([id, quantity]) => {
      const product = state.products.find(item => item.id === id);
      const valid = product && Number.isInteger(Number(quantity)) && Number(quantity) > 0;
      if (!valid) delete state.cart[id];
      return valid;
    });
    els.cartItems.innerHTML = entries.map(([id, quantity]) => {
      const product = state.products.find(item => item.id === id);
      const count = Number(quantity);
      itemCount += count;
      subtotal += Number(product.price) * count;
      return `<article class="cart-item">
        ${imageMarkup(product)}
        <div class="cart-item-info"><p class="cart-item-category">${escapeHtml(product.category)}</p><h3 class="cart-item-name">${escapeHtml(product.name)}</h3><p class="cart-item-price">${money.format(product.price)}</p>
          <div class="quantity-control" aria-label="Quantity for ${escapeHtml(product.name)}">
            <button type="button" data-cart-quantity="${escapeHtml(id)}" data-amount="-1" aria-label="Decrease quantity">−</button><span>${count}</span>
            <button type="button" data-cart-quantity="${escapeHtml(id)}" data-amount="1" aria-label="Increase quantity" ${count >= product.stock ? "disabled" : ""}>+</button>
          </div>
        </div><button type="button" class="remove-item" data-remove="${escapeHtml(id)}" aria-label="Remove ${escapeHtml(product.name)} from bag">×</button>
      </article>`;
    }).join("");
    els.cartCount.textContent = String(itemCount);
    els.drawerCount.textContent = `(${itemCount})`;
    els.cartSubtotal.textContent = money.format(subtotal);
    els.cartEmpty.hidden = entries.length > 0;
    els.cartFooter.hidden = entries.length === 0;
    if (entries.length === 0) els.cartItems.innerHTML = "";
    writeStorage("good-edit-cart", state.cart);
  }

  function adjustCart(id, change) {
    const product = state.products.find(item => item.id === id);
    if (!product) return;
    const next = (Number(state.cart[id]) || 0) + change;
    if (next <= 0) delete state.cart[id];
    else if (next <= product.stock) state.cart[id] = next;
    else showToast(`Only ${product.stock} available`);
    writeStorage("good-edit-cart", state.cart);
    renderCart();
  }

  function toggleWishlist(id) {
    if (state.wishlist.has(id)) state.wishlist.delete(id);
    else state.wishlist.add(id);
    writeStorage("good-edit-wishlist", Array.from(state.wishlist));
    renderProducts();
  }

  function setOverlay(open) {
    els.overlay.hidden = !open;
    document.body.classList.toggle("no-scroll", open);
    if (open) requestAnimationFrame(() => els.overlay.classList.add("visible"));
    else els.overlay.classList.remove("visible");
  }

  function openCart() {
    closeProductModal(false);
    state.previousFocus = document.activeElement;
    renderCart();
    els.cart.inert = false;
    els.cart.setAttribute("aria-hidden", "false");
    els.cart.classList.add("open");
    setOverlay(true);
    $(".close-button[data-close-drawer]", els.cart).focus();
  }

  function closeCart() {
    els.cart.classList.remove("open");
    els.cart.setAttribute("aria-hidden", "true");
    els.cart.inert = true;
    if (!els.modal.classList.contains("open")) setOverlay(false);
    if (state.previousFocus && typeof state.previousFocus.focus === "function") state.previousFocus.focus();
  }

  async function openProduct(id, pushState = true) {
    const product = state.products.find(item => item.id === id);
    if (!product) {
      showToast("That product could not be found");
      return;
    }
    const alreadyOpen = els.modal.classList.contains("open");
    if (!alreadyOpen) state.lastModalFocus = document.activeElement;
    if (pushState) {
      if (!alreadyOpen) {
        state.previousUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      }
      const url = new URL(window.location.href);
      url.searchParams.set("product", id);
      const historyMethod = alreadyOpen ? "replaceState" : "pushState";
      window.history[historyMethod]({ ...(window.history.state || {}), product: id }, "", `${url.pathname}${url.search}${url.hash}`);
    }
    els.modal.inert = false;
    els.modal.setAttribute("aria-hidden", "false");
    els.modal.classList.add("open");
    setOverlay(true);
    await renderProductDetails(product);
    $("#modal-close").focus();
  }

  async function renderProductDetails(initialProduct) {
    let product = initialProduct;
    if (!STATIC_CATALOG) {
      try {
        const remote = await fetchJson(`/api/products/${encodeURIComponent(initialProduct.id)}`);
        if (remote && remote.id === initialProduct.id) product = remote;
      } catch (error) {
        console.warn("Could not load product details from the API; using the local product.", error);
      }
    }
    const related = state.products.filter(item => item.category === product.category && item.id !== product.id).slice(0, 4);
    const outOfStock = product.stock <= 0;
    els.modalContent.innerHTML = `<div class="modal-product">
      <div class="modal-image-wrap">${imageMarkup(product)}</div>
      <div class="modal-copy">
        <button type="button" class="back-to-shop" id="back-to-shop">← Back to the edit</button>
        <p class="eyebrow">${escapeHtml(product.category)}</p><h2 id="modal-title">${escapeHtml(product.name)}</h2>
        <p class="modal-rating" aria-label="Rated ${Number(product.rating).toFixed(1)} out of 5">★ ${Number(product.rating).toFixed(1)} <span>(${Number(product.reviews) || 0} reviews)</span></p>
        <p class="modal-price">${money.format(product.price)}</p>
        <p class="modal-description">${escapeHtml(product.description)}</p>
        <p class="stock-status ${outOfStock ? "unavailable" : "available"}">${outOfStock ? "Currently out of stock" : `${product.stock} in stock — ready to ship`}</p>
        <div class="modal-purchase">
          <div class="quantity-control modal-quantity" aria-label="Choose quantity">
            <button type="button" id="modal-minus" aria-label="Decrease quantity">−</button><span id="modal-quantity">1</span>
            <button type="button" id="modal-plus" aria-label="Increase quantity" ${outOfStock || product.stock < 2 ? "disabled" : ""}>+</button>
          </div>
          <button type="button" class="button button-dark" id="modal-add" ${outOfStock ? "disabled" : ""}>${outOfStock ? "Out of stock" : "Add to bag"} <span>${outOfStock ? "" : money.format(product.price)}</span></button>
        </div>
      </div>
    </div>
    ${related.length ? `<div class="related-products"><h3>A few more from ${escapeHtml(product.category)}</h3><div class="related-list">${related.map(item =>
      `<a class="related-item" href="#product-${encodeURIComponent(item.id)}" data-open-product="${escapeHtml(item.id)}">${imageMarkup(item)}<span>${escapeHtml(item.name)}</span></a>`
    ).join("")}</div></div>` : ""}`;
    let quantity = 1;
    const quantityDisplay = $("#modal-quantity");
    $("#modal-minus").addEventListener("click", () => {
      quantity = Math.max(1, quantity - 1);
      quantityDisplay.textContent = String(quantity);
      $("#modal-plus").disabled = quantity >= product.stock;
    });
    $("#modal-plus").addEventListener("click", () => {
      quantity = Math.min(product.stock, quantity + 1);
      quantityDisplay.textContent = String(quantity);
      $("#modal-plus").disabled = quantity >= product.stock;
    });
    $("#modal-add").addEventListener("click", () => addToCart(product.id, quantity));
    $("#back-to-shop").addEventListener("click", closeProductModal);
  }

  function closeProductModal(restoreHistory = true) {
    if (!els.modal.classList.contains("open")) return;
    els.modal.classList.remove("open");
    els.modal.setAttribute("aria-hidden", "true");
    els.modal.inert = true;
    if (!els.cart.classList.contains("open")) setOverlay(false);
    if (restoreHistory && new URLSearchParams(window.location.search).has("product")) {
      if (state.previousUrl) window.history.replaceState({ storefront: true }, "", state.previousUrl);
      else {
        const url = new URL(window.location.href);
        url.searchParams.delete("product");
        window.history.replaceState({ storefront: true }, "", `${url.pathname}${url.search}${url.hash}`);
      }
    }
    if (state.lastModalFocus && typeof state.lastModalFocus.focus === "function") state.lastModalFocus.focus();
  }

  function closeMenu() {
    els.menu.hidden = true;
    els.menuToggle.setAttribute("aria-expanded", "false");
    els.menuToggle.setAttribute("aria-label", "Open menu");
  }

  function applyUrlState() {
    // Back/forward navigation restores the same filters and selected product.
    const params = new URLSearchParams(window.location.search);
    state.category = params.get("category") || "all";
    state.search = (params.get("search") || "").slice(0, 200);
    els.search.value = state.search;
    renderCategories();
    renderProducts();
    const productId = params.get("product");
    if (productId) openProduct(productId, false);
    else closeProductModal(false);
  }

  function trapFocus(event, container) {
    if (event.key !== "Tab") return;
    const focusable = Array.from(container.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'))
      .filter(element => !element.hasAttribute("hidden"));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function initTheme() {
    let savedTheme = "light";
    try {
      savedTheme = localStorage.getItem("good-edit-theme") || "light";
    } catch (error) {
      console.warn("Could not read theme preference from local storage.", error);
    }
    const theme = savedTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    updateThemeButton(theme);
  }

  function updateThemeButton(theme) {
    const button = $("#theme-toggle");
    button.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    button.setAttribute("aria-pressed", String(theme === "dark"));
    $('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#0F172A" : "#F7FEF9");
    button.innerHTML = theme === "dark"
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.3A8.3 8.3 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z"></path></svg>';
  }

  function bindEvents() {
    // Delegate clicks from regenerated cards, category links, and cart rows.
    els.categoryBar.addEventListener("click", event => {
      const button = event.target.closest("[data-category]");
      if (button) setCategory(button.dataset.category);
    });
    document.addEventListener("click", event => {
      const categoryLink = event.target.closest("[data-nav-category]");
      if (categoryLink) {
        event.preventDefault();
        setCategory(categoryLink.dataset.navCategory);
        $("#shop").scrollIntoView({ behavior: "smooth" });
      }
      const addButton = event.target.closest("[data-add]");
      if (addButton) addToCart(addButton.dataset.add);
      const wishButton = event.target.closest("[data-wishlist]");
      if (wishButton) {
        event.preventDefault();
        event.stopPropagation();
        toggleWishlist(wishButton.dataset.wishlist);
      }
      const productLink = event.target.closest("[data-open-product]");
      if (productLink && !event.target.closest("[data-add], [data-wishlist]")) {
        event.preventDefault();
        openProduct(productLink.dataset.openProduct);
      }
      const increment = event.target.closest("[data-cart-quantity]");
      if (increment) adjustCart(increment.dataset.cartQuantity, Number(increment.dataset.amount));
      const remove = event.target.closest("[data-remove]");
      if (remove) {
        delete state.cart[remove.dataset.remove];
        writeStorage("good-edit-cart", state.cart);
        renderCart();
      }
    });
    document.addEventListener("keydown", event => {
      const productTrigger = event.target.closest("[data-open-product]");
      if (productTrigger && !event.target.closest("[data-add], [data-wishlist]") && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        openProduct(productTrigger.dataset.openProduct);
      }
      if (event.key === "Escape") {
        if (els.modal.classList.contains("open")) closeProductModal();
        else if (els.cart.classList.contains("open")) closeCart();
        if (!els.menu.hidden) closeMenu();
      }
      if (els.modal.classList.contains("open")) trapFocus(event, els.modal);
      else if (els.cart.classList.contains("open")) trapFocus(event, els.cart);
    });
    els.search.addEventListener("input", () => {
      window.clearTimeout(state.searchTimer);
      state.searchTimer = window.setTimeout(() => {
        setSearch(els.search.value);
        renderCategories();
      }, 300);
    });
    els.clearSearch.addEventListener("click", () => {
      setSearch("");
      renderCategories();
      els.search.focus();
    });
    $("#search-toggle").addEventListener("click", () => {
      $("#search-box").classList.add("search-open");
      els.search.focus();
      $("#shop").scrollIntoView({ behavior: "smooth" });
    });
    els.sort.addEventListener("change", () => {
      state.sort = els.sort.value;
      renderProducts();
    });
    const resetFilters = () => {
      state.category = "all";
      setSearch("");
      renderCategories();
      renderProducts();
      els.search.focus();
    };
    els.reset.addEventListener("click", resetFilters);
    $("#empty-reset").addEventListener("click", resetFilters);
    $("#cart-toggle").addEventListener("click", openCart);
    $("[data-close-drawer]").addEventListener("click", closeCart);
    $("#continue-shopping").addEventListener("click", closeCart);
    $("#checkout-button").addEventListener("click", () => showToast("Checkout is coming soon — your bag is saved"));
    els.overlay.addEventListener("click", () => {
      if (els.modal.classList.contains("open")) closeProductModal();
      if (els.cart.classList.contains("open")) closeCart();
    });
    $("#modal-close").addEventListener("click", closeProductModal);
    els.menuToggle.addEventListener("click", () => {
      const open = els.menu.hidden;
      els.menu.hidden = !open;
      els.menuToggle.setAttribute("aria-expanded", String(open));
      els.menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $("#theme-toggle").addEventListener("click", () => {
      const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = theme;
      updateThemeButton(theme);
      writeStorage("good-edit-theme", theme);
    });
    document.addEventListener("pointerdown", event => {
      const target = event.target.closest(".button, .quick-add, .filter-chip");
      if (!target || target.disabled) return;
      const bounds = target.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.left = `${event.clientX - bounds.left}px`;
      ripple.style.top = `${event.clientY - bounds.top}px`;
      target.append(ripple);
      window.setTimeout(() => ripple.remove(), 500);
    });
    window.addEventListener("popstate", applyUrlState);
    window.addEventListener("scroll", () => els.scrollTop.classList.toggle("visible", window.scrollY > 500), { passive: true });
    els.scrollTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    $("#current-year").textContent = String(new Date().getFullYear());
    els.cart.addEventListener("click", event => {
      if (event.target.closest("[data-close-drawer]")) closeCart();
    });
  }

  function start() {
    initTheme();
    bindEvents();
    state.category = new URLSearchParams(window.location.search).get("category") || "all";
    state.search = (new URLSearchParams(window.location.search).get("search") || "").slice(0, 200);
    els.search.value = state.search;
    renderCategories();
    renderCart();
    setupReveal();
    loadProducts();
  }

  function setupReveal() {
    // Reveal major page sections as they enter the viewport; show all if unsupported.
    const revealTargets = document.querySelectorAll(".hero, .categories-section, .shop-section, .newsletter, .site-footer");
    if (!("IntersectionObserver" in window)) {
      revealTargets.forEach(target => target.classList.add("is-visible"));
      return;
    }
    revealTargets.forEach(target => target.classList.add("reveal"));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealTargets.forEach(target => observer.observe(target));
  }

  start();
})();
