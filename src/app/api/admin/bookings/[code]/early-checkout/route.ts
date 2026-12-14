import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminRequest } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { earlyCheckoutQuote } from '@/lib/early-checkout';
import { getMidtransStatus, requestMidtransRefund } from '@/lib/midtrans';

export const runtime = 'nodejs';

const actionSchema = z.object({ action: z.enum(['approve', 'reject']) });

type BookingRow = {
  code: string;
  status: string;
  paymentStatus: string;
  orderId: string | null;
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
    SELECT code,status,payment_status AS paymentStatus,payment_order_id AS orderId,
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

  const demoMode = process.env.NODE_ENV !== 'production' && process.env.PAYMENT_DEMO_MODE === 'true';
  let refundStatus = 'not_required';
  if (quote.refund > 0) {
    if (demoMode) refundStatus = 'demo_simulated';
    else if (!process.env.MIDTRANS_SERVER_KEY || booking.paymentStatus !== 'paid') refundStatus = 'manual_required';
    else refundStatus = 'processing';
  }

  const approved = db.prepare(`
    UPDATE bookings SET early_checkout_status='approved',early_checkout_decided_at=?,
      early_checkout_refund=?,early_checkout_fee=?,early_checkout_refund_status=?,check_out=?
    WHERE code=? AND status='confirmed' AND early_checkout_status='pending' AND check_out=?
  `).run(now, quote.refund, quote.fee, refundStatus, quote.requestedCheckOut, booking.code, originalCheckOut);

  if (!approved.changes) {
    return NextResponse.json({ error: 'Status booking berubah. Muat ulang lalu periksa kembali.' }, { status: 409 });
  }

  if (refundStatus === 'processing') {
    try {
      const provider = await getMidtransStatus(booking.orderId ?? booking.code);
      if (provider.transaction_status === 'settlement' || provider.transaction_status === 'capture') {
        await requestMidtransRefund(booking.orderId ?? booking.code, quote.refund, `early-${booking.code}`, 'Checkout lebih awal dari tanggal booking');
        refundStatus = 'refund_requested';
      } else {
        refundStatus = 'manual_required';
      }
    } catch {
      refundStatus = 'manual_required';
    }
    db.prepare(`UPDATE bookings SET early_checkout_refund_status=? WHERE code=? AND early_checkout_status='approved' AND early_checkout_refund_status='processing'`)
      .run(refundStatus, booking.code);
  }

  const message = refundStatus === 'refund_requested'
    ? 'Checkout lebih awal disetujui dan permintaan refund sudah dikirim ke Midtrans.'
    : refundStatus === 'demo_simulated'
      ? 'Checkout lebih awal disetujui. Refund hanya simulasi; tidak ada dana nyata yang diproses.'
      : refundStatus === 'manual_required'
        ? 'Checkout lebih awal disetujui. Refund perlu diproses manual karena pembayaran tidak dapat direfund otomatis.'
        : 'Checkout lebih awal disetujui. Tidak ada refund yang perlu diproses.';

  return NextResponse.json({
    ok: true,
    status: 'approved',
    refundStatus,
    refund: quote.refund,
    fee: quote.fee,
    message,
  });
}
