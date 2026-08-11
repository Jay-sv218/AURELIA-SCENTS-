var products = {
  "cassandra-dark-blossom": {
    name: "Cassandra Dark Blossom",
    price: 22,
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/Cassandra%20Dark%20Blossom.jpg",
  },
  "so-bold-intense-for-him": {
    name: "SoBold Intense for Him",
    price: 33,
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/SoBold%20Intense%20for%20Him.jpg",
  },
  "la-belle-le-parfum": {
    name: "La Belle Le Parfum",
    price: 165,
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/La%20Belle%20Le%20Parfum.jpg",
  },
  "coco-mademoiselle": {
    name: "Coco Mademoiselle",
    price: 195,
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/coco.png",
  },
  "le-male-aviator": {
    name: "Le Male Aviator",
    price: 57,
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/Le%20Male%20Aviator.jpg",
  },
  "the-secret": {
    name: "The Secret",
    price: 28,
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/The%20Secret.jpg",
  },
};

var LKR_RATE = 300;

var cart = [];
var currentCurrency = "USD";

document.addEventListener("DOMContentLoaded", function () {
  loadCart();
  currentCurrency =
    localStorage.getItem("aurelia_currency") === "LKR" ? "LKR" : "USD";

  setupThemeToggle();
  setupNavbar();
  setupHeroSlider();
  setupCart();
  setupAuthModal();
  setupCurrencyToggle();
  setupCategoryFilter();
  setupPriceFilter();
  setupContactForm();
  setupNewsletterForm();
  setupRevealAnimations();
  setupFooterYear();
});

// ---------- helpers ----------
function formatPrice(amount) {
  if (currentCurrency === "LKR") {
    return "LKR " + Math.round(amount * LKR_RATE).toLocaleString("en-LK");
  }
  return "$" + amount.toFixed(2);
}

function loadCart() {
  try {
    var saved = localStorage.getItem("aurelia_cart_state");
    cart = saved ? JSON.parse(saved) : [];
  } catch (e) {
    cart = [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("aurelia_cart_state", JSON.stringify(cart));
  } catch (e) {
    /* storage not available, ignore */
  }
}

// ---------- theme toggle ----------
function setupThemeToggle() {
  var toggles = document.querySelectorAll("[data-theme-toggle]");
  if (toggles.length === 0) return;

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light"
      ? "light"
      : "dark";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    toggles.forEach(function (btn) {
      btn.setAttribute("aria-pressed", theme === "light");
    });
    try {
      localStorage.setItem("aurelia_theme", theme);
    } catch (e) {}
  }

  applyTheme(currentTheme());

  toggles.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyTheme(currentTheme() === "light" ? "dark" : "light");
    });
  });
}

// ---------- navbar ----------
function setupNavbar() {
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("mobile-open");
      toggle.classList.toggle("active", open);
      toggle.setAttribute("aria-expanded", open);
    });

    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        links.classList.remove("mobile-open");
        toggle.classList.remove("active");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }
}

// ---------- hero slider ----------
function setupHeroSlider() {
  var hero = document.querySelector(".hero");
  if (!hero) return;

  var slides = hero.querySelectorAll(".hero-slide");
  var dots = hero.querySelectorAll(".hero-dot");
  var prevBtn = hero.querySelector(".hero-nav.prev");
  var nextBtn = hero.querySelector(".hero-nav.next");
  if (slides.length === 0) return;

  var index = 0;
  var timer = null;

  function showSlide(i) {
    slides[index].classList.remove("active");
    if (dots[index]) dots[index].classList.remove("active");
    index = (i + slides.length) % slides.length;
    slides[index].classList.add("active");
    if (dots[index]) dots[index].classList.add("active");
  }

  function restartTimer() {
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      showSlide(index + 1);
    }, 6000);
  }

  if (nextBtn)
    nextBtn.addEventListener("click", function () {
      showSlide(index + 1);
      restartTimer();
    });
  if (prevBtn)
    prevBtn.addEventListener("click", function () {
      showSlide(index - 1);
      restartTimer();
    });
  dots.forEach(function (dot, i) {
    dot.addEventListener("click", function () {
      showSlide(i);
      restartTimer();
    });
  });

  restartTimer();
}

