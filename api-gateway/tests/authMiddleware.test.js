
const { test } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const authMiddleware = require("../src/middleware/authMiddleware");

process.env.JWT_SECRET = "test-geheime-sleutel";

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

test("Geen token geeft status 401", () => {
    const req = { headers: {} };
    const res = createResponse();

    authMiddleware(req, res, () => {
        assert.fail("De gebruiker mocht niet worden toegelaten.");
    });

    assert.equal(res.statusCode, 401);
});

test("Ongeldig token geeft status 401", () => {
    const req = {
        headers: {
            authorization: "Bearer ongeldig-token"
        }
    };

    const res = createResponse();

    authMiddleware(req, res, () => {
        assert.fail("De gebruiker mocht niet worden toegelaten.");
    });

    assert.equal(res.statusCode, 401);
});

test("Geldig token laat de gebruiker toe", () => {
    const token = jwt.sign(
        { userId: 123 },
        process.env.JWT_SECRET
    );

    const req = {
        headers: {
            authorization: `Bearer ${token}`
        }
    };

    const res = createResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.userId, 123);
});
