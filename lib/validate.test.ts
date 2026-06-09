import { test } from "node:test";
import assert from "node:assert/strict";
import { validateSubmission } from "./validate.ts";

test("accepts a complete submission and trims whitespace", () => {
  const r = validateSubmission({
    firstName: "  Rahul ",
    lastName: "Mallavarapu",
    email: "rahul@workato.com",
    date: "2026-06-09",
  });
  assert.ok(r.ok);
  assert.deepEqual(r.value, {
    firstName: "Rahul",
    lastName: "Mallavarapu",
    email: "rahul@workato.com",
    date: "2026-06-09",
  });
});

test("requires a first name", () => {
  assert.ok(!validateSubmission({ firstName: "  ", lastName: "Y", email: "a@b.co", date: "2026-06-09" }).ok);
});

test("requires a last name", () => {
  assert.ok(!validateSubmission({ firstName: "X", lastName: "", email: "a@b.co", date: "2026-06-09" }).ok);
});

test("rejects a malformed email", () => {
  assert.ok(!validateSubmission({ firstName: "X", lastName: "Y", email: "nope", date: "2026-06-09" }).ok);
});

test("rejects a non-ISO date", () => {
  assert.ok(!validateSubmission({ firstName: "X", lastName: "Y", email: "a@b.co", date: "09/06/2026" }).ok);
});

test("ignores non-string inputs", () => {
  assert.ok(!validateSubmission({ firstName: 123, lastName: null, email: undefined, date: {} }).ok);
});
