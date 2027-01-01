const categoryRepository = require("../data/categoryRepository");

async function getAllCategories() {
    const categories = await categoryRepository.findAll();

    return categories.map(category => ({
        id: category.id,
        name: category.name
    }));
}

module.exports = {
    getAllCategories
};