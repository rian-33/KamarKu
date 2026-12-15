import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { hotelToday } from '@/lib/date';

export const runtime = 'nodejs';
const CUTOFF_HOUR_WITA = 12; // Check-in begins at 14:00 WITA; cancellations close two hours earlier.
function cancellationDeadline(checkIn: string) { return Date.parse(`${checkIn}T${String(CUTOFF_HOUR_WITA).padStart(2,'0')}:00:00+08:00`); }
function addRetentionDays(date: string) { return new Date(Date.parse(`${date}T00:00:00Z`)+30*86400000).toISOString().slice(0,10); }

export async function POST(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const body = await request.json().catch(() => null) as { email?: unknown } | null;
  if (typeof body?.email !== 'string' || !body.email.includes('@')) return NextResponse.json({ error: 'Masukkan email yang digunakan untuk booking.' }, { status: 400 });
  const db = getDb();
  const booking = db.prepare('SELECT code,email,check_in AS checkIn,status,payment_status AS paymentStatus,early_checkout_status AS earlyCheckoutStatus FROM bookings WHERE code=?').get(code.toUpperCase()) as { code:string;email:string;checkIn:string;status:string;paymentStatus:string;earlyCheckoutStatus:string|null }|undefined;
  if (!booking || booking.email.toLowerCase() !== body.email.trim().toLowerCase()) return NextResponse.json({ error: 'Booking tidak ditemukan atau data tidak cocok.' }, { status: 404 });
  if (!['pending','confirmed'].includes(booking.status)) return NextResponse.json({ error: 'Booking ini sudah tidak dapat dibatalkan.' }, { status: 409 });
  if (booking.earlyCheckoutStatus === 'approved') return NextResponse.json({ error: 'Checkout lebih awal sudah disetujui dan refund awal sudah diproses. Hubungi hotel untuk perubahan berikutnya.' }, { status: 409 });
  if (Date.now() >= cancellationDeadline(booking.checkIn)) return NextResponse.json({ error: 'Batas pembatalan sudah lewat. Pembatalan tersedia sampai 2 jam sebelum check-in pukul 14.00 WITA.' }, { status: 409 });

  const refundStatus = ['paid', 'paid_late'].includes(booking.paymentStatus) ? 'manual_required' : 'not_required';
  const cancelledAt = new Date().toISOString();
  const result = db.prepare("UPDATE bookings SET status='cancelled',payment_status=CASE WHEN payment_status='pending' THEN 'cancelled' ELSE payment_status END,refund_status=?,cancelled_at=?,identity_delete_at=?,early_checkout_status=CASE WHEN early_checkout_status='pending' THEN 'cancelled' ELSE early_checkout_status END WHERE code=? AND status IN ('pending','confirmed')").run(refundStatus,cancelledAt,addRetentionDays(hotelToday()),booking.code);
  if (!result.changes) return NextResponse.json({ error: 'Status booking berubah. Muat ulang lalu periksa kembali.' }, { status: 409 });
  return NextResponse.json({
    ok: true,
    status: 'cancelled',
    refundStatus,
    message: refundStatus === 'manual_required'
      ? 'Booking dibatalkan. Tim hotel akan memproses refund secara manual.'
      : 'Booking dibatalkan.',
  });
}
