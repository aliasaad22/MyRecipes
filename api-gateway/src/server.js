
require("dotenv").config();

const express = require("express");
const prisma = require("./data/prisma");

const app = express();
const PORT = 3000;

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

        res.status(200).json(categories);
    } catch (error) {
        console.error("Fout bij ophalen categorieën:", error);

        res.status(500).json({
            message: "Er is een fout opgetreden bij het ophalen van categorieën."
        });
    }
});

// Server starten
app.listen(PORT, () => {
    console.log(`MyRecipes API Gateway draait op http://localhost:${PORT}`);
});
