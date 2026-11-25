import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const MEMBERSHIP_SESSION_COOKIE = 'championbandwagon_membership';
export const MEMBERSHIP_SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;
const minimumMembershipCodeBytes = 20;
const minimumSessionSecretBytes = 32;

function getMembershipCode() {
  return process.env.MEMBERSHIP_PIN ?? '';
}

function getSessionSecret() {
  return process.env.OWNER_SESSION_SECRET ?? '';
}

export function isMembershipCredentialsConfigured() {
  const membershipCode = getMembershipCode();
  const sessionSecret = getSessionSecret();
  return Buffer.byteLength(membershipCode, 'utf8') >= minimumMembershipCodeBytes
    && Buffer.byteLength(sessionSecret, 'utf8') >= minimumSessionSecretBytes
    && membershipCode !== sessionSecret;
}

export function matchesMembershipCode(provided: string) {
  if (!isMembershipCredentialsConfigured()) return false;
  const providedDigest = createHash('sha256').update(provided).digest();
  const expectedDigest = createHash('sha256').update(getMembershipCode()).digest();
  return timingSafeEqual(providedDigest, expectedDigest);
}

export function hashMembershipAddress(address: string) {
  return createHmac('sha256', getSessionSecret()).update(address).digest('hex');
}

export function createMembershipSessionToken() {
  const now = Date.now();
  const payload = Buffer.from(JSON.stringify({
    issuedAt: now,
    expiresAt: now + MEMBERSHIP_SESSION_MAX_AGE_SECONDS * 1000,
    nonce: randomBytes(16).toString('base64url'),
  })).toString('base64url');
  const signature = createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function hasMembershipSession(token?: string) {
  const sessionSecret = getSessionSecret();
  if (!token || Buffer.byteLength(sessionSecret, 'utf8') < minimumSessionSecretBytes) return false;

  const [payload, providedSignature, extra] = token.split('.');
  if (!payload || !providedSignature || extra !== undefined) return false;

  const expectedSignature = createHmac('sha256', sessionSecret).update(payload).digest();
  const signature = Buffer.from(providedSignature, 'base64url');
  if (signature.length !== expectedSignature.length || !timingSafeEqual(signature, expectedSignature)) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      issuedAt?: unknown;
      expiresAt?: unknown;
      nonce?: unknown;
    };
    const now = Date.now();
    return typeof data.issuedAt === 'number'
      && typeof data.expiresAt === 'number'
      && typeof data.nonce === 'string'
      && data.expiresAt > now
      && data.issuedAt <= now + 30_000
      && data.expiresAt - data.issuedAt === MEMBERSHIP_SESSION_MAX_AGE_SECONDS * 1000;
  } catch {
    return false;
  }
}
