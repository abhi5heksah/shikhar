(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // Product Catalog
  // ---------------------------------------------------------------------------
  const PRODUCTS = [
    {
      id: "sh-parka",
      title: "Rohtang Insulated Down Parka",
      category: "Outerwear",
      tag: "Bestseller",
      price: 5999,
      rating: 4.9,
      reviews: 128,
      image: "./assets/prod-parka.jpg",
      description:
        "Three-layer waterproof shell filled with 800-fill hydrophobic down, storm cuffs, and two-way alpine zippers.",
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: [
        { name: "Deep Navy", hex: "#142640" },
        { name: "Slate Graphite", hex: "#334155" },
        { name: "Glacier Blue", hex: "#4a6c91" },
      ],
    },
    {
      id: "sh-sweater",
      title: "Kinnaur Merino Cable Knit",
      category: "Knitwear",
      tag: "New Season",
      price: 2799,
      rating: 4.8,
      reviews: 84,
      image: "./assets/prod-sweater.jpg",
      description:
        "Heavyweight 100% extra-fine merino wool turtleneck with structured rib collar for Himalayan winter warmth.",
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: [
        { name: "Oatmeal", hex: "#e4ddd0" },
        { name: "Heather Ash", hex: "#7b8490" },
        { name: "Midnight", hex: "#16202e" },
      ],
    },
    {
      id: "sh-boots",
      title: "Spiti Lugged Snow Boot",
      category: "Footwear",
      tag: "Waterproof",
      price: 3899,
      rating: 4.9,
      reviews: 96,
      image: "./assets/prod-boots.svg",
      description:
        "Full-grain weather-treated leather boot with thermal fleece lining and high-traction lugged sole for snow and slush.",
      sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      colors: [
        { name: "Obsidian Black", hex: "#1b1f26" },
        { name: "Himalayan Slate", hex: "#47515e" },
      ],
    },
    {
      id: "sh-beanie",
      title: "Pashmina Beanie & Muffler Set",
      category: "Accessories",
      tag: "Gift Set",
      price: 1499,
      rating: 4.7,
      reviews: 63,
      image: "./assets/prod-beanie.svg",
      description:
        "Double-ribbed brushed cashmere-wool beanie paired with an oversized matching winter muffler for zero-bulk warmth.",
      sizes: ["One Size"],
      colors: [
        { name: "Gulmarg Blue", hex: "#4d6d93" },
        { name: "Charcoal", hex: "#2c323d" },
        { name: "Frost Ivory", hex: "#ece7dd" },
      ],
    },
    {
      id: "sh-goggles",
      title: "Auli Polarized Ski Goggles",
      category: "Accessories",
      tag: "Anti-Fog",
      price: 2299,
      rating: 4.8,
      reviews: 51,
      image: "./assets/prod-goggles.svg",
      description:
        "Wide-field cylindrical glacier lens with anti-fog dual venting, UV400 protection, and anti-slip helmet strap.",
      sizes: ["One Size"],
      colors: [
        { name: "Glacier Iridium", hex: "#2b4d78" },
        { name: "Stealth Smoke", hex: "#232830" },
      ],
    },
    {
      id: "sh-gloves",
      title: "Ladakh Thermal Leather Gloves",
      category: "Accessories",
      tag: "Thermal",
      price: 1699,
      rating: 4.8,
      reviews: 72,
      image: "./assets/prod-gloves.svg",
      description:
        "Goatskin palm and windproof softshell back with thermal fill, touchscreen index tip, and adjustable wrist cinch.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Pine Olive", hex: "#313d33" },
        { name: "Pitch Black", hex: "#171a1f" },
      ],
    },
  ];

  const FREE_SHIPPING_THRESHOLD = 2999;
  const SHIPPING_FEE = 149;
  const STORAGE_KEY = "shikhar_cart_v1";

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  const state = {
    category: "all",
    search: "",
    sort: "featured",
    selectedColorByProduct: Object.fromEntries(
      PRODUCTS.map((p) => [p.id, p.colors[0].name])
    ),
    cart: loadCart(),
    promoApplied: false,
    quickView: {
      productId: null,
      color: null,
      size: null,
    },
    snow: {
      enabled: true,
      targetMode: "page", // "page" | "hero"
      count: 140,
      speed: 0.6,
      wind: 0.3,
      color: "#ffffff",
    },
  };

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // ignore storage quota errors
    }
  }

  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  function formatMoney(amount) {
    return inrFormatter.format(Math.round(amount));
  }

  // ---------------------------------------------------------------------------
  // SnowEffect Integration (@abhi5heksah/snoweffect)
  // ---------------------------------------------------------------------------
  const heroEl = document.getElementById("hero");
  const snowMenuBtn = document.getElementById("snowMenuBtn");
  const snowBtnLabel = document.getElementById("snowBtnLabel");
  const snowPopover = document.getElementById("snowPopover");
  const snowOnBtn = document.getElementById("snowOnBtn");
  const snowOffBtn = document.getElementById("snowOffBtn");
  const flakeCountRange = document.getElementById("flakeCountRange");
  const flakeCountVal = document.getElementById("flakeCountVal");
  const speedRange = document.getElementById("speedRange");
  const speedVal = document.getElementById("speedVal");
  const windRange = document.getElementById("windRange");
  const windVal = document.getElementById("windVal");
  const toggleHeroSnowBtn = document.getElementById("toggleHeroSnowBtn");

  function syncSnowEffect() {
    if (typeof window.SnowEffect === "undefined") return;

    if (!state.snow.enabled) {
      window.SnowEffect.stopSnow();
    } else {
      const isHero = state.snow.targetMode === "hero";
      window.SnowEffect.startSnow({
        count: state.snow.count,
        wind: state.snow.wind,
        color: state.snow.color,
        opacity: isHero ? 0.9 : 0.78,
        minSize: 1.2,
        maxSize: 4,
        minSpeed: 0.35 * state.snow.speed,
        maxSpeed: 1.25 * state.snow.speed,
        zIndex: isHero ? 1 : 85,
        target: isHero ? heroEl : null,
      });
    }

    // Update UI controls
    snowMenuBtn.classList.toggle("is-on", state.snow.enabled);
    snowBtnLabel.textContent = state.snow.enabled ? "Snow: On" : "Snow: Off";
    snowOnBtn.classList.toggle("is-active", state.snow.enabled);
    snowOffBtn.classList.toggle("is-active", !state.snow.enabled);

    document.querySelectorAll("[data-target-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.targetMode === state.snow.targetMode);
    });

    document.querySelectorAll("[data-snow-color]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.snowColor === state.snow.color);
    });

    flakeCountVal.textContent = String(state.snow.count);
    speedVal.textContent = `${state.snow.speed.toFixed(1)}x`;
    windVal.textContent = state.snow.wind.toFixed(1);

    toggleHeroSnowBtn.textContent =
      state.snow.targetMode === "hero"
        ? "Switch Snow to Full Storefront"
        : "Scope Snow to Hero Banner Only";
  }

  snowMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = snowPopover.hasAttribute("hidden");
    if (isHidden) {
      snowPopover.removeAttribute("hidden");
      snowMenuBtn.setAttribute("aria-expanded", "true");
    } else {
      snowPopover.setAttribute("hidden", "");
      snowMenuBtn.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("click", (e) => {
    if (!snowPopover.hasAttribute("hidden") && !snowPopover.contains(e.target) && e.target !== snowMenuBtn) {
      snowPopover.setAttribute("hidden", "");
      snowMenuBtn.setAttribute("aria-expanded", "false");
    }
  });

  snowOnBtn.addEventListener("click", () => {
    state.snow.enabled = true;
    syncSnowEffect();
  });

  snowOffBtn.addEventListener("click", () => {
    state.snow.enabled = false;
    syncSnowEffect();
  });

  document.querySelectorAll("[data-target-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.snow.targetMode = btn.dataset.targetMode;
      state.snow.enabled = true;
      syncSnowEffect();
    });
  });

  document.querySelectorAll("[data-snow-color]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.snow.color = btn.dataset.snowColor;
      state.snow.enabled = true;
      syncSnowEffect();
    });
  });

  flakeCountRange.addEventListener("input", () => {
    state.snow.count = Number(flakeCountRange.value);
    state.snow.enabled = true;
    syncSnowEffect();
  });

  speedRange.addEventListener("input", () => {
    state.snow.speed = Number(speedRange.value);
    state.snow.enabled = true;
    syncSnowEffect();
  });

  windRange.addEventListener("input", () => {
    state.snow.wind = Number(windRange.value);
    state.snow.enabled = true;
    syncSnowEffect();
  });

  toggleHeroSnowBtn.addEventListener("click", () => {
    state.snow.targetMode = state.snow.targetMode === "hero" ? "page" : "hero";
    state.snow.enabled = true;
    syncSnowEffect();
    showToast(
      state.snow.targetMode === "hero"
        ? "SnowEffect scoped to #hero container"
        : "SnowEffect active across full storefront"
    );
  });

  // ---------------------------------------------------------------------------
  // Catalog Rendering & Filtering
  // ---------------------------------------------------------------------------
  const productGrid = document.getElementById("productGrid");
  const resultCount = document.getElementById("resultCount");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");

  function setCategory(cat) {
    state.category = cat;
    document.querySelectorAll("[data-category]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.category === cat);
    });
    renderCatalog();
  }

  function getFilteredProducts() {
    const query = state.search.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      const catMatch = state.category === "all" || p.category === state.category;
      const queryMatch =
        !query ||
        p.title.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query);
      return catMatch && queryMatch;
    });

    if (state.sort === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (state.sort === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (state.sort === "rating") {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }

    return list;
  }

  function renderCatalog() {
    const items = getFilteredProducts();
    resultCount.textContent = `${items.length} ${items.length === 1 ? "product" : "products"}`;

    if (items.length === 0) {
      productGrid.innerHTML = `
        <div class="empty-catalog">
          <h3>No matching winter gear</h3>
          <p>Try clearing your search or switching back to all categories.</p>
          <button type="button" class="btn btn-outline" id="resetFiltersBtn">Reset Filters</button>
        </div>
      `;
      document.getElementById("resetFiltersBtn").addEventListener("click", () => {
        state.search = "";
        searchInput.value = "";
        setCategory("all");
      });
      return;
    }

    productGrid.innerHTML = items
      .map((product) => {
        const activeColor = state.selectedColorByProduct[product.id];
        const swatchesHtml = product.colors
          .map(
            (c) => `
              <button
                type="button"
                class="swatch-btn ${c.name === activeColor ? "is-active" : ""}"
                style="background-color: ${c.hex};"
                data-swatch-product="${product.id}"
                data-swatch-color="${c.name}"
                aria-label="Select ${c.name}"
                title="${c.name}"
              ></button>
            `
          )
          .join("");

        return `
          <article class="product-card" data-product-id="${product.id}">
            <div class="product-media">
              <img src="${product.image}" alt="${product.title}" loading="lazy" />
              <span class="product-tag">${product.tag}</span>
              <button type="button" class="quick-view-trigger" data-quick-view="${product.id}">
                Quick View
              </button>
            </div>
            <div class="product-body">
              <div class="product-meta-row">
                <span>${product.category}</span>
                <span class="product-rating tabular" aria-label="Rated ${product.rating} out of 5">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  ${product.rating.toFixed(1)} (${product.reviews})
                </span>
              </div>
              <h3 class="product-title">${product.title}</h3>
              <p class="product-desc">${product.description}</p>
              <div class="swatch-row">
                ${swatchesHtml}
                <span class="swatch-name">${activeColor}</span>
              </div>
              <div class="product-footer">
                <span class="product-price tabular">${formatMoney(product.price)}</span>
                <button type="button" class="add-btn" data-add-product="${product.id}">
                  Add to Bag
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  productGrid.addEventListener("click", (e) => {
    const swatchBtn = e.target.closest("[data-swatch-product]");
    if (swatchBtn) {
      const { swatchProduct, swatchColor } = swatchBtn.dataset;
      state.selectedColorByProduct[swatchProduct] = swatchColor;
      renderCatalog();
      return;
    }

    const quickBtn = e.target.closest("[data-quick-view]");
    if (quickBtn) {
      openQuickView(quickBtn.dataset.quickView);
      return;
    }

    const addBtn = e.target.closest("[data-add-product]");
    if (addBtn) {
      const product = PRODUCTS.find((p) => p.id === addBtn.dataset.addProduct);
      if (product) {
        addToCart(
          product,
          state.selectedColorByProduct[product.id],
          product.sizes[Math.min(1, product.sizes.length - 1)]
        );
      }
    }
  });

  document.querySelectorAll("[data-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setCategory(btn.dataset.category);
    });
  });

  document.querySelectorAll("[data-footer-cat]").forEach((link) => {
    link.addEventListener("click", () => {
      setCategory(link.dataset.footerCat);
    });
  });

  document.getElementById("heroOuterwearBtn").addEventListener("click", () => {
    setCategory("Outerwear");
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });

  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    renderCatalog();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    renderCatalog();
  });

  // ---------------------------------------------------------------------------
  // Quick View Modal
  // ---------------------------------------------------------------------------
  const overlayBackdrop = document.getElementById("overlayBackdrop");
  const quickModal = document.getElementById("quickModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalImg = document.getElementById("modalImg");
  const modalCat = document.getElementById("modalCat");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalDesc = document.getElementById("modalDesc");
  const modalColorName = document.getElementById("modalColorName");
  const modalSwatches = document.getElementById("modalSwatches");
  const modalSizes = document.getElementById("modalSizes");
  const modalAddBtn = document.getElementById("modalAddBtn");

  function openQuickView(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    state.quickView.productId = productId;
    state.quickView.color = state.selectedColorByProduct[productId];
    state.quickView.size = product.sizes[Math.min(1, product.sizes.length - 1)];

    renderQuickView(product);
    quickModal.classList.add("is-open");
    quickModal.setAttribute("aria-hidden", "false");
    overlayBackdrop.classList.add("is-open");
  }

  function renderQuickView(product) {
    modalImg.src = product.image;
    modalImg.alt = product.title;
    modalCat.textContent = product.category;
    modalTitle.textContent = product.title;
    modalPrice.textContent = formatMoney(product.price);
    modalDesc.textContent = product.description;
    modalColorName.textContent = state.quickView.color;

    modalSwatches.innerHTML = product.colors
      .map(
        (c) => `
          <button
            type="button"
            class="swatch-btn ${c.name === state.quickView.color ? "is-active" : ""}"
            style="background-color: ${c.hex};"
            data-modal-color="${c.name}"
            aria-label="Select ${c.name}"
          ></button>
        `
      )
      .join("");

    modalSizes.innerHTML = product.sizes
      .map(
        (s) => `
          <button
            type="button"
            class="size-pill ${s === state.quickView.size ? "is-active" : ""}"
            data-modal-size="${s}"
          >${s}</button>
        `
      )
      .join("");
  }

  function closeQuickView() {
    quickModal.classList.remove("is-open");
    quickModal.setAttribute("aria-hidden", "true");
    if (!cartDrawer.classList.contains("is-open")) {
      overlayBackdrop.classList.remove("is-open");
    }
  }

  modalSwatches.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-modal-color]");
    if (!btn) return;
    state.quickView.color = btn.dataset.modalColor;
    const product = PRODUCTS.find((p) => p.id === state.quickView.productId);
    if (product) renderQuickView(product);
  });

  modalSizes.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-modal-size]");
    if (!btn) return;
    state.quickView.size = btn.dataset.modalSize;
    const product = PRODUCTS.find((p) => p.id === state.quickView.productId);
    if (product) renderQuickView(product);
  });

  modalAddBtn.addEventListener("click", () => {
    const product = PRODUCTS.find((p) => p.id === state.quickView.productId);
    if (!product) return;
    addToCart(product, state.quickView.color, state.quickView.size);
    closeQuickView();
    openCart();
  });

  closeModalBtn.addEventListener("click", closeQuickView);

  // ---------------------------------------------------------------------------
  // Shopping Cart Drawer
  // ---------------------------------------------------------------------------
  const cartDrawer = document.getElementById("cartDrawer");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartCount = document.getElementById("cartCount");
  const cartBody = document.getElementById("cartBody");
  const cartFooter = document.getElementById("cartFooter");
  const shippingText = document.getElementById("shippingText");
  const shippingFill = document.getElementById("shippingFill");
  const promoForm = document.getElementById("promoForm");
  const promoInput = document.getElementById("promoInput");
  const promoStatus = document.getElementById("promoStatus");
  const summarySubtotal = document.getElementById("summarySubtotal");
  const discountRow = document.getElementById("discountRow");
  const summaryDiscount = document.getElementById("summaryDiscount");
  const summaryShipping = document.getElementById("summaryShipping");
  const summaryTotal = document.getElementById("summaryTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutSuccess = document.getElementById("checkoutSuccess");

  function openCart() {
    checkoutSuccess.hidden = true;
    cartDrawer.classList.add("is-open");
    overlayBackdrop.classList.add("is-open");
  }

  function closeCart() {
    cartDrawer.classList.remove("is-open");
    if (!quickModal.classList.contains("is-open")) {
      overlayBackdrop.classList.remove("is-open");
    }
  }

  function addToCart(product, color, size) {
    const key = `${product.id}__${color}__${size}`;
    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key,
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        color,
        size,
        qty: 1,
      });
    }
    saveCart();
    renderCart();
    showToast(`Added ${product.title} (${size}) to bag`);
  }

  function updateQty(key, delta) {
    const item = state.cart.find((i) => i.key === key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart = state.cart.filter((i) => i.key !== key);
    }
    saveCart();
    renderCart();
  }

  function removeItem(key) {
    state.cart = state.cart.filter((i) => i.key !== key);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    cartCount.textContent = String(totalQty);

    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = state.promoApplied ? Math.round(subtotal * 0.2) : 0;
    const afterDiscount = subtotal - discount;
    const freeShipping = afterDiscount >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
    const shipping = freeShipping ? 0 : SHIPPING_FEE;
    const total = afterDiscount + shipping;

    // Free shipping meter
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);
    const pct = Math.min(100, (afterDiscount / FREE_SHIPPING_THRESHOLD) * 100);
    shippingFill.style.width = `${pct}%`;
    shippingText.textContent =
      subtotal === 0
        ? `Add ${formatMoney(FREE_SHIPPING_THRESHOLD)} for free pan-India delivery`
        : remaining === 0
        ? "Unlocked: Free pan-India delivery applied"
        : `Add ${formatMoney(remaining)} more for free pan-India delivery`;

    if (state.cart.length === 0) {
      cartBody.innerHTML = `
        <div class="cart-empty">
          <h3>Your bag is empty</h3>
          <p>Explore the Winter '26 collection to add cold-weather essentials.</p>
          <button type="button" class="btn btn-outline" id="emptyShopBtn">Browse Gear</button>
        </div>
      `;
      document.getElementById("emptyShopBtn").addEventListener("click", closeCart);
      cartFooter.style.display = "none";
      return;
    }

    cartFooter.style.display = "block";
    cartBody.innerHTML = `
      <div class="cart-items">
        ${state.cart
          .map(
            (item) => `
          <div class="cart-item">
            <img class="cart-item-img" src="${item.image}" alt="${item.title}" />
            <div>
              <div class="cart-item-top">
                <h4 class="cart-item-title">${item.title}</h4>
                <span class="tabular" style="font-weight:600">${formatMoney(item.price * item.qty)}</span>
              </div>
              <div class="cart-item-meta">${item.color} · Size ${item.size}</div>
              <div class="cart-item-bottom">
                <div class="qty-control">
                  <button type="button" data-qty-dec="${item.key}" aria-label="Decrease quantity">-</button>
                  <span class="tabular">${item.qty}</span>
                  <button type="button" data-qty-inc="${item.key}" aria-label="Increase quantity">+</button>
                </div>
                <button type="button" class="remove-btn" data-remove="${item.key}">Remove</button>
              </div>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    summarySubtotal.textContent = formatMoney(subtotal);
    if (state.promoApplied) {
      discountRow.hidden = false;
      summaryDiscount.textContent = `-${formatMoney(discount)}`;
    } else {
      discountRow.hidden = true;
    }
    summaryShipping.textContent = shipping === 0 ? "Free" : formatMoney(shipping);
    summaryTotal.textContent = formatMoney(total);
  }

  cartBody.addEventListener("click", (e) => {
    const dec = e.target.closest("[data-qty-dec]");
    if (dec) return updateQty(dec.dataset.qtyDec, -1);

    const inc = e.target.closest("[data-qty-inc]");
    if (inc) return updateQty(inc.dataset.qtyInc, 1);

    const rem = e.target.closest("[data-remove]");
    if (rem) return removeItem(rem.dataset.remove);
  });

  promoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = promoInput.value.trim().toUpperCase();
    if (code === "WINTER20") {
      state.promoApplied = true;
      promoStatus.textContent = "Code WINTER20 applied (20% off).";
      promoStatus.className = "promo-status is-ok";
    } else {
      state.promoApplied = false;
      promoStatus.textContent = "Try code WINTER20 for 20% off.";
      promoStatus.className = "promo-status is-err";
    }
    renderCart();
  });

  checkoutBtn.addEventListener("click", () => {
    if (state.cart.length === 0) return;
    const orderNumber = `SH-${Math.floor(100000 + Math.random() * 900000)}`;
    checkoutSuccess.innerHTML = `
      <strong>Demo order ${orderNumber} placed (UPI / COD)</strong>
      This is a static Indian storefront demo showcasing @abhi5heksah/snoweffect. Your bag has been cleared.
    `;
    checkoutSuccess.hidden = false;
    state.cart = [];
    state.promoApplied = false;
    promoInput.value = "";
    promoStatus.textContent = "";
    saveCart();
    renderCart();
    cartFooter.style.display = "block";
    summarySubtotal.textContent = formatMoney(0);
    discountRow.hidden = true;
    summaryShipping.textContent = "Free";
    summaryTotal.textContent = formatMoney(0);
  });

  openCartBtn.addEventListener("click", openCart);
  closeCartBtn.addEventListener("click", closeCart);
  overlayBackdrop.addEventListener("click", () => {
    closeCart();
    closeQuickView();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCart();
      closeQuickView();
      snowPopover.setAttribute("hidden", "");
      snowMenuBtn.setAttribute("aria-expanded", "false");
    }
  });

  // ---------------------------------------------------------------------------
  // Newsletter & Toast
  // ---------------------------------------------------------------------------
  const newsletterForm = document.getElementById("newsletterForm");
  const newsletterEmail = document.getElementById("newsletterEmail");
  const newsletterMsg = document.getElementById("newsletterMsg");

  newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = newsletterEmail.value.trim();
    if (!email) return;
    newsletterMsg.textContent = `Subscribed ${email} to Winter Dispatch.`;
    newsletterEmail.value = "";
  });

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  // ---------------------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------------------
  renderCatalog();
  renderCart();
  syncSnowEffect();
})();
