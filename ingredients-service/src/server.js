const express = require("express");

const app = express();
const PORT = 3001;

app.use(express.json());

app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "MyRecipes Ingredients Service werkt!",
        status: "OK"
    });
});

app.listen(PORT, () => {
    console.log(`Ingredients Service draait op http://localhost:${PORT}`);
});