export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const linspace = (a, b, n) => {
  if (n <= 1) return [a];
  const out = [];
  for (let i = 0; i < n; i++) out.push(a + (i * (b - a)) / (n - 1));
  return out;
};
