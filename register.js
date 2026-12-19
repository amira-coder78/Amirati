const root = document.documentElement;
const savedTheme = localStorage.getItem("amirati-theme") || "dark";
root.setAttribute("data-theme", savedTheme);
const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {
themeToggle.addEventListener("click", function () {
const current = root.getAttribute("data-theme");
const next = current === "dark" ? "light" : "dark";
root.setAttribute("data-theme", next);
localStorage.setItem("amirati-theme", next); });}
const togglePass = document.getElementById("togglePass");
const passwordInput = document.getElementById("password");
if (togglePass && passwordInput) {
togglePass.addEventListener("click", function () {
passwordInput.type = passwordInput.type === "password" ? "text" : "password";});}
const toggleConfirmPass = document.getElementById("toggleConfirmPass");
const confirmPasswordInput = document.getElementById("confirmPassword");
if (toggleConfirmPass && confirmPasswordInput) {
toggleConfirmPass.addEventListener("click", function () {
confirmPasswordInput.type = confirmPasswordInput.type === "password" ? "text" : "password";});}