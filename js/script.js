// ==========================
// 🎥 تشغيل الفيديوهات أثناء التمرير
// ==========================
const videos = document.querySelectorAll('.card-video');

function handleScroll() {
  videos.forEach(video => {
    const rect = video.getBoundingClientRect();
    const fullyVisible = rect.top >= 0 && rect.bottom <= window.innerHeight;
    if (fullyVisible && video.paused) {
      video.play();
    } else if (!fullyVisible && !video.paused) {
      video.pause();
    }
  });
}

window.addEventListener('scroll', handleScroll);
window.addEventListener('load', handleScroll);

// ==========================
// 🔍 البحث والفلترة
// ==========================
function initFilter() {
  const searchInput = document.getElementById("searchInput");
  const searchButton = document.getElementById("searchBtn");
  const categoryOptions = document.querySelectorAll(".category-option");
  const categoryDropdown = document.getElementById("categoryDropdown");
  const allCards = document.querySelectorAll(".card");
  let selectedCategory = "";

  function filterCards() {
    const searchValue = searchInput.value.toLowerCase().trim();

    allCards.forEach(card => {
      const title = card.querySelector(".card-title").innerText.toLowerCase();
      const matchSearch = title.includes(searchValue);

      // 🔥 هنا تعديل الفئة
      const matchCategory =
        selectedCategory && selectedCategory !== "show all"
          ? title.includes(selectedCategory)
          : true;

      if ((searchValue === "" && selectedCategory === "") ||
          (searchValue === "" && selectedCategory === "show all") ||
          (matchSearch && matchCategory)) {
        card.parentElement.style.display = "block";
      } else {
        card.parentElement.style.display = "none";
      }
    });
  }

  searchInput.addEventListener("input", filterCards);

  searchButton.addEventListener("click", e => {
    e.preventDefault();
    filterCards();
  });

  categoryOptions.forEach(option => {
    option.addEventListener("click", e => {
      e.preventDefault();

      const value = option.textContent.toLowerCase().trim();
      selectedCategory = value;

      categoryDropdown.textContent = option.textContent;

      // ⭐ لو كانت Show All → امسح الفلترة بالكامل
      if (value === "show all") {
        selectedCategory = "";
        searchInput.value = "";
      }

      filterCards();
    });
  });
}


// ==========================
// ❤️ المفضلة
// ==========================
function initFavorites() {
  const favoriteIcons = document.querySelectorAll(".favorite-icon");
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  const loggedIn = localStorage.getItem("loggedIn") === "true";

  favoriteIcons.forEach(icon => {
    const cardTitle = icon.closest(".card").querySelector(".card-title").innerText;

    // ضبط حالة القلب عند التحميل
    if (loggedIn && favorites.includes(cardTitle)) {
      icon.classList.replace("fa-regular", "fa-solid");
      icon.style.color = "#6B3F69";
    } else {
      icon.classList.replace("fa-solid", "fa-regular");
      icon.style.color = "#6B3F69";
    }

    icon.addEventListener("click", (e) => {
      e.preventDefault();
      if (!loggedIn) {
        window.location.href = `login.html?returnUrl=${encodeURIComponent(window.location.href)}`;
        return;
      }
      if (favorites.includes(cardTitle)) {
        favorites = favorites.filter(item => item !== cardTitle);
        icon.classList.replace("fa-solid", "fa-regular");
      } else {
        favorites.push(cardTitle);
        icon.classList.replace("fa-regular", "fa-solid");
      }
      localStorage.setItem("favorites", JSON.stringify(favorites));
    });
  });
}

