
require("dotenv").config();

const { PrismaMariaDb } = require("@prisma/adapter-mariadb");
const { PrismaClient } = require("@prisma/client");

const adapter = new PrismaMariaDb({
    host: process.env.DB_HOST || "localhost",
    port: 3306,
    user: "myrecipes_user",
    password: process.env.DB_PASSWORD,
    database: "myrecipes_ingredients_db",
    connectionLimit: 5
});

const prisma = new PrismaClient({
    adapter
});

module.exports = prisma;
