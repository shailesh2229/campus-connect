import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formValues, formatTime, initials, isObjectId } from "../../src/lib/utils";

describe("initials", () => {
  it("takes the first letter of the first two words", () => {
    assert.equal(initials("Riya Patel"), "RP");
  });
});

describe("isObjectId", () => {
  it("accepts 24 hex characters only", () => {
    assert.equal(isObjectId("6b2aaf92b6ccefdc3e40b61a"), true);
    assert.equal(isObjectId("not-an-id"), false);
    assert.equal(isObjectId("6b2aaf92b6ccefdc3e40b61"), false);
  });
});

describe("formatTime", () => {
  it("shows times in India time, whatever the server's time zone", () => {
    // 11:00 UTC is 4:30 pm in Asia/Kolkata
    assert.match(formatTime(new Date("2026-12-22T11:00:00Z")).toLowerCase(), /4:30\s?pm/);
  });
});

describe("formValues", () => {
  it("keeps text fields but never the password", () => {
    const fd = new FormData();
    fd.set("email", "a@campus.test");
    fd.set("password", "secret-123");
    fd.set("photo", new Blob(["x"]), "x.png");
    assert.deepEqual(formValues(fd), { email: "a@campus.test" });
  });
});
