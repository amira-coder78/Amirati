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
let orderItems = [];
try {
const pending = JSON.parse(localStorage.getItem("amirati-pending-order") || "null");
const bag = JSON.parse(localStorage.getItem("amirati-bag") || "null");
orderItems = Array.isArray(pending) && pending.length > 0 ? pending : Array.isArray(bag) ? bag : [];
} catch (err) {orderItems = [];}
const summaryItemsEl = document.getElementById("summaryItems");
const summarySubtotalEl = document.getElementById("summarySubtotal");
const summaryShippingEl = document.getElementById("summaryShipping");
const summaryTotalEl = document.getElementById("summaryTotal");
function formatPrice(num) {
return "$" + Number(num).toFixed(2);}
function renderSummary() {
if (!summaryItemsEl) return;
if (orderItems.length === 0) {summaryItemsEl.innerHTML = '<p style="font-size:13px;color:#9c9387;">Your bag is empty.</p>';
if (summarySubtotalEl) summarySubtotalEl.textContent = "$0.00";
if (summaryShippingEl) summaryShippingEl.textContent = "$0.00";
if (summaryTotalEl) summaryTotalEl.textContent = "$0.00";
return;
}
summaryItemsEl.innerHTML = orderItems.map(function (item) {const qty = Number(item.qty || item.quantity || 1);
const price = Number(item.price || 0);
const lineTotal = price * qty;
return (
'<div class="sum-item">' +'<div>' +'<span>' + item.name + '</span>' +
'<small>Qty: ' + qty + ' &times; ' + formatPrice(price) + '</small>' +'</div>' +'<span>' + formatPrice(lineTotal) + '</span>'
+'</div>');}).join("");
const subtotal = orderItems.reduce(function (sum, item) {
const qty = Number(item.qty || item.quantity || 1);
const price = Number(item.price || 0);
return sum + price * qty;}, 0);
const shipping = subtotal >= 250 || subtotal === 0 ? 0 : 20;
const total = subtotal + shipping;
if (summarySubtotalEl) summarySubtotalEl.textContent = formatPrice(subtotal);
if (summaryShippingEl) summaryShippingEl.textContent = shipping === 0 ? "Complimentary" : formatPrice(shipping);
if (summaryTotalEl) summaryTotalEl.textContent = formatPrice(total);}
const phoneInput = document.getElementById("customerPhone");
const PHONE_REGEX = /^\+20 \d{3} \d{3} \d{4}$/;
if (phoneInput) {phoneInput.addEventListener("input", function () {
let digits = phoneInput.value.replace(/\D/g, "");
if (digits.startsWith("20")) {
digits = digits.slice(2);}
digits = digits.slice(0, 10);
let formatted = "+20";
if (digits.length > 0) formatted += " " + digits.slice(0, 3);
if (digits.length > 3) formatted += " " + digits.slice(3, 6);
if (digits.length > 6) formatted += " " + digits.slice(6, 10);
phoneInput.value = formatted;});
phoneInput.addEventListener("focus", function () {
if (!phoneInput.value.trim()) {
phoneInput.value = "+20 ";}});}
const cardNumberInput = document.getElementById("cardNumber");
const cardExpiryInput = document.getElementById("cardExpiry");
const cardCvvInput = document.getElementById("cardCvv");
if (cardNumberInput) {cardNumberInput.addEventListener("input", function () {
const digits = cardNumberInput.value.replace(/\D/g, "").slice(0, 16);
const parts = digits.match(/.{1,4}/g);
cardNumberInput.value = parts ? parts.join(" ") : "";});}
if (cardExpiryInput) {cardExpiryInput.addEventListener("input", function () {
const digits = cardExpiryInput.value.replace(/\D/g, "").slice(0, 4);
if (digits.length > 2) {
cardExpiryInput.value = digits.slice(0, 2) + "/" + digits.slice(2);} else {
cardExpiryInput.value = digits;}});}
if (cardCvvInput) {cardCvvInput.addEventListener("input", function () {
cardCvvInput.value = cardCvvInput.value.replace(/\D/g, "").slice(0, 4);});}
const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
const cashOptionBox = document.getElementById("cashOptionBox");
const visaOptionBox = document.getElementById("visaOptionBox");
const visaFields = document.getElementById("visaFields");
paymentRadios.forEach(function (radio) {radio.addEventListener("change", function () {
const isVisa = radio.value === "Visa";
if (cashOptionBox) cashOptionBox.classList.toggle("selected", !isVisa);
if (visaOptionBox) visaOptionBox.classList.toggle("selected", isVisa);
if (visaFields) visaFields.classList.toggle("show", isVisa);});});
const checkoutForm = document.getElementById("checkoutForm");
const formError = document.getElementById("formError");
if (checkoutForm) {
checkoutForm.addEventListener("submit", async function (e) {e.preventDefault();
if (formError) formError.textContent = "";
const api = window.AmiratiAPI || {};
const currentUser = typeof api.getCurrentUser === "function" ? api.getCurrentUser() : null;
if (!currentUser || !currentUser.id) {
localStorage.setItem("amirati-pending-order", JSON.stringify(orderItems));
window.location.href = "login.html";
return;}
if (orderItems.length === 0) {
if (formError) formError.textContent = "Your bag is empty. Please add items before placing an order.";
return;}
const customerPhone = phoneInput ? phoneInput.value.trim() : "";
if (!PHONE_REGEX.test(customerPhone)) {
if (formError) formError.textContent = "Phone number must match +20 100 000 0000.";
if (phoneInput) phoneInput.focus();
return;}
const selectedMethod = document.querySelector('input[name="paymentMethod"]:checked');
const paymentMethod = selectedMethod ? selectedMethod.value : "Cash";
if (paymentMethod === "Visa") {
const cardName = document.getElementById("cardName").value.trim();
const cardNumberDigits = cardNumberInput ? cardNumberInput.value.replace(/\D/g, "") : "";
const cardExpiry = cardExpiryInput ? cardExpiryInput.value.trim() : "";
const cardCvvDigits = cardCvvInput ? cardCvvInput.value.replace(/\D/g, "") : "";
if (!cardName || cardNumberDigits.length < 13 || !/^\d{2}\/\d{2}$/.test(cardExpiry) || cardCvvDigits.length < 3) {
if (formError) formError.textContent = "Please enter valid Visa card details.";
return;}}
const subtotal = orderItems.reduce(function (sum, item) {
return sum + Number(item.price || 0) * Number(item.qty || item.quantity || 1);}, 0);
const shipping = subtotal >= 250 || subtotal === 0 ? 0 : 20;
const totalAmount = subtotal + shipping;
const confirmed = window.confirm(
"Mock Payment Confirmation\nMethod: " + paymentMethod + "\nTotal Amount: " + formatPrice(totalAmount) + "\nProceed with placing this order?");
if (!confirmed) return;
const userId = currentUser.id;
const submitBtn = checkoutForm.querySelector('button[type="submit"]');
if (submitBtn) submitBtn.disabled = true;
try {
let productsById = {};
if (typeof api.getAllProducts === "function") {
const allProducts = await api.getAllProducts().catch(function () { return []; });
if (Array.isArray(allProducts)) {
allProducts.forEach(function (p) { productsById[String(p.id)] = p; });}}
for (const item of orderItems) {
const qty = Number(item.qty || item.quantity || 1);
const price = Number(item.price || 0);
const prodId = item.id || item.productId;
const prod = prodId ? productsById[String(prodId)] : null;
if (prod && typeof prod.stock === "number" && prod.stock < qty) {
throw new Error("Insufficient stock for " + (prod.title || item.name || "product") + ".");}
if (typeof api.createOrder === "function") {
await api.createOrder({
productId: prodId,
userId: userId,
quantity: qty,
totalAmount: Number((price * qty).toFixed(2))});}
if (prodId && typeof api.updateProduct === "function") {
const nextStock = prod && typeof prod.stock === "number" ? Math.max(0, prod.stock - qty) : null;
if (nextStock !== null) {
await api.updateProduct(prodId, { stock: nextStock });}}}
localStorage.removeItem("amirati-pending-order");
localStorage.setItem("amirati-bag", JSON.stringify([]));
window.location.href = "orders.html";} catch (err) {
if (formError) formError.textContent = err.message || "Could not complete checkout.";
} finally {
if (submitBtn) submitBtn.disabled = false;}});}
renderSummary();