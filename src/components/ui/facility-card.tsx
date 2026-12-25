/*
From Uiverse.io by mayankk234 - https://uiverse.io/mayankk234/warm-sloth-28
MIT License, Copyright (c) 0xnihilism (0xNihilist ), mayankk234 (Mayank)
*/
'use client';

import { HotelIcon, type HotelIconName } from '@/components/hotel-icon';
import styles from './facility-card.module.css';

export interface FacilityCardProps {
  name: string;
  category: string;
  description: string;
  image: string;
  icon?: HotelIconName;
  hours?: string;
  onOpen: () => void;
}

export function FacilityCard({
  name,
  category,
  description,
  image,
  icon = 'sparkles',
  hours,
  onOpen,
}: FacilityCardProps) {
  const imageUrl = image.startsWith('http')
    ? image
    : `https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=80`;

  return (
    <article className={styles.card}>
      <div className={styles.media} style={{ backgroundImage: `url(${imageUrl})` }}>
        <span className={styles.badge}>{category}</span>
      </div>
      <div className={styles.header}>
        <div className={styles.icon} aria-hidden="true">
          <HotelIcon name={icon} size={22} />
        </div>
        <h3 className={styles.title}>{name}</h3>
      </div>
      <div className={styles.message}>
        <p className={styles.description}>{description}</p>
        {hours && (
          <div className={styles.hours}>
            <HotelIcon name="clock" size={14} />
            <span>{hours}</span>
          </div>
        )}
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={onOpen}
          aria-label={`Lihat detail ${name}`}
        >
          <span>Lihat detail &amp; jam</span>
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </article>
  );
}
