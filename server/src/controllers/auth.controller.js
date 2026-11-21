import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { signToken } from '../utils/jwt.js';
import { AppError } from '../middleware/errorHandler.js';
import { isNonEmptyString, isValidEmail } from '../utils/validate.js';
import { generateOtp, hashOtp, compareOtp, otpExpiryDate, MAX_OTP_ATTEMPTS } from '../utils/otp.js';
import { sendOtpEmail, sendPasswordResetEmail } from '../services/email.js';

async function issueAndSendOtp(userId, email) {
  const code = generateOtp();
  const codeHash = await hashOtp(code);

  await pool.query(
    `INSERT INTO otp_codes (user_id, code_hash, purpose, expires_at)
     VALUES ($1, $2, 'signup', $3)`,
    [userId, codeHash, otpExpiryDate()]
  );

  await sendOtpEmail(email, code);
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!isNonEmptyString(name, 100)) throw new AppError('Name is required.');
    if (!isValidEmail(email)) throw new AppError('A valid email is required.');
    if (!isNonEmptyString(password) || password.length < 8) {
      throw new AppError('Password must be at least 8 characters.');
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) throw new AppError('An account with this email already exists.', 409);

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password_hash, email_verified) VALUES ($1, $2, $3, false) RETURNING id, name, email',
      [name.trim(), email.toLowerCase(), passwordHash]
    );

    const user = result.rows[0];

    try {
      await issueAndSendOtp(user.id, user.email);
    } catch (emailErr) {
      console.error('Failed to send verification email:', emailErr);
      throw new AppError('Account created, but the verification email could not be sent. Please try resending it.', 502);
    }

    // No JWT yet - the account is unusable until the OTP is verified.
    res.status(201).json({
      message: 'Verification code sent to your email.',
      email: user.email,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const { email, code } = req.body;
    if (!isValidEmail(email)) throw new AppError('A valid email is required.');
    if (!isNonEmptyString(code, 10)) throw new AppError('A verification code is required.');

    const userResult = await pool.query(
      'SELECT id, name, email, email_verified FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    const user = userResult.rows[0];
    if (!user) throw new AppError('Account not found.', 404);
    if (user.email_verified) throw new AppError('This email is already verified. Please log in.', 400);

    const otpResult = await pool.query(
      `SELECT id, code_hash, expires_at, attempts FROM otp_codes
       WHERE user_id = $1 AND purpose = 'signup' AND used_at IS NULL
       ORDER BY created_at DESC LIMIT 1`,
      [user.id]
    );
    const otp = otpResult.rows[0];
    if (!otp) throw new AppError('No active verification code. Please request a new one.', 400);

    if (new Date(otp.expires_at) < new Date()) {
      throw new AppError('This code has expired. Please request a new one.', 400);
    }
    if (otp.attempts >= MAX_OTP_ATTEMPTS) {
      throw new AppError('Too many incorrect attempts. Please request a new code.', 429);
    }

    const valid = await compareOtp(code.trim(), otp.code_hash);
    if (!valid) {
      await pool.query('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1', [otp.id]);
      throw new AppError('Incorrect code. Please try again.', 400);
    }

    await pool.query('UPDATE otp_codes SET used_at = now() WHERE id = $1', [otp.id]);
    await pool.query('UPDATE users SET email_verified = true WHERE id = $1', [user.id]);

    const token = signToken({ id: user.id, email: user.email });
    res.json({
      user: { id: user.id, name: user.name, email: user.email },
      token,
    });
  } catch (err) {
    next(err);
  }
}

export async function resendOtp(req, res, next) {
  try {
    const { email } = req.body;
    if (!isValidEmail(email)) throw new AppError('A valid email is required.');

    const userResult = await pool.query(
      'SELECT id, email, email_verified FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    const user = userResult.rows[0];
    if (!user) throw new AppError('Account not found.', 404);
    if (user.email_verified) throw new AppError('This email is already verified. Please log in.', 400);

    await issueAndSendOtp(user.id, user.email);
    res.json({ message: 'A new verification code has been sent.' });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!isValidEmail(email)) throw new AppError('A valid email is required.');

    const userResult = await pool.query('SELECT id, email FROM users WHERE email = $1', [email.toLowerCase()]);
    const user = userResult.rows[0];

    // Always respond the same way whether or not the account exists -
    // prevents this endpoint being used to check which emails are registered.
    if (user) {
      const code = generateOtp();
      const codeHash = await hashOtp(code);
      await pool.query(
        `INSERT INTO otp_codes (user_id, code_hash, purpose, expires_at)
         VALUES ($1, $2, 'password_reset', $3)`,
        [user.id, codeHash, otpExpiryDate()]
      );
      await sendPasswordResetEmail(user.email, code);
    }

    res.json({ message: 'If an account exists for that email, a reset code has been sent.' });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { email, code, newPassword } = req.body;
    if (!isValidEmail(email)) throw new AppError('A valid email is required.');
    if (!isNonEmptyString(code, 10)) throw new AppError('A reset code is required.');
    if (!isNonEmptyString(newPassword) || newPassword.length < 8) {
      throw new AppError('Password must be at least 8 characters.');
    }

    const userResult = await pool.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    const user = userResult.rows[0];
    if (!user) throw new AppError('Invalid or expired code.', 400);

    const otpResult = await pool.query(
      `SELECT id, code_hash, expires_at, attempts FROM otp_codes
       WHERE user_id = $1 AND purpose = 'password_reset' AND used_at IS NULL
       ORDER BY created_at DESC LIMIT 1`,
      [user.id]
    );
    const otp = otpResult.rows[0];
    if (!otp) throw new AppError('No active reset code. Please request a new one.', 400);

    if (new Date(otp.expires_at) < new Date()) {
      throw new AppError('This code has expired. Please request a new one.', 400);
    }
    if (otp.attempts >= MAX_OTP_ATTEMPTS) {
      throw new AppError('Too many incorrect attempts. Please request a new code.', 429);
    }

    const valid = await compareOtp(code.trim(), otp.code_hash);
    if (!valid) {
      await pool.query('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1', [otp.id]);
      throw new AppError('Incorrect code. Please try again.', 400);
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE otp_codes SET used_at = now() WHERE id = $1', [otp.id]);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, user.id]);

    res.json({ message: 'Password updated. You can now log in.' });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!isValidEmail(email) || !isNonEmptyString(password)) {
      throw new AppError('Email and password are required.');
    }

    const result = await pool.query(
      'SELECT id, name, email, password_hash, email_verified FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    const user = result.rows[0];
    if (!user) throw new AppError('Invalid email or password.', 401);

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw new AppError('Invalid email or password.', 401);

    if (!user.email_verified) {
      throw new AppError('Please verify your email before logging in.', 403);
    }

    const token = signToken({ id: user.id, email: user.email });
    res.json({
      user: { id: user.id, name: user.name, email: user.email },
      token,
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const result = await pool.query('SELECT id, name, email, created_at FROM users WHERE id = $1', [req.user.id]);
    if (!result.rows[0]) throw new AppError('User not found.', 404);
    res.json({ user: result.rows[0] });
  } catch (err) {
    next(err);
  }
}