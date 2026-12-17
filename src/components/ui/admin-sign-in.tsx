"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import styles from "./admin-sign-in.module.css";

const ringSizes = [150, 186, 226, 271, 322, 379, 442, 500];

export function AdminSignInShell({ children }: { children: ReactNode }) {
  const portalRef = useRef<HTMLDivElement>(null);
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  useEffect(() => {
    const portal = portalRef.current;
    if (!portal || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;

    const handlePointerMove = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth) * 2 - 1;
      targetY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const animate = () => {
      x += (targetX - x) * 0.045;
      y += (targetY - y) * 0.045;
      portal.style.setProperty("--pointer-x", x * -12 + "px");
      portal.style.setProperty("--pointer-y", y * -9 + "px");
      frame = window.requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", handlePointerMove);
    frame = window.requestAnimationFrame(animate);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <main className={styles.page} ref={portalRef}>
      <div className={styles.glow} aria-hidden="true" />
      <svg className={styles.rings} viewBox="0 0 1000 1000" aria-hidden="true">
        <defs>
          <linearGradient id={"kamarku-portal-" + gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#d7bd68" />
            <stop offset=".52" stopColor="#7b9b78" />
            <stop offset="1" stopColor="#d7bd68" />
          </linearGradient>
        </defs>
        <circle className={styles.wave} cx="500" cy="500" r="150" />
        <circle className={styles.waveAlt} cx="500" cy="500" r="150" />
        {ringSizes.map((radius, index) => {
          const length = 9 + (index % 3) * 5;
          return (
            <g key={radius}>
              <circle className={styles.baseRing} cx="500" cy="500" r={radius} />
              <circle
                className={[styles.arc, index % 2 ? styles.reverse : ""].filter(Boolean).join(" ")}
                cx="500"
                cy="500"
                r={radius}
                pathLength="100"
                stroke={"url(#kamarku-portal-" + gradientId + ")"}
                strokeDasharray={length + " " + (100 - length)}
                style={{
                  "--orbit-duration": 38 + index * 12 + "s",
                  animationDelay: -index * 7.3 + "s",
                } as CSSProperties}
              />
            </g>
          );
        })}
      </svg>

      <div className={styles.frame}>
        <header className={styles.top}>
          <Link href="/" className={styles.brand} aria-label="KamarKu, kembali ke beranda">
            <span className={styles.brandMark}>K</span>
            <span>Kamar<span className={styles.brandLight}>Ku</span><small>HOTEL &amp; RETREAT</small></span>
          </Link>
          <Link href="/" className={styles.back}>← Kembali ke situs</Link>
        </header>

        {children}

        <footer className={styles.footer}>
          <span>Area khusus pengelola</span>
          <span>KamarKu · Ubud, Bali</span>
        </footer>
      </div>
    </main>
  );
}