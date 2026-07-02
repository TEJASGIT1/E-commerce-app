/* ==========================================
   GLOBAL VARIABLES
========================================== */

let categories = [];
let products = [];

let filteredProducts = [];

let currentCategory = "";

let selectedProduct = null;

let cart = [];

let orders = [];

let recentlyViewed = [];

let currentUser = {
  name: "",
  email: "",
  phone: "",
  address: "",
};

/* ==========================================
   PAGE REFERENCES
========================================== */

const pages = [
  "homepage",
  "categoryPage",
  "productPage",
  "cartPage",
  "checkoutPage",
  "ordersPage",
  "accountPage",
];

/* ==========================================
   APP INITIALIZATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
});

/* ==========================================
   INITIALIZE APP
========================================== */

async function initializeApp() {
  loadLocalStorage();

  await loadProducts();

  renderCategories();

  updateCartCount();

  showPage("homepage");

  document.getElementById("searchInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      searchProducts();
    }
  });
}

/* ==========================================
   LOAD JSON DATA
========================================== */

async function loadProducts() {
  try {
    const response = await fetch("data.json");

    if (!response.ok) {
      throw new Error("Unable to load product data.");
    }

    const data = await response.json();

    categories = data.categories;
    products = data.products;
  } catch (error) {
    console.error(error);

    alert("Failed to load products.");
  }
}

/* ==========================================
   PAGE NAVIGATION
========================================== */

