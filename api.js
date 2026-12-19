const API_URL = "http://localhost:3000";
function getAuthToken() {
return localStorage.getItem("amirati-token") || "";}
function getCurrentUser() {
try {
return JSON.parse(localStorage.getItem("amirati-user") || "null");} catch (e) {
return null;}}
function buildHeaders(includeAuth) {
const headers = { "Content-Type": "application/json" };
const token = getAuthToken();
if (includeAuth && token) {
headers.Authorization = "Bearer " + token;}
return headers;}
async function request(path, options) {
const res = await fetch(API_URL + path, options);
const data = await res.json().catch(function () { return null; });
if (!res.ok) {
const msg = (data && (data.message || data.error)) || ("Request failed (" + res.status + ")");
throw new Error(msg);}
return data;}
async function registerUser(payload) {
const body = {
name: payload.name,
email: payload.email,
password: payload.password,
role: "user",
isActive: true};
const data = await request("/register", {
method: "POST",
headers: buildHeaders(false),
body: JSON.stringify(body)});
if (data && data.accessToken) {
localStorage.setItem("amirati-token", data.accessToken);
localStorage.setItem("amirati-user", JSON.stringify(data.user || {}));}
return data;}
async function loginUser(email, password) {
const data = await request("/login", {
method: "POST",
headers: buildHeaders(false),
body: JSON.stringify({ email: email, password: password })});
if (data && data.accessToken) {
localStorage.setItem("amirati-token", data.accessToken);
localStorage.setItem("amirati-user", JSON.stringify(data.user || {}));}
return data;}
function logoutUser(redirectTo) {
localStorage.removeItem("amirati-token");
localStorage.removeItem("amirati-user");
sessionStorage.removeItem("amirati-token");
sessionStorage.removeItem("amirati-user");
if (typeof syncAuthUI === "function") {
syncAuthUI();}
if (redirectTo) {
window.location.href = redirectTo;}}
function syncAuthUI() {
const user = getCurrentUser();
const isLoggedIn = Boolean(user && (user.id || user.email || getAuthToken()));
document.querySelectorAll("#logout-btn, [data-logout], #loggedInBox").forEach(function (el) {
el.style.display = isLoggedIn ? "" : "none";});
const loginForm = document.getElementById("loginForm");
if (loginForm && document.getElementById("loggedInBox")) {
loginForm.style.display = isLoggedIn ? "none" : "";}
document.querySelectorAll("[data-login-only]").forEach(function (el) {
el.style.display = isLoggedIn ? "none" : "";});
document.querySelectorAll("[data-auth-only]").forEach(function (el) {
el.style.display = isLoggedIn ? "" : "none";});
document.querySelectorAll("[data-user-name]").forEach(function (el) {
el.textContent = (user && user.name) || "";});}
function getApprovedProducts(query, category, sortPrice) {
const params = new URLSearchParams();
params.set("isApproved", "true");
if (query) params.set("q", query);
if (category && category !== "all") params.set("category", category);
if (sortPrice) {
params.set("_sort", "price");
params.set("_order", sortPrice);}
return request("/products?" + params.toString());}
function getAllProducts() {
return request("/products");}
function createProduct(product) {
const user = getCurrentUser();
const body = {
title: product.title,
description: product.description,
category: product.category,
image: product.image,
sellerId: user ? user.id : product.sellerId || 1,
price: Number(product.price),
stock: Number(product.stock),
isApproved: false};
return request("/products", {
method: "POST",
headers: buildHeaders(true),
body: JSON.stringify(body)});}
function updateProduct(id, patchData) {
return request("/products/" + encodeURIComponent(id), {
method: "PATCH",
headers: buildHeaders(true),
body: JSON.stringify(patchData)});}
function deleteProduct(id) {
return request("/products/" + encodeURIComponent(id), {
method: "DELETE",
headers: buildHeaders(true)});}
function createOrder(order) {
const body = {
productId: order.productId,
userId: order.userId,
quantity: Number(order.quantity),
totalAmount: Number(order.totalAmount)};
return request("/orders", {
method: "POST",
headers: buildHeaders(true),
body: JSON.stringify(body)});}
function getOrdersByUser(userId) {
return request("/orders?userId=" + encodeURIComponent(userId));}
function getOrdersByProduct(productId) {
return request("/orders?productId=" + encodeURIComponent(productId));}
function getAllOrders() {
return request("/orders");}
function getUsers() {
return request("/users", { headers: buildHeaders(true) });}
function setUserActive(userId, isActive) {
return request("/users/" + encodeURIComponent(userId), {
method: "PATCH",
headers: buildHeaders(true),
body: JSON.stringify({ isActive: isActive === true })});}
function fileToBase64(file) {
return new Promise(function (resolve, reject) {
const reader = new FileReader();
reader.onload = function () { resolve(reader.result); };
reader.onerror = function (err) { reject(err); };
reader.readAsDataURL(file);});}
window.AmiratiAPI = {
getCurrentUser: getCurrentUser,
registerUser: registerUser,
loginUser: loginUser,
logoutUser: logoutUser,
syncAuthUI: syncAuthUI,
getApprovedProducts: getApprovedProducts,
getAllProducts: getAllProducts,
createProduct: createProduct,
updateProduct: updateProduct,
deleteProduct: deleteProduct,
createOrder: createOrder,
getOrdersByUser: getOrdersByUser,
getOrdersByProduct: getOrdersByProduct,
getAllOrders: getAllOrders,
getUsers: getUsers,
setUserActive: setUserActive,
fileToBase64: fileToBase64};
document.addEventListener("DOMContentLoaded", function () {
syncAuthUI();
document.addEventListener("click", function (e) {
const logoutBtn = e.target.closest("#logout-btn, [data-logout]");
if (!logoutBtn) return;
e.preventDefault();
const redirect = logoutBtn.dataset.redirect || "login.html";
logoutUser(redirect);});
const productsGrid = document.getElementById("productsGrid") || document.querySelector(".products-grid");
const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const sortSelect = document.getElementById("sortSelect");
if (productsGrid) {
async function loadHomeProducts() {
try {
const q = searchInput ? searchInput.value.trim() : "";
const cat = categorySelect ? categorySelect.value : "all";
const sort = sortSelect ? sortSelect.value : "";
const list = await getApprovedProducts(q, cat, sort);
if (!Array.isArray(list) || list.length === 0) {
productsGrid.innerHTML = '<p style="opacity:.7">No approved products found.</p>';
return;}
productsGrid.innerHTML = list.map(function (p) {
const title = p.title || p.name || "Untitled";
return (
'<article class="product-card" data-product-name="' + title + '">' +
'<img src="' + (p.image || "Home images/handbag.png") + '" alt="' + title + '" />' +
'<div class="product-body">' +
'<h3>' + title + '</h3>' +
'<p class="product-price">$' + Number(p.price).toFixed(2) + '</p>' +
'<button type="button" class="add-btn" data-add-to-bag="' + p.id + '" data-id="' + p.id + '" data-name="' + title + '" data-price="' + p.price + '">Add to bag</button>' +
'</div>' +
'</article>');}).join("");} catch (err) {
console.warn("Home API fallback:", err.message);}}
loadHomeProducts();
if (searchInput) searchInput.addEventListener("input", loadHomeProducts);
if (categorySelect) categorySelect.addEventListener("change", loadHomeProducts);
if (sortSelect) sortSelect.addEventListener("change", loadHomeProducts);}
const loginForm = document.getElementById("loginForm");
if (loginForm) {
const errorMsg = document.getElementById("errorMsg");
loginForm.addEventListener("submit", async function (e) {
e.preventDefault();
if (errorMsg) errorMsg.textContent = "";
const email = document.getElementById("email").value.trim();
const password = document.getElementById("password").value;
try {
const res = await loginUser(email, password);
const user = (res && res.user) || getCurrentUser();
if (user && user.isActive === false) {
logoutUser();
if (errorMsg) errorMsg.textContent = "This account is suspended.";
return;}
window.location.href = (user && user.role === "admin") ? "dashboard.html" : "home.html";} catch (err) {
if (errorMsg) errorMsg.textContent = err.message || "Invalid email or password.";}});}
const registerForm = document.getElementById("registerForm");
if (registerForm) {
const errorMsg = document.getElementById("errorMsg");
registerForm.addEventListener("submit", async function (e) {
e.preventDefault();
if (errorMsg) errorMsg.textContent = "";
const name = document.getElementById("fullName").value.trim();
const email = document.getElementById("email").value.trim();
const password = document.getElementById("password").value;
const confirmPassword = document.getElementById("confirmPassword").value;
if (password !== confirmPassword) {
if (errorMsg) errorMsg.textContent = "Passwords do not match.";
return;}
try {
await registerUser({ name: name, email: email, password: password });
window.location.href = "home.html";} catch (err) {
if (errorMsg) errorMsg.textContent = err.message || "Could not create account.";}});}
const ordersBody = document.getElementById("ordersBody");
if (ordersBody) {
const orderSearch = document.getElementById("orderSearch");
const statusFilter = document.getElementById("statusFilter");
const totalOrdersNum = document.getElementById("totalOrdersNum");
const onWayNum = document.getElementById("onWayNum");
const deliveredNum = document.getElementById("deliveredNum");
const showingText = document.getElementById("showingText");
let cachedOrders = [];
let productsMap = {};
function renderOrders() {
const q = orderSearch ? orderSearch.value.trim().toLowerCase() : "";
const st = statusFilter ? statusFilter.value : "all";
const filtered = cachedOrders.filter(function (o) {
const orderCode = ("#am-" + o.id).toLowerCase();
const status = o.status || "Processing";
const matchQ = !q || orderCode.includes(q) || String(o.id).includes(q);
const matchSt = st === "all" || status.toLowerCase() === st.toLowerCase();
return matchQ && matchSt;});
if (totalOrdersNum) totalOrdersNum.textContent = String(cachedOrders.length);
if (onWayNum) {
const onWay = cachedOrders.filter(function (o) {
const s = (o.status || "Processing").toLowerCase();
return s === "in transit" || s === "processing";}).length;
onWayNum.textContent = String(onWay);}
if (deliveredNum) {
const deliv = cachedOrders.filter(function (o) {
return (o.status || "").toLowerCase() === "delivered";}).length;
deliveredNum.textContent = String(deliv);}
if (showingText) {
showingText.textContent = "Showing " + (filtered.length ? "1-" + filtered.length : "0") + " of " + cachedOrders.length + " orders";}
if (!filtered.length) {
ordersBody.innerHTML = '<tr><td colspan="6" style="opacity:.7">No orders found.</td></tr>';
return;}
ordersBody.innerHTML = filtered.map(function (o) {
const prod = productsMap[String(o.productId)];
const itemName = prod ? (prod.title || prod.name) : ("Product #" + o.productId);
const qtyText = Number(o.quantity) > 1 ? (" &middot; " + o.quantity + " units") : "";
const status = o.status || "Processing";
const statusClass = status.toLowerCase() === "delivered" ? "delivered" : (status.toLowerCase() === "in transit" ? "transit" : "processing");
return (
'<tr>' +
'<td class="order-id">#AM-' + o.id + '</td>' +
'<td>' + (o.date || "Dec 2026") + '</td>' +
'<td>' + itemName + qtyText + '</td>' +
'<td>$' + Number(o.totalAmount || 0).toFixed(2) + '</td>' +
'<td><span class="status ' + statusClass + '">&bull; ' + status + '</span></td>' +
'<td><a href="home.html#selected-pieces" class="view-link">Reorder &rsaquo;</a></td>' +
'</tr>');}).join("");}
async function loadOrdersPage() {
try {
const user = getCurrentUser();
const [orders, products] = await Promise.all([
user && user.id ? getOrdersByUser(user.id) : getAllOrders(),
getAllProducts().catch(function () { return []; })]);
products.forEach(function (p) { productsMap[String(p.id)] = p; });
if (Array.isArray(orders) && orders.length) {
cachedOrders = orders;
renderOrders();}} catch (err) {
console.warn("Orders API fallback:", err.message);}}
if (orderSearch) orderSearch.addEventListener("input", renderOrders);
if (statusFilter) statusFilter.addEventListener("change", renderOrders);
loadOrdersPage();}
const usersBody = document.querySelector("#users-section tbody");
const productsBody = document.querySelector("#products-section tbody");
if (usersBody || productsBody) {
async function loadDashboard() {
try {
const [users, products, orders] = await Promise.all([
getUsers().catch(function () { return []; }),
getAllProducts().catch(function () { return []; }),
getAllOrders().catch(function () { return []; })]);
const kpiVals = document.querySelectorAll(".kpi-grid .kpi-value");
if (kpiVals.length >= 4) {
const totalSales = orders.reduce(function (s, o) { return s + Number(o.totalAmount || 0); }, 0);
kpiVals[0].textContent = "$" + totalSales.toLocaleString();
kpiVals[1].textContent = String(orders.length);
kpiVals[2].textContent = String(users.length);
kpiVals[3].textContent = String(products.filter(function (p) { return p.isApproved; }).length);}
const currentUser = getCurrentUser();
if (usersBody && Array.isArray(users) && users.length) {
usersBody.innerHTML = users.map(function (u) {
const count = orders.filter(function (o) { return String(o.userId) === String(u.id); }).length;
const active = u.isActive !== false;
const isSelf = Boolean(currentUser && currentUser.id != null && currentUser.role === "admin" && String(currentUser.id) === String(u.id) && String(currentUser.email || "").toLowerCase() === String(u.email || "").toLowerCase());
const adminBadge = u.role === "admin" ? '<span class="admin-tag">Admin</span>' : "";
const btnClass = active ? "dash-action-btn btn-ban" : "dash-action-btn btn-active";
const btnLabel = active ? "Ban" : "Active";
return (
'<tr>' +
'<td>' + (u.name || "User") + adminBadge + '</td>' +
'<td class="muted-col">' + (u.email || "") + '</td>' +
'<td>' + count + '</td>' +
'<td><button type="button" data-toggle-user="' + u.id + '" data-active="' + active + '" data-user-id="' + u.id + '" class="' + btnClass + '"' + (isSelf ? ' disabled title="Cannot ban your own admin account"' : '') + '>' + btnLabel + '</button></td>' +
'</tr>');}).join("");}
if (productsBody && Array.isArray(products) && products.length) {
productsBody.innerHTML = products.map(function (p) {
const title = p.title || p.name || "Product";
return (
'<tr>' +
'<td><div class="prod-cell"><img src="' + (p.image || "Home images/handbag.png") + '" alt="' + title + '" class="prod-thumb" /><span>' + title + '</span></div></td>' +
'<td class="muted-col">' + (p.isApproved ? "Approved" : "Pending") + '</td>' +
'<td>$' + Number(p.price || 0) + '</td>' +
'<td>' + Number(p.stock || 0) + ' <button type="button" class="dash-action-btn" data-approve-prod="' + p.id + '" data-approved="' + Boolean(p.isApproved) + '">' + (p.isApproved ? "Unapprove" : "Approve") + '</button> <button type="button" class="dash-action-btn" data-del-prod="' + p.id + '">Delete</button></td>' +
'</tr>');}).join("");}} catch (err) {
console.warn("Dashboard API fallback:", err.message);}}
let isUpdatingDashboard = false;
document.addEventListener("click", async function (e) {
if (isUpdatingDashboard) return;
const userBtn = e.target.closest("[data-toggle-user]");
if (userBtn) {
if (userBtn.disabled) return;
const currentUser = getCurrentUser();
if (currentUser && currentUser.id != null && currentUser.role === "admin" && String(currentUser.id) === String(userBtn.dataset.toggleUser)) return;
const nextActive = userBtn.dataset.active !== "true";
isUpdatingDashboard = true;
try {
userBtn.disabled = true;
await setUserActive(userBtn.dataset.toggleUser, nextActive);
await loadDashboard();} catch (err) {
console.error("Toggle user error:", err);
alert(err.message || "Failed to update user status");
userBtn.disabled = false;} finally {
isUpdatingDashboard = false;}
return;}
const appBtn = e.target.closest("[data-approve-prod]");
if (appBtn) {
isUpdatingDashboard = true;
try {
appBtn.disabled = true;
await updateProduct(appBtn.dataset.approveProd, { isApproved: appBtn.dataset.approved !== "true" });
await loadDashboard();} catch (err) {
console.error("Approve product error:", err);
appBtn.disabled = false;} finally {
isUpdatingDashboard = false;}
return;}
const delBtn = e.target.closest("[data-del-prod]");
if (delBtn) {
isUpdatingDashboard = true;
try {
delBtn.disabled = true;
await deleteProduct(delBtn.dataset.delProd);
await loadDashboard();} catch (err) {
console.error("Delete product error:", err);
delBtn.disabled = false;} finally {
isUpdatingDashboard = false;}}});
loadDashboard();}});