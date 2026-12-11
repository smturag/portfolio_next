import { NextResponse } from 'next/server';
import { checkCredentials, createSessionToken, sessionCookieOptions } from '../../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Simple in-memory rate limit: 8 attempts per IP per 10 minutes. */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const attempts = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const entry = attempts.get(ip);

  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function POST(request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many sign-in attempts. Please try again later.' },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const { username, password } = body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return NextResponse.json({ error: 'Username and password are required.' }, { status: 400 });
  }

  const result = checkCredentials(username, password);

  if (!result.ok) {
    if (result.reason === 'not-configured') {
      return NextResponse.json(
        { error: 'Admin access is not configured on this deployment.' },
        { status: 503 }
      );
    }
    // Deliberately vague: do not reveal which field was wrong.
    return NextResponse.json({ error: 'Incorrect username or password.' }, { status: 401 });
  }

  const token = await createSessionToken(username.trim());
  if (!token) {
    return NextResponse.json(
      { error: 'Server is missing ADMIN_SESSION_SECRET — cannot start a session.' },
      { status: 500 }
    );
  }

  attempts.delete(ip);

  const response = NextResponse.json({ success: true, username: username.trim() });
  response.cookies.set({ ...sessionCookieOptions(), value: token });
  return response;
}
