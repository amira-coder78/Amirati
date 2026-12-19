const root = document.documentElement;
const savedTheme = localStorage.getItem("amirati-theme") || "dark";
root.setAttribute("data-theme", savedTheme);
const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {themeToggle.addEventListener("click", function () {
const current = root.getAttribute("data-theme");
const next = current === "dark" ? "light" : "dark";root.setAttribute("data-theme", next);
localStorage.setItem("amirati-theme", next);});}
const orderSearch = document.getElementById("orderSearch");
const statusFilter = document.getElementById("statusFilter");
const showingText = document.getElementById("showingText");
const rows = document.querySelectorAll("#ordersBody tr");
function filterOrders() {
const searchVal = (orderSearch ? orderSearch.value : "").trim().toLowerCase();
const statusVal = statusFilter ? statusFilter.value : "all";
let visibleCount = 0;rows.forEach(function (row) {
const orderText = row.children[0].textContent.toLowerCase();
const statusText = row.children[4].textContent.trim();
const matchesSearch = orderText.includes(searchVal);
const matchesStatus = statusVal === "all" || statusText.includes(statusVal);
if (matchesSearch && matchesStatus) {
row.style.display = ""; visibleCount++;} 
else {
row.style.display = "none";}});
if (showingText) {showingText.textContent = "Showing " + visibleCount + " of " + rows.length + " orders";}}
if (orderSearch) {orderSearch.addEventListener("input", filterOrders);}
if (statusFilter) {statusFilter.addEventListener("change", filterOrders);}