function showPage(pageId) {
  pages.forEach((page) => {
    document.getElementById(page).classList.add("hidden");
  });

  document.getElementById(pageId).classList.remove("hidden");

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

/* ==========================================
   RENDER CATEGORIES
========================================== */

function renderCategories() {
  const grid = document.getElementById("categoryGrid");

  grid.innerHTML = "";

  categories.forEach((category) => {
    const card = document.createElement("div");

    card.className = "category-card fade-in";

    card.innerHTML = `
    
        <img src="${category.image}" alt="${category.name}">

        <div class="category-content">

            <h3>${category.name}</h3>

            <p>${category.description}</p>

        </div>

    `;

    card.addEventListener("click", () => {
      openCategory(category.id);
    });

    grid.appendChild(card);
  });
}

/* ==========================================
   OPEN CATEGORY
========================================== */

function openCategory(categoryId) {
  currentCategory = categoryId;

  filteredProducts = products.filter(
    (product) => product.category === categoryId,
  );

  const category = categories.find((category) => category.id === categoryId);

  document.getElementById("categoryTitle").textContent =
    category?.name || "Products";

  populateBrandFilter();

  renderProducts(filteredProducts);

  showPage("categoryPage");
}
/* ==========================================
   BRAND FILTER
========================================== */

function populateBrandFilter() {
  const brandSelect = document.getElementById("brandFilter");

  brandSelect.innerHTML = `
        <option value="">All Brands</option>
    `;

  const brands = [...new Set(filteredProducts.map((product) => product.brand))];

  brands.sort();

  brands.forEach((brand) => {
    brandSelect.innerHTML += `
            <option value="${brand}">
                ${brand}
            </option>
        `;
  });
}

/* ==========================================
   UPDATE CART COUNT
========================================== */

// function updateCartCount() {
//   document.getElementById("cartCount").textContent = cart.reduce(
//     (total, item) => total + item.quantity,
//     0,
//   );
// }

function updateCartCount() {
  const totalItems = cart.reduce((total, item) => {
    return total + item.quantity;
  }, 0);

  document.getElementById("cartCount").textContent = totalItems;
}
/* ==========================================
   RENDER PRODUCTS
========================================== */

function renderProducts(productList = filteredProducts) {
  const productGrid = document.getElementById("productGrid");

  productGrid.innerHTML = "";

  if (productList.length === 0) {
    productGrid.innerHTML = `
      <div class="empty-state">
        <h2>No Products Found</h2>
        <p>Try changing your filters.</p>
      </div>
    `;
    return;
  }

  productList.forEach((product) => {
    const card = document.createElement("div");

    card.className = "product-card fade-in";

    card.innerHTML = `
      <div class="discount-badge">
        ${product.discount}% OFF
      </div>

      <div class="product-image">
       
        <img
    src="${product.image}"
    alt="${product.name}"
    onerror="this.onerror=null; this.src='assets/images/no-image.png';"
>
      </div>

      <div class="product-content">

        <div class="product-brand">
          ${product.brand}
        </div>

        <h3 class="product-name">
          ${product.name}
        </h3>

        <div class="product-rating">
          ⭐ ${product.rating}
        </div>

        <div class="product-price">

          <span class="current-price">
            ₹${product.price}
          </span>

          <span class="original-price">
            ₹${product.originalPrice}
          </span>

        </div>

        <div class="product-actions">

          <button
            class="btn btn-secondary"
            onclick="viewProduct(${product.id})"
          >
            View
          </button>

          <button
            class="btn btn-primary"
            onclick="addToCart(${product.id})"
          >
            Add Cart
          </button>

        </div>

      </div>
    `;

    productGrid.appendChild(card);
  });
}

/* ==========================================
   PRODUCT DETAILS
========================================== */

function viewProduct(productId) {
  const product = products.find((item) => item.id === productId);

  if (!product) return;

  selectedProduct = product;

  addRecentlyViewed(productId);

  const detail = document.getElementById("productDetail");

  detail.innerHTML = `
    <div class="product-detail-image">

      <img
    src="${product.image}"
    alt="${product.name}"
    onerror="this.onerror=null; this.src='assets/images/no-image.png';"
>

    </div>

    <div class="product-info">

      <div class="brand">${product.brand}</div>

      <h2>${product.name}</h2>

      <div class="rating">
        ⭐ ${product.rating}
      </div>

      <div class="price">

        <h3>₹${product.price}</h3>

        <span class="old-price">
          ₹${product.originalPrice}
        </span>

        <span class="discount">
          ${product.discount}% OFF
        </span>

      </div>

      <p>${product.description}</p>

      ${renderColors(product.colors)}

      ${renderSizes(product.sizes)}

      <div class="product-buttons">

        <button
          class="btn btn-primary"
          onclick="addToCart(${product.id})"
        >
          Add To Cart
        </button>

        <button
          class="btn btn-secondary"
          onclick="openCategory('${product.category}')"
        >
          Back
        </button>

      </div>

    </div>
  `;

  showPage("productPage");
}

/* ==========================================
   COLORS
========================================== */

function renderColors(colors) {
  if (!colors || colors.length === 0) return "";

  return `
    <div class="option-group">

      <h4>Colors</h4>

      <div class="option-list">

        ${colors
          .map(
            (color) => `
          <button class="option-btn">
            ${color}
          </button>
        `,
          )
          .join("")}

      </div>

    </div>
  `;
}

/* ==========================================
   SIZES
========================================== */

function renderSizes(sizes) {
  if (!sizes || sizes.length === 0) return "";

  return `
    <div class="option-group">

      <h4>Sizes</h4>

      <div class="option-list">

        ${sizes
          .map(
            (size) => `
          <button class="option-btn">
            ${size}
          </button>
        `,
          )
          .join("")}

      </div>

    </div>
  `;
}

/* ==========================================
   SEARCH
========================================== */

function searchProducts() {
  const keyword = document
    .getElementById("searchInput")
    .value.trim()
    .toLowerCase();

  if (keyword === "") {
    openCategory(currentCategory);
    return;
  }

  const result = products.filter((product) => {
    return (
      product.name.toLowerCase().includes(keyword) ||
      product.brand.toLowerCase().includes(keyword) ||
      product.category.toLowerCase().includes(keyword) ||
      product.description.toLowerCase().includes(keyword) ||
      String(product.price).includes(keyword)
    );
  });

  filteredProducts = result;

  document.getElementById("categoryTitle").textContent =
    `Search Results (${result.length})`;

  populateBrandFilter();

  renderProducts(result);

  showPage("categoryPage");
}

/* ==========================================
   FILTERS
========================================== */

function applyFilters() {
  const sortBy = document.getElementById("sortBy").value;

  const maxPrice = Number(document.getElementById("priceRange").value);

  const brand = document.getElementById("brandFilter").value;

  document.getElementById("priceValue").textContent = `₹${maxPrice}`;

  let list = [...filteredProducts];

  list = list.filter((product) => product.price <= maxPrice);

  if (brand !== "") {
    list = list.filter((product) => product.brand === brand);
  }

  switch (sortBy) {
    case "price-low":
      list.sort((a, b) => a.price - b.price);
      break;

    case "price-high":
      list.sort((a, b) => b.price - a.price);
      break;

    case "rating":
      list.sort((a, b) => b.rating - a.rating);
      break;

    default:
      break;
  }

  renderProducts(list);
}

/* ==========================================
   RECENTLY VIEWED
========================================== */

function addRecentlyViewed(productId) {
  recentlyViewed = recentlyViewed.filter((id) => id !== productId);

  recentlyViewed.unshift(productId);

  if (recentlyViewed.length > 10) {
    recentlyViewed.pop();
  }

  saveLocalStorage();
}
/* ==========================================
   ADD TO CART
========================================== */

function addToCart(productId) {
  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    const product = products.find((item) => item.id === productId);

    cart.push({
      id: product.id,
      quantity: 1,
    });

    if (!product) {
      return;
    }
  }

  saveLocalStorage();

  updateCartCount();

  renderCart();

  showToast("Product added to cart!");
}

