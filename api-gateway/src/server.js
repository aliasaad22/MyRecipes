
const express = require("express");

const app = express();
const PORT = 3000;

// JSON-aanvragen kunnen verwerken
app.use(express.json());

// Eerste testroute
app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "MyRecipes API Gateway werkt!",
        status: "OK"
    });
});

// Server starten
app.listen(PORT, () => {
    console.log(`MyRecipes API Gateway draait op http://localhost:${PORT}`);
});
