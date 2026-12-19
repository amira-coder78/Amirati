(function () {
const savedTheme = localStorage.getItem("amirati-theme") || "dark";
document.documentElement.setAttribute("data-theme", savedTheme);
const api = window.AmiratiAPI || {};
const user = typeof api.getCurrentUser === "function" ? api.getCurrentUser() : null;
if (!user || !user.id) {
localStorage.setItem("amirati-redirect-after-login", "sell.html");
window.location.href = "login.html";
return;}
if (typeof api.syncAuthUI === "function") {
api.syncAuthUI();}
const form = document.getElementById("createProductForm");
const createMsg = document.getElementById("createMsg");
const tbody = document.getElementById("myProductsBody");
const ordersBox = document.getElementById("productOrdersBox");
const ordersBoxTitle = document.getElementById("ordersBoxTitle");
const ordersList = document.getElementById("productOrdersList");
let myProducts = [];
function escapeHtml(value) {
return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");}
function setMessage(text, isError) {
if (!createMsg) return;
createMsg.className = isError ? "status-msg err" : "status-msg";
createMsg.textContent = text;}
async function loadMyProducts() {
if (!tbody) return;
try {
const all = await api.getAllProducts();
myProducts = (Array.isArray(all) ? all : []).filter(function (p) {
return String(p.sellerId) === String(user.id);});
if (!myProducts.length) {
tbody.innerHTML = '<tr><td colspan="5">No pieces listed yet.</td></tr>';
return;}
tbody.innerHTML = myProducts.map(function (p) {
const approved = Boolean(p.isApproved);
const title = escapeHtml(p.title || p.name || "Untitled");
const safeId = escapeHtml(p.id);
const imgSrc = p.image || "Home images/handbag.png";
const safeImg = typeof imgSrc === "string" && (imgSrc.startsWith("data:image/") || imgSrc.startsWith("http://") || imgSrc.startsWith("https://") || imgSrc.startsWith("Home images/")) ? escapeHtml(imgSrc) : "Home images/handbag.png";
return ("<tr>" + '<td><div class="prod-cell"><img class="thumb" src="' + safeImg + '" alt="' + title + '" /><span>' + title + "</span></div></td>" + '<td><span class="badge ' + (approved ? "ok" : "warn") + '">' + (approved ? "Approved" : "Pending") + "</span></td>" + '<td><input type="number" step="0.01" min="0" class="edit-input" value="' + Number(p.price || 0) + '" data-price-input="' + safeId + '" /></td>' + '<td><input type="number" step="1" min="0" class="edit-input" value="' + Number(p.stock || 0) + '" data-stock-input="' + safeId + '" /></td>' + '<td class="actions-cell">' + '<button type="button" data-save-prod="' + safeId + '">Save</button>' + '<button type="button" data-view-orders="' + safeId + '">Orders</button>' + "</td>" + "</tr>");}).join("");} catch (err) {
tbody.innerHTML = '<tr><td colspan="5" class="err">' + escapeHtml(err.message || "Failed to load pieces.") + "</td></tr>";}}
if (form) {
form.addEventListener("submit", async function (e) {
e.preventDefault();
setMessage("Uploading...", false);
try {
const fileInput = document.getElementById("prodImage");
const file = fileInput && fileInput.files ? fileInput.files[0] : null;
if (!file) {
throw new Error("Please select an image.");}
const imageBase64 = await api.fileToBase64(file);
await api.createProduct({
title: document.getElementById("prodTitle").value.trim(),
category: document.getElementById("prodCategory").value,
price: Number(document.getElementById("prodPrice").value),
stock: Number(document.getElementById("prodStock").value),
description: document.getElementById("prodDesc").value.trim(),
image: imageBase64,});
form.reset();
setMessage("Submitted! Waiting for admin approval");
await loadMyProducts();} catch (err) {
setMessage(err.message || "Could not create piece.", true);}});}
if (tbody) {
tbody.addEventListener("click", async function (e) {
const saveBtn = e.target.closest("[data-save-prod]");
if (saveBtn) {
const id = saveBtn.dataset.saveProd;
const priceEl = tbody.querySelector('[data-price-input="' + CSS.escape(id) + '"]');
const stockEl = tbody.querySelector('[data-stock-input="' + CSS.escape(id) + '"]');
if (!priceEl || !stockEl) return;
saveBtn.disabled = true;
try {
await api.updateProduct(id, {
price: Number(priceEl.value),
stock: Number(stockEl.value),});
setMessage("Piece updated.", false);
await loadMyProducts();} catch (err) {
setMessage(err.message || "Update failed.", true);
saveBtn.disabled = false;}
return;}
const ordersBtn = e.target.closest("[data-view-orders]");
if (ordersBtn) {
const id = ordersBtn.dataset.viewOrders;
const prod = myProducts.find(function (p) {
return String(p.id) === String(id);});
if (ordersBox) ordersBox.style.display = "block";
if (ordersBoxTitle) ordersBoxTitle.textContent = "Orders for: " + (prod ? prod.title || prod.name : "#" + id);
if (ordersList) ordersList.textContent = "Loading orders...";
try {
const orders = await api.getOrdersByProduct(id);
if (!Array.isArray(orders) || !orders.length) {
if (ordersList) ordersList.textContent = "No orders placed for this piece yet.";
return;}
if (ordersList) {
ordersList.innerHTML = orders.map(function (o) {
return ('<div class="order-row">Order #' + escapeHtml(o.id) + " &mdash; Buyer ID: " + escapeHtml(o.userId) + " &mdash; Qty: " + Number(o.quantity || 0) + " &mdash; Total: $" + Number(o.totalAmount || 0).toFixed(2) + "</div>");}).join("");}} catch (err) {
if (ordersList) ordersList.innerHTML = '<span class="err">' + escapeHtml(err.message || "Could not load orders.") + "</span>";}}});}
loadMyProducts();})();