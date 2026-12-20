const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeText(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLength);
}

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim()) && email.length <= 191;
}

function isStrongPassword(password) {
  return typeof password === 'string' && password.length >= 6 && password.length <= 128;
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function parsePositiveInt(value, fallback = null) {
  const num = Number.parseInt(value, 10);
  if (!Number.isInteger(num) || num <= 0) return fallback;
  return num;
}

function parseNonNegativeNumber(value, fallback = null) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.round(num * 100) / 100;
}

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `NM-${datePart}-${randPart}`;
}

module.exports = {
  sanitizeText,
  isValidEmail,
  isStrongPassword,
  slugify,
  parsePositiveInt,
  parseNonNegativeNumber,
  generateOrderNumber,
};
