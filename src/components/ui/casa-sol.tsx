"use client";

import { gsap } from "gsap";
import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import styles from "./casa-sol.module.css";

export interface CasaSolProps {
  className?: string;
  theme?: "auto" | "light" | "dark";
  title?: string;
  accent?: string;
  location?: string;
  dayImage?: string;
  nightImage?: string;
  onExploreRooms?: () => void;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function CasaSol({
  className = "",
  theme = "auto",
  title = "Temukan tenang,",
  accent = "rasakan rumah.",
  location = "Ubud, Bali",
  dayImage = "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=2200&q=90",
  nightImage,
  onExploreRooms,
}: CasaSolProps) {
  const playhead = useRef({ value: 0 });
  const tween = useRef<gsap.core.Tween | null>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      tween.current?.kill();
    };
  }, []);

  function seek(value: number) {
    tween.current?.kill();
    const next = clamp(value);
    playhead.current.value = next;
    setProgress(next);
  }

  function animateTo(value: number) {
    tween.current?.kill();
    const target = clamp(value);
    if (reducedMotion) {
      seek(target);
      return;
    }
    tween.current = gsap.to(playhead.current, {
      value: target,
      duration: 1.15,
      ease: "sine.inOut",
      onUpdate: () => setProgress(playhead.current.value),
    });
  }

  const minutes = Math.round(360 + progress * 720);
  const hour = Math.floor(minutes / 60);
  const minute = String(minutes % 60).padStart(2, "0");
  const time = (hour % 12 || 12) + ":" + minute + (hour < 12 ? " AM" : " PM");
  const phase =
    progress < 0.2 ? "Pagi yang tenang" :
    progress < 0.48 ? "Cahaya siang" :
    progress < 0.72 ? "Menjelang senja" :
    progress < 0.9 ? "Senja di Ubud" : "Malam yang hangat";
  const sunX = 12 + progress * 76;
  const sunY = 11 + Math.sin(progress * Math.PI) * 23;
  const glow = Math.sin(progress * Math.PI);

  return (
    <section
      className={[styles.root, className].filter(Boolean).join(" ")}
      data-appearance={theme === "auto" ? undefined : theme}
      aria-label="Suasana KamarKu sepanjang hari"
      style={{
        "--sun-x": sunX + "%",
        "--sun-y": sunY + "%",
      } as CSSProperties}
    >
      <div className={styles.scene}>
        <img className={styles.day} src={dayImage} alt="Kolam renang tropis di KamarKu Ubud" draggable="false" />
        <img className={styles.night} src={nightImage || dayImage} alt="" aria-hidden="true" draggable="false" style={{ opacity: progress * 0.78 }} />
        <div className={styles.warmth} style={{ opacity: glow * 0.72 }} />
        <div className={styles.shade} />
        <div className={styles.sun} aria-hidden="true" />
      </div>

      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">K</span>
          <span>Kamar<span className={styles.brandLight}>Ku</span><small>HOTEL &amp; RETREAT</small></span>
        </div>
        <div className={styles.place}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.7" /></svg>
          {location}
        </div>
      </header>

      <div className={styles.copy}>
        <span className={styles.eyebrow}>SEBUAH JEDA YANG BERARTI</span>
        <h1>{title}<br /><em>{accent}</em></h1>
        <p>Ruang hangat di tengah alam, dirancang untuk membuat setiap momen terasa lebih dekat.</p>
        <button className={styles.explore} type="button" onClick={onExploreRooms}>
          Jelajahi kamar <span aria-hidden="true">↗</span>
        </button>
      </div>

      <footer className={styles.controls}>
        <div className={styles.time}>
          <time dateTime={String(hour).padStart(2, "0") + ":" + minute}>{time}</time>
          <span>{phase}</span>
        </div>
        <div className={styles.rail}>
          <span className={styles.sunIcon} aria-hidden="true">☀</span>
          <label htmlFor={"kamarku-time-" + id}>Geser untuk melihat suasana</label>
          <input
            id={"kamarku-time-" + id}
            type="range"
            min="0"
            max="1000"
            value={Math.round(progress * 1000)}
            onChange={(event) => seek(Number(event.target.value) / 1000)}
            aria-label="Waktu suasana hotel"
            aria-valuetext={time + ", " + phase}
          />
          <span className={styles.moonIcon} aria-hidden="true">☾</span>
        </div>
        <button className={styles.toggle} type="button" onClick={() => animateTo(progress < 0.5 ? 1 : 0)}>
          {progress < 0.5 ? "Lihat suasana senja" : "Kembali ke pagi"}
          <span aria-hidden="true">↗</span>
        </button>
      </footer>
    </section>
  );
}
