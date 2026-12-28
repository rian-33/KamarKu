'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  aspects: string[];
  createdAt: string;
};

const aspectOptions = ['Keramahan staf', 'Kebersihan', 'Kenyamanan kamar', 'Sarapan', 'Suasana', 'Lokasi'];

function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span className="review-stars" aria-label={label ?? `${value} dari 5 bintang`}>
      {Array.from({ length: 5 }, (_, index) => (
        <svg key={index} viewBox="0 0 20 20" aria-hidden="true" className={index < value ? 'is-filled' : ''}>
          <path d="m10 1.8 2.45 4.97 5.48.8-3.97 3.87.94 5.46L10 14.32l-4.9 2.58.94-5.46L2.07 7.57l5.48-.8L10 1.8Z" />
        </svg>
      ))}
    </span>
  );
}

function formatReviewDate(value: string) {
  const date = new Date(`${value.replace(' ', 'T')}Z`);
  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedAspects, setSelectedAspects] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/reviews', { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'Ulasan belum dapat dimuat.');
        if (active) setReviews(data.reviews as Review[]);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Ulasan belum dapat dimuat.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const average = useMemo(
    () => reviews.length ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length : 0,
    [reviews],
  );

  function toggleAspect(aspect: string) {
    setSelectedAspects((current) => current.includes(aspect)
      ? current.filter((item) => item !== aspect)
      : current.length < 4 ? [...current, aspect] : current);
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSending(true);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, rating, comment, aspects: selectedAspects }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Ulasan belum dapat dikirim.');
      setReviews((current) => [data.review as Review, ...current]);
      setSubmitted(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Ulasan belum dapat dikirim.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="reviews-layout" aria-label="Ulasan tamu KamarKu">
      <div className="reviews-overview">
        <span className="eyebrow">CERITA DARI PARA TAMU</span>
        <h2>Pengalaman yang <em>dibagikan.</em></h2>
        <p>Setiap cerita membantu kami menyambut tamu berikutnya dengan lebih baik.</p>
        <div className="review-score-card">
          <strong>{reviews.length ? average.toFixed(1) : '—'}</strong>
          <div><Stars value={Math.round(average)} label={reviews.length ? `Rata-rata ${average.toFixed(1)} dari 5` : 'Belum ada penilaian'} /><span>{reviews.length ? `Dari ${reviews.length} ulasan` : 'Belum ada ulasan'}</span></div>
        </div>
        <div className="review-list" aria-live="polite">
          {loading ? <p className="review-empty">Memuat ulasan…</p> : error && reviews.length === 0 ? <p className="review-empty">{error}</p> : reviews.length === 0 ? (
            <div className="review-empty"><span className="review-empty-mark">“</span><h3>Jadilah yang pertama berbagi cerita.</h3><p>Belum ada ulasan tamu. Ceritakan pengalaman Anda setelah menginap di KamarKu.</p></div>
          ) : reviews.map((review) => (
            <article className="review-card" key={review.id}>
              <div className="review-card-top"><Stars value={review.rating} /><time>{formatReviewDate(review.createdAt)}</time></div>
              <p className="review-comment">“{review.comment}”</p>
              {review.aspects.length > 0 && <div className="review-tags">{review.aspects.map((aspect) => <span key={aspect}>{aspect}</span>)}</div>}
              <div className="review-author"><span>{review.name.trim().charAt(0).toUpperCase()}</span><strong>{review.name}</strong></div>
            </article>
          ))}
        </div>
      </div>

      {!submitted ? <form className="review-form" onSubmit={submitReview}>
        <span className="eyebrow">BAGIKAN PENGALAMAN</span>
        <h3>Bagaimana pengalaman Anda?</h3>
        <p>Pilih penilaian, lalu ceritakan hal yang paling berkesan.</p>
        <div className="review-rating-field">
          <span className="review-field-label">Penilaian</span>
          <div className="review-rating-options" role="radiogroup" aria-label="Penilaian dari 1 sampai 5 bintang">
            {[1, 2, 3, 4, 5].map((value) => (
              <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} bintang`} className={rating >= value ? 'selected' : ''} onClick={() => setRating(value)}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m10 1.8 2.45 4.97 5.48.8-3.97 3.87.94 5.46L10 14.32l-4.9 2.58.94-5.46L2.07 7.57l5.48-.8L10 1.8Z" /></svg>
              </button>
            ))}
            <span>{rating ? ['','Kurang sekali','Kurang','Cukup','Memuaskan','Istimewa'][rating] : 'Pilih bintang'}</span>
          </div>
        </div>
        <fieldset className="review-aspects">
          <legend>Hal yang paling berkesan <small>(opsional, pilih hingga 4)</small></legend>
          <div>{aspectOptions.map((aspect) => <button key={aspect} type="button" aria-pressed={selectedAspects.includes(aspect)} className={selectedAspects.includes(aspect) ? 'selected' : ''} onClick={() => toggleAspect(aspect)}>{aspect}</button>)}</div>
        </fieldset>
        <label className="review-input-label">Nama<input required minLength={2} maxLength={60} value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama Anda" autoComplete="name" /></label>
        <label className="review-input-label">Cerita Anda<textarea required minLength={10} maxLength={800} rows={5} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Apa yang membuat pengalaman menginap Anda berkesan?" /></label>
        {error && <p className="review-form-message error" role="alert">{error}</p>}
        <button className="button review-submit" disabled={sending || rating === 0}>{sending ? 'Mengirim ulasan…' : 'Kirim ulasan'}</button>
        <small className="review-form-note">Dengan mengirim ulasan, nama dan cerita Anda akan terlihat di halaman ini.</small>
      </form> : <div className="review-form review-success" role="status" aria-live="polite">
        <div className="review-success-mark" aria-hidden="true">
          <svg viewBox="0 0 52 52">
            <circle className="review-success-ring" cx="26" cy="26" r="22" />
            <path className="review-success-check" d="M16 27l7 7 13-15" />
          </svg>
        </div>
        <span className="eyebrow">ULASAN TERKIRIM</span>
        <h3>Terima kasih sudah berbagi.</h3>
        <p>Cerita Anda membantu tamu lain mengenal KamarKu.</p>
        <Stars value={rating} label={`Penilaian Anda ${rating} dari 5 bintang`} />
        <div className="review-success-summary"><strong>{name}</strong><span>“{comment}”</span></div>
        <button type="button" className="button button-outline review-another" onClick={() => { setSubmitted(false); setName(''); setRating(0); setComment(''); setSelectedAspects([]); }}>Kirim ulasan lainnya</button>
      </div>}
    </section>
  );
}
