
const express = require("express");

const app = express();
require("dotenv").config();

const apiKeyMiddleware = require("./middleware/apiKeyMiddleware");
const PORT = 3002;

app.use(express.json());
app.use("/api/export", apiKeyMiddleware);
// Health-check voor Recipe Export Service
app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "MyRecipes Recipe Export Service werkt!",
        status: "OK"
    });
});

// Server starten
app.listen(PORT, () => {
    console.log(`Recipe Export Service draait op http://localhost:${PORT}`);
});
