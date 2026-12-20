const express = require("express");
const prisma = require("./data/prisma");
const ingredientsRouter = require("./api/ingredients");
const { connectRabbitMQ } = require("./events/rabbitmq");

const app = express();
const PORT = 3001;

app.use(express.json());

// Ingredients routes
app.use("/api/ingredients", ingredientsRouter);

// Health-check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "MyRecipes Ingredients Service werkt!",
        status: "OK"
    });
});

// Database connectietest
app.get("/api/ingredients/test-db", async (req, res) => {
    try {
        const ingredients = await prisma.ingredient.findMany();

        res.status(200).json({
            message: "Ingredients database is succesvol verbonden!",
            count: ingredients.length,
            ingredients
        });
    } catch (error) {
        console.error("Databasefout:", error);

        res.status(500).json({
            message: "Databaseverbinding mislukt."
        });
    }
});

async function startServer() {
    try {
        await connectRabbitMQ();

        app.listen(PORT, () => {
            console.log(`Ingredients Service draait op http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Ingredients Service kon niet starten:", error.message);
        process.exit(1);
    }
}

startServer();