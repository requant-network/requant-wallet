import test from "node:test";
import assert from "node:assert/strict";
import { errorMessage } from "../src/error-message.mjs";

const fallback = "This action could not be completed.";

test("native IPC rejection retains the reason a payment cannot be prepared", () => {
  assert.equal(
    errorMessage("Insufficient spendable funds.", fallback),
    "Insufficient spendable funds.",
  );
});

test("JavaScript errors retain their message, without a stack trace", () => {
  assert.equal(
    errorMessage(new Error("Wrong backup password."), fallback),
    "Wrong backup password.",
  );
});

test("empty errors and arbitrary objects use the safe fallback", () => {
  for (const error of [
    undefined,
    null,
    "",
    "  ",
    new Error(""),
    7,
    { password: "never display", message: "untrusted structure" },
  ]) {
    assert.equal(errorMessage(error, fallback), fallback);
  }
});
