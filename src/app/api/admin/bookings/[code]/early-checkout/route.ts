import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminRequest } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { earlyCheckoutQuote } from '@/lib/early-checkout';

export const runtime = 'nodejs';

const actionSchema = z.object({ action: z.enum(['approve', 'reject']) });

type BookingRow = {
  code: string;
  status: string;
  paymentStatus: string;
  checkIn: string;
  checkOut: string;
  total: number;
  earlyCheckoutDate: string | null;
  earlyCheckoutStatus: string | null;
  earlyCheckoutOriginalCheckOut: string | null;
};

export async function PATCH(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Akses admin diperlukan.' }, { status: 401 });
  const parsed = actionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Keputusan checkout lebih awal tidak valid.' }, { status: 400 });

  const { code } = await context.params;
  const db = getDb();
  const booking = db.prepare(`
    SELECT code,status,payment_status AS paymentStatus,
      check_in AS checkIn,check_out AS checkOut,total,early_checkout_date AS earlyCheckoutDate,
      early_checkout_status AS earlyCheckoutStatus,
      early_checkout_original_check_out AS earlyCheckoutOriginalCheckOut
    FROM bookings WHERE code=?
  `).get(code.toUpperCase()) as BookingRow | undefined;

  if (!booking) return NextResponse.json({ error: 'Booking tidak ditemukan.' }, { status: 404 });
  if (booking.earlyCheckoutStatus !== 'pending' || !booking.earlyCheckoutDate) {
    return NextResponse.json({ error: 'Tidak ada permintaan checkout lebih awal yang menunggu keputusan.' }, { status: 409 });
  }
  if (booking.status !== 'confirmed') {
    return NextResponse.json({ error: 'Booking ini sudah tidak dapat diubah.' }, { status: 409 });
  }

  const now = new Date().toISOString();
  if (parsed.data.action === 'reject') {
    const rejected = db.prepare(`
      UPDATE bookings SET early_checkout_status='rejected',early_checkout_decided_at=?
      WHERE code=? AND status='confirmed' AND early_checkout_status='pending'
    `).run(now, booking.code);
    if (!rejected.changes) return NextResponse.json({ error: 'Status permintaan sudah berubah. Muat ulang lalu periksa kembali.' }, { status: 409 });
    return NextResponse.json({ ok: true, status: 'rejected', message: 'Permintaan checkout lebih awal ditolak.' });
  }

  const originalCheckOut = booking.earlyCheckoutOriginalCheckOut ?? booking.checkOut;
  const quote = earlyCheckoutQuote(
    { checkIn: booking.checkIn, checkOut: originalCheckOut, total: booking.total },
    booking.earlyCheckoutDate,
  );
  if (!quote) {
    return NextResponse.json({ error: 'Tanggal checkout lebih awal sudah tidak valid terhadap booking ini.' }, { status: 409 });
  }

  const refundStatus = quote.refund > 0 ? 'manual_required' : 'not_required';

  const approved = db.prepare(`
    UPDATE bookings SET early_checkout_status='approved',early_checkout_decided_at=?,
      early_checkout_refund=?,early_checkout_fee=?,early_checkout_refund_status=?,check_out=?
    WHERE code=? AND status='confirmed' AND early_checkout_status='pending' AND check_out=?
  `).run(now, quote.refund, quote.fee, refundStatus, quote.requestedCheckOut, booking.code, originalCheckOut);

  if (!approved.changes) {
    return NextResponse.json({ error: 'Status booking berubah. Muat ulang lalu periksa kembali.' }, { status: 409 });
  }

  return NextResponse.json({
    ok: true,
    status: 'approved',
    refundStatus,
    refund: quote.refund,
    fee: quote.fee,
    message: refundStatus === 'manual_required'
      ? 'Checkout lebih awal disetujui. Refund akan diproses manual oleh hotel.'
      : 'Checkout lebih awal disetujui. Tidak ada refund yang perlu diproses.',
  });
}
