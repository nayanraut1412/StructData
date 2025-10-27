/**
 * Solver for single-span beams (simply-supported and cantilever).
 * Supports loads: point, udl, uvl (linear), moment.
 *
 * Sign convention:
 *  - Distributed loads / point loads: positive downward.
 *  - Shear V(x): positive upward on left segment (so upward reaction -> positive V).
 *  - Moment M(x): positive sagging (concave up).
 *
 * Returns:
 *  { x:[], V:[], M:[], reactions:[], Vmax, Vmin, Mmax, Mmin }
 */

import { linspace, clamp } from "../utils/helpers";

function zeros(n, val = 0) {
  return Array.from({ length: n }, () => val);
}

export function computeBeam({ beamType = "simply-supported", length = 6, loads = [], sampling = 401 }) {
  length = Number(length);
  if (!(length > 0)) throw new Error("Length must be positive");

  const n = Math.max(51, Math.floor(sampling));
  const x = linspace(0, length, n);

  // Build w(x) sampled distribution (kN/m). Positive downward.
  const w = zeros(n, 0);
  const pointLoads = [];
  const pointMoments = [];

  for (const L of loads) {
    if (!L || !L.type) continue;
    if (L.type === "point") {
      pointLoads.push({ p: Number(L.p || 0), x: clamp(Number(L.x || 0), 0, length) });
    } else if (L.type === "moment") {
      pointMoments.push({ m: Number(L.m || 0), x: clamp(Number(L.x || 0), 0, length) });
    } else if (L.type === "udl") {
      const start = clamp(Number(L.start || 0), 0, length);
      const end = clamp(Number(L.end || length), 0, length);
      const wval = Number(L.w || 0);
      if (end <= start) continue;
      for (let i = 0; i < n; i++) {
        if (x[i] >= start && x[i] <= end) w[i] += wval;
      }
    } else if (L.type === "uvl") {
      const start = clamp(Number(L.start || 0), 0, length);
      const end = clamp(Number(L.end || length), 0, length);
      const w1 = Number(L.w1 || 0);
      const w2 = Number(L.w2 || 0);
      if (end <= start) continue;
      const span = end - start;
      for (let i = 0; i < n; i++) {
        if (x[i] >= start && x[i] <= end) {
          const t = (x[i] - start) / span;
          w[i] += w1 + (w2 - w1) * t;
        }
      }
    }
  }

  // compute total equivalent vertical load (kN) from distributed loads via trapezoid
  let totalW = 0;
  for (let i = 0; i < n - 1; i++) {
    const dx = x[i + 1] - x[i];
    totalW += 0.5 * (w[i] + w[i + 1]) * dx;
  }
  const totalPoint = pointLoads.reduce((s, p) => s + p.p, 0);
  const totalVertical = totalW + totalPoint; // downward positive

  // compute total moment about left support (x=0): integrate w(x)*x dx + sum(point*p*x)
  let totalMomentAbout0 = 0;
  for (let i = 0; i < n - 1; i++) {
    const dx = x[i + 1] - x[i];
    const wavg = 0.5 * (w[i] + w[i + 1]);
    const xm = 0.5 * (x[i] + x[i + 1]);
    totalMomentAbout0 += wavg * dx * xm;
  }
  for (const pl of pointLoads) totalMomentAbout0 += pl.p * pl.x;

  // reactions
  let reactions = [];
  if (beamType === "simply-supported") {
    // supports at 0 and L
    const RB = (length === 0) ? 0 : totalMomentAbout0 / length;
    const RA = totalVertical - RB;
    // RA and RB are upward positive (they counter downward loads)
    reactions = [RA, RB];
  } else if (beamType === "cantilever") {
    // fixed at left x=0: vertical reaction equals totalVertical, fixed end moment = -totalMomentAbout0
    const R0 = totalVertical;
    const M0 = -totalMomentAbout0;
    reactions = [R0, M0];
  } else {
    throw new Error("Unsupported beam type (supported: simply-supported, cantilever)");
  }

  // compute V(x) and M(x) via numerical integration from left to right
  // V' = -w(x) with jumps at point loads; M' = V
  const V = zeros(n, 0);
  const M = zeros(n, 0);

  // initial conditions
  let Vprev = 0;
  let Mprev = 0;
  if (beamType === "simply-supported") {
    Vprev = reactions[0]; // left reaction upward
    Mprev = 0;
  } else {
    Vprev = reactions[0];
    Mprev = reactions[1]; // fixed end moment
  }

  // sort concentrated items for quick check
  const sortedPointLoads = pointLoads.slice().sort((a, b) => a.x - b.x);
  const sortedMoments = pointMoments.slice().sort((a, b) => a.x - b.x);

  for (let i = 0; i < n; i++) {
    if (i === 0) {
      V[0] = Vprev;
      M[0] = Mprev;
      continue;
    }

    const x0 = x[i - 1], x1 = x[i], dx = x1 - x0;

    // change in shear due to distributed load over interval:
    const dV = -0.5 * (w[i - 1] + w[i]) * dx; // downward w reduces shear
    const VwithoutPoint = Vprev + dV;

    // moment update over interval (excluding concentrated moments applied exactly at node)
    const Mcurr_nom = Mprev + 0.5 * (Vprev + VwithoutPoint) * dx;

    // apply concentrated moments at x1 (they create jump in moment but not in shear)
    let Mcurr = Mcurr_nom;
    for (const pm of sortedMoments) {
      if (Math.abs(pm.x - x1) <= dx / 2 + 1e-9) {
        Mcurr += pm.m; // input sign assumed such that positive m adds to sagging
      }
    }

    // set current values before point-load jumps
    V[i] = VwithoutPoint;
    M[i] = Mcurr;

    // apply point loads at x1 (shear jump)
    for (const pl of sortedPointLoads) {
      if (Math.abs(pl.x - x1) <= dx / 2 + 1e-9) {
        V[i] -= pl.p; // downward point reduces upward shear
      }
    }

    // step for next interval
    Vprev = V[i];
    Mprev = M[i];
  }

  // compute extrema
  let Vmax = null, Vmin = null, Mmax = null, Mmin = null;
  for (let i = 0; i < n; i++) {
    const Vi = V[i], Mi = M[i];
    if (Vmax === null || Vi > Vmax) Vmax = Vi;
    if (Vmin === null || Vi < Vmin) Vmin = Vi;
    if (Mmax === null || Mi > Mmax) Mmax = Mi;
    if (Mmin === null || Mi < Mmin) Mmin = Mi;
  }

  return {
    x,
    V,
    M,
    reactions,
    Vmax,
    Vmin,
    Mmax,
    Mmin,
    totalVertical,
    totalMomentAbout0
  };
}
