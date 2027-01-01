const recipeRepository = require("../data/recipeRepository");

async function getAllRecipes() {
    const recipes = await recipeRepository.findAll();

    return recipes.map(recipe => ({
        id: recipe.id,
        title: recipe.title,
        description: recipe.description,
        createdAt: recipe.createdAt,
        updatedAt: recipe.updatedAt,
        userId: recipe.userId,
        categoryId: recipe.categoryId,
        category: recipe.category
            ? {
                id: recipe.category.id,
                name: recipe.category.name
            }
            : null
    }));
}

async function createRecipe(data) {
    // Gegevens controleren
    if (
        typeof data.title !== "string" ||
        data.title.trim() === "" ||
        !Number.isInteger(data.categoryId) ||
        data.categoryId <= 0
    ) {
        const error = new Error("Een geldige titel en categorie zijn verplicht.");
        error.statusCode = 400;
        throw error;
    }

    // Controleren of de categorie bestaat
    const category = await recipeRepository.findCategoryById(data.categoryId);

    if (!category) {
        const error = new Error("Categorie niet gevonden.");
        error.statusCode = 404;
        throw error;
    }

    // Recept opslaan
    const recipe = await recipeRepository.create({
        title: data.title.trim(),
        description: typeof data.description === "string"
            ? data.description.trim()
            : null,
        userId: data.userId,
        categoryId: data.categoryId
    });

    // Alleen de nodige gegevens teruggeven
    return {
        id: recipe.id,
        title: recipe.title,
        description: recipe.description,
        createdAt: recipe.createdAt,
        updatedAt: recipe.updatedAt,
        userId: recipe.userId,
        categoryId: recipe.categoryId,
        category: recipe.category
            ? {
                id: recipe.category.id,
                name: recipe.category.name
            }
            : null
    };
}

module.exports = {
    getAllRecipes,
    createRecipe
};