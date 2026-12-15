'use client';

import { useEffect, useState } from 'react';
import { DummyQr } from '@/components/dummy-qr';
import { dummyPayment, type PaymentMethod } from '@/lib/payment';

type Booking = {
  code: string;
  name: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  status: string;
  paymentStatus: string;
  paymentExpiresAt: string | null;
  paidAt: string | null;
};

const money = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
const dateTime = (value: string | null) => value
  ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
  : '-';

export default function PaymentPage() {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('qris');
  const [message, setMessage] = useState('Memuat detail pembayaran…');
  const [copied, setCopied] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const bookingCode = new URLSearchParams(window.location.search).get('code')?.trim() ?? '';
    if (!bookingCode) {
      setMessage('Kode booking tidak ditemukan.');
      return;
    }
    fetch(`/api/bookings/${encodeURIComponent(bookingCode)}`, { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'Detail booking gagal dimuat.');
        setBooking(data.booking);
        setMessage('');
      })
      .catch((error: unknown) => setMessage(error instanceof Error ? error.message : 'Detail booking gagal dimuat.'));
  }, []);

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(''), 1800);
    } catch {
      setMessage(`Salin manual: ${value}`);
    }
  }

  async function confirmPayment() {
    if (!booking || busy) return;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(booking.code)}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Pembayaran gagal dikonfirmasi.');
      window.location.assign(`/booking/result?code=${encodeURIComponent(booking.code)}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Pembayaran gagal dikonfirmasi.');
      setBusy(false);
    }
  }

  const paid = !!booking && (['paid', 'paid_late'].includes(booking.paymentStatus) || booking.status === 'confirmed');
  const closed = !!booking && !paid && (booking.status === 'cancelled' || ['cancelled', 'expired', 'failed'].includes(booking.paymentStatus));

  return (
    <main style={{ minHeight: '100vh', background: '#f7f6f2', padding: 'clamp(28px,5vw,64px) 20px', color: '#17392f' }}>
      <section style={{ maxWidth: 880, margin: '0 auto', background: '#fff', padding: 'clamp(24px,5vw,48px)', boxShadow: '0 12px 40px #17392f14' }}>
        <a href="/" style={{ color: '#35694f', textDecoration: 'none' }}>← Kembali ke KamarKu</a>
        <p style={{ letterSpacing: '.16em', fontSize: 12, margin: '30px 0 6px' }}>KAMARKU · PEMBAYARAN</p>
        <h1 style={{ fontFamily: 'Georgia,serif', fontWeight: 400, fontSize: 'clamp(30px,5vw,44px)', margin: '0 0 10px' }}>Selesaikan pembayaran.</h1>
        <p style={{ color: '#5f6f66', lineHeight: 1.6, marginTop: 0 }}>
          Pilih QRIS atau transfer bank, lalu konfirmasi setelah pembayaran dilakukan.
        </p>

        {!booking ? (
          <p role="status" style={{ marginTop: 28 }}>{message || 'Memuat detail pembayaran…'}</p>
        ) : (
          <>
            <div style={{ display: 'grid', gap: 6, background: '#f1f5f1', padding: 20, margin: '26px 0 22px' }}>
              <strong style={{ fontSize: 18 }}>{booking.roomName}</strong>
              <span>{booking.checkIn} – {booking.checkOut} · {booking.guests} tamu</span>
              <span>Kode booking <strong>{booking.code}</strong></span>
              {!paid && !closed && <span style={{ color: '#5f6f66', fontSize: 14 }}>Batas pembayaran {dateTime(booking.paymentExpiresAt)}</span>}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, borderTop: '1px solid #e6e1d7', paddingTop: 18 }}>
              <span>Total yang harus dibayar</span>
              <strong style={{ fontSize: 28, color: '#9a781d' }}>{money(booking.total)}</strong>
            </div>

            {paid ? (
              <div style={{ marginTop: 26, padding: 20, background: '#eef5ee', border: '1px solid #cfe0d1' }}>
                <strong>Pembayaran sudah diterima.</strong>
                <p style={{ margin: '8px 0 0', color: '#5f6f66' }}>Booking {booking.code} sudah tercatat lunas{booking.paidAt ? ` pada ${dateTime(booking.paidAt)}` : ''}.</p>
              </div>
            ) : closed ? (
              <div style={{ marginTop: 26, padding: 20, background: '#fbf0ee', border: '1px solid #e6cdc7' }}>
                <strong>Booking ini tidak lagi menunggu pembayaran.</strong>
                <p style={{ margin: '8px 0 0', color: '#7a4a41' }}>Status pembayaran: {booking.paymentStatus}. Silakan buat booking baru atau hubungi hotel bila perlu bantuan.</p>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>
                  <button
                    type="button"
                    aria-pressed={method === 'qris'}
                    onClick={() => setMethod('qris')}
                    style={{ flex: 1, minHeight: 44, border: '1px solid', borderColor: method === 'qris' ? '#295c45' : '#d9d5ca', borderRadius: 4, background: method === 'qris' ? '#295c45' : '#fff', color: method === 'qris' ? '#fff' : '#17392f', fontWeight: 600, cursor: 'pointer' }}
                  >
                    QRIS
                  </button>
                  <button
                    type="button"
                    aria-pressed={method === 'transfer'}
                    onClick={() => setMethod('transfer')}
                    style={{ flex: 1, minHeight: 44, border: '1px solid', borderColor: method === 'transfer' ? '#295c45' : '#d9d5ca', borderRadius: 4, background: method === 'transfer' ? '#295c45' : '#fff', color: method === 'transfer' ? '#fff' : '#17392f', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Transfer bank
                  </button>
                </div>

                {method === 'qris' ? (
                  <div style={{ display: 'grid', gap: 14, justifyItems: 'center', border: '1px solid #e6e1d7', padding: 'clamp(18px,4vw,28px)', marginTop: 16 }}>
                    <strong style={{ fontSize: 17 }}>{dummyPayment.merchant}</strong>
                    <span style={{ fontSize: 13, color: '#6b7069' }}>NMID {dummyPayment.qrisNmid}</span>
                    <div style={{ background: '#fff', border: '1px solid #e6e1d7', padding: 10 }}>
                      <DummyQr value={`kamarku-dummy:${booking.code}:${booking.total}`} />
                    </div>
                    <p style={{ margin: 0, textAlign: 'center', color: '#5f6f66', lineHeight: 1.6, fontSize: 14 }}>
                      Pindai QR ini dengan aplikasi bank atau e-wallet, masukkan nominal {money(booking.total)}, lalu tekan tombol konfirmasi di bawah.
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: 0, border: '1px solid #e6e1d7', marginTop: 16 }}>
                    {[
                      { label: 'Bank', value: dummyPayment.bankName, copy: false },
                      { label: 'Nomor rekening', value: dummyPayment.bankAccount, copy: true },
                      { label: 'Atas nama', value: dummyPayment.bankHolder, copy: false },
                      { label: 'Nominal transfer', value: money(booking.total), copy: false },
                      { label: 'Berita transfer', value: booking.code, copy: true },
                    ].map((item) => (
                      <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '14px 18px', borderBottom: '1px solid #eeeae2' }}>
                        <span style={{ color: '#6b7069', fontSize: 14 }}>{item.label}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textAlign: 'right', fontWeight: 600 }}>
                          {item.value}
                          {item.copy && (
                            <button
                              type="button"
                              onClick={() => void copy(item.value, item.label)}
                              style={{ border: '1px solid #cfd8cf', borderRadius: 4, background: '#fff', color: '#35694f', padding: '5px 9px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                            >
                              {copied === item.label ? 'Tersalin' : 'Salin'}
                            </button>
                          )}
                        </span>
                      </div>
                    ))}
                    <p style={{ margin: 0, padding: '14px 18px', color: '#5f6f66', fontSize: 14, lineHeight: 1.6 }}>
                      Transfer sesuai nominal dan cantumkan kode booking pada berita transfer agar pembayaran mudah diperiksa.
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void confirmPayment()}
                  style={{ width: '100%', minHeight: 50, marginTop: 18, border: 0, borderRadius: 4, background: busy ? '#9aaba2' : '#295c45', color: '#fff', fontSize: 16, fontWeight: 700, cursor: busy ? 'not-allowed' : 'pointer' }}
                >
                  {busy ? 'Mengonfirmasi…' : 'Saya sudah bayar'}
                </button>
              </>
            )}

            {message && <p role="status" style={{ marginTop: 18 }}>{message}</p>}

            <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid #e6e1d7', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ color: '#6b7069', fontSize: 13 }}>{dummyPayment.note}</span>
              <a href={`/booking/result?code=${encodeURIComponent(booking.code)}`} style={{ color: '#35694f', fontSize: 14 }}>Lihat status booking →</a>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
