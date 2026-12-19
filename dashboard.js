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
function getStoredUser() {
const keys = ["currentUser", "user", "amirati_user"];
for (const key of keys) {
const raw = localStorage.getItem(key);
if (!raw) continue;
try {
const parsed = JSON.parse(raw);
if (parsed && typeof parsed === "object") return parsed.user || parsed;} catch (_) {}}
return null;}
function setTodayCalendar() {
const dateEl =document.getElementById("dateRangeText") ||document.querySelector("#dateRangeBtn span:nth-of-type(1)");
if (!dateEl) return;
const now = new Date();
dateEl.textContent = now.toLocaleDateString("en-US", {
month: "short",
day: "numeric",
year: "numeric"});}
function initAdminHeader() {
const currentUser = getStoredUser();
const nameLabel = document.getElementById("adminNameLabel");
const roleLabel = document.getElementById("adminRoleLabel");
if (currentUser) {
if (currentUser.role && String(currentUser.role).toLowerCase() !== "admin") {window.location.href = "home.html";
return;
}if (nameLabel && currentUser.name) nameLabel.textContent = currentUser.name;
if (roleLabel && currentUser.role) roleLabel.textContent = currentUser.role;}
const logoutBtn = document.getElementById("dashLogoutBtn");
if (logoutBtn) {logoutBtn.addEventListener("click", function () {
if (typeof window.logoutUser === "function") {window.logoutUser();}
["token", "accessToken", "amirati_token", "currentUser", "user", "amirati_user"].forEach(
(k) => localStorage.removeItem(k));window.location.href = "login.html";});}}
function initSidebarTabs() {
const panelsGrid = document.querySelector(".panels-grid");
const overviewSection = document.getElementById("overview-section");
const usersSection = document.getElementById("users-section");
const productsSection = document.getElementById("products-section");
const settingsSection = document.getElementById("settings-section");
const tabTriggers = document.querySelectorAll("[data-dash-tab]");
const navLinks = document.querySelectorAll(".side-nav .side-link[data-dash-tab]");
function setTab(tab) {navLinks.forEach((link) => {link.classList.toggle("active", link.dataset.dashTab === tab);});
if (overviewSection) overviewSection.hidden = tab === "settings";
if (panelsGrid) {panelsGrid.hidden = tab === "settings";
panelsGrid.classList.toggle("single-col", tab === "products" || tab === "customers");}
if (usersSection) {
usersSection.hidden = tab === "products" || tab === "settings";}
if (productsSection) {
productsSection.hidden = tab === "customers" || tab === "settings";}
if (settingsSection) {settingsSection.hidden = tab !== "settings";}}
tabTriggers.forEach((el) => {el.addEventListener("click", function (e) {
const tab = el.dataset.dashTab;
if (!tab) return;
e.preventDefault();
setTab(tab);});});
setTab("overview");}
function markCurrentAdminRow() {
const currentUser = getStoredUser();
const tbody = document.querySelector("#users-section tbody");
if (!tbody) return;
const rows = tbody.querySelectorAll("tr");rows.forEach((row) => {
const emailCell = row.cells[1];
const toggleBtn = row.querySelector("button[data-toggle-user]");
const emailText = emailCell ? emailCell.textContent.trim().toLowerCase() : "";
const isSelf =currentUser &&((currentUser.email && emailText === String(currentUser.email).toLowerCase()) ||
(toggleBtn && String(toggleBtn.dataset.userId) === String(currentUser.id)));
if (isSelf) {
const nameCell = row.cells[0];
if (nameCell && !nameCell.querySelector(".admin-tag")) {
const tag = document.createElement("span");
tag.className = "admin-tag";
tag.textContent = "Admin";
nameCell.appendChild(tag);}
if (toggleBtn) {toggleBtn.disabled = true;toggleBtn.classList.add("dash-action-btn");toggleBtn.title = "Cannot ban your own admin account";
}}
if (toggleBtn) {
const isBanAction = toggleBtn.getAttribute("data-toggle-user") === "false";
toggleBtn.classList.add("dash-action-btn", isBanAction ? "btn-ban" : "btn-active");}});}
function initDashboardEnhancements() {
setTodayCalendar();
initAdminHeader();
initSidebarTabs();
markCurrentAdminRow();
const usersTbody = document.querySelector("#users-section tbody");
if (usersTbody) {
const observer = new MutationObserver(() => markCurrentAdminRow());
observer.observe(usersTbody, { childList: true, subtree: true });}}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", initDashboardEnhancements);
} else {
  initDashboardEnhancements();}