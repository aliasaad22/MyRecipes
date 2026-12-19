
const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
    try {
        // Authorization-header ophalen
        const authHeader = req.headers.authorization;

        // Controleren of een token aanwezig is
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Je moet ingelogd zijn om deze actie uit te voeren."
            });
        }

        // Token uit de header halen
        const token = authHeader.split(" ")[1];

        // Token controleren
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Gebruikers-ID beschikbaar maken voor volgende routes
        req.userId = decoded.userId;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Ongeldig of verlopen token."
        });
    }
}

module.exports = authMiddleware;
