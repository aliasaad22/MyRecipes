
const { test } = require("node:test");
const assert = require("node:assert/strict");

const apiKeyMiddleware = require("../src/middleware/apiKeyMiddleware");

function createResponse() {
    return {
        statusCode: null,
        body: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(data) {
            this.body = data;
            return this;
        }
    };
}

test("Ontbrekende API Key op de server geeft status 500", () => {
    delete process.env.RECIPE_EXPORT_API_KEY;

    const req = { headers: {} };
    const res = createResponse();

    apiKeyMiddleware(req, res, () => {
        assert.fail("De middleware mocht niet doorgaan.");
    });

    assert.equal(res.statusCode, 500);
});

test("Verkeerde API Key geeft status 401", () => {
    process.env.RECIPE_EXPORT_API_KEY = "juiste-test-sleutel";

    const req = {
        headers: {
            "x-api-key": "verkeerde-test-sleutel"
        }
    };

    const res = createResponse();

    apiKeyMiddleware(req, res, () => {
        assert.fail("De middleware mocht niet doorgaan.");
    });

    assert.equal(res.statusCode, 401);
});
