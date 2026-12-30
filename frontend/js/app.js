
// Elementen ophalen
const registerSection = document.getElementById("register-section");
const loginSection = document.getElementById("login-section");

const authSection = document.getElementById("auth-section");
const dashboardSection = document.getElementById("dashboard-section");

const showLoginButton = document.getElementById("show-login");
const showRegisterButton = document.getElementById("show-register");

const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");

const message = document.getElementById("message");
const logoutButton = document.getElementById("logout-button");
const welcomeMessage = document.getElementById("welcome-message");

// Bericht tonen
function showMessage(text, success) {
    message.textContent = text;
    message.classList.remove("hidden");

    message.classList.toggle("success", success);
    message.classList.toggle("error", !success);
}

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

        registerForm.reset();

        registerSection.classList.add("hidden");
        loginSection.classList.remove("hidden");

        showMessage("Je account is succesvol aangemaakt! Je kunt nu inloggen.", true);

    } catch (error) {
        console.error("Registratiefout:", error);
        showMessage("Er is een probleem met de verbinding. Probeer opnieuw.", false);
    }
});

// Login koppelen aan de API
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.message || "Inloggen mislukt.", false);
            return;
        }

        // JWT-token bewaren
        localStorage.setItem("token", data.token);

        // Gebruiker tonen als ingelogd
        authSection.classList.add("hidden");
        dashboardSection.classList.remove("hidden");
        logoutButton.classList.remove("hidden");

        welcomeMessage.textContent = `Welkom, ${data.user.name}!`;

        loginForm.reset();
        message.classList.add("hidden");

    } catch (error) {
        console.error("Loginfout:", error);
        showMessage("Er is een probleem met de verbinding. Probeer opnieuw.", false);
    }
});

// Uitloggen
logoutButton.addEventListener("click", () => {
    localStorage.removeItem("token");

    dashboardSection.classList.add("hidden");
    authSection.classList.remove("hidden");
    logoutButton.classList.add("hidden");

    loginSection.classList.remove("hidden");
    registerSection.classList.add("hidden");

    showMessage("Je bent uitgelogd.", true);
});