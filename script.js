"use strict";

const products = [
  { id: 1, name: "AirLite 14 Laptop", category: "laptops", price: 899, oldPrice: 1049, image: "images/Airlite.jpg", gallery: ["images/Wavepod second image.jpg"], description: "A featherlight everyday laptop with a brilliant 14-inch display.", rating: 4.9, tag: "BESTSELLER", color: "#e5f0ff" },
  { id: 2, name: "StudioBook Pro", category: "laptops", price: 1299, oldPrice: 1499, image: "images/StudioBook Pro.jpg", description: "Creative power, all-day battery, and room for your big ideas.", rating: 4.8, tag: "SAVE $200", color: "#e5f0ff" },
  { id: 3, name: "Pocket Pixel 9", category: "phones", price: 699, oldPrice: 799, image: "images/Pocket Pixel 9.jpg", gallery: ["images/wavepod third image.jpg"], description: "A pocket-sized camera, helpful AI, and a battery that keeps up.", rating: 4.9, tag: "NEW", color: "#e5f0ff" },
  { id: 4, name: "WavePods Pro", category: "accessories", price: 179, oldPrice: 229, image: "images/WavePods Pro.jpg", gallery: ["images/Wavepods.jpg"], description: "Immersive sound and a little quiet when you need it most.", rating: 4.8, tag: "SAVE $50", color: "#e5f0ff" },
  { id: 5, name: "Click Mechanical Keys", category: "accessories", price: 119, oldPrice: 139, image: "images/Click Mechanical Keys.jpg", description: "A satisfying, low-profile keyboard for your daily flow.", rating: 4.7, tag: "FAN FAVORITE", color: "#e5f0ff" },
  { id: 6, name: "PlayStation 5 Slim", category: "gaming", price: 449, oldPrice: 499, image: "images/PlayStation 5 Slim.jpg", description: "Big-screen adventures in a wonderfully compact package.", rating: 5.0, tag: "SAVE $50", color: "#e5f0ff" },
  { id: 7, name: "Arcade Wireless Pad", category: "gaming", price: 69, oldPrice: 89, image: "images/Arcade Wireless Pad.jpg", description: "Comfy controls, precise response, and hours of playtime.", rating: 4.6, tag: "JUST IN", color: "#e5f0ff" },
  { id: 8, name: "Snap Mini Camera", category: "accessories", price: 329, oldPrice: 399, image: "images/Snap Mini Camera.jpg", description: "Save the little moments with lovely color and crisp detail.", rating: 4.8, tag: "SAVE $70", color: "#e5f0ff" },
  { id: 9, name: "Soundbar Studio", category: "accessories", price: 249, oldPrice: 299, image: "images/Soundbar Studio.jpg", description: "Fill the room with warm, clear sound. No extra fuss.", rating: 4.7, tag: "GOOD SOUND", color: "#e5f0ff" },
  { id: 10, name: "Tab Air 11", category: "phones", price: 499, oldPrice: 579, image: "images/Tab Air 11.jpg", description: "A bright, versatile screen for sketching, streaming, and more.", rating: 4.8, tag: "SAVE $80", color: "#e5f0ff" },
  { id: 11, name: "Flex USB-C Hub", category: "accessories", price: 49, oldPrice: 59, image: "images/Flex USB-C Hub.jpg", description: "All your ports in one tidy little travel companion.", rating: 4.5, tag: "UNDER $50", color: "#e5f0ff" },
  { id: 12, name: "Cloud Gaming Headset", category: "gaming", price: 99, oldPrice: 129, image: "images/Cloud Gaming Headset.jpg", description: "Lightweight comfort, clear comms, and rich game audio.", rating: 4.7, tag: "SAVE $30", color: "#e5f0ff" }
];

const categories = ["all", "laptops", "phones", "accessories", "gaming"];
const categoryNames = { all: "Everything", laptops: "Laptops", phones: "Phones & tablets", accessories: "Accessories", gaming: "Gaming" };
let activeCategory = "all";
let currentSearch = "";
let favorites = JSON.parse(localStorage.getItem("techhavenFavorites") || "[]");
let cart = JSON.parse(localStorage.getItem("techhavenCart") || "[]");
let users = JSON.parse(localStorage.getItem("techhavenUsers") || "[]");
let currentUser = JSON.parse(localStorage.getItem("techhavenCurrentUser") || "null");
let toastTimer;

if (!users.some(function (user) { return user.email === "admin@gmail.com"; })) {
  users.push({ name: "Admin", email: "admin@gmail.com", password: "123456" });
  localStorage.setItem("techhavenUsers", JSON.stringify(users));
}