/* ==========================================
   RENDER CART
========================================== */

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartSummary = document.getElementById("cartSummary");

  cartItems.innerHTML = "";

  if (cart.reduce((total, item) => total + item.quantity, 0) === 0) {
    cartItems.innerHTML = `
      <div class="empty-state">
        <h2>Your Cart is Empty</h2>
        <p>Add some products to continue shopping.</p>

        <button
          class="btn btn-primary"
          onclick="showPage('homepage')"
        >
          Continue Shopping
        </button>

      </div>
    `;

    cartSummary.innerHTML = "";

    return;
  }

  let subtotal = 0;

  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.id);

    subtotal += product.price * item.quantity;

    cartItems.innerHTML += `
      <div class="cart-item">

        <img src="${product.image}" alt="${product.name}">

        <div class="cart-info">

          <h3>${product.name}</h3>

          <p>${product.brand}</p>

          <div class="cart-price">
            ₹${product.price}
          </div>

          <div class="quantity-control">

            <button onclick="decreaseQuantity(${item.id})">
              -
            </button>

            <span>${item.quantity}</span>

            <button onclick="increaseQuantity(${item.id})">
              +
            </button>

          </div>

          <br>

          <button
            class="btn btn-secondary"
            onclick="removeFromCart(${item.id})"
          >
            Remove
          </button>

        </div>

      </div>
    `;
  });

  const shipping = subtotal > 999 ? 0 : 99;

  const total = subtotal + shipping;

  cartSummary.innerHTML = `
      <h2>Order Summary</h2>

      <div class="summary-row">
          <span>Subtotal</span>
          <span>₹${subtotal}</span>
      </div>

      <div class="summary-row">
          <span>Shipping</span>
          <span>${shipping === 0 ? "Free" : "₹" + shipping}</span>
      </div>

      <div class="summary-total">
          <span>Total</span>
          <span>₹${total}</span>
      </div>

      <br>

      <button
          class="btn btn-primary"
          style="width:100%;"
          onclick="checkout()"
      >
          Proceed to Checkout
      </button>
  `;
}

/* ==========================================
   INCREASE QUANTITY
========================================== */

function increaseQuantity(productId) {
  const item = cart.find((item) => item.id === productId);

  if (!item) return;

  item.quantity++;

  saveLocalStorage();

  renderCart();

  updateCartCount();
}

/* ==========================================
   DECREASE QUANTITY
========================================== */

function decreaseQuantity(productId) {
  const item = cart.find((item) => item.id === productId);

  if (!item) return;

  item.quantity--;

  if (item.quantity <= 0) {
    cart = cart.filter((item) => item.id !== productId);
  }

  saveLocalStorage();

  renderCart();

  updateCartCount();
}

/* ==========================================
   REMOVE FROM CART
========================================== */

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);

  saveLocalStorage();

  renderCart();

  updateCartCount();
}

/* ==========================================
   OPEN CART
========================================== */

function openCart() {
  renderCart();

  showPage("cartPage");
}

/* ==========================================
   CHECKOUT
========================================== */

function checkout() {
  if (cart.reduce((total, item) => total + item.quantity, 0) === 0) {
    alert("Your cart is empty.");
    return;
  }

  renderCheckout();

  showPage("checkoutPage");
}

/* ==========================================
   LOCAL STORAGE
========================================== */

function saveLocalStorage() {
  localStorage.setItem("cart", JSON.stringify(cart));
  localStorage.setItem("orders", JSON.stringify(orders));
  localStorage.setItem("user", JSON.stringify(currentUser));
  localStorage.setItem("recentlyViewed", JSON.stringify(recentlyViewed));
}

function loadLocalStorage() {
  cart = JSON.parse(localStorage.getItem("cart")) || [];

  orders = JSON.parse(localStorage.getItem("orders")) || [];

  currentUser = JSON.parse(localStorage.getItem("user")) || currentUser;

  recentlyViewed = JSON.parse(localStorage.getItem("recentlyViewed")) || [];
}
/* ==========================================
   RENDER CHECKOUT
========================================== */

