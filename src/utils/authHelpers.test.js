import { describe, expect, it } from 'vitest';
import {
  formatAuthError,
  getUserDisplayIdentity,
  sanitizeNextPath,
  validateEmailOnly,
  validateLoginForm,
  validateResetPasswordForm,
  validateSignupForm,
} from './authHelpers.js';

describe('authHelpers', () => {
  it('sanitizes redirect paths to prevent open redirects and auth loops', () => {
    expect(sanitizeNextPath('/birth-chart')).toBe('/birth-chart');
    expect(sanitizeNextPath('/horoscope?tab=today')).toBe('/horoscope?tab=today');
    expect(sanitizeNextPath('https://evil.example.com')).toBe('/');
    expect(sanitizeNextPath('//evil.example.com')).toBe('/');
    expect(sanitizeNextPath('/auth')).toBe('/');
    expect(sanitizeNextPath('/auth/callback?code=123')).toBe('/');
    expect(sanitizeNextPath('/reset-password')).toBe('/');
    expect(sanitizeNextPath(null)).toBe('/');
  });

  it('validates login, signup, forgot-password, and reset-password forms', () => {
    expect(validateLoginForm({ email: '', password: '' }).email).toBeTruthy();
    expect(validateLoginForm({ email: 'bad', password: '' }).password).toBeTruthy();
    expect(
      Object.keys(validateLoginForm({ email: 'user@example.com', password: 'secret' }))
    ).toHaveLength(0);

    const badSignup = validateSignupForm({
      email: 'not-email',
      password: '123',
      confirmPassword: '456',
    });
    expect(badSignup.email).toBeTruthy();
    expect(badSignup.password).toBeTruthy();
    expect(badSignup.confirmPassword).toBeTruthy();

    expect(validateEmailOnly('')).toBeTruthy();
    expect(validateEmailOnly('bad-email')).toBeTruthy();
    expect(validateEmailOnly('reader@example.com')).toBe('');

    expect(
      validateResetPasswordForm({ password: 'abc', confirmPassword: 'xyz' }).password
    ).toBeTruthy();
    expect(
      Object.keys(
        validateResetPasswordForm({ password: 'newpassword1', confirmPassword: 'newpassword1' })
      )
    ).toHaveLength(0);
  });

  it('formats Supabase auth errors cleanly without exposing internals', () => {
    expect(formatAuthError({ message: 'Invalid login credentials' })).toMatch(
      /invalid email or password/i
    );
    expect(formatAuthError({ message: 'Email not confirmed' })).toMatch(
      /verify your email/i
    );
    expect(formatAuthError({ message: 'User already registered' })).toMatch(
      /already exists/i
    );
    expect(formatAuthError('access_denied')).toMatch(/cancelled/i);
    expect(formatAuthError({ message: 'otp_expired' })).toMatch(/expired/i);
  });

  it('derives display identity strictly from the Supabase user object', () => {
    expect(
      getUserDisplayIdentity({
        email: 'roshni@example.com',
        user_metadata: { full_name: 'Roshni Sharma' },
      })
    ).toEqual({
      displayName: 'Roshni Sharma',
      email: 'roshni@example.com',
      initials: 'RS',
    });

    expect(getUserDisplayIdentity({ email: 'reader@example.com' })).toEqual({
      displayName: 'reader@example.com',
      email: 'reader@example.com',
      initials: 'RE',
    });
  });
});
