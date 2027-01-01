// Elementen ophalen
const registerSection = document.getElementById("register-section");
const loginSection = document.getElementById("login-section");

const authSection = document.getElementById("auth-section");
const dashboardSection = document.getElementById("dashboard-section");

const showLoginButton = document.getElementById("show-login");
const showRegisterButton = document.getElementById("show-register");

const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");
const recipeForm = document.getElementById("recipe-form");
const categorySelect = document.getElementById("recipe-category");

const message = document.getElementById("message");
const logoutButton = document.getElementById("logout-button");
const welcomeMessage = document.getElementById("welcome-message");

const recipesList = document.getElementById("recipes-list");
const favoritesList = document.getElementById("favorites-list");
const refreshRecipesButton = document.getElementById("refresh-recipes");
const exportButton = document.getElementById("export-button");
const exportResult = document.getElementById("export-result");

// Ingrediënten
const ingredientForm = document.getElementById("ingredient-form");
const ingredientNameInput = document.getElementById("ingredient-name");
const ingredientUnitInput = document.getElementById("ingredient-unit");
const ingredientsList = document.getElementById("ingredients-list");
const refreshIngredientsButton = document.getElementById("refresh-ingredients");

// ID van de ingelogde gebruiker
let currentUserId = null;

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
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.message || "Registratie mislukt.", false);
            return;
        }

        // Gegevens overnemen naar het loginformulier
        document.getElementById("login-email").value = email;
        document.getElementById("login-password").value = password;

        // Registratieformulier leegmaken
        registerForm.reset();

        // Automatisch inloggen
        loginForm.requestSubmit();

    } catch (error) {
        console.error("Registratiefout:", error);
        showMessage(
            "Er is een probleem met de verbinding. Probeer opnieuw.",
            false
        );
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
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.message || "Inloggen mislukt.", false);
            return;
        }

        localStorage.setItem("token", data.token);
        currentUserId = data.user.id;

        authSection.classList.add("hidden");
        dashboardSection.classList.remove("hidden");
        logoutButton.classList.remove("hidden");

        welcomeMessage.textContent = `Welkom, ${data.user.name}!`;

        loginForm.reset();
        message.classList.add("hidden");

        // Categorieën, recepten, favorieten en ingrediënten ophalen
        loadCategories();
        loadRecipes();
        loadFavorites();
        loadIngredients();

    } catch (error) {
        console.error("Loginfout:", error);
        showMessage(
            "Er is een probleem met de verbinding. Probeer opnieuw.",
            false
        );
    }
});

// Categorieën ophalen
async function loadCategories() {
    categorySelect.innerHTML =
        '<option value="">Categorieën laden...</option>';

    try {
        const response = await fetch("/api/categories");

        if (!response.ok) {
            throw new Error("Categorieën konden niet worden opgehaald.");
        }

        const categories = await response.json();

        categorySelect.innerHTML =
            '<option value="">Selecteer een categorie</option>';

        if (categories.length === 0) {
            categorySelect.innerHTML =
                '<option value="">Geen categorieën beschikbaar</option>';
            return;
        }

        categories.forEach((category) => {
            const option = document.createElement("option");

            option.value = category.id;
            option.textContent = category.name;

            categorySelect.appendChild(option);
        });

    } catch (error) {
        console.error("Fout bij ophalen categorieën:", error);

        categorySelect.innerHTML =
            '<option value="">Categorieën konden niet worden geladen</option>';
    }
}

