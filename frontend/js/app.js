
// Elementen ophalen
const registerSection = document.getElementById("register-section");
const loginSection = document.getElementById("login-section");

const showLoginButton = document.getElementById("show-login");
const showRegisterButton = document.getElementById("show-register");

// Loginformulier tonen
showLoginButton.addEventListener("click", () => {
    registerSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
});

// Registratieformulier tonen
showRegisterButton.addEventListener("click", () => {
    loginSection.classList.add("hidden");
    registerSection.classList.remove("hidden");
});

// Formulieren voorlopig niet echt versturen
document.getElementById("register-form").addEventListener("submit", (event) => {
    event.preventDefault();
});

document.getElementById("login-form").addEventListener("submit", (event) => {
    event.preventDefault();
});
