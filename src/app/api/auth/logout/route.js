import { NextResponse } from 'next/server';
import { sessionCookieOptions } from '../../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set({ ...sessionCookieOptions(0), value: '' });
  return response;
}
