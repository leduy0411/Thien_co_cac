import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getClassicalHexagramByNumber } from '@/lib/east-data';
import type { ClassicalHexagramEntry } from '@/lib/engines/chu-hy-rule';

const numbersQuerySchema = z
  .string()
  .min(1)
  .max(24)
  .regex(/^\d{1,2}(,\d{1,2}){0,2}$/);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawNumbers = searchParams.get('numbers')?.trim() ?? '';

  const parsed = numbersQuerySchema.safeParse(rawNumbers);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Danh sách số thứ tự quẻ không hợp lệ (chỉ nhận từ 1 đến 64).' },
      {
        status: 400,
        headers: { 'X-Robots-Tag': 'noindex' },
      }
    );
  }

  const nums = parsed.data
    .split(',')
    .map((s) => Number.parseInt(s, 10))
    .filter((n) => n >= 1 && n <= 64);

  if (nums.length === 0) {
    return NextResponse.json(
      { error: 'Không tìm thấy số thứ tự quẻ hợp lệ trong khoảng 1–64.' },
      {
        status: 400,
        headers: { 'X-Robots-Tag': 'noindex' },
      }
    );
  }

  const hexagrams: Record<number, ClassicalHexagramEntry> = {};
  for (const n of nums) {
    const entry = getClassicalHexagramByNumber(n);
    if (entry) {
      hexagrams[n] = entry;
    }
  }

  return NextResponse.json(
    { hexagrams },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
        'X-Robots-Tag': 'noindex',
      },
    }
  );
}