// ---------- cart ----------
function setupCart() {
  var drawer = document.querySelector(".cart-drawer");
  var overlay = document.querySelector(".overlay");
  if (!drawer) return;

  function openCart() {
    drawer.classList.add("open");
    overlay.classList.add("show");
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    drawer.classList.remove("open");
    if (!document.querySelector(".modal-backdrop.show")) {
      overlay.classList.remove("show");
      document.body.style.overflow = "";
    }
  }

  document.querySelectorAll("[data-cart-open]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      openCart();
    });
  });
  var closeBtn = drawer.querySelector(".cart-close");
  if (closeBtn) closeBtn.addEventListener("click", closeCart);
  if (overlay)
    overlay.addEventListener("click", function () {
      closeCart();
      closeAuthModal();
    });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeCart();
      closeAuthModal();
    }
  });

  document.querySelectorAll("[data-add-to-cart]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      addToCart(btn.getAttribute("data-add-to-cart"));
      openCart();
    });
  });

  var checkoutBtn = document.querySelector("[data-checkout]");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function (e) {
      e.preventDefault();
      if (cart.length === 0) {
        showToast("Your bag is empty — add a fragrance first.");
        return;
      }
      // Directly redirect to checkout page
      window.location.href = "checkout.html";
    });
  }
}

function addToCart(id) {
  var product = products[id];
  if (!product) return;
  var existing = cart.find(function (item) {
    return item.id === id;
  });
  if (existing) existing.qty += 1;
  else cart.push({ id: id, qty: 1 });
  saveCart();
  renderCart();
  showToast(product.name + " added to your bag.");
}

function removeFromCart(id) {
  cart = cart.filter(function (item) {
    return item.id !== id;
  });
  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  var item = cart.find(function (i) {
    return i.id === id;
  });
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart();
  renderCart();
}

function updateCartCount() {
  var totalQty = cart.reduce(function (sum, i) {
    return sum + i.qty;
  }, 0);
  document.querySelectorAll(".cart-count").forEach(function (el) {
    el.textContent = totalQty;
    el.style.display = totalQty > 0 ? "flex" : "none";
  });
}

function renderCart() {
  var itemsWrap = document.querySelector(".cart-items");
  if (!itemsWrap) return;

  itemsWrap.innerHTML = "";

  if (cart.length === 0) {
    itemsWrap.innerHTML =
      '<div class="cart-empty" style="text-align: center; padding: 30px 15px;">' +
      '<p style="margin-bottom: 15px;">Your fragrance bag is empty.</p>' +
      '<a href="products.html" onclick="window.location.href=\'products.html\';" class="btn btn-ghost btn-sm" style="display: inline-block; pointer-events: auto; cursor: pointer;">BROWSE COLLECTION</a>' +
      "</div>";
  } else {
    cart.forEach(function (item) {
      var p = products[item.id];
      if (!p) return;
      var row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML =
        '<img src="' +
        p.img +
        '" alt="' +
        p.name +
        '" width="68" height="68">' +
        "<div>" +
        '<div class="cart-item-name">' +
        p.name +
        "</div>" +
        '<div class="cart-item-price">' +
        formatPrice(p.price) +
        "</div>" +
        '<div class="cart-item-qty">' +
        '<button type="button" class="qty-btn" data-qty-minus>−</button>' +
        "<span>" +
        item.qty +
        "</span>" +
        '<button type="button" class="qty-btn" data-qty-plus>+</button>' +
        "</div></div>" +
        '<button type="button" class="cart-item-remove" data-remove>&times;</button>';

      row
        .querySelector("[data-qty-minus]")
        .addEventListener("click", function () {
          changeQty(item.id, -1);
        });
      row
        .querySelector("[data-qty-plus]")
        .addEventListener("click", function () {
          changeQty(item.id, 1);
        });
      row.querySelector("[data-remove]").addEventListener("click", function () {
        removeFromCart(item.id);
      });

      itemsWrap.appendChild(row);
    });
  }

  var subtotal = cart.reduce(function (sum, item) {
    var p = products[item.id];
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
  var shipping = subtotal > 0 ? (subtotal >= 250 ? 0 : 15) : 0;
  var total = subtotal + shipping;

  var subtotalEl = document.querySelector("[data-cart-subtotal]");
  var shippingEl = document.querySelector("[data-cart-shipping]");
  var totalEl = document.querySelector("[data-cart-total]");
  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (shippingEl)
    shippingEl.textContent =
      shipping === 0 && subtotal > 0 ? "Free" : formatPrice(shipping);
  if (totalEl) totalEl.textContent = formatPrice(total);

  updateCartCount();
}

// ---------- login / register modal ----------
var redirectToCheckout = false;

function setupAuthModal() {
  var backdrop = document.querySelector(".modal-backdrop");
  if (!backdrop) return;

  var tabs = backdrop.querySelectorAll(".auth-tab");
  var panels = backdrop.querySelectorAll(".auth-panel");

  document.querySelectorAll("[data-auth-open]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      openAuthModal("login", false);
    });
  });

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-tab");
      tabs.forEach(function (t) {
        t.classList.remove("active");
      });
      panels.forEach(function (p) {
        p.classList.remove("active");
      });
      tab.classList.add("active");
      backdrop
        .querySelector('[data-panel="' + target + '"]')
        .classList.add("active");
    });
  });

  var closeBtn = backdrop.querySelector(".modal-close");
  if (closeBtn) closeBtn.addEventListener("click", closeAuthModal);

  var loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = document.getElementById("loginEmail").value;
      completeAuth(email ? email.split("@")[0] : "Guest");
    });
  }

  var registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("registerName").value;
      completeAuth(name || "Guest");
    });
  }
}

