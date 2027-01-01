const { test } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { createIngredientsRouter } = require("../src/api/ingredients");

function createTestDatabase() {
    let ingredients = [
        {
            id: 1,
            name: "Tomaat",
            unit: "stuk"
        }
    ];

    let nextId = 2;

    return {
        ingredient: {
            async findMany() {
                return [...ingredients].sort((a, b) =>
                    a.name.localeCompare(b.name)
                );
            },

            async create({ data }) {
                const ingredient = {
                    id: nextId++,
                    ...data
                };

                ingredients.push(ingredient);
                return ingredient;
            },

            async findUnique({ where }) {
                return ingredients.find(
                    ingredient => ingredient.id === where.id
                ) || null;
            },

            async update({ where, data }) {
                const index = ingredients.findIndex(
                    ingredient => ingredient.id === where.id
                );

                ingredients[index] = {
                    ...ingredients[index],
                    ...data
                };

                return ingredients[index];
            },

            async delete({ where }) {
                const index = ingredients.findIndex(
                    ingredient => ingredient.id === where.id
                );

                const deleted = ingredients[index];
                ingredients.splice(index, 1);

                return deleted;
            }
        }
    };
}

async function startTestServer() {
    const database = createTestDatabase();

    const testChannel = {
        publish() {
            return true;
        }
    };

    const app = express();

    app.use(express.json());
    app.use(
        "/api/ingredients",
        createIngredientsRouter(database, () => testChannel)
    );

    const server = app.listen(0);

    await new Promise(resolve => {
        server.once("listening", resolve);
    });

    return {
        server,
        url: `http://127.0.0.1:${server.address().port}/api/ingredients`
    };
}

async function closeTestServer(server) {
    await new Promise((resolve, reject) => {
        server.close(error => {
            if (error) reject(error);
            else resolve();
        });
    });
}

test("GET haalt alle ingrediënten op", async () => {
    const { server, url } = await startTestServer();

    try {
        const response = await fetch(url);
        const data = await response.json();

        assert.equal(response.status, 200);
        assert.equal(data.length, 1);
        assert.equal(data[0].name, "Tomaat");
    } finally {
        await closeTestServer(server);
    }
});

test("POST voegt een ingrediënt toe", async () => {
    const { server, url } = await startTestServer();

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: "Paprika",
                unit: "stuk"
            })
        });

        const data = await response.json();

        assert.equal(response.status, 201);
        assert.equal(data.ingredient.name, "Paprika");
        assert.equal(data.ingredient.unit, "stuk");
    } finally {
        await closeTestServer(server);
    }
});

test("PUT past een bestaand ingrediënt aan", async () => {
    const { server, url } = await startTestServer();

    try {
        const response = await fetch(`${url}/1`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: "Rode tomaat",
                unit: "gram"
            })
        });

        const data = await response.json();

        assert.equal(response.status, 200);
        assert.equal(data.ingredient.name, "Rode tomaat");
        assert.equal(data.ingredient.unit, "gram");
    } finally {
        await closeTestServer(server);
    }
});

test("DELETE verwijdert een bestaand ingrediënt", async () => {
    const { server, url } = await startTestServer();

    try {
        const response = await fetch(`${url}/1`, {
            method: "DELETE"
        });

        const data = await response.json();

        assert.equal(response.status, 200);
        assert.equal(
            data.message,
            "Ingrediënt succesvol verwijderd!"
        );

        const listResponse = await fetch(url);
        const ingredients = await listResponse.json();

        assert.equal(ingredients.length, 0);
    } finally {
        await closeTestServer(server);
    }
});