// Alle ingrediënten ophalen
// Alle ingrediënten ophalen
async function loadIngredients() {
    ingredientsList.textContent = "Ingrediënten worden geladen...";

    const token = localStorage.getItem("token");

    try {
        const response = await fetch("/api/ingredients", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Ingrediënten konden niet worden opgehaald."
            );
        }

        ingredientsList.innerHTML = "";

        if (data.length === 0) {
            ingredientsList.textContent =
                "Er zijn nog geen ingrediënten beschikbaar.";
            return;
        }

        data.forEach((ingredient) => {
            const ingredientCard = document.createElement("article");
            ingredientCard.classList.add("recipe-card");

            const name = document.createElement("h3");
            name.textContent = ingredient.name;

            const unit = document.createElement("p");
            unit.textContent = `Eenheid: ${ingredient.unit}`;

            ingredientCard.appendChild(name);
            ingredientCard.appendChild(unit);

            // Knop om ingrediënt te bewerken
            const editButton = document.createElement("button");
            editButton.textContent = "Ingrediënt bewerken";

            editButton.addEventListener("click", async () => {
                const newName = prompt(
                    "Nieuwe naam:",
                    ingredient.name
                );

                if (newName === null) {
                    return;
                }

                const newUnit = prompt(
                    "Nieuwe eenheid:",
                    ingredient.unit
                );

                if (newUnit === null) {
                    return;
                }

                try {
                    const updateResponse = await fetch(
                        `/api/ingredients/${ingredient.id}`,
                        {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                name: newName.trim(),
                                unit: newUnit.trim()
                            })
                        }
                    );

                    const updateData = await updateResponse.json();

                    if (!updateResponse.ok) {
                        showMessage(
                            updateData.message || "Ingrediënt bewerken mislukt.",
                            false
                        );
                        return;
                    }

                    await loadIngredients();

                    showMessage("Ingrediënt succesvol bijgewerkt!", true);

                } catch (error) {
                    console.error("Fout bij bewerken ingrediënt:", error);

                    showMessage(
                        "Er is een probleem bij het bewerken van het ingrediënt.",
                        false
                    );
                }
            });

            ingredientCard.appendChild(editButton);
            // Knop om ingrediënt te verwijderen
const deleteButton = document.createElement("button");
deleteButton.textContent = "Ingrediënt verwijderen";

deleteButton.addEventListener("click", async () => {
    const confirmed = confirm(
        `Weet je zeker dat je ${ingredient.name} wilt verwijderen?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `/api/ingredients/${ingredient.id}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            showMessage(
                data.message || "Ingrediënt verwijderen mislukt.",
                false
            );
            return;
        }

        await loadIngredients();

        showMessage("Ingrediënt succesvol verwijderd!", true);

    } catch (error) {
        console.error("Fout bij verwijderen ingrediënt:", error);

        showMessage(
            "Er is een probleem bij het verwijderen van het ingrediënt.",
            false
        );
    }
});

ingredientCard.appendChild(deleteButton);

            ingredientsList.appendChild(ingredientCard);
        });

    } catch (error) {
        console.error("Fout bij ophalen ingrediënten:", error);

        ingredientsList.textContent =
            "Er is een probleem bij het ophalen van de ingrediënten.";
    }
}

// Ingrediëntenlijst handmatig vernieuwen
refreshIngredientsButton.addEventListener("click", () => {
    loadIngredients();
});

// Nieuw ingrediënt toevoegen
ingredientForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = ingredientNameInput.value.trim();
    const unit = ingredientUnitInput.value.trim();
    const token = localStorage.getItem("token");

    if (!token) {
        showMessage("Je moet eerst inloggen.", false);
        return;
    }

    try {
        const response = await fetch("/api/ingredients", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                name,
                unit
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(
                data.message || "Ingrediënt toevoegen mislukt.",
                false
            );
            return;
        }

        ingredientForm.reset();

        await loadIngredients();

        showMessage("Ingrediënt succesvol toegevoegd!", true);

    } catch (error) {
        console.error("Fout bij toevoegen ingrediënt:", error);

        showMessage(
            "Er is een probleem bij het toevoegen van het ingrediënt.",
            false
        );
    }
});

