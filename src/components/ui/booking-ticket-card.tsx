/*
From Uiverse.io by zeeshan_2112 - https://uiverse.io/zeeshan_2112/shy-rattlesnake-3
MIT License, Copyright (c) zeeshan_2112 (zeeshan khan)
*/
'use client';

import styles from './booking-ticket-card.module.css';

export interface BookingTicketCardProps {
  brand?: string;
  passType?: string;
  title: string;
  subtitle: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  totalLabel: string;
  barcodeId: string;
  stubLabel?: string;
  stubValue: string | number;
  className?: string;
}

export function BookingTicketCard({
  brand = 'KAMARKU',
  passType = 'Reservasi',
  title,
  subtitle,
  guestName,
  checkIn,
  checkOut,
  totalLabel,
  barcodeId,
  stubLabel = 'Tamu',
  stubValue,
  className = '',
}: BookingTicketCardProps) {
  return (
    <div className={[styles.canvas, className].filter(Boolean).join(' ')}>
      <div className={styles.wrapper}>
        <article className={styles.ticket} aria-label={`Ringkasan reservasi ${title}`}>
          <div className={styles.main}>
            <div className={styles.content}>
              <div className={styles.header}>
                <div className={styles.logo}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {brand}
                </div>
                <div className={styles.type}>{passType}</div>
              </div>
              <div className={styles.title}>{title}</div>
              <div className={styles.subtitle}>{subtitle}</div>
              <div className={styles.details}>
                <div className={styles.detailItem}>
                  <span className={styles.label}>Nama</span>
                  <span className={styles.value}>{guestName}</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.label}>Check-in</span>
                  <span className={styles.value}>{checkIn}</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.label}>Check-out</span>
                  <span className={styles.value}>{checkOut}</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.label}>Total</span>
                  <span className={[styles.value, styles.valuePrice].join(' ')}>{totalLabel}</span>
                </div>
              </div>
            </div>
            <div className={styles.perforation} aria-hidden="true">
              <div className={styles.perfLine} />
            </div>
          </div>
          <div className={styles.stub}>
            <div className={styles.barcodeContainer}>
              <div className={styles.barcode} aria-hidden="true" />
              <div className={styles.barcodeId}>{barcodeId}</div>
            </div>
            <div className={styles.admit}>
              <div className={styles.admitText}>{stubLabel}</div>
              <div className={styles.admitNum}>{stubValue}</div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
