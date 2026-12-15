import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { hotelToday } from '@/lib/date';

export const runtime = 'nodejs';

const payloadSchema = z.object({ method: z.enum(['qris', 'transfer']).optional() });

type BookingRow = {
  code: string;
  status: string;
  paymentStatus: string;
  paymentExpiresAt: string | null;
};

export async function POST(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const parsed = payloadSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'Metode pembayaran tidak valid.' }, { status: 400 });

  const db = getDb();
  const booking = db.prepare(`
    SELECT code,status,payment_status AS paymentStatus,payment_expires_at AS paymentExpiresAt
    FROM bookings WHERE code=?
  `).get(code.toUpperCase()) as BookingRow | undefined;

  if (!booking) return NextResponse.json({ error: 'Kode booking tidak ditemukan.' }, { status: 404 });
  if (booking.status !== 'pending' || booking.paymentStatus !== 'pending') {
    return NextResponse.json({ error: 'Booking ini tidak menunggu pembayaran.' }, { status: 409 });
  }

  const now = new Date();
  if (booking.paymentExpiresAt && Date.parse(booking.paymentExpiresAt) <= now.getTime()) {
    const deleteAt = new Date(Date.parse(`${hotelToday()}T00:00:00Z`) + 30 * 86400000).toISOString().slice(0, 10);
    db.prepare(`UPDATE bookings SET status='cancelled',payment_status='expired',cancelled_at=?,
      identity_delete_at=COALESCE(identity_delete_at,?)
      WHERE code=? AND status='pending' AND payment_status='pending'`).run(now.toISOString(), deleteAt, booking.code);
    return NextResponse.json({ error: 'Batas waktu pembayaran sudah lewat. Silakan buat booking baru.' }, { status: 409 });
  }

  const updated = db.prepare(`UPDATE bookings SET status='confirmed',payment_status='paid',
      paid_at=COALESCE(paid_at,?),payment_expires_at=NULL
    WHERE code=? AND status='pending' AND payment_status='pending'`).run(now.toISOString(), booking.code);

  if (!updated.changes) return NextResponse.json({ error: 'Status booking berubah. Muat ulang lalu periksa kembali.' }, { status: 409 });

  return NextResponse.json({ ok: true, status: 'confirmed', paymentStatus: 'paid', method: parsed.data.method ?? 'qris' });
}
