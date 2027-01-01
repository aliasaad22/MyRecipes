const { test } = require("node:test");
const assert = require("node:assert/strict");

process.env.RECIPE_EXPORT_API_KEY = "test-export-sleutel";

const app = require("../src/server");

test("Recipe Export Service voldoet aan het exportcontract", async (t) => {
    const server = app.listen(0);

    await new Promise((resolve) => {
        server.once("listening", resolve);
    });

    t.after(() => new Promise((resolve) => server.close(resolve)));

    const address = server.address();
    const url = `http://127.0.0.1:${address.port}/api/export`;

    const recipes = [
        {
            id: 1,
            title: "Pasta",
            description: "Pasta met groenten"
        }
    ];

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-API-Key": "test-export-sleutel"
        },
        body: JSON.stringify({ recipes })
    });

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.message, "Recepten succesvol geëxporteerd!");
    assert.equal(data.count, 1);
    assert.deepEqual(data.recipes, recipes);
    assert.ok(data.exportedAt);
});

test("Recipe Export Service weigert een ongeldige API Key", async () => {
    const server = app.listen(0);

    await new Promise((resolve) => {
        server.once("listening", resolve);
    });

    try {
        const address = server.address();

        const response = await fetch(
            `http://127.0.0.1:${address.port}/api/export`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-API-Key": "verkeerde-sleutel"
                },
                body: JSON.stringify({ recipes: [] })
            }
        );

        assert.equal(response.status, 401);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});