// Alle recepten ophalen
async function loadRecipes() {
    recipesList.textContent = "Recepten worden geladen...";

    try {
        const response = await fetch("/api/recipes");

        if (!response.ok) {
            throw new Error("Recepten konden niet worden opgehaald.");
        }

        const recipes = await response.json();

        recipesList.innerHTML = "";

        if (recipes.length === 0) {
            recipesList.textContent =
                "Er zijn nog geen recepten beschikbaar.";
            return;
        }

        recipes.forEach((recipe) => {
            const recipeCard = document.createElement("article");
            recipeCard.classList.add("recipe-card");

            const title = document.createElement("h3");
            title.textContent = recipe.title;

            const description = document.createElement("p");
            description.textContent =
                recipe.description || "Geen beschrijving beschikbaar.";

            const category = document.createElement("p");
            category.textContent =
                `Categorie: ${recipe.category?.name || "Onbekend"}`;

            recipeCard.appendChild(title);
            recipeCard.appendChild(description);
            recipeCard.appendChild(category);

            // Knop om recept aan favorieten toe te voegen
            const favoriteButton = document.createElement("button");
            favoriteButton.textContent = "Toevoegen aan favorieten";

            favoriteButton.addEventListener("click", async () => {
                const token = localStorage.getItem("token");

                try {
                    const response = await fetch(`/api/favorites/${recipe.id}`, {
                        method: "POST",
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    });

                    const data = await response.json();

                    if (!response.ok) {
                        showMessage(
                            data.message || "Toevoegen aan favorieten mislukt.",
                            false
                        );
                        return;
                    }

                    await loadFavorites();

                    showMessage("Recept toegevoegd aan je favorieten!", true);

                } catch (error) {
                    console.error("Fout bij toevoegen favoriet:", error);

                    showMessage(
                        "Er is een probleem bij het toevoegen van je favoriet.",
                        false
                    );
                }
            });

            recipeCard.appendChild(favoriteButton);

            // Alleen de eigenaar mag het recept bewerken
            if (recipe.userId === currentUserId) {
                const editButton = document.createElement("button");
                editButton.textContent = "Recept bewerken";

                editButton.addEventListener("click", () => {
                    // Bewerkingformulier maken
                    const editForm = document.createElement("form");
                    editForm.classList.add("edit-recipe-form");

                    // Titel invoeren
                    const titleInput = document.createElement("input");
                    titleInput.type = "text";
                    titleInput.value = recipe.title;
                    titleInput.required = true;
                    titleInput.placeholder = "Titel van het recept";

                    // Beschrijving invoeren
                    const descriptionInput = document.createElement("textarea");
                    descriptionInput.value = recipe.description || "";
                    descriptionInput.placeholder = "Beschrijving van het recept";

                    // Categorie selecteren
                    const editCategorySelect = document.createElement("select");
                    editCategorySelect.required = true;

                    Array.from(categorySelect.options).forEach((option) => {
                        if (option.value) {
                            const newOption = document.createElement("option");
                            newOption.value = option.value;
                            newOption.textContent = option.textContent;

                            if (Number(option.value) === recipe.categoryId) {
                                newOption.selected = true;
                            }

                            editCategorySelect.appendChild(newOption);
                        }
                    });

                    // Opslaan-knop
                    const saveButton = document.createElement("button");
                    saveButton.type = "submit";
                    saveButton.textContent = "Wijzigingen opslaan";

                    // Annuleren-knop
                    const cancelButton = document.createElement("button");
                    cancelButton.type = "button";
                    cancelButton.textContent = "Annuleren";

                    cancelButton.addEventListener("click", () => {
                        editForm.remove();
                        editButton.classList.remove("hidden");
                    });

                    editForm.appendChild(titleInput);
                    editForm.appendChild(descriptionInput);
                    editForm.appendChild(editCategorySelect);
                    editForm.appendChild(saveButton);
                    editForm.appendChild(cancelButton);

                    recipeCard.appendChild(editForm);
                    editButton.classList.add("hidden");

                    // Wijzigingen opslaan via de API
                    editForm.addEventListener("submit", async (event) => {
                        event.preventDefault();

                        const token = localStorage.getItem("token");

                        try {
                            const response = await fetch(`/api/recipes/${recipe.id}`, {
                                method: "PUT",
                                headers: {
                                    "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                },
                                body: JSON.stringify({
                                    title: titleInput.value.trim(),
                                    description: descriptionInput.value.trim(),
                                    categoryId: Number(editCategorySelect.value)
                                })
                            });

                            const data = await response.json();

                            if (!response.ok) {
                                showMessage(
                                    data.message || "Recept bewerken mislukt.",
                                    false
                                );
                                return;
                            }

                            await loadRecipes();
                            await loadFavorites();

                            showMessage("Recept succesvol bijgewerkt!", true);

                        } catch (error) {
                            console.error("Fout bij bewerken recept:", error);

                            showMessage(
                                "Er is een probleem bij het bewerken van het recept.",
                                false
                            );
                        }
                    });
                });

                recipeCard.appendChild(editButton);
            }

            // Alleen de eigenaar mag het recept verwijderen
            if (recipe.userId === currentUserId) {
                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Recept verwijderen";

                deleteButton.addEventListener("click", async () => {
                    const confirmed = confirm(
                        "Weet je zeker dat je dit recept wilt verwijderen?"
                    );

                    if (!confirmed) {
                        return;
                    }

                    const token = localStorage.getItem("token");

                    try {
                        const response = await fetch(`/api/recipes/${recipe.id}`, {
                            method: "DELETE",
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        });

                        const data = await response.json();

                        if (!response.ok) {
                            showMessage(
                                data.message || "Recept verwijderen mislukt.",
                                false
                            );
                            return;
                        }

                        await loadRecipes();
                        await loadFavorites();

                        showMessage("Recept succesvol verwijderd!", true);

                    } catch (error) {
                        console.error("Fout bij verwijderen recept:", error);

                        showMessage(
                            "Er is een probleem bij het verwijderen van het recept.",
                            false
                        );
                    }
                });

                recipeCard.appendChild(deleteButton);
            }

            recipesList.appendChild(recipeCard);
        });

    } catch (error) {
        console.error("Fout bij ophalen recepten:", error);

        recipesList.textContent =
            "Er is een probleem bij het ophalen van de recepten.";
    }
}

// Favoriete recepten ophalen
async function loadFavorites() {
    favoritesList.textContent = "Favorieten worden geladen...";

    const token = localStorage.getItem("token");

    try {
        const response = await fetch("/api/favorites", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Favorieten konden niet worden opgehaald.");
        }

        const favorites = await response.json();

        favoritesList.innerHTML = "";

        if (favorites.length === 0) {
            favoritesList.textContent =
                "Je hebt nog geen favoriete recepten.";
            return;
        }

        favorites.forEach((favorite) => {
            const recipe = favorite.recipe;

            const recipeCard = document.createElement("article");
            recipeCard.classList.add("recipe-card");

            const title = document.createElement("h3");
            title.textContent = recipe.title;

            const description = document.createElement("p");
            description.textContent =
                recipe.description || "Geen beschrijving beschikbaar.";

            const category = document.createElement("p");
            category.textContent =
                `Categorie: ${recipe.category?.name || "Onbekend"}`;

            recipeCard.appendChild(title);
            recipeCard.appendChild(description);
            recipeCard.appendChild(category);

            // Knop om favoriet te verwijderen
            const removeButton = document.createElement("button");
            removeButton.textContent = "Verwijderen uit favorieten";

            removeButton.addEventListener("click", async () => {
                const token = localStorage.getItem("token");

                try {
                    const response = await fetch(`/api/favorites/${recipe.id}`, {
                        method: "DELETE",
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    });

                    const data = await response.json();

                    if (!response.ok) {
                        showMessage(
                            data.message || "Verwijderen uit favorieten mislukt.",
                            false
                        );
                        return;
                    }

                    await loadFavorites();

                    showMessage("Recept verwijderd uit je favorieten!", true);

                } catch (error) {
                    console.error("Fout bij verwijderen favoriet:", error);

                    showMessage(
                        "Er is een probleem bij het verwijderen van je favoriet.",
                        false
                    );
                }
            });

            recipeCard.appendChild(removeButton);
            favoritesList.appendChild(recipeCard);
        });

    } catch (error) {
        console.error("Fout bij ophalen favorieten:", error);

        favoritesList.textContent =
            "Er is een probleem bij het ophalen van de favorieten.";
    }
}

// Nieuw recept toevoegen
recipeForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = document.getElementById("recipe-title").value.trim();
    const description =
        document.getElementById("recipe-description").value.trim();
    const categoryId = Number(categorySelect.value);

    const token = localStorage.getItem("token");

    if (!token) {
        showMessage("Je moet eerst inloggen.", false);
        return;
    }

    try {
        const response = await fetch("/api/recipes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                title,
                description,
                categoryId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.message || "Recept toevoegen mislukt.", false);
            return;
        }

        // Formulier leegmaken
        recipeForm.reset();

        // Receptenlijst automatisch vernieuwen
        await loadRecipes();

        showMessage("Recept succesvol toegevoegd!", true);

    } catch (error) {
        console.error("Fout bij toevoegen recept:", error);

        showMessage(
            "Er is een probleem met de verbinding. Probeer opnieuw.",
            false
        );
    }
});

