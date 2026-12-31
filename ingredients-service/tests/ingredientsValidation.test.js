
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { once } = require("node:events");

const ingredientsRouter = require("../src/api/ingredients");

let server;
let baseUrl;

// Testserver starten
test.before(async () => {
    const app = express();

    app.use(express.json());
    app.use("/api/ingredients", ingredientsRouter);

    server = app.listen(0);

    await once(server, "listening");

    baseUrl = `http://127.0.0.1:${server.address().port}/api/ingredients`;
});

// Testserver afsluiten
test.after(async () => {
    if (server) {
        await new Promise((resolve, reject) => {
            server.close((error) => {
                if (error) reject(error);
                else resolve();
            });
        });
    }
});

// Test 1: ontbrekende gegevens weigeren
test("POST weigert ontbrekende ingrediëntgegevens", async () => {
    const response = await fetch(baseUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: "Tomaat"
        })
    });

    assert.equal(response.status, 400);
});

// Test 2: lege of witruimtewaarden weigeren
test("POST weigert een lege ingrediëntnaam", async () => {
    const response = await fetch(baseUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: "   ",
            unit: "gram"
        })
    });

    assert.equal(response.status, 400);
});

// Test 3: verkeerde gegevenstypes weigeren
test("POST weigert een numerieke ingrediëntnaam", async () => {
    const response = await fetch(baseUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: 123,
            unit: "gram"
        })
    });

    assert.equal(response.status, 400);
});

// Test 4: PUT weigert verkeerde gegevenstypes
test("PUT weigert een numerieke ingrediëntnaam", async () => {
    const response = await fetch(`${baseUrl}/1`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: 123,
            unit: "gram"
        })
    });

    assert.equal(response.status, 400);
});
