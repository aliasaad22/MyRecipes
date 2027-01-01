const prisma = require("./prisma");

async function findAll() {
    return prisma.recipe.findMany({
        include: {
            category: true
        }
    });
}

module.exports = {
    findAll
};