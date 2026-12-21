function apiKeyMiddleware(req, res, next) {
    const apiKey = req.headers["x-api-key"];

    if (apiKey !== process.env.RECIPE_EXPORT_API_KEY) {
        return res.status(401).json({
            message: "Ongeldige of ontbrekende API Key."
        });
    }

    next();
}

module.exports = apiKeyMiddleware;