function completeAuth(name) {
  try {
    localStorage.setItem(
      "aurelia_auth_state",
      JSON.stringify({ loggedIn: true, name: name }),
    );
  } catch (e) {}

  var msg = document.querySelector(".auth-msg.success");
  if (msg) {
    msg.textContent = "Welcome, " + name + "! Signing you in…";
    msg.classList.add("show");
  }

  setTimeout(function () {
    closeAuthModal();
    if (msg) msg.classList.remove("show");
    showToast("Signed in as " + name + ".");
    if (redirectToCheckout) {
      redirectToCheckout = false;
      showToast("Order placed! Thank you, " + name + ".");
      cart = [];
      saveCart();
      renderCart();
    }
  }, 700);
}

function openAuthModal(tab, fromCheckout) {
  var backdrop = document.querySelector(".modal-backdrop");
  if (!backdrop) return;
  redirectToCheckout = !!fromCheckout;

  if (tab) {
    var tabBtn = backdrop.querySelector('.auth-tab[data-tab="' + tab + '"]');
    if (tabBtn) tabBtn.click();
  }

  backdrop.classList.add("show");
  document.querySelector(".overlay").classList.add("show");
  document.body.style.overflow = "hidden";

  var note = backdrop.querySelector(".modal-head p");
  if (note)
    note.textContent = fromCheckout
      ? "Please sign in to complete your checkout."
      : "Sign in to complete your order and track your fragrances.";
}

function closeAuthModal() {
  var backdrop = document.querySelector(".modal-backdrop");
  if (!backdrop) return;
  backdrop.classList.remove("show");
  if (!document.querySelector(".cart-drawer.open")) {
    document.querySelector(".overlay").classList.remove("show");
    document.body.style.overflow = "";
  }
}

// ---------- currency toggle (shop page) ----------
function refreshPriceDisplays() {
  document.querySelectorAll("[data-price-display]").forEach(function (el) {
    var card = el.closest("[data-price]");
    if (!card) return;
    var base = parseFloat(card.getAttribute("data-price"));
    if (!isNaN(base)) el.textContent = formatPrice(base);
  });
  if (document.querySelector(".cart-drawer")) renderCart();
}

function setupCurrencyToggle() {
  var wrap = document.querySelector(".currency-toggle");
  if (!wrap) return;

  var buttons = wrap.querySelectorAll(".currency-btn");

  function setActive(cur) {
    buttons.forEach(function (b) {
      var active = b.getAttribute("data-currency") === cur;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", active);
    });
  }

  setActive(currentCurrency);
  refreshPriceDisplays();
  updatePriceFilterLabel();

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cur = btn.getAttribute("data-currency");
      if (cur === currentCurrency) return;
      currentCurrency = cur;
      try {
        localStorage.setItem("aurelia_currency", cur);
      } catch (e) {}
      setActive(cur);
      refreshPriceDisplays();
      updatePriceFilterLabel();
    });
  });
}

var priceRangeInput = null;
var activeCategoryFilter = "all";

function updatePriceFilterLabel() {
  if (!priceRangeInput) return;
  var label = document.querySelector("[data-price-filter-value]");
  if (label)
    label.textContent =
      "Up to " + formatPrice(parseFloat(priceRangeInput.value));

  var min = parseFloat(priceRangeInput.min);
  var max = parseFloat(priceRangeInput.max);
  var val = parseFloat(priceRangeInput.value);
  var pct = max > min ? ((val - min) / (max - min)) * 100 : 100;
  priceRangeInput.style.setProperty("--range-fill", pct + "%");
}

function applyShopFilters() {
  var cards = document.querySelectorAll(".product-card[data-price]");
  var maxPrice = priceRangeInput ? parseFloat(priceRangeInput.value) : Infinity;

  cards.forEach(function (card) {
    var price = parseFloat(card.getAttribute("data-price"));
    var category = card.getAttribute("data-category");
    var matchesPrice = isNaN(price) || price <= maxPrice;
    var matchesCategory =
      activeCategoryFilter === "all" || category === activeCategoryFilter;
    card.classList.toggle("hide", !(matchesPrice && matchesCategory));
  });
}

