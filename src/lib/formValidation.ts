export const isValidEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

export function validateEmailForm(input: { to: string; subject: string; body: string }) {
  if (!isValidEmail(input.to)) return "Enter a valid recipient email.";
  if (!input.subject.trim()) return "Enter a subject.";
  if (!input.body.trim()) return "Enter a message.";
  return null;
}

export function validateAttachment(file: { type: string; size: number } | null) {
  if (!file) return null;
  const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) return "Only PDF, JPEG, PNG, and WebP attachments are supported.";
  if (file.size > 10 * 1024 * 1024) return "Attachments must be 10 MB or smaller.";
  return null;
}
