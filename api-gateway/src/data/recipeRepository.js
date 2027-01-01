const prisma = require("./prisma");

async function findAll() {
    return prisma.recipe.findMany({
        include: {
            category: true
        }
    });
}

async function findCategoryById(categoryId) {
    return prisma.category.findUnique({
        where: { id: categoryId }
    });
}

async function create(data) {
    return prisma.recipe.create({
        data: {
            title: data.title,
            description: data.description,
            userId: data.userId,
            categoryId: data.categoryId
        },
        include: {
            category: true
        }
    });
}

module.exports = {
    findAll,
    findCategoryById,
    create
};