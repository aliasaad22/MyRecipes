
function apiKeyMiddleware(req, res, next) {
    const apiKey = req.headers["x-api-key"];
    const configuredApiKey = process.env.RECIPE_EXPORT_API_KEY;

    if (!configuredApiKey) {
        return res.status(500).json({
            message: "API Key is niet ingesteld op de server."
        });
    }

    if (!apiKey || apiKey !== configuredApiKey) {
        return res.status(401).json({
            message: "Ongeldige of ontbrekende API Key."
        });
    }

    next();
}

module.exports = apiKeyMiddleware;
