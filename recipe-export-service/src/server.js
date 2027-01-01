
const express = require("express");
require("dotenv").config();

const app = express();
const apiKeyMiddleware = require("./middleware/apiKeyMiddleware");

const PORT = process.env.PORT || 3002;

app.use(express.json());

// Health-check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "MyRecipes Recipe Export Service werkt!",
        status: "OK"
    });
});

// API Key-beveiliging
app.use("/api/export", apiKeyMiddleware);

// Recepten exporteren
app.post("/api/export", (req, res) => {
    const { recipes } = req.body;

    if (!Array.isArray(recipes)) {
        return res.status(400).json({
            message: "De recepten moeten als een array worden aangeleverd."
        });
    }

    res.status(200).json({
        message: "Recepten succesvol geëxporteerd!",
        exportedAt: new Date().toISOString(),
        count: recipes.length,
        recipes
    });
});

// Server starten wanneer dit bestand rechtstreeks wordt uitgevoerd
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Recipe Export Service draait op http://localhost:${PORT}`);
    });
}

module.exports = app;
