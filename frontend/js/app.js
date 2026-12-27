
// Elementen ophalen
const registerSection = document.getElementById("register-section");
const loginSection = document.getElementById("login-section");

const showLoginButton = document.getElementById("show-login");
const showRegisterButton = document.getElementById("show-register");

const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");
const message = document.getElementById("message");

// Loginformulier tonen
showLoginButton.addEventListener("click", () => {
    registerSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
    message.classList.add("hidden");
});

// Registratieformulier tonen
showRegisterButton.addEventListener("click", () => {
    loginSection.classList.add("hidden");
    registerSection.classList.remove("hidden");
    message.classList.add("hidden");
});

// Bericht tonen
function showMessage(text, success) {
    message.textContent = text;
    message.classList.remove("hidden");

    message.classList.toggle("success", success);
    message.classList.toggle("error", !success);
}

// Registratie koppelen aan de API
registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    try {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.message || "Registratie mislukt.", false);
            return;
        }

        showMessage("Je account is succesvol aangemaakt! Je kunt nu inloggen.", true);

        registerForm.reset();

        registerSection.classList.add("hidden");
        loginSection.classList.remove("hidden");

    } catch (error) {
        console.error("Registratiefout:", error);
        showMessage("Er is een probleem met de verbinding. Probeer opnieuw.", false);
    }
});

// Login voorlopig nog niet gekoppeld
loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
});
