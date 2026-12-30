
const { test, after } = require("node:test");
const assert = require("node:assert/strict");

const app = require("../src/server");

const server = app.listen(0);

const baseUrl = `http://localhost:${server.address().port}`;

after(() => {
    server.close();
});

test("API Gateway geeft een succesvolle health check", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.status, "OK");
    assert.equal(data.message, "MyRecipes API Gateway werkt!");
});

test("Profiel opvragen zonder token geeft status 401", async () => {
    const response = await fetch(`${baseUrl}/api/auth/profile`);

    assert.equal(response.status, 401);
});

test("Recept toevoegen zonder token geeft status 401", async () => {
    const response = await fetch(`${baseUrl}/api/recipes`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: "Testrecept",
            description: "Integration test",
            categoryId: 1
        })
    });

    assert.equal(response.status, 401);
});