// Recepten exporteren via de Recipe Export Service
exportButton.addEventListener("click", async () => {
    const token = localStorage.getItem("token");

    if (!token) {
        exportResult.textContent = "Je moet eerst inloggen.";
        exportResult.classList.remove("hidden");
        return;
    }

    exportButton.disabled = true;
    exportButton.textContent = "Bezig met exporteren...";

    exportResult.textContent = "Je recepten worden geëxporteerd...";
    exportResult.classList.remove("hidden");

    try {
        // Alle recepten ophalen
        const recipesResponse = await fetch("/api/recipes");

        if (!recipesResponse.ok) {
            throw new Error("Recepten konden niet worden opgehaald.");
        }

        const allRecipes = await recipesResponse.json();

        // Alleen de recepten van de ingelogde gebruiker selecteren
        const myRecipes = allRecipes.filter(
            recipe => recipe.userId === currentUserId
        );

        if (myRecipes.length === 0) {
            exportResult.textContent =
                "Je hebt nog geen eigen recepten om te exporteren.";
            return;
        }

        // Recepten naar de exportservice sturen
        const response = await fetch("/api/export", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                recipes: myRecipes
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Het exporteren is mislukt."
            );
        }

        // Resultaat tonen
        exportResult.textContent = JSON.stringify(data, null, 2);

    } catch (error) {
        console.error("Fout bij exporteren:", error);

        exportResult.textContent =
            error.message || "Er is een probleem bij het exporteren.";

    } finally {
        exportButton.disabled = false;
        exportButton.textContent = "Recepten exporteren";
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

    recipesList.textContent = "Log in om recepten te bekijken.";
    ingredientsList.textContent = "Log in om ingrediënten te bekijken.";

    showMessage("Je bent uitgelogd.", true);
});

// Inlogsessie herstellen wanneer de pagina opnieuw wordt geladen
async function restoreSession() {
    const token = localStorage.getItem("token");

    // Geen opgeslagen token? Dan blijft het loginformulier zichtbaar.
    if (!token) {
        return;
    }

    try {
        const response = await fetch("/api/auth/profile", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        // Token ongeldig of gebruiker niet gevonden.
        if (!response.ok) {
            localStorage.removeItem("token");
            return;
        }

        // Gebruikersgegevens herstellen.
        currentUserId = data.user.id;

        // Dashboard opnieuw tonen.
        authSection.classList.add("hidden");
        dashboardSection.classList.remove("hidden");
        logoutButton.classList.remove("hidden");

        welcomeMessage.textContent = `Welkom, ${data.user.name}!`;

        // Categorieën, recepten, favorieten en ingrediënten opnieuw laden.
        await loadCategories();
        await loadRecipes();
        await loadFavorites();
        await loadIngredients();

    } catch (error) {
        console.error("Fout bij herstellen van de inlogsessie:", error);
    }
}

// Sessie controleren bij het openen van de pagina.
restoreSession();