const productGrid = document.getElementById("productGrid");
const categoryFilters = document.getElementById("categoryFilters");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const overlay = document.getElementById("modalOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const productModal = document.getElementById("productModal");
const authModal = document.getElementById("authModal");

function renderCategories() {
  categoryFilters.innerHTML = categories.map(function (category) {
    return `<button class="category-chip ${activeCategory === category ? "active" : ""}" data-category="${category}">${categoryNames[category]}</button>`;
  }).join("");
}

function getVisibleProducts() {
  let visible = products.filter(function (product) {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().indexOf(currentSearch) !== -1 || product.description.toLowerCase().indexOf(currentSearch) !== -1;
    return matchesCategory && matchesSearch;
  });
  if (sortSelect.value === "price-asc") visible.sort(function (a, b) { return a.price - b.price; });
  if (sortSelect.value === "price-desc") visible.sort(function (a, b) { return b.price - a.price; });
  if (sortSelect.value === "name") visible.sort(function (a, b) { return a.name.localeCompare(b.name); });
  return visible;
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();
  emptyState.classList.toggle("hidden", visibleProducts.length > 0);
  productGrid.innerHTML = "";
  visibleProducts.forEach(function (product) {
    productGrid.innerHTML += `<article class="product-card">
      <div class="product-visual" style="--product-bg:${product.color}">
        <span class="product-tag">${product.tag}</span>
        <button class="wishlist-button ${favorites.includes(product.id) ? "active" : ""}" data-favorite="${product.id}" aria-label="${favorites.includes(product.id) ? "Remove from" : "Add to"} wishlist">${favorites.includes(product.id) ? "♥" : "♡"}</button>
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-info"><span class="product-category">${categoryNames[product.category]}</span>
        <div class="product-title-row"><h3>${product.name}</h3><span class="rating">★ ${product.rating}</span></div>
        <p class="product-description">${product.description}</p>
        <div class="product-bottom"><div class="price-block"><strong>$${product.price.toFixed(2)}</strong><del>$${product.oldPrice.toFixed(2)}</del></div>
          <div class="product-buttons"><button class="small-button details-button" data-details="${product.id}">Details</button><button class="small-button add-button" data-add="${product.id}">Add +</button></div>
        </div>
      </div>
    </article>`;
  });
}

function saveCart() {
  localStorage.setItem("techhavenCart", JSON.stringify(cart));
  renderCart();
}

function renderCart() {
  const count = cart.reduce(function (total, item) { return total + item.quantity; }, 0);
  const total = cart.reduce(function (sum, item) {
    const product = products.find(function (entry) { return entry.id === item.id; });
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("drawerCount").textContent = `(${count})`;
  document.getElementById("cartTotal").textContent = `$${total.toFixed(2)}`;
  document.getElementById("cartEmpty").classList.toggle("hidden", cart.length > 0);
  document.getElementById("cartItems").classList.toggle("hidden", cart.length === 0);
  document.querySelector(".cart-footer").classList.toggle("hidden", cart.length === 0);
  document.getElementById("cartItems").innerHTML = "";
  cart.forEach(function (item) {
    const product = products.find(function (entry) { return entry.id === item.id; });
    if (!product) return;
    document.getElementById("cartItems").innerHTML += `<article class="cart-row">
      <div class="cart-thumb"><img class="cart-product-image" src="${product.image}" alt=""></div><div><h3>${product.name}</h3><p>$${product.price.toFixed(2)}</p>
        <div class="quantity-control"><button data-quantity="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-quantity="${product.id}" data-change="1" aria-label="Increase quantity">+</button></div>
      </div><button class="remove-item" data-remove="${product.id}">Remove</button></article>`;
  });
}

function addToCart(id) {
  if (!currentUser) { showAuth("login"); showToast("Log in to add something to your bag."); return; }
  const existing = cart.find(function (item) { return item.id === id; });
  if (existing) existing.quantity += 1;
  else cart.push({ id: id, quantity: 1 });
  saveCart();
  showToast("Added to your bag. Good choice!");
}

function setQuantity(id, change) {
  const item = cart.find(function (entry) { return entry.id === id; });
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter(function (entry) { return entry.id !== id; });
  saveCart();
}

function setOverlay(open) {
  overlay.classList.toggle("open", open);
  document.body.classList.toggle("no-scroll", open);
}

function closeAll() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  productModal.classList.remove("open");
  productModal.setAttribute("aria-hidden", "true");
  authModal.classList.remove("open");
  authModal.setAttribute("aria-hidden", "true");
  setOverlay(false);
}

function openCart() {
  closeAll();
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  setOverlay(true);
}

function showProductDetails(id) {
  const product = products.find(function (entry) { return entry.id === id; });
  if (!product) return;
  const galleryImages = product.gallery || [];
  document.getElementById("productModalContent").innerHTML = `<div class="product-modal-layout">
    <div class="modal-product-gallery"><div class="modal-product-visual" style="background:${product.color}"><img class="modal-product-image" src="${product.image}" alt="${product.name}"></div>${galleryImages.length ? `<div class="modal-thumbnails" aria-label="More product views">${galleryImages.map(function (image, index) { return `<button class="modal-thumbnail" data-modal-image="${image}" aria-label="View alternate product image ${index + 1}"><img src="${image}" alt=""></button>`; }).join("")}</div>` : ""}</div>
    <div class="modal-product-info"><span class="product-category">${categoryNames[product.category]}</span><h2 id="productModalTitle">${product.name}</h2><span class="rating">★ ${product.rating} · Loved by customers</span><p>${product.description} Thoughtfully selected by the AssafTech team to make your everyday a little better.</p><div class="price-block"><strong>$${product.price.toFixed(2)}</strong><del>$${product.oldPrice.toFixed(2)}</del></div><button class="button button-dark" data-add="${product.id}">Add to bag <span>↗</span></button></div>
  </div>`;
  closeAll();
  productModal.classList.add("open");
  productModal.setAttribute("aria-hidden", "false");
  setOverlay(true);
}

function showAuth(tab) {
  closeAll();
  switchAuthTab(tab || "login");
  authModal.classList.add("open");
  authModal.setAttribute("aria-hidden", "false");
  setOverlay(true);
}

function switchAuthTab(tab) {
  const loginSelected = tab === "login";
  document.getElementById("loginForm").classList.toggle("hidden", !loginSelected);
  document.getElementById("signupForm").classList.toggle("hidden", loginSelected);
  document.querySelectorAll("[data-auth-tab]").forEach(function (button) {
    button.classList.toggle("active", button.dataset.authTab === tab);
  });
  document.getElementById("authTitle").textContent = loginSelected ? "Good to see you." : "Let’s make it yours.";
  document.getElementById("loginMessage").textContent = "";
  document.getElementById("signupMessage").textContent = "";
}

function updateUserUI() {
  document.querySelectorAll(".login-trigger").forEach(function (button) { button.classList.toggle("hidden", Boolean(currentUser)); });
  document.querySelectorAll(".logout-trigger").forEach(function (button) { button.classList.toggle("hidden", !currentUser); });
  const greeting = document.getElementById("userGreeting");
  greeting.textContent = currentUser ? `Hi, ${currentUser.name.split(" ")[0]}` : "";
  greeting.classList.toggle("hidden", !currentUser);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2600);
}

function checkout() {
  if (!currentUser) { closeAll(); showAuth("login"); return; }
  if (cart.length === 0) { showToast("Your cart is empty"); return; }
  cart = [];
  saveCart();
  closeAll();
  showToast("Thank you for your order");
}

categoryFilters.addEventListener("click", function (event) {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderCategories();
  renderProducts();
});

searchInput.addEventListener("keyup", function () {
  currentSearch = searchInput.value.toLowerCase().trim();
  renderProducts();
});
searchInput.addEventListener("search", function () { currentSearch = searchInput.value.toLowerCase().trim(); renderProducts(); });
sortSelect.addEventListener("change", renderProducts);

productGrid.addEventListener("click", function (event) {
  const add = event.target.closest("[data-add]");
  const details = event.target.closest("[data-details]");
  const favorite = event.target.closest("[data-favorite]");
  if (add) addToCart(Number(add.dataset.add));
  if (details) showProductDetails(Number(details.dataset.details));
  if (favorite) {
    const id = Number(favorite.dataset.favorite);
    if (favorites.includes(id)) favorites = favorites.filter(function (favoriteId) { return favoriteId !== id; });
    else favorites.push(id);
    localStorage.setItem("techhavenFavorites", JSON.stringify(favorites));
    renderProducts();
  }
});

document.getElementById("productModalContent").addEventListener("click", function (event) {
  const add = event.target.closest("[data-add]");
  const imageChoice = event.target.closest("[data-modal-image]");
  if (add) { addToCart(Number(add.dataset.add)); closeAll(); }
  if (imageChoice) {
    document.querySelector(".modal-product-image").src = imageChoice.dataset.modalImage;
    document.querySelectorAll(".modal-thumbnail").forEach(function (thumbnail) { thumbnail.classList.toggle("active", thumbnail === imageChoice); });
  }
});

document.getElementById("cartItems").addEventListener("click", function (event) {
  const quantity = event.target.closest("[data-quantity]");
  const remove = event.target.closest("[data-remove]");
  if (quantity) setQuantity(Number(quantity.dataset.quantity), Number(quantity.dataset.change));
  if (remove) { cart = cart.filter(function (item) { return item.id !== Number(remove.dataset.remove); }); saveCart(); }
});

document.querySelectorAll(".cart-trigger").forEach(function (button) { button.addEventListener("click", openCart); });
document.querySelectorAll(".login-trigger").forEach(function (button) { button.addEventListener("click", function () { showAuth("login"); }); });
document.querySelectorAll(".logout-trigger").forEach(function (button) {
  button.addEventListener("click", function () {
    currentUser = null;
    localStorage.removeItem("techhavenCurrentUser");
    updateUserUI();
    showToast("You’re logged out. See you soon!");
  });
});

document.querySelectorAll("[data-close]").forEach(function (button) { button.addEventListener("click", closeAll); });
overlay.addEventListener("click", closeAll);
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") closeAll();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); searchInput.focus(); }
});

