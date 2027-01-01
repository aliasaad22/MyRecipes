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

module.exports = {
    getAllRecipes
};