export function isNonEmptyString(value, maxLength = 20000) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

export function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const LEVELS = ['Beginner', 'Intermediate', 'Developer', 'Expert'];
export const PURPOSES = ['General Understanding', 'Study', 'Interview Preparation', 'Project Learning'];