document.querySelectorAll("[data-auth-tab]").forEach(function (button) {
  button.addEventListener("click", function () { switchAuthTab(button.dataset.authTab); });
});

document.getElementById("loginForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const form = event.currentTarget;
  const email = form.elements.email.value.trim().toLowerCase();
  const password = form.elements.password.value;
  const user = users.find(function (entry) { return entry.email.toLowerCase() === email && entry.password === password; });
  if (!user) { document.getElementById("loginMessage").textContent = "That email and password didn’t match. Try again."; return; }
  currentUser = { name: user.name, email: user.email };
  localStorage.setItem("techhavenCurrentUser", JSON.stringify(currentUser));
  updateUserUI();
  closeAll();
  form.reset();
  showToast(`Welcome back, ${user.name.split(" ")[0]}!`);
});

document.getElementById("signupForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim().toLowerCase();
  const password = form.elements.password.value;
  const message = document.getElementById("signupMessage");
  if (!name) { message.textContent = "Please add your name."; return; }
  if (email.indexOf("@") === -1) { message.textContent = "Please enter a valid email address."; return; }
  if (password.length < 6) { message.textContent = "Your password needs at least 6 characters."; return; }
  if (users.some(function (user) { return user.email.toLowerCase() === email; })) { message.textContent = "An account with that email already exists."; return; }
  const newUser = { name: name, email: email, password: password };
  users.push(newUser);
  localStorage.setItem("techhavenUsers", JSON.stringify(users));
  currentUser = { name: name, email: email };
  localStorage.setItem("techhavenCurrentUser", JSON.stringify(currentUser));
  updateUserUI();
  closeAll();
  form.reset();
  showToast(`You’re all set, ${name.split(" ")[0]}!`);
});

