// Paper grain + soft vignette overlay (multiplied over every scene).
export default function () {
  const W = 1920, H = 1080;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="4" result="fine"/>
      <feColorMatrix in="fine" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.9 -0.9 -0.9 0 1.32" result="fineA"/>
      <feFlood flood-color="#7a6248" result="c1"/>
      <feComposite in="c1" in2="fineA" operator="in" result="fineC"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="4" seed="9" result="blot"/>
      <feColorMatrix in="blot" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1.1 -0.4 0 0 0.38" result="blotA"/>
      <feFlood flood-color="#a88a5e" result="c2"/>
      <feComposite in="c2" in2="blotA" operator="in" result="blotC"/>
      <feMerge><feMergeNode in="blotC"/><feMergeNode in="fineC"/></feMerge>
    </filter>
    <radialGradient id="vg" cx="0.5" cy="0.48" r="0.75"><stop offset="0.62" stop-color="#5a4330" stop-opacity="0"/><stop offset="1" stop-color="#5a4330" stop-opacity="0.32"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#ffffff"/>
  <rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.5"/>
  <rect width="${W}" height="${H}" fill="url(#vg)"/>
</svg>`;
  return [{ file: "paper_overlay", w: W, h: H, svg: s, jpg: true }];
}
