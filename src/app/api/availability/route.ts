import { NextRequest, NextResponse } from 'next/server';
import { availability } from '@/lib/db';
import { addDays, hotelToday } from '@/lib/date';

export const runtime = 'nodejs';

const validDate = (value: string | null): value is string => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
};

export function GET(request: NextRequest) {
  const checkIn = request.nextUrl.searchParams.get('checkIn');
  const checkOut = request.nextUrl.searchParams.get('checkOut');
  if (!validDate(checkIn) || !validDate(checkOut) || checkOut <= checkIn || checkIn < addDays(hotelToday(), 1)) {
    return NextResponse.json({ error: 'Check-in minimal besok dan check-out harus setelah check-in.' }, { status: 400 });
  }
  return NextResponse.json({ rooms: availability(checkIn, checkOut) }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
}
