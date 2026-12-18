"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AdminSignInShell } from "@/components/ui/admin-sign-in";
import styles from "@/components/ui/admin-sign-in.module.css";

export default function AdminLoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Login gagal.");
      router.replace("/admin");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Login gagal. Coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminSignInShell>
      <div className={styles.layout}>
        <section className={styles.intro}>
          <span className={styles.eyebrow}>AREA PENGELOLA</span>
          <h1>Ruang tenang<br />untuk pengalaman<br /><em>yang berkesan.</em></h1>
          <p>Kelola operasional KamarKu dengan mudah. Masuk menggunakan akun staf hotel yang telah terdaftar.</p>
          <div className={styles.secureNote}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></svg>
            Akses aman khusus personel hotel
          </div>
        </section>

        <section className={styles.card} aria-labelledby="admin-login-title">
          <span className={styles.cardEyebrow}>KAMARKU · PENGELOLA</span>
          <h2 className={styles.formTitle} id="admin-login-title">Selamat datang.</h2>
          <p className={styles.formLead}>Masukkan detail akun untuk melanjutkan.</p>

          <form className={styles.form} onSubmit={signIn}>
            <label className={styles.fieldLabel} htmlFor="admin-email">Email</label>
            <div className={styles.inputWrap}>
              <svg className={styles.inputIcon} viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              <input id="admin-email" autoComplete="username" name="email" type="email" placeholder="nama@hotel.com" required />
            </div>

            <label className={styles.fieldLabel} htmlFor="admin-password">Password</label>
            <div className={styles.inputWrap}>
              <svg className={styles.inputIcon} viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3" />
              </svg>
              <input id="admin-password" autoComplete="current-password" name="password" type={showPassword ? "text" : "password"} placeholder="Masukkan password" required />
              <button
                className={styles.passwordToggle}
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                aria-pressed={showPassword}
              >
                <svg className={styles.inputIcon} viewBox="0 0 24 24" aria-hidden="true">
                  {showPassword ? (
                    <><path d="M3 3 21 21" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.2 9.5 6-.4.8-1.3 2-2.7 3.3M6.2 6.2C4.2 7.5 3 9.3 2.5 11c1 1.8 4.5 6 9.5 6 1 0 2-.2 2.9-.5" /></>
                  ) : (
                    <><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></>
                  )}
                </svg>
              </button>
            </div>

            {error && <p className={styles.error} role="alert">{error}</p>}
            <button className={styles.submit} type="submit" disabled={loading}>
              <span className={styles.submitLabel}>
              {loading ? "Memeriksa..." : "Masuk ke dashboard"}
              </span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
            </button>
          </form>

          <div className={styles.notice}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="M12 8v4m0 4h.01" /></svg>
            <span>Akses hanya untuk personel hotel yang berwenang. Jika memerlukan bantuan, silakan hubungi administrator hotel.</span>
          </div>
        </section>
      </div>
    </AdminSignInShell>
  );
}
