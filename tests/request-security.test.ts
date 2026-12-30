import assert from "node:assert/strict";
import test from "node:test";
import { createThrottle, matchesSecret, readJsonObject, RequestError } from "../lib/request-security";

test("bounded JSON rejects null, arrays, malformed and oversized data", async () => {
  const request = (body: string) => new Request("http://localhost", { method: "POST", body });
  assert.deepEqual(await readJsonObject(request('{"action":"get"}'), 100), { action: "get" });
  for (const body of ["null", "[]", "{"]) await assert.rejects(readJsonObject(request(body), 100), (e: unknown) => e instanceof RequestError && e.status === 400);
  await assert.rejects(readJsonObject(request('{"name":"xxxxxxxx"}'), 10), (e: unknown) => e instanceof RequestError && e.status === 413);
});
test("secret comparison handles wrong, non-string and long input", () => {
  assert.equal(matchesSecret("correct", "correct"), true);
  assert.equal(matchesSecret("incorrect", "correct"), false);
  assert.equal(matchesSecret(null, "correct"), false);
  assert.equal(matchesSecret("x".repeat(1025), "correct"), false);
});
test("throttle limits attempts, bounds keys, and releases expired buckets", () => {
  const allow = createThrottle(2, 1000, 2);
  assert.equal(allow("a", 0), true);
  assert.equal(allow("a", 1), true);
  assert.equal(allow("a", 2), false);
  assert.equal(allow("b", 3), true);
  assert.equal(allow("c", 4), false);
  assert.equal(allow("c", 1003), true);
});
test("real API routes reject invalid input and require an admin secret before writes", async () => {
  const { POST: game } = await import("../app/api/game/route");
  const { POST: admin } = await import("../app/api/admin/map/route");
  const request = (body: string) => new Request("http://localhost", { method: "POST", body });
  const oldSecret = process.env.MAP_ADMIN_PASSWORD;
  try {
    process.env.MAP_ADMIN_PASSWORD = "synthetic-security-test-secret";
    assert.equal((await game(request('{"action":"create","name":[]}'))).status, 400);
    assert.equal((await game(request('{"action":"unknown"}'))).status, 400);
    assert.equal((await game(request('{"action":"get","code":"ABC234"}'))).status, 403);
    assert.equal((await game(request('{"action":"move","to":"' + "x".repeat(8192) + '"}'))).status, 413);
    assert.equal((await admin(request('{"action":"authenticate","password":"wrong"}'))).status, 403);
    assert.equal((await admin(request('{"action":"authenticate","password":"synthetic-security-test-secret"}'))).status, 200);
    assert.equal((await admin(request('{"password":"synthetic-security-test-secret","settings":{"positions":{"__proto__":{"x":20,"y":20}},"roads":{}}}'))).status, 400);
  } finally {
    if (oldSecret === undefined) delete process.env.MAP_ADMIN_PASSWORD;
    else process.env.MAP_ADMIN_PASSWORD = oldSecret;
  }
});
