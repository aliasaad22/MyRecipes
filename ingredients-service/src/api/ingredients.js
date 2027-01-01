const express = require("express");
const prisma = require("../data/prisma");
const { getChannel } = require("../events/rabbitmq");

function createIngredientsRouter(
    database = prisma,
    getRabbitChannel = getChannel
) {
    const router = express.Router();

    // Alle ingrediënten ophalen
    router.get("/", async (req, res) => {
        try {
            const ingredients = await database.ingredient.findMany({
                orderBy: {
                    name: "asc"
                }
            });

            res.status(200).json(ingredients);
        } catch (error) {
            console.error("Fout bij ophalen ingrediënten:", error);

            res.status(500).json({
                message: "Ingrediënten ophalen mislukt."
            });
        }
    });

    // Nieuw ingrediënt toevoegen
    router.post("/", async (req, res) => {
        try {
            const { name, unit } = req.body;

            if (
                typeof name !== "string" ||
                typeof unit !== "string" ||
                !name.trim() ||
                !unit.trim()
            ) {
                return res.status(400).json({
                    message: "Naam en eenheid zijn verplicht en moeten geldige tekst bevatten."
                });
            }

            const ingredient = await database.ingredient.create({
                data: {
                    name: name.trim(),
                    unit: unit.trim()
                }
            });

            const channel = getRabbitChannel();

            channel.publish(
                "myrecipes_events",
                "ingredient.created",
                Buffer.from(JSON.stringify({
                    event: "ingredient.created",
                    data: ingredient,
                    createdAt: new Date().toISOString()
                }))
            );

            console.log("Event ingredient.created verstuurd!");

            res.status(201).json({
                message: "Ingrediënt succesvol toegevoegd!",
                ingredient
            });
        } catch (error) {
            if (error.code === "P2002") {
                return res.status(409).json({
                    message: "Dit ingrediënt bestaat al."
                });
            }

            console.error("Fout bij toevoegen ingrediënt:", error);

            res.status(500).json({
                message: "Ingrediënt toevoegen mislukt."
            });
        }
    });

    // Ingrediënt aanpassen
    router.put("/:id", async (req, res) => {
        try {
            const id = Number(req.params.id);
            const { name, unit } = req.body;

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    message: "Ongeldig ingrediënt-ID."
                });
            }

            if (
                typeof name !== "string" ||
                typeof unit !== "string" ||
                !name.trim() ||
                !unit.trim()
            ) {
                return res.status(400).json({
                    message: "Naam en eenheid zijn verplicht en moeten geldige tekst bevatten."
                });
            }

            const existingIngredient = await database.ingredient.findUnique({
                where: { id }
            });

            if (!existingIngredient) {
                return res.status(404).json({
                    message: "Ingrediënt niet gevonden."
                });
            }

            const ingredient = await database.ingredient.update({
                where: { id },
                data: {
                    name: name.trim(),
                    unit: unit.trim()
                }
            });

            res.status(200).json({
                message: "Ingrediënt succesvol aangepast!",
                ingredient
            });
        } catch (error) {
            if (error.code === "P2002") {
                return res.status(409).json({
                    message: "Deze ingrediëntnaam bestaat al."
                });
            }

            console.error("Fout bij aanpassen ingrediënt:", error);

            res.status(500).json({
                message: "Ingrediënt aanpassen mislukt."
            });
        }
    });

    // Ingrediënt verwijderen
    router.delete("/:id", async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    message: "Ongeldig ingrediënt-ID."
                });
            }

            const existingIngredient = await database.ingredient.findUnique({
                where: { id }
            });

            if (!existingIngredient) {
                return res.status(404).json({
                    message: "Ingrediënt niet gevonden."
                });
            }

            await database.ingredient.delete({
                where: { id }
            });

            res.status(200).json({
                message: "Ingrediënt succesvol verwijderd!"
            });
        } catch (error) {
            console.error("Fout bij verwijderen ingrediënt:", error);

            res.status(500).json({
                message: "Ingrediënt verwijderen mislukt."
            });
        }
    });

    return router;
}

module.exports = createIngredientsRouter();
module.exports.createIngredientsRouter = createIngredientsRouter;