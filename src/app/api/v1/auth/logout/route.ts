import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth';
import { handleApiError } from '@/lib/api-helpers';

export async function POST() {
  try {
    const res = NextResponse.json({ ok: true });
    await clearSessionCookie(res);
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