function setupPriceFilter() {
  var input = document.getElementById("priceRange");
  if (!input) return;
  priceRangeInput = input;

  input.addEventListener("input", function () {
    updatePriceFilterLabel();
    applyShopFilters();
  });

  updatePriceFilterLabel();
  applyShopFilters();
}

// ---------- category filter (For Men / For Women / Unisex) ----------
function setupCategoryFilter() {
  var buttons = document.querySelectorAll(".filter-bar .filter-btn");
  if (buttons.length === 0) return;

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");

      activeCategoryFilter = btn.getAttribute("data-filter");
      applyShopFilters();
    });
  });

  applyShopFilters();
}

// ---------- contact form ----------
function setupContactForm() {
  var form = document.getElementById("contactForm");
  if (!form) return;

  var successBox = form.querySelector(".form-success");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var valid = true;

    var fields = [
      {
        name: "name",
        test: function (v) {
          return v.trim().length >= 2;
        },
        error: "Please enter your full name.",
      },
      {
        name: "email",
        test: function (v) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
        },
        error: "Please enter a valid email address.",
      },
      {
        name: "subject",
        test: function (v) {
          return v.trim().length >= 3;
        },
        error: "Please enter a subject.",
      },
      {
        name: "message",
        test: function (v) {
          return v.trim().length >= 10;
        },
        error: "Message should be at least 10 characters.",
      },
    ];

    fields.forEach(function (field) {
      var input = form.elements[field.name];
      if (!input) return;
      var group = input.closest(".form-group");
      var passed = field.test(input.value || "");
      if (!passed) {
        valid = false;
        if (group) group.classList.add("error");
      } else if (group) {
        group.classList.remove("error");
      }
    });

    if (valid) {
      if (successBox) {
        successBox.textContent =
          "✓ Message sent! Our concierge team will respond within 24 hours.";
        successBox.classList.add("show");
      }
      form.reset();
      showToast("Message sent successfully.");
      setTimeout(function () {
        if (successBox) successBox.classList.remove("show");
      }, 6000);
    } else {
      if (successBox) successBox.classList.remove("show");
      var firstError = form.querySelector(".form-group.error .form-control");
      if (firstError) firstError.focus();
    }
  });

  form.querySelectorAll(".form-control").forEach(function (input) {
    input.addEventListener("input", function () {
      var group = input.closest(".form-group");
      if (
        group &&
        group.classList.contains("error") &&
        input.value.trim().length > 1
      ) {
        group.classList.remove("error");
      }
    });
  });
}

// ---------- newsletter form ----------
function setupNewsletterForm() {
  var form = document.querySelector(".newsletter-form");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var input = form.querySelector("input");
    if (input && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
      showToast("Subscribed! Welcome to the Aurelia circle.");
      form.reset();
    } else {
      showToast("Please enter a valid email to subscribe.");
    }
  });
}

// ---------- toasts ----------
function showToast(message) {
  var stack = document.querySelector(".toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "toast-stack";
    document.body.appendChild(stack);
  }
  var toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = '<span class="dot"></span><span>' + message + "</span>";
  stack.appendChild(toast);

  setTimeout(function () {
    toast.classList.add("show");
  }, 10);
  setTimeout(function () {
    toast.classList.remove("show");
    setTimeout(function () {
      toast.remove();
    }, 400);
  }, 3800);
}

// ---------- reveal on scroll ----------
function setupRevealAnimations() {
  var targets = document.querySelectorAll(".reveal-on-scroll");
  if (targets.length === 0) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach(function (t) {
      t.style.opacity = 1;
    });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = 1;
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 },
  );

  targets.forEach(function (t) {
    t.style.opacity = 0;
    t.style.transition = "opacity 0.6s ease";
    observer.observe(t);
  });
}

