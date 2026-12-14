'use client';

import { FormEvent, useEffect, useState } from 'react';
import { addDays } from '@/lib/date';
import { earlyCheckoutQuote, isIsoDate } from '@/lib/early-checkout';

type Booking = {
  code: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  total: number;
  status: string;
  paymentStatus: string;
  refundStatus: string | null;
  earlyCheckoutDate: string | null;
  earlyCheckoutOriginalCheckOut: string | null;
  earlyCheckoutStatus: string | null;
  earlyCheckoutRequestedAt: string | null;
  earlyCheckoutDecidedAt: string | null;
  earlyCheckoutRefund: number | null;
  earlyCheckoutFee: number | null;
  earlyCheckoutRefundStatus: string | null;
};

const money = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
const earlyCheckoutLabels: Record<string, string> = {
  pending: 'Menunggu konfirmasi admin',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  cancelled: 'Dibatalkan',
};
function refundStatusLabel(value: string | null) {
  if (!value) return 'Belum diproses';
  if (value === 'not_required') return 'Tidak ada refund';
  if (value === 'demo_simulated') return 'Simulasi, tidak ada dana nyata';
  if (value === 'refund_requested') return 'Permintaan refund sudah dikirim ke Midtrans';
  if (value === 'manual_required') return 'Refund akan diproses manual oleh hotel';
  if (value === 'processing') return 'Refund sedang diproses';
  return value;
}

