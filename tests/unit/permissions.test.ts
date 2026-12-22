import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canManage, canModerate, maskEmail, type Actor } from "../../src/lib/permissions";

const student: Actor = { id: "s1", role: "student", isDemo: false };
const admin: Actor = { id: "a1", role: "admin", isDemo: false };
const demoAdmin: Actor = { id: "d1", role: "admin", isDemo: true };

describe("canModerate", () => {
  it("allows real admins only", () => {
    assert.equal(canModerate(admin), true);
    assert.equal(canModerate(student), false);
    assert.equal(canModerate(demoAdmin), false);
  });
});

describe("canManage", () => {
  it("lets owners manage their own posts", () => {
    assert.equal(canManage(student, "s1"), true);
    assert.equal(canManage(demoAdmin, "d1"), true);
  });

  it("blocks students and the demo admin from other people's posts", () => {
    assert.equal(canManage(student, "x"), false);
    assert.equal(canManage(demoAdmin, "x"), false);
  });

  it("lets real admins manage anything", () => {
    assert.equal(canManage(admin, "x"), true);
  });
});

describe("maskEmail", () => {
  it("hides everything but the first letter of the name", () => {
    assert.equal(maskEmail("riya.shah@college.edu"), "r•••@college.edu");
  });
});