// ---------- footer year ----------
function setupFooterYear() {
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}
// ---------- checkout ----------
// Theme Initialization
(function () {
  try {
    var saved = window.localStorage.getItem("aurelia_theme");
    var theme = saved === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();

// Load Cart and Update Summary
function updateCheckoutSummary() {
  var cart = [];
  try {
    var saved = localStorage.getItem("aurelia_cart_state");
    cart = saved ? JSON.parse(saved) : [];
  } catch (e) {}

  var prices = {
    "cassandra-dark-blossom": 22,
    "so-bold-intense-for-him": 33,
    "la-belle-le-parfum": 165,
    "coco-mademoiselle": 195,
    "le-male-aviator": 57,
    "the-secret": 28,
  };

  var subtotal = 0;
  cart.forEach(function (item) {
    subtotal += (prices[item.id] || 0) * item.qty;
  });

  var shipping = subtotal > 0 ? (subtotal >= 250 ? 0 : 15) : 0;
  var total = subtotal + shipping;

  var currency = "USD";
  try {
    if (localStorage.getItem("aurelia_currency") === "LKR") currency = "LKR";
  } catch (e) {}

  var fmt = function (amount) {
    if (currency === "LKR")
      return "LKR " + Math.round(amount * 300).toLocaleString("en-LK");
    return "$" + amount.toFixed(2);
  };

  document.getElementById("summarySubtotal").textContent = fmt(subtotal);
  document.getElementById("summaryShipping").textContent =
    shipping === 0 && subtotal > 0 ? "Free" : fmt(shipping);
  document.getElementById("summaryTotal").textContent = fmt(total);
}

// Event Listeners
document.addEventListener("DOMContentLoaded", function () {
  updateCheckoutSummary();

  if (typeof loadCart === "function") loadCart();
  if (typeof renderCart === "function") renderCart();

  // Place Order Action
  var checkoutForm = document.getElementById("checkoutForm");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("fullName").value.trim();
      if (!name) {
        alert("Please enter your full name.");
        return;
      }

      alert(
        "Order placed! Thank you, " +
          name +
          ". Your order will be shipped to the address provided.",
      );
      localStorage.removeItem("aurelia_cart_state");

      if (typeof renderCart === "function") renderCart();
      window.location.href = "products.html";
    });
  }
});
// ==========================================
// Product Details Dynamic Loader
// ==========================================
var productData = {
  "cassandra-dark-blossom": {
    id: "cassandra-dark-blossom",
    name: "Cassandra Dark Blossom",
    brand: "Aurelia Scents",
    price: 22,
    category: "For Women",
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/Cassandra%20Dark%20Blossom.jpg",
    tagline: "A Celebration of Joyful Femininity",
    desc: "Cassandra Dark Blossom honors the rebellious and seductive woman who breaks codes and assumes her singularity. Charismatic and sensual, she awakens in her passage an uncontrollable desire. Let yourself be mesmerized by the addiction of floral notes and the sensuality of oriental notes.",
    size: "100 ml",
    stock: 1,
    notes:
      "Top: black plum, pink pepper. Heart: black orchid, smoked vanilla. Base: warm amber, cashmere musk.",
  },
  "so-bold-intense-for-him": {
    id: "so-bold-intense-for-him",
    name: "SoBold Intense for Him",
    brand: "Aurelia Scents",
    price: 33,
    category: "For Men",
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/SoBold%20Intense%20for%20Him.jpg",
    tagline: "A Bold Oud Experience",
    desc: "Stand out on the island with Pepe Jeans So Bold Intense for Him. This Eau de Parfum bursts open with fresh aldehydes and juicy citruses, journeys into a powerful heart of leather and lavender, and settles into a warm base of tonka bean and vetiver. Ideal for the confident Sri Lankan man who lives boldly, loves island life, and wants his scent to last from sunrise to sunset.",
    size: "100 ml",
    stock: 3,
    notes:
      "Top: saffron, bergamot. Heart: aged Assam oud, Bulgarian rose. Base: leather, dark patchouli.",
  },
  "la-belle-le-parfum": {
    id: "la-belle-le-parfum",
    name: "La Belle Le Parfum",
    brand: "Aurelia Scents",
    price: 165,
    category: "For Women",
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/La%20Belle%20Le%20Parfum.jpg",
    tagline: "A Fresh Garden Bloom",
    desc: "In Gaultier’s Garden, where all sins are permitted. The new original woman, La Belle Le Parfum, heightens her seduction with an addictive sensuality. A curvaceous dark red forbidden fruit for more intensity, its femininity is embellished by a necklace of gold roses. Under the golden sun and lush vegetation, her Lusciously Intense Oriental Eau de Parfum intoxicates the senses with elegance. Yield to temptation!",
    size: "100 ml",
    stock: 12,
    notes:
      "Top: peony, dewy greens. Heart: May rose petals, lily of the valley. Base: soft white musk.",
  },
  "coco-mademoiselle": {
    id: "coco-mademoiselle",
    name: "Coco Mademoiselle",
    brand: "Coco Mademoiselle",
    price: 195,
    category: "Unisex",
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/coco.png",
    tagline: "Warmth of the Golden Hour",
    desc: "Coco Mademoiselle is a warm, radiant fragrance that evokes the golden hour with cardamom and sandalwood.",
    size: "100 ml",
    stock: 6,
    notes:
      "Top: bergamot, cardamom. Heart: labdanum, golden amber. Base: tonka bean, sandalwood.",
  },
  "le-male-aviator": {
    id: "le-male-aviator",
    name: "Le Male Aviator",
    brand: "Aurelia Scents",
    price: 57,
    category: "For Men",
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/Le%20Male%20Aviator.jpg",
    tagline: "Refined Modern Freshness",
    desc: "Le Male Aviator is a tale of seduction and elegance with many contrasts, leaving a woody trail of ambition overhead.",
    size: "100 ml",
    stock: 5,
    notes:
      "Top: green mandarin, mint. Heart: sambac jasmine, tuberose. Base: soft suede, ambroxan.",
  },
  "the-secret": {
    id: "the-secret",
    name: "The Secret",
    brand: "Aurelia Scents",
    price: 28,
    category: "For Men",
    img: "https://raw.githubusercontent.com/Jay-sv218/Image/refs/heads/main/The%20Secret.jpg",
    tagline: "Creamy Mysore Sandalwood",
    desc: "A mysterious and magnetic fragrance that holds the true seducer’s secret of success.",
    size: "100 ml",
    stock: 7,
    notes:
      "Top: bright citrus, black pepper. Heart: creamy Mysore sandalwood. Base: cedar, vetiver.",
  },
};

