import bcrypt from 'bcryptjs';

const OTP_LENGTH = 6;
export const OTP_EXPIRY_MINUTES = 10;
export const MAX_OTP_ATTEMPTS = 5;

export function generateOtp() {
  const min = 10 ** (OTP_LENGTH - 1);
  const max = 10 ** OTP_LENGTH - 1;
  const code = Math.floor(min + Math.random() * (max - min + 1));
  return String(code);
}

export async function hashOtp(code) {
  return bcrypt.hash(code, 10);
}

export async function compareOtp(code, hash) {
  return bcrypt.compare(code, hash);
}

export function otpExpiryDate() {
  return new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
}