function renderCheckout() {
  const container = document.getElementById("orderSteps");

  let subtotal = 0;

  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.id);
    subtotal += product.price * item.quantity;
  });

  const shipping = subtotal > 999 ? 0 : 99;
  const total = subtotal + shipping;

  container.innerHTML = `
    <div class="checkout-container">

      <div class="checkout-card">

        <h3>Delivery Information</h3>

        <div class="form-group">
          <label>Name</label>
          <input id="checkoutName" value="${currentUser.name || ""}">
        </div>

        <div class="form-group">
          <label>Email</label>
          <input id="checkoutEmail" value="${currentUser.email || ""}">
        </div>

        <div class="form-group">
          <label>Phone</label>
          <input id="checkoutPhone" value="${currentUser.phone || ""}">
        </div>

        <div class="form-group">
          <label>Address</label>
          <textarea id="checkoutAddress">${currentUser.address || ""}</textarea>
        </div>

      </div>

      <div class="cart-summary">

        <h2>Order Summary</h2>

        <div class="summary-row">
          <span>Subtotal</span>
          <span>₹${subtotal}</span>
        </div>

        <div class="summary-row">
          <span>Shipping</span>
          <span>${shipping === 0 ? "Free" : "₹" + shipping}</span>
        </div>

        <div class="summary-total">
          <span>Total</span>
          <span>₹${total}</span>
        </div>

        <br>

        <button
          class="btn btn-primary"
          style="width:100%;"
          onclick="placeOrder()"
        >
          Place Order
        </button>

      </div>

    </div>
  `;
}

/* ==========================================
   PLACE ORDER
========================================== */

function placeOrder() {
  const name = document.getElementById("checkoutName").value.trim();
  const email = document.getElementById("checkoutEmail").value.trim();
  const phone = document.getElementById("checkoutPhone").value.trim();
  const address = document.getElementById("checkoutAddress").value.trim();

  if (!name || !email || !phone || !address) {
    alert("Please complete all fields.");
    return;
  }

  currentUser = {
    name,
    email,
    phone,
    address,
  };

  const order = {
    id: Date.now(),
    date: new Date().toLocaleDateString(),
    status: "Processing",
    items: [...cart],
  };

  orders.unshift(order);

  cart = [];

  saveLocalStorage();

  updateCartCount();

  renderOrders();

  showPage("ordersPage");

  alert("Order placed successfully!");
}

/* ==========================================
   RENDER ORDERS
========================================== */

function renderOrders() {
  const container = document.getElementById("ordersList");

  container.innerHTML = "";

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">

        <h2>No Orders Yet</h2>

        <p>Your placed orders will appear here.</p>

      </div>
    `;

    return;
  }

  orders.forEach((order) => {
    let itemsHTML = "";

    order.items.forEach((item) => {
      const product = products.find((p) => p.id === item.id);

      itemsHTML += `
        <div class="order-product">

          <img src="${product.image}">

          <div class="order-product-info">

            <h4>${product.name}</h4>

            <p>Quantity : ${item.quantity}</p>

          </div>

        </div>
      `;
    });

    container.innerHTML += `
      <div class="order-card">

        <div class="order-header">

          <div>

            <div class="order-id">
              Order #${order.id}
            </div>

            <div class="order-date">
              ${order.date}
            </div>

          </div>

          <div class="order-status status-processing">
            ${order.status}
          </div>

        </div>

        <div class="order-body">

          ${itemsHTML}

        </div>

      </div>
    `;
  });
}

/* ==========================================
   SAVE ACCOUNT
========================================== */

function saveUserInfo() {
  currentUser = {
    name: document.getElementById("userName").value,

    email: document.getElementById("userEmail").value,

    phone: document.getElementById("userPhone").value,

    address: document.getElementById("userAddress").value,
  };

  saveLocalStorage();

  alert("Information saved successfully.");
}

/* ==========================================
   MOBILE SIDEBAR
========================================== */

const sidebar = document.querySelector(".sidebar");

const overlay = document.querySelector(".sidebar-overlay");

const menuBtn = document.querySelector(".mobile-menu-btn");

const closeBtn = document.querySelector(".close-sidebar");

menuBtn.addEventListener("click", toggleSidebar);

closeBtn.addEventListener("click", toggleSidebar);

overlay.addEventListener("click", toggleSidebar);

function toggleSidebar() {
  sidebar.classList.toggle("active");

  overlay.classList.toggle("active");
}