// Customer reviews shown on the product detail page, keyed by product id.
var productReviews = {
  "cassandra-dark-blossom": [
    {
      name: "Nadia R.",
      rating: 5,
      date: "July 2026",
      comment:
        "The dark plum opening is stunning and it settles into the warmest vanilla base. Compliments every time I wear it.",
    },
    {
      name: "Priya S.",
      rating: 4,
      date: "June 2026",
      comment:
        "Beautiful bottle and long-lasting scent. Wish the sillage was a touch stronger in cooler weather.",
    },
    {
      name: "Amaya K.",
      rating: 5,
      date: "May 2026",
      comment:
        "My signature scent now. Smoked vanilla and black orchid together is pure luxury.",
    },
  ],
  "so-bold-intense-for-him": [
    {
      name: "Dinesh W.",
      rating: 5,
      date: "July 2026",
      comment:
        "Bold is right — the leather and lavender heart is confident without being loud. Lasts all day.",
    },
    {
      name: "Rohan F.",
      rating: 4,
      date: "June 2026",
      comment:
        "Great for evenings out. Projection is strong for the first two hours then settles nicely.",
    },
  ],
  "la-belle-le-parfum": [
    {
      name: "Chloe M.",
      rating: 5,
      date: "July 2026",
      comment:
        "Gorgeous rose and peony blend. Feels elegant without being overpowering.",
    },
    {
      name: "Sarah T.",
      rating: 5,
      date: "May 2026",
      comment:
        "Worth every rupee. The white musk drydown is soft and addictive.",
    },
    {
      name: "Fathima N.",
      rating: 4,
      date: "April 2026",
      comment:
        "Lovely fragrance, just wish the bottle was a bit larger for the price.",
    },
  ],
  "coco-mademoiselle": [
    {
      name: "Isabelle P.",
      rating: 5,
      date: "July 2026",
      comment:
        "Warm, golden, and sophisticated. The cardamom opening is unforgettable.",
    },
    {
      name: "Meera J.",
      rating: 5,
      date: "June 2026",
      comment:
        "Compliment magnet. Sandalwood base lasts well into the next day on clothing.",
    },
  ],
  "le-male-aviator": [
    {
      name: "Kasun P.",
      rating: 4,
      date: "June 2026",
      comment: "Fresh and modern. Great for daily wear at the office.",
    },
    {
      name: "Hasitha D.",
      rating: 5,
      date: "May 2026",
      comment: "Suede and ambroxan base is smooth and refined. My go-to now.",
    },
  ],
  "the-secret": [
    {
      name: "Tharindu S.",
      rating: 5,
      date: "July 2026",
      comment:
        "Creamy Mysore sandalwood done right. Mysterious and warm at the same time.",
    },
    {
      name: "Anjali V.",
      rating: 4,
      date: "June 2026",
      comment:
        "Great value for a niche-quality fragrance. Cedar and vetiver base is lovely.",
    },
  ],
};

function getProductId() {
  var params = new URLSearchParams(window.location.search);
  var firstId = Object.keys(productData)[0];
  return params.get("id") || firstId;
}

function renderStars(rating) {
  var full = Math.round(rating);
  var stars = "";
  for (var i = 1; i <= 5; i++) stars += i <= full ? "★" : "☆";
  return stars;
}

