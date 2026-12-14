import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { hotelToday } from '@/lib/date';
import { earlyCheckoutQuote, isIsoDate } from '@/lib/early-checkout';

export const runtime = 'nodejs';

type BookingRow = {
  code: string;
  email: string;
  checkIn: string;
  checkOut: string;
  total: number;
  status: string;
  paymentStatus: string;
  earlyCheckoutStatus: string | null;
};

export async function POST(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const body = await request.json().catch(() => null) as { email?: unknown; checkOut?: unknown } | null;
  if (!body || typeof body.email !== 'string' || !body.email.includes('@')) {
    return NextResponse.json({ error: 'Masukkan email yang digunakan untuk booking.' }, { status: 400 });
  }
  if (!isIsoDate(body.checkOut)) {
    return NextResponse.json({ error: 'Tanggal checkout baru tidak valid.' }, { status: 400 });
  }

  const booking = getDb().prepare(`
    SELECT code,email,check_in AS checkIn,check_out AS checkOut,total,status,
      payment_status AS paymentStatus,early_checkout_status AS earlyCheckoutStatus
    FROM bookings WHERE code=?
  `).get(code.toUpperCase()) as BookingRow | undefined;

  if (!booking || booking.email.toLowerCase() !== body.email.trim().toLowerCase()) {
    return NextResponse.json({ error: 'Booking tidak ditemukan atau data tidak cocok.' }, { status: 404 });
  }
  if (booking.status !== 'confirmed') {
    return NextResponse.json({ error: 'Checkout lebih awal hanya tersedia untuk booking yang sudah terkonfirmasi.' }, { status: 409 });
  }
  if (!['paid', 'paid_late'].includes(booking.paymentStatus)) {
    return NextResponse.json({ error: 'Checkout lebih awal dapat diajukan setelah pembayaran terverifikasi.' }, { status: 409 });
  }
  if (booking.earlyCheckoutStatus === 'pending') {
    return NextResponse.json({ error: 'Permintaan checkout lebih awal sebelumnya masih menunggu konfirmasi admin.' }, { status: 409 });
  }
  if (booking.earlyCheckoutStatus === 'approved') {
    return NextResponse.json({ error: 'Checkout lebih awal untuk booking ini sudah disetujui.' }, { status: 409 });
  }
  if (body.checkOut < hotelToday()) {
    return NextResponse.json({ error: 'Tanggal checkout baru tidak boleh di masa lalu.' }, { status: 400 });
  }

  const quote = earlyCheckoutQuote(booking, body.checkOut);
  if (!quote) {
    return NextResponse.json({ error: 'Tanggal checkout baru harus setelah check-in dan sebelum tanggal checkout semula.' }, { status: 400 });
  }

  const db = getDb();
  const now = new Date().toISOString();
  const result = db.prepare(`
    UPDATE bookings SET early_checkout_date=?,early_checkout_original_check_out=check_out,
      early_checkout_status='pending',early_checkout_requested_at=?,early_checkout_decided_at=NULL,
      early_checkout_refund=?,early_checkout_fee=?,early_checkout_refund_status=NULL
    WHERE code=? AND status='confirmed' AND check_in=? AND check_out=?
      AND COALESCE(early_checkout_status,'') NOT IN ('pending','approved')
  `).run(quote.requestedCheckOut, now, quote.refund, quote.fee, booking.code, booking.checkIn, booking.checkOut);

  if (!result.changes) {
    return NextResponse.json({ error: 'Status booking berubah. Muat ulang lalu periksa kembali.' }, { status: 409 });
  }

  return NextResponse.json({
    ok: true,
    request: {
      checkOut: quote.requestedCheckOut,
      status: 'pending',
      refund: quote.refund,
      fee: quote.fee,
      unusedNights: quote.unusedNights,
      nightlyRate: quote.nightlyRate,
    },
    message: 'Permintaan checkout lebih awal dikirim dan menunggu konfirmasi admin.',
  });
}
