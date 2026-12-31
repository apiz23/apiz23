/**
 * "My 2026 in code" card. The numbers are a frozen snapshot from 31 Dec 2026
 * and match https://hafizuddin-portfolio.vercel.app/wrapped, so the daily job
 * re-renders the card without changing them.
 */

const FONT = "system-ui, -apple-system, 'Segoe UI', sans-serif";
const STREAK_RED = '#c8321a';

/** Contributions per day, one line per month. */
const DAYS = [
  4, 0, 5, 2, 6, 0, 5, 2, 2, 2, 4, 6, 5, 4, 2, 0, 2, 0, 2, 5, 0, 4, 0, 1, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 2, 0, 0, 0, 0, 0, 1,
  2, 13, 5, 0, 3, 0, 0, 0, 0, 7, 0, 1, 1, 2, 0, 1, 5, 12, 1, 1, 1, 1, 0, 0, 5, 1, 1, 0, 0, 0, 0,
  0, 0, 0, 0, 5, 0, 0, 0, 4, 1, 0, 3, 7, 0, 3, 0, 0, 0, 4, 4, 0, 0, 2, 7, 12, 8, 0, 0, 2, 0,
  9, 26, 2, 6, 1, 2, 3, 1, 16, 2, 14, 17, 9, 18, 1, 10, 1, 34, 1, 5, 0, 12, 26, 20, 2, 0, 29, 8, 1, 8, 1,
  0, 1, 0, 0, 21, 5, 0, 28, 8, 9, 1, 77, 23, 21, 0, 86, 31, 28, 12, 21, 19, 9, 0, 0, 0, 1, 34, 59, 0, 11,
  6, 0, 2, 7, 4, 0, 22, 0, 0, 0, 0, 0, 25, 20, 4, 0, 0, 1, 0, 0, 15, 2, 2, 0, 0, 0, 0, 0, 2, 0, 0,
  0, 0, 0, 0, 0, 0, 3, 1, 1, 2, 0, 0, 1, 0, 0, 0, 1, 2, 0, 1, 0, 0, 1, 1, 1, 0, 3, 0, 2, 4, 0,
  8, 0, 0, 4, 0, 0, 0, 6, 0, 2, 5, 2, 0, 12, 4, 3, 21, 7, 8, 1, 8, 15, 1, 3, 6, 1, 0, 3, 7, 3,
  3, 1, 3, 3, 2, 10, 3, 7, 1, 0, 3, 4, 9, 9, 5, 1, 0, 9, 0, 8, 5, 1, 5, 17, 5, 7, 5, 11, 12, 12, 17,
  14, 22, 25, 4, 9, 2, 1, 1, 5, 2, 0, 14, 13, 0, 10, 2, 23, 10, 7, 2, 0, 0, 10, 7, 16, 12, 24, 1, 10, 23,
  23, 5, 55, 15, 12, 0, 43, 41, 59, 44, 40, 0, 0, 36, 16, 38, 22, 15, 0, 0, 36, 32, 24, 17, 0, 3, 9, 15, 2, 24, 1,
];

/** 20 October to 10 November. */
const STREAK = { start: 292, end: 314 };

const TOTAL = '2,330';
const STATS = [
  { value: '234', label: 'active days' },
  { value: '22', label: 'days in a row', streak: true },
  { value: '15 of 17', label: 'PRs merged in other repos' },
];

export const WRAPPED_ALT = `My 2026 in code: ${TOTAL} contributions, ${STATS
  .map((stat) => `${stat.value} ${stat.label}`)
  .join(', ')}. One bar per day of the year.`;

function text(x, y, value, size, weight, fill, spacing = 0) {
  return `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" letter-spacing="${spacing}">${value}</text>`;
}

function bars(from, to, x, baseY, width, maxH) {
  const step = width / DAYS.length;
  const max = Math.max(...DAYS);
  return DAYS.slice(from, to)
    .map((count, i) => {
      if (count === 0) return ''; // The baseline shows quiet days.
      const h = Math.max(1.5, (count / max) * maxH).toFixed(1);
      return `M${(x + (from + i) * step).toFixed(2)} ${baseY}v-${h}h${(step * 0.76).toFixed(2)}v${h}z`;
    })
    .join('');
}

function skyline(x, baseY, width, maxH, ink) {
  return [
    `<rect x="${x}" y="${baseY}" width="${width}" height="1.5" fill="${ink}"/>`,
    `<path d="${bars(0, STREAK.start, x, baseY, width, maxH)}${bars(STREAK.end, DAYS.length, x, baseY, width, maxH)}" fill="${ink}"/>`,
    `<path d="${bars(STREAK.start, STREAK.end, x, baseY, width, maxH)}" fill="${STREAK_RED}"/>`,
  ].join('');
}

function svg(w, h, p, body) {
  const tone = p.projectTones[0];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${WRAPPED_ALT}">`,
    `<title>${WRAPPED_ALT}</title>`,
    `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="18" fill="${tone.bg}"/>`,
    body(tone.fg),
    '</svg>',
    '',
  ].join('\n');
}

export function renderWrapped(p) {
  const columns = [480, 670, 865];
  return svg(1200, 340, p, (ink) => [
    text(36, 54, 'My 2026 in code', 24, 700, ink, -0.3),
    text(31, 150, TOTAL, 104, 800, ink, -5),
    text(36, 186, 'contributions', 22, 600, ink),
    ...STATS.map((stat, i) => [
      text(columns[i], 150, stat.value, 52, 800, ink, -2),
      text(columns[i], 186, stat.label, 19, 600, stat.streak ? '#8f1d0c' : ink),
    ].join('')),
    skyline(36, 312, 1128, 104, ink),
  ].join(''));
}

export function renderWrappedMobile(p) {
  return svg(360, 412, p, (ink) => [
    text(24, 42, 'My 2026 in code', 16, 700, ink),
    text(21, 108, TOTAL, 70, 800, ink, -3.5),
    text(24, 136, 'contributions', 16, 600, ink),
    skyline(24, 250, 312, 92, ink),
    text(24, 298, STATS[0].value, 30, 800, ink, -1),
    text(24, 318, STATS[0].label, 13.5, 600, ink),
    text(180, 298, STATS[1].value, 30, 800, ink, -1),
    text(180, 318, STATS[1].label, 13.5, 600, '#8f1d0c'),
    text(24, 358, STATS[2].value, 30, 800, ink, -1),
    text(24, 378, STATS[2].label, 13.5, 600, ink),
  ].join(''));
}