function renderProductDetail() {
  var container = document.getElementById("productContent");
  if (!container) return;
  var productId = getProductId();
  var product = productData[productId];

  if (!product) {
    container.innerHTML =
      '<div style="text-align:center;padding:60px 0;"><h2 style="color:var(--gold);">Product not found</h2><a href="products.html" class="btn btn-primary" style="margin-top:20px;">Back to Shop</a></div>';
    return;
  }

  var breadcrumb = document.getElementById("breadcrumbName");
  if (breadcrumb) breadcrumb.textContent = product.name;
  document.title = product.name + " — Aurelia Scents";

  var stockStatus =
    product.stock > 0
      ? '<span class="value in-stock">' + product.stock + " in stock</span>"
      : '<span class="value" style="color:#e17070;">Out of stock</span>';

  var priceDisplay =
    typeof formatPrice === "function"
      ? formatPrice(product.price)
      : "$" + product.price.toFixed(2);

  // Reviews for this product (falls back to an empty list if none exist)
  var reviews = productReviews[productId] || [];
  var avgRating = reviews.length
    ? reviews.reduce(function (sum, r) {
        return sum + r.rating;
      }, 0) / reviews.length
    : 0;

  var reviewsHtml = reviews.length
    ? reviews
        .map(function (r) {
          return `
          <div class="review-card">
            <div class="review-head">
              <span class="review-name">${r.name}</span>
              <span class="review-stars" aria-label="${r.rating} out of 5 stars">${renderStars(r.rating)}</span>
            </div>
            <div class="review-date">${r.date}</div>
            <p class="review-comment">${r.comment}</p>
          </div>`;
        })
        .join("")
    : '<p class="no-reviews">No reviews yet. Be the first to share your thoughts on this fragrance.</p>';

  container.innerHTML = `
    <div class="product-detail-grid">
      <div class="detail-media">
        <img src="${product.img}" alt="${product.name}">
      </div>
      <div class="detail-info">
        <div class="brand-name">${product.brand}</div>
        <h1>${product.name}</h1>
        <div class="tagline">${product.tagline || ""}</div>
        <div class="description">${product.desc}</div>
        <div class="meta-row">
          <div class="meta-item">
            <span class="label">Size</span>
            <span class="value">${product.size || "100 ml"}</span>
          </div>
          <div class="meta-item">
            <span class="label">Stock</span>
            ${stockStatus}
          </div>
          <div class="meta-item">
            <span class="label">Fragrance Notes</span>
            <span class="value" style="font-size:0.8rem;color:var(--text-muted);">${product.notes || ""}</span>
          </div>
        </div>
        <div class="price">${priceDisplay}</div>
        <div class="action-group">
          <button type="button" class="btn btn-primary" id="detailAddToCart">Add to Cart</button>
          <button type="button" class="btn btn-ghost" id="detailBuyNow">Buy Now</button>
        </div>
      </div>
    </div>

    <div class="reviews-section">
      <h2>Customer Reviews</h2>
      ${
        reviews.length
          ? `
        <div class="reviews-summary">
          <span class="reviews-avg-stars">${renderStars(avgRating)}</span>
          <span class="reviews-avg-number">${avgRating.toFixed(1)}</span>
          <span class="reviews-count">based on ${reviews.length} review${reviews.length === 1 ? "" : "s"}</span>
        </div>`
          : ""
      }
      <div class="reviews-list">
        ${reviewsHtml}
      </div>
    </div>
  `;

  // Buttons Event Handlers
  var addBtn = document.getElementById("detailAddToCart");
  if (addBtn) {
    addBtn.addEventListener("click", function () {
      if (typeof addToCart === "function") {
        addToCart(productId);
        if (typeof renderCart === "function") renderCart();
        var drawer = document.querySelector(".cart-drawer");
        var overlay = document.querySelector(".overlay");
        if (drawer) drawer.classList.add("open");
        if (overlay) overlay.classList.add("show");
        document.body.style.overflow = "hidden";
      }
    });
  }

  var buyBtn = document.getElementById("detailBuyNow");
  if (buyBtn) {
    buyBtn.addEventListener("click", function () {
      if (typeof addToCart === "function") addToCart(productId);
      if (typeof renderCart === "function") renderCart();
      window.location.href = "checkout.html";
    });
  }
}

