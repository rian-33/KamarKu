import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { z } from 'zod';
import { hotelToday } from '@/lib/date';

export const runtime = 'nodejs';
const statusSchema = z.object({ status: z.enum(['confirmed', 'cancelled', 'completed']) });

export function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Akses admin diperlukan.' }, { status: 401 });
  const bookings = getDb().prepare(`SELECT b.code,b.name,b.phone,b.email,b.room_id AS roomId,r.name AS roomName,b.check_in AS checkIn,b.check_out AS checkOut,b.guests,b.total,b.status,b.payment_status AS paymentStatus,b.paid_at AS paidAt,b.refund_status AS refundStatus,
    b.early_checkout_date AS earlyCheckoutDate,b.early_checkout_original_check_out AS earlyCheckoutOriginalCheckOut,
    b.early_checkout_status AS earlyCheckoutStatus,b.early_checkout_requested_at AS earlyCheckoutRequestedAt,
    b.early_checkout_decided_at AS earlyCheckoutDecidedAt,b.early_checkout_refund AS earlyCheckoutRefund,
    b.early_checkout_fee AS earlyCheckoutFee,b.early_checkout_refund_status AS earlyCheckoutRefundStatus
    FROM bookings b JOIN rooms r ON r.id=b.room_id ORDER BY b.created_at DESC`).all();
  return NextResponse.json({ bookings }, { headers: { 'Cache-Control': 'no-store, private' } });
}

export async function PATCH(request: NextRequest) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Akses admin diperlukan.' }, { status: 401 });
  const code = request.nextUrl.searchParams.get('code');
  const parsed = statusSchema.safeParse(await request.json().catch(() => null));
  if (!code || !parsed.success) return NextResponse.json({ error: 'Perubahan status tidak valid.' }, { status: 400 });
  const db = getDb();
  const booking = db.prepare('SELECT code,status,payment_status AS paymentStatus,early_checkout_status AS earlyCheckoutStatus FROM bookings WHERE code=?').get(code) as {code:string;status:string;paymentStatus:string;earlyCheckoutStatus:string|null}|undefined;
  if (!booking || !['pending','confirmed'].includes(booking.status)) return NextResponse.json({ error: 'Booking tidak ditemukan atau statusnya sudah berubah.' }, { status: 409 });
  if (parsed.data.status === 'cancelled' && booking.earlyCheckoutStatus === 'approved') return NextResponse.json({ error: 'Checkout lebih awal sudah disetujui dan refund awal sudah diproses. Booking ini tidak dapat dibatalkan lagi.' }, { status: 409 });
  const refundStatus = parsed.data.status === 'cancelled' && ['paid', 'paid_late'].includes(booking.paymentStatus) ? 'manual_required' : null;
  const now = new Date().toISOString();
  const deleteAt = new Date(Date.parse(`${hotelToday()}T00:00:00Z`)+30*86400000).toISOString().slice(0,10);
  const changed = db.prepare(`UPDATE bookings SET status=?,
      payment_status=CASE WHEN ?='cancelled' AND payment_status='pending' THEN 'cancelled' ELSE payment_status END,
      cancelled_at=CASE WHEN ?='cancelled' THEN ? ELSE cancelled_at END,
      identity_delete_at=CASE WHEN ?='cancelled' THEN ? ELSE identity_delete_at END,
      refund_status=CASE WHEN ?='cancelled' AND ? IS NOT NULL THEN ? ELSE refund_status END,
      early_checkout_status=CASE WHEN ? IN ('cancelled','completed') AND early_checkout_status='pending' THEN 'cancelled' ELSE early_checkout_status END
    WHERE code=? AND status IN ('pending','confirmed')
      AND (?!='confirmed' OR payment_status='paid')
      AND (?!='completed' OR check_out<=?)`).run(parsed.data.status,parsed.data.status,parsed.data.status,now,parsed.data.status,deleteAt,parsed.data.status,refundStatus,refundStatus,parsed.data.status,code,parsed.data.status,parsed.data.status,hotelToday());
  if (changed.changes === 0) return NextResponse.json({ error: 'Booking belum dibayar, tidak ditemukan, status tidak dapat diubah, atau check-out belum tiba.' }, { status: 409 });
  return NextResponse.json({ ok: true });
}
