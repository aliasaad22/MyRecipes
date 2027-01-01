require("dotenv").config();
const authMiddleware = require("./middleware/authMiddleware");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { connectRabbitMQ } = require("./events/rabbitmq");

const express = require("express");
const prisma = require("./data/prisma");
const path = require("path");
const { rateLimit } = require("express-rate-limit");
const categoryService = require("./business/categoryService");
const recipeService = require("./business/recipeService");

const app = express();
const PORT = 3000;
const INGREDIENTS_SERVICE_URL =
    process.env.INGREDIENTS_SERVICE_URL || "http://localhost:3001";

const RECIPE_EXPORT_SERVICE_URL =
    process.env.RECIPE_EXPORT_SERVICE_URL || "http://localhost:3002";
// Middleware
app.use(express.json());

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        message: "Te veel aanvragen. Probeer het later opnieuw."
    }
});

app.use("/api", apiLimiter);

app.use(express.static("/frontend"));
// Ingredients Service - alle ingrediënten ophalen
app.get("/api/ingredients", async (req, res) => {
    try {
        const response = await fetch(
            `${INGREDIENTS_SERVICE_URL}/api/ingredients`
        );

        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        console.error("Fout bij ophalen ingrediënten via API Gateway:", error);

        return res.status(503).json({
            message: "Ingredients Service is momenteel niet beschikbaar."
        });
    }
});

