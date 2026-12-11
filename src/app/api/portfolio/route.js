import { NextResponse } from 'next/server';
import { getPortfolioData, savePortfolioData } from '../../../lib/portfolioStore';
import { getSessionFromRequest } from '../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

export async function GET() {
  const data = await getPortfolioData();
  if (!data) {
    return NextResponse.json(
      { error: 'Failed to load portfolio data.' },
      { status: 500, headers: NO_STORE }
    );
  }
  return NextResponse.json(data, { headers: NO_STORE });
}

/** Rejects a payload that is missing the shape the site renders from. */
function validateShape(data) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return 'Payload must be a JSON object.';
  }
  if (typeof data.personal !== 'object' || data.personal === null) {
    return 'Payload is missing the "personal" object.';
  }
  if (typeof data.siteSettings !== 'object' || data.siteSettings === null) {
    return 'Payload is missing the "siteSettings" object.';
  }
  for (const key of ['services', 'education', 'experience', 'skills', 'projects']) {
    if (!Array.isArray(data[key])) return `Payload field "${key}" must be an array.`;
  }
  return null;
}

async function handleWrite(request) {
  // Defence in depth: middleware already blocks this, we check again here.
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401, headers: NO_STORE }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400, headers: NO_STORE });
  }

  const problem = validateShape(payload);
  if (problem) {
    return NextResponse.json({ error: problem }, { status: 422, headers: NO_STORE });
  }

  try {
    await savePortfolioData(payload);
    return NextResponse.json({ success: true, data: payload }, { headers: NO_STORE });
  } catch (error) {
    console.error('Error saving portfolio data:', error);
    return NextResponse.json(
      { error: 'Failed to save portfolio data.' },
      { status: 500, headers: NO_STORE }
    );
  }
}

export const POST = handleWrite;
export const PUT = handleWrite;
