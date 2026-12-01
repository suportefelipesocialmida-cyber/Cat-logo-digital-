import crypto from 'node:crypto';

const DEFAULT_ADMIN_USERNAME = 'admin';
const DEFAULT_PASSWORD_SALT = '0cf03849025101c1f7da5d7caf317be7';
const DEFAULT_PASSWORD_HASH =
  '430263e4e426ce9a584b395d2519c3b4739abcf02608230e2a251c76a57a4b01f55aa8fed178373fb2b86e593c9a7576606ab501810618a8024184fc4bd8d89f';

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(
  usernameInput: string,
  passwordInput: string,
  env: { ADMIN_USERNAME?: string; ADMIN_PASSWORD?: string } = process.env
): boolean {
  if (typeof usernameInput !== 'string' || typeof passwordInput !== 'string') {
    return false;
  }

  const normalizedUsername = usernameInput.trim();
  const expectedUsername = (env.ADMIN_USERNAME || DEFAULT_ADMIN_USERNAME).trim();
  if (!timingSafeEqualString(normalizedUsername, expectedUsername)) {
    return false;
  }

  if (env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length > 0) {
    return timingSafeEqualString(passwordInput, env.ADMIN_PASSWORD);
  }

  const derived = crypto
    .scryptSync(passwordInput, DEFAULT_PASSWORD_SALT, 64)
    .toString('hex');
  return timingSafeEqualString(derived, DEFAULT_PASSWORD_HASH);
}

export class AdminSessionStore {
  private readonly tokens = new Map<string, number>();
  private readonly ttlMs: number;

  constructor(ttlMs = 12 * 60 * 60 * 1000) {
    this.ttlMs = ttlMs;
  }

  createSession(): string {
    const token = crypto.randomBytes(32).toString('hex');
    this.tokens.set(token, Date.now() + this.ttlMs);
    return token;
  }

  isValid(token: string | undefined): boolean {
    if (!token) return false;
    const expiresAt = this.tokens.get(token);
    if (!expiresAt) return false;
    if (Date.now() > expiresAt) {
      this.tokens.delete(token);
      return false;
    }
    return true;
  }

  revoke(token: string | undefined): void {
    if (token) {
      this.tokens.delete(token);
    }
  }
}
