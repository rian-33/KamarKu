/*
From Uiverse.io by mayankk234 - https://uiverse.io/mayankk234/warm-sloth-28
MIT License, Copyright (c) 0xnihilism (0xNihilist ), mayankk234 (Mayank)
*/
'use client';

import { HotelIcon } from '@/components/hotel-icon';
import styles from './room-card.module.css';

export interface RoomCardProps {
  name: string;
  description: string;
  priceLabel: string;
  capacity: number;
  available: number;
  image: string;
  amenities: string[];
  onBook: () => void;
}

export function RoomCard({
  name,
  description,
  priceLabel,
  capacity,
  available,
  image,
  amenities,
  onBook,
}: RoomCardProps) {
  const badgeClass = [
    styles.badge,
    available === 0 ? styles.badgeFull : available <= 2 ? styles.badgeFew : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={styles.card}>
      <div className={styles.media} style={{ backgroundImage: `url(${image})` }}>
        <span className={badgeClass}>
          {available ? `${available} kamar tersedia` : 'Penuh'}
        </span>
      </div>
      <div className={styles.header}>
        <div className={styles.icon} aria-hidden="true">
          <HotelIcon name="bed" size={22} />
        </div>
        <div className={styles.titleGroup}>
          <h3 className={styles.title}>{name}</h3>
          <span className={styles.price}>
            {priceLabel}
            <small> / malam</small>
          </span>
        </div>
      </div>
      <div className={styles.message}>
        <p className={styles.description}>{description}</p>
        <div className={styles.meta}>
          <HotelIcon name="user" size={14} />
          <span>Hingga {capacity} tamu</span>
        </div>
        <div className={styles.amenities}>
          {amenities.map((amenity) => (
            <span className={styles.amenity} key={amenity}>
              {amenity}
            </span>
          ))}
        </div>
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          disabled={!available}
          onClick={onBook}
        >
          <span>{available ? 'Pesan kamar' : 'Tidak tersedia'}</span>
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </article>
  );
}
