import test from "node:test";
import assert from "node:assert/strict";

const email = (value) => /^\S+@\S+\.\S+$/.test(value.trim());
const validateEmail = ({ to, subject, body }) => !email(to) ? "recipient" : !subject.trim() ? "subject" : !body.trim() ? "body" : null;
const validateAttachment = (file) => !file ? null : !["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(file.type) ? "type" : file.size > 10 * 1024 * 1024 ? "size" : null;

test("email form rejects invalid recipient", () => assert.equal(validateEmail({ to: "wrong", subject: "Hi", body: "Hello" }), "recipient"));
test("email form requires subject and body", () => {
  assert.equal(validateEmail({ to: "client@example.com", subject: "", body: "Hello" }), "subject");
  assert.equal(validateEmail({ to: "client@example.com", subject: "Hi", body: "" }), "body");
});
test("attachments accept supported documents under 10 MB", () => {
  assert.equal(validateAttachment({ type: "application/pdf", size: 1024 }), null);
  assert.equal(validateAttachment({ type: "application/zip", size: 1024 }), "type");
  assert.equal(validateAttachment({ type: "image/png", size: 10 * 1024 * 1024 + 1 }), "size");
});
