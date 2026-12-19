
require("dotenv").config();

const express = require("express");
const prisma = require("./data/prisma");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Health-check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "MyRecipes API Gateway werkt!",
        status: "OK"
    });
});

// Alle categorieën ophalen
app.get("/api/categories", async (req, res) => {
    try {
        const categories = await prisma.category.findMany();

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

        // Controleren of de naam geldig is
        if (typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({
                message: "De categorienaam is verplicht."
            });
        }

        // Categorie opslaan in MySQL
        const category = await prisma.category.create({
            data: {
                name: name.trim()
            }
        });

        return res.status(201).json(category);

    } catch (error) {
        // Dubbele categorienaam voorkomen
        if (
            error.code === "P2002" ||
            error.message?.includes("Unique constraint failed")
        ) {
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

        await prisma.category.delete({
            where: { id }
        });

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

        // ID controleren
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Ongeldig categorie-ID."
            });
        }

        // Naam controleren
        if (typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({
                message: "De categorienaam is verplicht."
            });
        }

        // Controleren of de categorie bestaat
        const existingCategory = await prisma.category.findUnique({
            where: { id }
        });

        if (!existingCategory) {
            return res.status(404).json({
                message: "Categorie niet gevonden."
            });
        }

        // Categorie aanpassen
        const updatedCategory = await prisma.category.update({
            where: { id },
            data: {
                name: name.trim()
            }
        });

        return res.status(200).json(updatedCategory);

    } catch (error) {
        // Dubbele categorienaam voorkomen
        if (
            error.code === "P2002" ||
            error.message?.includes("Unique constraint failed")
        ) {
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

// Alle recepten ophalen
app.get("/api/recipes", async (req, res) => {
    try {
        const recipes = await prisma.recipe.findMany({
            include: {
                category: true
            }
        });

        return res.status(200).json(recipes);

    } catch (error) {
        console.error("Fout bij ophalen recepten:", error);

        return res.status(500).json({
            message: "Er is een fout opgetreden bij het ophalen van recepten."
        });
    }
});

// Server starten
app.listen(PORT, () => {
    console.log(`MyRecipes API Gateway draait op http://localhost:${PORT}`);
});
