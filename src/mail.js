// Everything about the emailed key lives here, so it is easy to replace later.

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid mistakes
export const KEY_LIFETIME_MS = 5 * 60 * 1000;       // key works for 5 minutes
export const MAX_TRIES = 3;

// Random 6-character key, e.g. "K7M4QX"
export function generateKey() {
  const numbers = new Uint32Array(6);
  crypto.getRandomValues(numbers);
  return Array.from(numbers, (n) => ALPHABET[n % ALPHABET.length]).join("");
}

export const formatKey = (key) => `${key.slice(0, 3)}-${key.slice(3)}`;
export const cleanKey = (text) => text.toUpperCase().replace(/[^A-Z0-9]/g, "");

// The data has no email addresses, so we make demo ones from the names.
export function emailFor(person) {
  return `${person.name.toLowerCase().replace(/\s+/g, ".")}@studio.example`;
}

export function maskEmail(email) {
  const [user, domain] = email.split("@");
  return `${user[0]}***@${domain}`;
}

// DEMO ONLY: this does NOT send a real email.
// To send a real one, replace the body of this function with a call to
// EmailJS, Resend, or your own backend, and keep the same return value.
export async function sendKeyByEmail({ to, key, item, action }) {
  await new Promise((resolve) => setTimeout(resolve, 600)); // pretend to send
  const verb = action === "done" ? "mark as done" : "reject";
  return {
    to,
    subject: `Your key to ${verb} ${item.id}`,
    body: `Use this key to ${verb} "${item.title}". It works once and expires in 5 minutes.`,
    key,
  };
}
