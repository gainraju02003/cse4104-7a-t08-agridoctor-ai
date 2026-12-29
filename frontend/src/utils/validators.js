const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IMAGE_TYPES = ["image/jpeg", "image/png"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function validateRequired(value, label) {
  return String(value ?? "").trim() ? "" : `${label} is required`;
}

export function validateUsername(value) {
  const username = String(value ?? "").trim();
  if (!username) return "Username is required";
  if (username.length < 3 || username.length > 150) {
    return "Username must be 3 to 150 characters";
  }
  return "";
}

export function validateEmail(value) {
  const email = String(value ?? "").trim();
  if (!email) return "Email is required";
  return EMAIL_PATTERN.test(email) ? "" : "Enter a valid email address";
}

export function validatePassword(value) {
  const password = String(value ?? "");
  if (!password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (/^\d+$/.test(password)) return "Password cannot be only numbers";
  return "";
}

export function validateConfirmPassword(password, confirm) {
  if (!confirm) return "Please confirm your password";
  return password === confirm ? "" : "Passwords do not match";
}

export function validateImageFile(file) {
  const valid =
    file && IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_BYTES;
  return valid ? "" : "Please choose a JPG or PNG image under 5 MB";
}