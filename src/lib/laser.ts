/**
 * İki seviyeli atom / kübit lazer kontrol fiziği:
 * - Genelleştirilmiş Rabi salınımı (rezonans sapması Δ ile)
 * - Ramsey girişimi (T2* sönümlemesi ile)
 */

/** Genelleştirilmiş Rabi frekansı: Ω_eff = sqrt(Ω² + Δ²) */
export function generalizedRabi(omega: number, detuning: number): number {
  return Math.hypot(omega, detuning);
}

/** |0> başlangıcından t süresinde |1> uyarılma olasılığı (Rabi formülü) */
export function rabiP1(t: number, omega: number, detuning = 0): number {
  const wEff = generalizedRabi(omega, detuning);
  if (wEff < 1e-12) return 0;
  const amp = (omega / wEff) ** 2;
  const s = Math.sin((wEff * t) / 2);
  return amp * s * s;
}

/** π darbesi süresi (rezonansta |0> → |1> tam geçiş): t_pi = π / Ω */
export function piPulseTime(omega: number): number {
  return omega > 0 ? Math.PI / omega : Infinity;
}

/**
 * Ramsey girişimi: π/2 darbesi — bekleme süresi τ — π/2 darbesi.
 * İdeal (hızlı darbe) limitinde: P(|1>) = 0.5 · (1 + e^(−τ/T2*) · cos(Δ·τ + φ))
 */
export function ramseyP1(tau: number, detuning: number, t2Star: number, phase = 0): number {
  const decay = t2Star > 0 ? Math.exp(-tau / t2Star) : 1;
  return 0.5 * (1 + decay * Math.cos(detuning * tau + phase));
}
