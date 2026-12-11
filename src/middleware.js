import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from './lib/auth';

/** HTTP methods that change stored content and therefore require a session. */
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // Protect the admin UI: send unauthenticated visitors to the login page.
  if (pathname.startsWith('/admin')) {
    if (session) return NextResponse.next();
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Someone already signed in has no reason to see the login form.
  if (pathname === '/login' && session) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  // Protect write access to the content and upload APIs.
  const isWriteApi = pathname.startsWith('/api/portfolio') || pathname.startsWith('/api/upload');
  if (isWriteApi && MUTATING_METHODS.has(request.method) && !session) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/login', '/api/portfolio/:path*', '/api/upload/:path*'],
};
