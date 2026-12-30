
const prisma = require("./src/data/prisma");

async function testDatabase() {
    try {
        await prisma.$connect();

        console.log("Ingredients Service is succesvol verbonden met MySQL!");

        const ingredients = await prisma.ingredient.findMany();

        console.log("Aantal ingrediënten:", ingredients.length);
    } catch (error) {
        console.error("Databaseverbinding mislukt:", error.message);
    } finally {
        await prisma.$disconnect();
    }
}

testDatabase();
