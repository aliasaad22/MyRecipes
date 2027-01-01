const prisma = require("./prisma");

async function findAll() {
    return prisma.category.findMany({
        select: {
            id: true,
            name: true
        }
    });
}

module.exports = {
    findAll
};