// Page Load Event Listener
document.addEventListener("DOMContentLoaded", function () {
  renderProductDetail();
});
// ==========================================
// Product Live Search Logic
// ==========================================
document.addEventListener("DOMContentLoaded", function () {
  var searchInput = document.getElementById("productSearchInput");
  var clearBtn = document.getElementById("clearSearchBtn");
  var productCards = document.querySelectorAll(".product-card");
  var productsGrid = document.querySelector(".grid");

  if (!searchInput || !productCards.length) return;

  function filterProducts() {
    var query = searchInput.value.toLowerCase().trim();
    var visibleCount = 0;

    // Clear Button Visibility Toggle
    if (clearBtn) {
      clearBtn.style.display = query.length > 0 ? "block" : "none";
    }

    productCards.forEach(function (card) {
      // Card Title Description/Notes Text
      var titleText =
        card.querySelector(".product-title")?.textContent.toLowerCase() || "";
      var descText =
        card
          .querySelector(".product-desc, .product-notes")
          ?.textContent.toLowerCase() || "";
      var badgeText =
        card.querySelector(".product-badge")?.textContent.toLowerCase() || "";

      if (
        titleText.includes(query) ||
        descText.includes(query) ||
        badgeText.includes(query)
      ) {
        card.style.display = "";
        visibleCount++;
      } else {
        card.style.display = "none";
      }
    });

    //product search not found Message
    var noResultsMsg = document.getElementById("noSearchResultsMsg");
    if (visibleCount === 0) {
      if (!noResultsMsg && productsGrid) {
        noResultsMsg = document.createElement("div");
        noResultsMsg.id = "noSearchResultsMsg";
        noResultsMsg.className = "no-results";
        noResultsMsg.innerHTML =
          "<h3>No Fragrances Found</h3><p>Try searching for another scent name or note.</p>";
        productsGrid.appendChild(noResultsMsg);
      }
    } else if (noResultsMsg) {
      noResultsMsg.remove();
    }
  }
  searchInput.addEventListener("input", filterProducts);

  // Clear Button
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      searchInput.value = "";
      filterProducts();
      searchInput.focus();
    });
  }
});

// ============ CHATBOT FUNCTIONALITY ============
document.addEventListener("DOMContentLoaded", function () {
  const chatbotToggleBtn = document.getElementById("chatbotToggleBtn");
  const chatbotCloseBtn = document.getElementById("chatbotCloseBtn");
  const chatbotBox = document.getElementById("chatbotBox");
  const chatbotForm = document.getElementById("chatbotForm");
  const chatbotInput = document.getElementById("chatbotInput");
  const chatbotMessages = document.getElementById("chatbotMessages");

  if (!chatbotToggleBtn || !chatbotBox) return;

  // Toggle Chatbot Window
  chatbotToggleBtn.addEventListener("click", () => {
    const isHidden = chatbotBox.style.display === "none";
    chatbotBox.style.display = isHidden ? "flex" : "none";
  });

  chatbotCloseBtn.addEventListener("click", () => {
    chatbotBox.style.display = "none";
  });

  // Simple Automated Bot Responses
  const botAnswers = {
    shipping:
      "We offer free shipping on all orders over $250! Standard shipping takes 3-5 business days.",
    price:
      "Our perfumes range from $22.00 to $160.00 depending on the volume and ingredients.",
    contact:
      "You can reach us via email at info@aureliascents.com or call us at +94 78 306 4383.",
    hello: "Hello there! How can I assist you with Aurelia Scents today?",
    hi: "Hi! Looking for a specific fragrance note?",
    default:
      "Thank you for reaching out! Our team will get back to you shortly, or you can check our Shop page for details.",
    group:
      "2022/C/135_K.D.A. Kumarasiri , 2023/C/014D.M.K.H._Dissanayake , 2023/C/035_K.P.S.V. Jayashanka , 2023/C/064_M.A.C.N. Thathsaranee , 2023/C/107_P.H.P. Madushanki",
  };

  // Handle Send Message
  chatbotForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const userText = chatbotInput.value.trim();
    if (!userText) return;

    // Display User Message
    appendMessage(userText, "user");
    chatbotInput.value = "";

    // Generate Bot Response
    setTimeout(() => {
      const lower = userText.toLowerCase();
      let reply = botAnswers.default;

      if (lower.includes("ship") || lower.includes("delivery"))
        reply = botAnswers.shipping;
      else if (
        lower.includes("price") ||
        lower.includes("cost") ||
        lower.includes("how much")
      )
        reply = botAnswers.price;
      else if (
        lower.includes("contact") ||
        lower.includes("call") ||
        lower.includes("number")
      )
        reply = botAnswers.contact;
      else if (lower.includes("hello") || lower.includes("hey"))
        reply = botAnswers.hello;
      else if (lower.includes("hi")) reply = botAnswers.hi;
      else if (lower.includes("group")) reply = botAnswers.group;

      appendMessage(reply, "bot");
    }, 600);
  });

  function appendMessage(text, sender) {
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("chat-message", sender);
    msgDiv.textContent = text;
    chatbotMessages.appendChild(msgDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }
});
