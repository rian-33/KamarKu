/*
From Uiverse.io by 0xnihilism - https://uiverse.io/0xnihilism/curvy-mouse-46
MIT License, Copyright (c) 0xnihilism (0xNihilist ), 0xnihilism (0xNihilist )
*/
'use client';

import { HotelIcon } from '@/components/hotel-icon';
import styles from './meal-card.module.css';

export interface MealCardProps {
  type: string;
  time: string;
  dishes: string[];
}

function getMealBadge(type: string) {
  const lower = type.toLowerCase();
  if (lower.includes('sarapan') || lower.includes('breakfast')) return 'PAGI';
  if (lower.includes('siang') || lower.includes('lunch')) return 'SIANG';
  if (lower.includes('malam') || lower.includes('dinner')) return 'MALAM';
  return 'HARIAN';
}

export function MealCard({ type, time, dishes }: MealCardProps) {
  const isDinner = type.toLowerCase().includes('malam') || type.toLowerCase().includes('dinner');

  return (
    <article className={styles.container}>
      <div className={styles.header}>
        <span className={styles.title}>{type.toUpperCase()}</span>
        <span className={styles.subtitle}>
          <HotelIcon name={isDinner ? 'moon' : 'sun'} size={16} />
          {time || 'Waktu akan diumumkan'}
        </span>
      </div>
      <div className={styles.body}>
        <p className={styles.label}>MENU PILIHAN HARI INI</p>
        <ul className={styles.list}>
          {dishes.map((dish) => (
            <li className={styles.item} key={dish}>
              <span className={styles.bullet} aria-hidden="true">✳</span>
              <span>{dish}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.decor} aria-hidden="true">
        {getMealBadge(type)}
      </div>
    </article>
  );
}