// Ingredients Service - nieuw ingrediënt toevoegen
app.post("/api/ingredients", async (req, res) => {
    try {
        const response = await fetch(
            `${INGREDIENTS_SERVICE_URL}/api/ingredients`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(req.body)
            }
        );

        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        console.error("Fout bij toevoegen ingrediënt via API Gateway:", error);

        return res.status(503).json({
            message: "Ingredients Service is momenteel niet beschikbaar."
        });
    }
});
// Ingredients Service - ingrediënt aanpassen
app.put("/api/ingredients/:id", async (req, res) => {
    try {
        const response = await fetch(
            `${INGREDIENTS_SERVICE_URL}/api/ingredients/${req.params.id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(req.body)
            }
        );

        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        console.error("Fout bij aanpassen ingrediënt via API Gateway:", error);

        return res.status(503).json({
            message: "Ingredients Service is momenteel niet beschikbaar."
        });
    }
});
// Recepten exporteren via Recipe Export Service
app.post("/api/export", authMiddleware, async (req, res) => {
    try {
        if (!Array.isArray(req.body.recipes)) {
            return res.status(400).json({
                message: "De recepten moeten als een array worden aangeleverd."
            });
        }

        if (!process.env.RECIPE_EXPORT_API_KEY) {
            return res.status(500).json({
                message: "De exportservice is niet correct geconfigureerd."
            });
        }

        const response = await fetch(
            `${RECIPE_EXPORT_SERVICE_URL}/api/export`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-API-Key": process.env.RECIPE_EXPORT_API_KEY
                },
                body: JSON.stringify(req.body)
            }
        );

        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        console.error("Fout bij exporteren van recepten:", error);

        return res.status(503).json({
            message: "Recipe Export Service is momenteel niet beschikbaar."
        });
    }
});
// Health-check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "MyRecipes API Gateway werkt!",
        status: "OK"
    });
});
// Beveiligde profielendpoint
app.get("/api/auth/profile", authMiddleware, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: {
                id: true,
                name: true,
                email: true
            }
        });

        if (!user) {
            return res.status(404).json({
                message: "Gebruiker niet gevonden."
            });
        }

        return res.status(200).json({
            message: "Je bent succesvol ingelogd.",
            user: user
        });

    } catch (error) {
        console.error("Fout bij ophalen gebruikersprofiel:", error);

        return res.status(500).json({
            message: "Er is een fout opgetreden bij het ophalen van je profiel."
        });
    }
});
app.get("/api/categories", async (req, res) => {
    try {
        const categories = await categoryService.getAllCategories();

        return res.status(200).json(categories);
    } catch (error) {
        console.error("Fout bij ophalen categorieën:", error);

        return res.status(500).json({
            message: "Er is een fout opgetreden bij het ophalen van categorieën."
        });
    }
});

// Nieuwe categorie toevoegen
app.post("/api/categories", async (req, res) => {
    try {
        const { name } = req.body;

        if (typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({
                message: "De categorienaam is verplicht."
            });
        }

        const category = await prisma.category.create({
            data: { name: name.trim() }
        });

        return res.status(201).json(category);
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Deze categorie bestaat al."
            });
        }

        console.error("Fout bij toevoegen categorie:", error);
        return res.status(500).json({
            message: "Er is een fout opgetreden bij het toevoegen van de categorie."
        });
    }
});

// Categorie verwijderen
app.delete("/api/categories/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Ongeldig categorie-ID."
            });
        }

        const category = await prisma.category.findUnique({
            where: { id }
        });

        if (!category) {
            return res.status(404).json({
                message: "Categorie niet gevonden."
            });
        }

        await prisma.category.delete({ where: { id } });

        return res.status(200).json({
            message: "Categorie succesvol verwijderd."
        });
    } catch (error) {
        console.error("Fout bij verwijderen categorie:", error);
        return res.status(500).json({
            message: "Er is een fout opgetreden bij het verwijderen van de categorie."
        });
    }
});

// Categorie aanpassen
app.put("/api/categories/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Ongeldig categorie-ID."
            });
        }

        if (typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({
                message: "De categorienaam is verplicht."
            });
        }

        const existingCategory = await prisma.category.findUnique({
            where: { id }
        });

        if (!existingCategory) {
            return res.status(404).json({
                message: "Categorie niet gevonden."
            });
        }

        const updatedCategory = await prisma.category.update({
            where: { id },
            data: { name: name.trim() }
        });

        return res.status(200).json(updatedCategory);
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Deze categorie bestaat al."
            });
        }

        console.error("Fout bij aanpassen categorie:", error);
        return res.status(500).json({
            message: "Er is een fout opgetreden bij het aanpassen van de categorie."
        });
    }
});

// Nieuw recept toevoegen (alleen voor ingelogde gebruikers)
app.post("/api/recipes", authMiddleware, async (req, res) => {
    try {
        const { title, description, categoryId } = req.body;

        // Gegevens controleren
        if (
            typeof title !== "string" ||
            title.trim() === "" ||
            !Number.isInteger(categoryId) ||
            categoryId <= 0
        ) {
            return res.status(400).json({
                message: "Een geldige titel en categorie zijn verplicht."
            });
        }

        // Controleren of de categorie bestaat
        const category = await prisma.category.findUnique({
            where: { id: categoryId }
        });

        if (!category) {
            return res.status(404).json({
                message: "Categorie niet gevonden."
            });
        }

        // Recept opslaan
        const recipe = await prisma.recipe.create({
            data: {
                title: title.trim(),
                description: typeof description === "string"
                    ? description.trim()
                    : null,
                userId: req.userId,
                categoryId: categoryId
            },
            include: {
                category: true
            }
        });

        return res.status(201).json({
            message: "Recept succesvol toegevoegd.",
            recipe: recipe
        });

    } catch (error) {
        console.error("Fout bij toevoegen recept:", error);

        return res.status(500).json({
            message: "Er is een fout opgetreden bij het toevoegen van het recept."
        });
    }
});
// Bestaand recept aanpassen (alleen door de eigenaar)
app.put("/api/recipes/:id", authMiddleware, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { title, description, categoryId } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Ongeldig recept-ID."
            });
        }

        if (
            typeof title !== "string" ||
            title.trim() === "" ||
            !Number.isInteger(categoryId) ||
            categoryId <= 0
        ) {
            return res.status(400).json({
                message: "Een geldige titel en categorie zijn verplicht."
            });
        }

        const recipe = await prisma.recipe.findUnique({
            where: { id: id }
        });

        if (!recipe) {
            return res.status(404).json({
                message: "Recept niet gevonden."
            });
        }

        if (recipe.userId !== req.userId) {
            return res.status(403).json({
                message: "Je mag alleen je eigen recepten aanpassen."
            });
        }

        const category = await prisma.category.findUnique({
            where: { id: categoryId }
        });

        if (!category) {
            return res.status(404).json({
                message: "Categorie niet gevonden."
            });
        }

        const updatedRecipe = await prisma.recipe.update({
            where: { id: id },
            data: {
                title: title.trim(),
                description: typeof description === "string"
                    ? description.trim()
                    : null,
                categoryId: categoryId
            },
            include: {
                category: true
            }
        });

        return res.status(200).json({
            message: "Recept succesvol aangepast.",
            recipe: updatedRecipe
        });

    } catch (error) {
        console.error("Fout bij aanpassen recept:", error);

        return res.status(500).json({
            message: "Er is een fout opgetreden bij het aanpassen van het recept."
        });
    }
});
// Favorieten ophalen (alleen voor ingelogde gebruikers)
app.get("/api/favorites", authMiddleware, async (req, res) => {
    try {
        const favorites = await prisma.favorite.findMany({
            where: {
                userId: req.userId
            },
            include: {
                recipe: {
                    include: {
                        category: true
                    }
                }
            }
        });

        return res.status(200).json(favorites);

    } catch (error) {
        console.error("Fout bij ophalen favorieten:", error);

        return res.status(500).json({
            message: "Er is een fout opgetreden bij het ophalen van favorieten."
        });
    }
});
// Favoriet verwijderen
app.delete("/api/favorites/:recipeId", authMiddleware, async (req, res) => {
    try {
        const recipeId = Number(req.params.recipeId);

        if (!Number.isInteger(recipeId) || recipeId <= 0) {
            return res.status(400).json({
                message: "Ongeldig recept-ID."
            });
        }

        const favorite = await prisma.favorite.findUnique({
            where: {
                userId_recipeId: {
                    userId: req.userId,
                    recipeId: recipeId
                }
            }
        });

        if (!favorite) {
            return res.status(404).json({
                message: "Favoriet niet gevonden."
            });
        }

        await prisma.favorite.delete({
            where: {
                userId_recipeId: {
                    userId: req.userId,
                    recipeId: recipeId
                }
            }
        });

        return res.status(200).json({
            message: "Favoriet succesvol verwijderd."
        });

    } catch (error) {
        console.error("Fout bij verwijderen favoriet:", error);

        return res.status(500).json({
            message: "Er is een fout opgetreden bij het verwijderen van de favoriet."
        });
    }
});
// Favoriet toevoegen
app.post("/api/favorites/:recipeId", authMiddleware, async (req, res) => {
    try {
        const recipeId = Number(req.params.recipeId);

        if (!Number.isInteger(recipeId) || recipeId <= 0) {
            return res.status(400).json({
                message: "Ongeldig recept-ID."
            });
        }

        const recipe = await prisma.recipe.findUnique({
            where: { id: recipeId }
        });

        if (!recipe) {
            return res.status(404).json({
                message: "Recept niet gevonden."
            });
        }

        const favorite = await prisma.favorite.create({
            data: {
                userId: req.userId,
                recipeId: recipeId
            }
        });

        return res.status(201).json({
            message: "Recept toegevoegd aan favorieten.",
            favorite
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Dit recept staat al in je favorieten."
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Er is iets misgegaan."
        });
    }
});
// Recept verwijderen (alleen door de eigenaar)
app.delete("/api/recipes/:id", authMiddleware, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Ongeldig recept-ID."
            });
        }

        const recipe = await prisma.recipe.findUnique({
            where: { id: id }
        });

        if (!recipe) {
            return res.status(404).json({
                message: "Recept niet gevonden."
            });
        }

        if (recipe.userId !== req.userId) {
            return res.status(403).json({
                message: "Je mag alleen je eigen recepten verwijderen."
            });
        }

        await prisma.recipe.delete({
            where: { id: id }
        });

        return res.status(200).json({
            message: "Recept succesvol verwijderd."
        });

    } catch (error) {
        console.error("Fout bij verwijderen recept:", error);

        return res.status(500).json({
            message: "Er is een fout opgetreden bij het verwijderen van het recept."
        });
    }
});
// Eén recept ophalen
app.get("/api/recipes/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Ongeldig recept-ID."
            });
        }

        const recipe = await prisma.recipe.findUnique({
            where: { id: id },
            include: {
                category: true
            }
        });

        if (!recipe) {
            return res.status(404).json({
                message: "Recept niet gevonden."
            });
        }

        return res.status(200).json(recipe);

    } catch (error) {
        console.error("Fout bij ophalen recept:", error);

        return res.status(500).json({
            message: "Er is een fout opgetreden bij het ophalen van het recept."
        });
    }
});
// Alle recepten ophalen
app.get("/api/recipes", async (req, res) => {
    try {
        const recipes = await recipeService.getAllRecipes();

        return res.status(200).json(recipes);
    } catch (error) {
        console.error("Fout bij ophalen recepten:", error);

        return res.status(500).json({
            message: "Er is een fout opgetreden bij het ophalen van recepten."
        });
    }
});

// Gebruiker registreren
app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            name.trim() === "" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            password.length < 8
        ) {
            return res.status(400).json({
                message: "Vul een geldige naam en e-mailadres in. Het wachtwoord moet minstens 8 tekens bevatten."
            });
        }

        const existingUser = await prisma.user.findUnique({
            where: { email: email.trim().toLowerCase() }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Dit e-mailadres is al geregistreerd."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password: hashedPassword
            }
        });

        return res.status(201).json({
            message: "Gebruiker succesvol geregistreerd.",
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error("Fout bij registreren:", error);
        return res.status(500).json({
            message: "Er is een fout opgetreden bij het registreren."
        });
    }
});

// Gebruiker inloggen
app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            email.trim() === "" ||
            password === ""
        ) {
            return res.status(400).json({
                message: "Vul je e-mailadres en wachtwoord in."
            });
        }

        const user = await prisma.user.findUnique({
            where: { email: email.trim().toLowerCase() }
        });

        if (!user) {
            return res.status(401).json({
                message: "Ongeldig e-mailadres of wachtwoord."
            });
        }

        const passwordIsValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordIsValid) {
            return res.status(401).json({
                message: "Ongeldig e-mailadres of wachtwoord."
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET ontbreekt in de omgevingsvariabelen.");
            return res.status(500).json({
                message: "De server is niet correct geconfigureerd."
            });
        }

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            message: "Succesvol ingelogd.",
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error("Fout bij inloggen:", error);
        return res.status(500).json({
            message: "Er is een fout opgetreden bij het inloggen."
        });
    }
});
// Ingredients Service - ingrediënt verwijderen
app.delete("/api/ingredients/:id", async (req, res) => {
    try {
        const response = await fetch(
            `${INGREDIENTS_SERVICE_URL}/api/ingredients/${req.params.id}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        console.error("Fout bij verwijderen ingrediënt via API Gateway:", error);

        return res.status(503).json({
            message: "Ingredients Service is momenteel niet beschikbaar."
        });
    }
});

// Server starten
async function startServer() {
    try {
        await connectRabbitMQ();

        app.listen(PORT, () => {
            console.log(`MyRecipes API Gateway draait op http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("API Gateway kon niet starten:", error.message);
        process.exit(1);
    }
}

// Server automatisch starten wanneer dit bestand rechtstreeks wordt uitgevoerd
if (require.main === module) {
    startServer();
}

// Express-app beschikbaar maken voor integration tests
module.exports = app;