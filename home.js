const root = document.documentElement;
const savedTheme = localStorage.getItem("amirati-theme") || "dark";
root.setAttribute("data-theme", savedTheme);
const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {
themeToggle.addEventListener("click", function () {
const current = root.getAttribute("data-theme");
const next = current === "dark" ? "light" : "dark";
root.setAttribute("data-theme", next);
localStorage.setItem("amirati-theme", next);});}
const searchBtn = document.getElementById("searchBtn");
const searchBox = document.getElementById("searchBox");
const searchInput = document.getElementById("searchInput");
const productSelect = document.getElementById("productSelect");
function filterProducts() {
const productCards = document.querySelectorAll(".product-card, [data-product-name]");
const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
const selected = productSelect ? productSelect.value.trim().toLowerCase() : "all";
productCards.forEach(function (card) {
const nameAttr = (card.getAttribute("data-product-name") || "").toLowerCase();
const targetText = nameAttr || card.textContent.toLowerCase();
const matchesQuery = !query || targetText.includes(query);
const matchesSelect = selected === "all" || !selected || targetText.includes(selected);
card.style.display = matchesQuery && matchesSelect ? "" : "none";});}
if (searchBtn && searchBox) {
searchBtn.addEventListener("click", function () {
const isOpen = searchBox.classList.toggle("open");
if (isOpen && searchInput) {
searchInput.focus();}});}
if (searchInput) {searchInput.addEventListener("input", filterProducts);}
if (productSelect) {
productSelect.addEventListener("change", function () {
if (searchInput && productSelect.value !== "all") {
searchInput.value = productSelect.value;
} else if (searchInput && productSelect.value === "all") {
searchInput.value = "";}
filterProducts();});}
const BAG_STORAGE_KEY = "amirati-bag";
let bagItems = [];
try {const savedBag = JSON.parse(localStorage.getItem(BAG_STORAGE_KEY) || "null");
bagItems = Array.isArray(savedBag)? savedBag: [{ id: "dune-bag", name: "Dune Top Handle", price: 480, qty: 1 }];} catch (err) {
bagItems = [{ id: "dune-bag", name: "Dune Top Handle", price: 480, qty: 1 }];}
const bagDrawer = document.getElementById("bagDrawer");
const bagOverlay = document.getElementById("bagOverlay");
const openBagBtn = document.getElementById("openBagBtn");
const closeBagBtn = document.getElementById("closeBagBtn");
const bagItemsContainer = document.getElementById("bagItems");
const bagCountEl = document.getElementById("bagCount");
const bagSubtotalEl = document.getElementById("bagSubtotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const checkoutMessage = document.getElementById("checkoutMessage");
function openBag() {
if (bagDrawer) bagDrawer.classList.add("open");
if (bagOverlay) bagOverlay.classList.add("open");}
function closeBag() {
if (bagDrawer) bagDrawer.classList.remove("open");
if (bagOverlay) bagOverlay.classList.remove("open");}
function formatPrice(amount) {
return "$" + Number(amount).toFixed(2);}
function saveBag() {
localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));}
function updateBagUI() {saveBag();
const totalQty = bagItems.reduce(function (sum, item) {return sum + item.qty;}, 0);
const subtotal = bagItems.reduce(function (sum, item) {return sum + item.price * item.qty;}, 0);
if (bagCountEl) bagCountEl.textContent = totalQty;
if (bagSubtotalEl) bagSubtotalEl.textContent = formatPrice(subtotal);
if (!bagItemsContainer) return;
if (bagItems.length === 0) {bagItemsContainer.innerHTML = '<p class="empty-bag">Your bag is currently empty.</p>';return;}
bagItemsContainer.innerHTML = bagItems.map(function (item) {return (
'<div class="bag-item" data-id="' + item.id + '">' +
'<div class="bag-item-info">' +
'<h4>' + item.name + '</h4>' +'<span>' + formatPrice(item.price) + '</span>' +'</div>' +'<div class="qty-controls">' +
'<button type="button" class="qty-btn" data-action="dec" data-id="' + item.id + '" aria-label="Decrease quantity">&minus;</button>' +
'<span class="qty-value">' + item.qty + '</span>' +
'<button type="button" class="qty-btn" data-action="inc" data-id="' + item.id + '" aria-label="Increase quantity">+</button>' +
'</div>' +'</div>');}).join("");}
if (openBagBtn) {openBagBtn.addEventListener("click", function () {
openBag();});}
if (closeBagBtn) closeBagBtn.addEventListener("click", closeBag);
if (bagOverlay) bagOverlay.addEventListener("click", closeBag);
document.addEventListener("click", function (e) {
const sellLink = e.target.closest("[data-sell-link]");
if (sellLink) {
const api = window.AmiratiAPI || {};
const user = typeof api.getCurrentUser === "function" ? api.getCurrentUser() : null;
const token = localStorage.getItem("amirati-token") || "";
const isLoggedIn = Boolean(user && (user.id || user.email || token));
if (!isLoggedIn) {
e.preventDefault();
localStorage.setItem("amirati-redirect-after-login", "sell.html");
window.location.href = "login.html";}
return;}
const qtyBtn = e.target.closest(".qty-btn");
if (qtyBtn) {
const id = qtyBtn.getAttribute("data-id");
const action = qtyBtn.getAttribute("data-action");
const targetItem = bagItems.find(function (item) {
return item.id === id;});
if (targetItem) {
if (action === "inc") {targetItem.qty += 1;} else if (action === "dec") {targetItem.qty -= 1;if (targetItem.qty <= 0) {
bagItems = bagItems.filter(function (item) {
return item.id !== id;});}}
updateBagUI();}
return;}
const addBtn = e.target.closest("[data-add-to-bag]");
if (addBtn) {const id = addBtn.getAttribute("data-id") || addBtn.getAttribute("data-add-to-bag");
const name = addBtn.getAttribute("data-name") || "Amirati Piece";
const price = Number(addBtn.getAttribute("data-price")) || 150;
const existing = bagItems.find(function (item) {return item.id === id;});
if (existing) {existing.qty += 1;}
else {
bagItems.push({ id: id, name: name, price: price, qty: 1 });}
updateBagUI();openBag();}});
if (checkoutBtn) {
checkoutBtn.addEventListener("click", function () {
if (bagItems.length === 0) {
if (checkoutMessage) {checkoutMessage.textContent = "Add an item to your bag before continuing to checkout.";}
return;}
localStorage.setItem("amirati-pending-order", JSON.stringify(bagItems));
window.location.href = "checkout.html";});}
updateBagUI();