export default function BookingResultPage() {
  const [code, setCode] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [email, setEmail] = useState('');
  const [earlyEmail, setEarlyEmail] = useState('');
  const [earlyCheckOut, setEarlyCheckOut] = useState('');
  const [message, setMessage] = useState('');
  const [earlyMessage, setEarlyMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [earlyBusy, setEarlyBusy] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  async function refresh(bookingCode: string) {
    const response = await fetch(`/api/bookings/${encodeURIComponent(bookingCode)}`, { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? 'Status booking gagal dimuat.');
    const simulated = new URLSearchParams(window.location.search).get('demo') === 'true';
    setBooking({ ...data.booking, paymentStatus: simulated ? `${data.booking.paymentStatus} (simulasi)` : data.booking.paymentStatus });
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const bookingCode = params.get('code')?.trim() ?? '';
    setCode(bookingCode);
    setDemoMode(params.get('demo') === 'true');
    if (!bookingCode) return;
    void refresh(bookingCode).catch((error) => setMessage(error instanceof Error ? error.message : 'Status booking gagal dimuat.'));
  }, []);

  useEffect(() => {
    if (!code || !booking) return;
    if (booking.status !== 'pending' && booking.earlyCheckoutStatus !== 'pending') return;
    const timer = window.setInterval(() => void refresh(code).catch(() => undefined), 4000);
    return () => window.clearInterval(timer);
  }, [code, booking?.status, booking?.earlyCheckoutStatus]);

  useEffect(() => {
    if (!booking) return;
    setEarlyCheckOut((current) => {
      const min = addDays(booking.checkIn, 1);
      const max = addDays(booking.checkOut, -1);
      return min <= max && (!current || current < min || current > max) ? min : current;
    });
  }, [booking]);

  async function cancel(event: FormEvent) {
    event.preventDefault();
    if (!booking) return;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(booking.code)}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Pembatalan gagal diproses.');
      setMessage(demoMode ? `${data.message} Mode simulasi: tidak ada dana nyata.` : data.message);
      await refresh(booking.code);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Pembatalan gagal diproses.');
    } finally {
      setBusy(false);
    }
  }

  async function requestEarlyCheckout(event: FormEvent) {
    event.preventDefault();
    if (!booking) return;
    setEarlyBusy(true);
    setEarlyMessage('');
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(booking.code)}/early-checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: earlyEmail, checkOut: earlyCheckOut }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Permintaan checkout lebih awal gagal dikirim.');
      setEarlyMessage(demoMode ? `${data.message} Refund akan disimulasikan tanpa dana nyata.` : data.message);
      await refresh(booking.code);
    } catch (error) {
      setEarlyMessage(error instanceof Error ? error.message : 'Permintaan checkout lebih awal gagal dikirim.');
    } finally {
      setEarlyBusy(false);
    }
  }

  const earlyMin = booking ? addDays(booking.checkIn, 1) : '';
  const earlyMax = booking ? addDays(booking.checkOut, -1) : '';
  const canShorten = !!booking && earlyMin <= earlyMax;
  const canRequestEarly = !!booking
    && booking.status === 'confirmed'
    && booking.paymentStatus.startsWith('paid')
    && !['pending', 'approved'].includes(booking.earlyCheckoutStatus ?? '');
  const quote = booking && isIsoDate(earlyCheckOut) ? earlyCheckoutQuote(booking, earlyCheckOut) : null;

  return (
    <main style={{ minHeight: '100vh', background: '#f7f6f2', padding: '64px 20px', color: '#17392f' }}>
      <section style={{ maxWidth: 680, margin: '0 auto', background: '#fff', padding: 'clamp(24px,6vw,52px)', boxShadow: '0 12px 40px #17392f14' }}>
        <a href="/" style={{ color: '#35694f' }}>← Kembali ke KamarKu</a>
        <p style={{ letterSpacing: '.16em', fontSize: 12, marginTop: 32 }}>KAMARKU · STATUS RESERVASI</p>
        <h1 style={{ fontFamily: 'Georgia,serif', fontWeight: 400, fontSize: 'clamp(32px,6vw,48px)', margin: '8px 0 20px' }}>Terima kasih telah memesan.</h1>
        {!code ? (
          <p>Kode booking tidak ditemukan pada tautan ini.</p>
        ) : !booking ? (
          <p>{message || 'Memuat status booking…'}</p>
        ) : (
          <>
            <p>Kode booking <strong>{booking.code}</strong></p>
            <p>{booking.roomName} · {booking.checkIn} – {booking.checkOut}</p>
            {booking.earlyCheckoutStatus === 'approved' && booking.earlyCheckoutOriginalCheckOut && booking.earlyCheckoutOriginalCheckOut !== booking.checkOut && (
              <p style={{ marginTop: -8 }}>Checkout lebih awal dari jadwal semula {booking.earlyCheckoutOriginalCheckOut}.</p>
            )}
            <p>Total {money(booking.total)}</p>
            <div style={{ background: '#f1f5f1', padding: 18, margin: '24px 0' }}>
              <strong>Status pembayaran: {booking.paymentStatus}</strong>
              <p style={{ marginBottom: 0 }}>
                {booking.status === 'confirmed'
                  ? 'Pembayaran terverifikasi dan booking Anda dikonfirmasi.'
                  : booking.status === 'pending'
                    ? 'Menunggu konfirmasi pembayaran dari Midtrans. Halaman ini memperbarui status otomatis.'
                    : 'Status booking: ' + booking.status + '.'}
                {booking.refundStatus === 'demo_no_refund'
                  ? ' Pembatalan simulasi selesai; tidak ada dana yang diproses.'
                  : booking.refundStatus ? ` Status refund: ${booking.refundStatus}.` : ''}
              </p>
            </div>

            {booking.earlyCheckoutStatus && booking.earlyCheckoutDate && (
              <div style={{ background: '#fbf7ec', border: '1px solid #e4d6bc', padding: 18, margin: '24px 0' }}>
                <strong>Permintaan checkout lebih awal: {booking.earlyCheckoutDate}</strong>
                <p>Status: {earlyCheckoutLabels[booking.earlyCheckoutStatus] ?? booking.earlyCheckoutStatus}</p>
                <p style={{ marginBottom: 0 }}>
                  Refund {money(booking.earlyCheckoutRefund ?? 0)} · biaya checkout lebih awal {money(booking.earlyCheckoutFee ?? 0)}.
                  {' '}Proses refund: {refundStatusLabel(booking.earlyCheckoutRefundStatus)}.
                </p>
              </div>
            )}

            {canRequestEarly && canShorten && (
              <form onSubmit={requestEarlyCheckout} style={{ display: 'grid', gap: 12, borderTop: '1px solid #ddd', paddingTop: 22, marginTop: 22 }}>
                <h2 style={{ fontFamily: 'Georgia,serif', fontWeight: 400 }}>Ajukan checkout lebih awal</h2>
                <p>Refund dihitung dari nilai malam yang tidak terpakai, dikurangi biaya satu malam sebagai kompensasi hotel. Permintaan menunggu konfirmasi admin.</p>
                <label>
                  Tanggal checkout baru
                  <input type="date" required min={earlyMin} max={earlyMax} value={earlyCheckOut} onChange={(event) => setEarlyCheckOut(event.target.value)} style={{ display: 'block', width: '100%', padding: 12, marginTop: 6, border: '1px solid #ccc' }} />
                </label>
                {quote && (
                  <p style={{ background: '#f1f5f1', padding: 12, margin: 0 }}>
                    {quote.unusedNights} malam tidak terpakai senilai {money(quote.unusedValue)}. Biaya checkout lebih awal {money(quote.fee)}. Estimasi refund <strong>{money(quote.refund)}</strong>.
                  </p>
                )}
                <label>
                  Email yang dipakai saat booking
                  <input type="email" required value={earlyEmail} onChange={(event) => setEarlyEmail(event.target.value)} style={{ display: 'block', width: '100%', padding: 12, marginTop: 6, border: '1px solid #ccc' }} />
                </label>
                <button disabled={earlyBusy || !quote} style={{ padding: 13, background: earlyBusy || !quote ? '#9aaba2' : '#295c45', color: '#fff', border: 0, cursor: earlyBusy || !quote ? 'not-allowed' : 'pointer' }}>
                  {earlyBusy ? 'Mengirim…' : 'Kirim permintaan checkout lebih awal'}
                </button>
              </form>
            )}

            {booking.status === 'confirmed' && !canShorten && !booking.earlyCheckoutStatus && (
              <p style={{ marginTop: 22 }}>Checkout lebih awal dapat diajukan untuk booking dengan masa inap lebih dari satu malam.</p>
            )}

            {['pending', 'confirmed'].includes(booking.status) && booking.earlyCheckoutStatus !== 'approved' && (
              <form onSubmit={cancel} style={{ display: 'grid', gap: 12, borderTop: '1px solid #ddd', paddingTop: 22, marginTop: 22 }}>
                <h2 style={{ fontFamily: 'Georgia,serif', fontWeight: 400 }}>Batalkan booking</h2>
                <p>Pembatalan tersedia sampai 2 jam sebelum check-in pukul 14.00 WITA. Refund mengikuti metode pembayaran dan dapat memerlukan proses manual hotel.</p>
                <label>
                  Email yang dipakai saat booking
                  <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} style={{ display: 'block', width: '100%', padding: 12, marginTop: 6, border: '1px solid #ccc' }} />
                </label>
                <button disabled={busy} style={{ padding: 13, background: '#295c45', color: '#fff', border: 0, cursor: 'pointer' }}>{busy ? 'Memproses…' : 'Ajukan pembatalan'}</button>
              </form>
            )}

            {earlyMessage && <p role="status" style={{ marginTop: 20 }}>{earlyMessage}</p>}
            {message && <p role="status" style={{ marginTop: 20 }}>{message}</p>}
          </>
        )}
      </section>
    </main>
  );
}