// ==========================
// 🛒 السلة + Add/Remove + Sidebar
// ==========================
function initCart() {
  let cart = JSON.parse(localStorage.getItem("cart") || "[]");
  const authArea = document.getElementById("authArea");

  function escapeHtml(str) {
    return String(str).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function recalcAndRenderCart() {
    const cartCounter = document.getElementById("cartCounter");
    const cartItemsEl = document.getElementById("cartItems");
    const cartTotalEl = document.getElementById("cartTotal");

    if (!cartCounter || !cartItemsEl || !cartTotalEl) return;

    const totalQty = cart.reduce((s, it) => s + it.qty, 0);
    cartCounter.textContent = totalQty;

    cartItemsEl.innerHTML = "";
    let totalPrice = 0;
    cart.forEach(item => {
      totalPrice += item.price * item.qty;
      const itemDiv = document.createElement("div");
      itemDiv.style.display = "flex";
      itemDiv.style.justifyContent = "space-between";
      itemDiv.style.alignItems = "center";
      itemDiv.style.padding = "8px 0";
      itemDiv.style.borderBottom = "1px solid #eee";
      itemDiv.innerHTML = `
        <div style="max-width:170px">${item.title}</div>
        <div style="display:flex;align-items:center;gap:8px">
          <button class="qty-btn" data-title="${escapeHtml(item.title)}" data-delta="-1">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-title="${escapeHtml(item.title)}" data-delta="1">+</button>
          <button class="remove-btn" data-title="${escapeHtml(item.title)}" style="background:none;border:none;color:#c04dbc;cursor:pointer;">✕</button>
        </div>
      `;
      cartItemsEl.appendChild(itemDiv);
    });

    cartTotalEl.textContent = "$" + totalPrice;
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  // ==========================
  // إعادة رسم واجهة تسجيل الدخول + Log out
  // ==========================
  function renderAuthArea() {
    const loggedIn = localStorage.getItem("loggedIn") === "true";
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    authArea.innerHTML = "";

    if (loggedIn && userData.firstName) {
      const container = document.createElement("div");
      container.style.display = "flex";
      container.style.alignItems = "center";
      container.style.gap = "15px";

      const nameSpan = document.createElement("span");
      nameSpan.textContent = `Hi, ${userData.firstName}`;
      nameSpan.style.fontSize = "18px";
      nameSpan.style.color = "#6B3F69";
      nameSpan.style.fontWeight = "600";

      const cartDiv = document.createElement("div");
      cartDiv.id = "cartBtn";
      cartDiv.style.position = "relative";
      cartDiv.style.cursor = "pointer";
      cartDiv.innerHTML = `
        <i class="fa-solid fa-cart-shopping" style="font-size:22px;color:#6B3F69;"></i>
        <span id="cartCounter" style="
          position:absolute;
          top:-10px;
          right:-10px;
          background:#8D5F8C;
          color:white;
          border-radius:50%;
          padding:2px 6px;
          font-size:12px;">0</span>
      `;

      const logoutBtn = document.createElement("button");
      logoutBtn.textContent = "Log out";
      logoutBtn.className = "bot2-1 BOTH-2";

      logoutBtn.addEventListener("click", () => {
        // حذف جميع بيانات تسجيل الدخول
        localStorage.removeItem("loggedIn");
        localStorage.removeItem("user");

        // حذف بيانات السلة والمفضلة
        localStorage.removeItem("cart");
        localStorage.removeItem("favorites");

        // إعادة ضبط كل القلوب لأيقونة غير مفعلة
        document.querySelectorAll(".favorite-icon").forEach(icon => {
          icon.classList.replace("fa-solid", "fa-regular");
          icon.style.color = "#6B3F69";
        });

        // إعادة ضبط كل أزرار Add to Buy
        document.querySelectorAll(".btn5").forEach(btn => {
          btn.textContent = "Add to Buy";
          btn.style.backgroundColor = "";
          btn.style.color = "";
          btn.dataset.wired = "0";
        });

        // إعادة ضبط السلة
        cart = [];
        recalcAndRenderCart();

        // إعادة رسم الواجهة
        renderAuthArea();
      });

      container.appendChild(nameSpan);
      container.appendChild(cartDiv);
      container.appendChild(logoutBtn);
      authArea.appendChild(container);
    } else {
      authArea.innerHTML = `
        <button id="loginBtn" class="bot2-1 BOTH-1">Log in</button>
        <button id="registerBtn" class="bot2-1 BOTH-2">Register</button>
      `;
      document.getElementById("loginBtn").addEventListener("click", () => {
        const userExists = localStorage.getItem("user");
        if (!userExists) {
          alert("⚠️ You need to Register first before you can Log in!");
          window.location.href = "register.html";
        } else {
          window.location.href = "login.html";
        }
      });
      document.getElementById("registerBtn").addEventListener("click", () => {
        window.location.href = "register.html";
      });
    }
  }

  renderAuthArea();

  // ==========================
  // Sidebar
  // ==========================
  let cartSidebar = document.getElementById("cartSidebar");
  if (!cartSidebar) {
    cartSidebar = document.createElement("div");
    cartSidebar.id = "cartSidebar";
    cartSidebar.style.cssText = `
      position:fixed;
      top:80px;
      right:20px;
      width:360px;
      background:#fff;
      border-radius:12px;
      padding:18px;
      box-shadow:0 8px 30px rgba(0,0,0,0.15);
      display:none;
      z-index:9999;
    `;
    cartSidebar.innerHTML = `
      <h5 style="color:#6B3F69;margin-bottom:10px;font-weight:700">Your Cart</h5>
      <div id="cartItems"></div>
      <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center">
        <strong>Total:</strong> <strong id="cartTotal">$0</strong>
      </div>
      <button id="viewAllBtn" class="btn mt-2" style="background-color:#8D5F8C;color:white;width:100%">View All Products</button>
    `;
    document.body.appendChild(cartSidebar);
  }

  const cartBtn = document.getElementById("cartBtn");
  if (cartBtn) {
    cartBtn.addEventListener("click", () => {
      cartSidebar.style.display = cartSidebar.style.display === "block" ? "none" : "block";
    });
  }

  const cartItemsEl = document.getElementById("cartItems");
  cartItemsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-delta], .remove-btn");
    if (!btn) return;
    const title = btn.getAttribute("data-title");
    if (btn.classList.contains("remove-btn")) {
      cart = cart.filter(i => i.title !== title);
    } else {
      const delta = Number(btn.getAttribute("data-delta") || 0);
      const product = cart.find(i => i.title === title);
      if (product) {
        product.qty += delta;
        if (product.qty <= 0) cart = cart.filter(i => i.title !== title);
      }
    }
    recalcAndRenderCart();
  });

  // ==========================
  // Add to Buy Buttons
  // ==========================
  function wireAddButtons() {
    document.querySelectorAll(".btn5").forEach(btn => {
      if (btn.dataset.wired === "1") return;
      btn.dataset.wired = "1";

      const card = btn.closest(".card");
      const title = card.querySelector(".card-title").innerText.trim();

      const inCart = cart.find(i => i.title === title);
      if (inCart) {
        btn.textContent = "Remove";
        btn.style.backgroundColor = "#c04dbc";
        btn.style.color = "#fff";
      } else {
        btn.textContent = "Add to Buy";
        btn.style.backgroundColor = "";
        btn.style.color = "";
      }

      btn.addEventListener("click", function(ev) {
        ev.preventDefault();
        const loggedIn = localStorage.getItem("loggedIn") === "true";
        if (!loggedIn) {
          window.location.href = `login.html?returnUrl=${encodeURIComponent(window.location.href)}`;
          return;
        }

        const priceText = card.querySelector(".card-text").innerText.match(/\$(\d+)/);
        const price = priceText ? Number(priceText[1]) : 10;
        const existing = cart.find(i => i.title === title);

        if (existing) {
          cart = cart.filter(i => i.title !== title);
          this.textContent = "Add to Buy";
          this.style.backgroundColor = "";
          this.style.color = "";
        } else {
          cart.push({ title, price, qty: 1 });
          this.textContent = "Remove";
          this.style.backgroundColor = "#c04dbc";
          this.style.color = "#fff";
        }

        recalcAndRenderCart();
        cartSidebar.style.display = "block";
      });
    });
  }

  wireAddButtons();

  const viewAllBtn = document.getElementById("viewAllBtn");
  viewAllBtn.addEventListener("click", () => {
    window.location.href = "all-products.html";
  });

  recalcAndRenderCart();
}

// ==========================
// 🟢 Initializer
// ==========================
document.addEventListener("DOMContentLoaded", () => {
  initFilter();
  initFavorites();
  initCart();
});
