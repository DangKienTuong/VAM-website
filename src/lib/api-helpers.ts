import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { ZodError } from 'zod';

export function newId(): string {
  return crypto.randomUUID();
}

export function sha256(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function jsonError(
  status: number,
  code: string,
  message: string,
  requestId?: string
) {
  return NextResponse.json(
    {
      code,
      message,
      request_id: requestId || newId(),
    },
    { status }
  );
}

export function handleApiError(err: unknown, requestId?: string) {
  if (err instanceof ZodError) {
    const first = err.errors[0];
    return jsonError(
      422,
      'VALIDATION_ERROR',
      first ? `${first.path.join('.') || 'input'}: ${first.message}` : 'Dữ liệu không hợp lệ.',
      requestId
    );
  }
  if (err && typeof err === 'object' && 'status' in err && 'code' in err && 'message' in err) {
    const e = err as { status: number; code: string; message: string };
    return jsonError(e.status, e.code, e.message, requestId);
  }
  const message = err instanceof Error ? err.message : 'Lỗi hệ thống nội bộ.';
  console.error('[API Error]', requestId || '-', message);
  return jsonError(500, 'INTERNAL_ERROR', 'Hệ thống đang bận. Vui lòng thử lại sau.', requestId);
}

export class AppError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function hashPayload(obj: unknown): string {
  const normalized = stableStringify(obj);
  return sha256(normalized);
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(',')}}`;
}

export function sanitizeCsvCell(val: string): string {
  return String(val ?? '').trim();
}