document.getElementById("checkoutButton").addEventListener("click", checkout);
document.getElementById("clearCart").addEventListener("click", function () { cart = []; saveCart(); showToast("Your bag is cleared."); });
document.getElementById("cartEmpty").querySelector("[data-close]").addEventListener("click", closeAll);

document.getElementById("contactForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const message = form.elements.message.value.trim();
  const feedback = document.getElementById("contactFeedback");
  if (!name || !email || !message || email.indexOf("@") === -1) { feedback.textContent = "Please fill in each field with a valid email."; return; }
  feedback.textContent = "Message sent successfully.";
  form.reset();
});

document.getElementById("newsletterForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const form = event.currentTarget;
  const email = form.elements[0].value.trim();
  const feedback = document.getElementById("newsletterFeedback");
  if (!email || email.indexOf("@") === -1) { feedback.textContent = "Add a valid email address to join."; return; }
  feedback.textContent = "Thank you for subscribing!";
  form.reset();
});

const savedTheme = localStorage.getItem("techhavenDarkMode");
if (savedTheme === "true") document.body.classList.add("dark-mode");
function updateThemeButtons() {
  const isDark = document.body.classList.contains("dark-mode");
  document.querySelectorAll(".theme-toggle").forEach(function (button) { button.textContent = isDark ? "☀" : "☾"; button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode"); });
}
document.querySelectorAll(".theme-toggle").forEach(function (button) {
  button.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("techhavenDarkMode", document.body.classList.contains("dark-mode"));
    updateThemeButtons();
  });
});

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", function () {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
});
navLinks.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () { navLinks.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false"); menuToggle.textContent = "☰"; });
});

document.querySelectorAll("[data-footer-category]").forEach(function (link) {
  link.addEventListener("click", function () {
    activeCategory = link.dataset.footerCategory;
    renderCategories();
    renderProducts();
  });
});

const dealDeadline = new Date();
dealDeadline.setDate(dealDeadline.getDate() + 4);
dealDeadline.setHours(23, 59, 59, 999);
function updateCountdown() {
  const remaining = Math.max(0, dealDeadline.getTime() - new Date().getTime());
  const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
  const hours = Math.floor((remaining / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((remaining / (1000 * 60)) % 60);
  const seconds = Math.floor((remaining / 1000) % 60);
  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}
setInterval(updateCountdown, 1000);
updateCountdown();

document.getElementById("year").textContent = new Date().getFullYear();
renderCategories();
renderProducts();
renderCart();
updateUserUI();
updateThemeButtons();
