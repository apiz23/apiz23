/**
 * Mobile (stacked, 360px-wide) SVG cards for the profile README.
 *
 * Pure renderers: no I/O, no external dependencies beyond the shared brand
 * geometry in ./logos.mjs. Every card is a standalone SVG document whose
 * inner shell follows the same x=6 / width=348 rounded-panel convention as
 * the desktop Bento cards.
 */

import { LOGOS } from './logos.mjs';

const W = 360;
const PAD = 24;
const RIGHT = W - PAD; // 336
const CONTENT_W = RIGHT - PAD; // 312

const FONT_SANS = "system-ui, -apple-system, 'Segoe UI', sans-serif";
const FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const LOGO_COLORS = {
  typescript: { light: '#3178C6', dark: '#4D9BF0' }, nextdotjs: { light: '#1f2328', dark: '#e6edf3' },
  react: { light: '#087EA4', dark: '#61DAFB' }, reactnative: { light: '#087EA4', dark: '#61DAFB' },
  nodedotjs: { light: '#43853D', dark: '#5FA04E' }, python: { light: '#3776AB', dark: '#4B8BBE' },
  fastapi: { light: '#009688', dark: '#14B8A6' }, postgresql: { light: '#4169E1', dark: '#7C9BFF' },
  supabase: { light: '#249361', dark: '#3FCF8E' }, docker: { light: '#1D7FCC', dark: '#2496ED' },
  tailwindcss: { light: '#0891B2', dark: '#38BDF8' },
};

const MOBILE_SOCIAL_IDS = ['github', 'linkedin', 'website', 'email'];

/* -------------------------------------------------------------------------- */
/* Text, escaping, and measurement helpers                                    */
/* -------------------------------------------------------------------------- */

const XML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };

function esc(value) { return String(value).replace(/[&<>"']/g, (ch) => XML_ESCAPES[ch]); }

function measureText(value, size, { mono = false, spacing = 0 } = {}) {
  const str = String(value);
  let width = 0;
  for (const ch of str) {
    if (mono) width += size * (ch === ' ' ? 0.34 : 0.6);
    else if (ch === ' ') width += size * 0.29;
    else if ('—–…'.includes(ch)) width += size * 0.95;
    else if ('mwMW@'.includes(ch)) width += size * 0.88;
    else if ("ilI.,:;|!'\"`".includes(ch)) width += size * 0.28;
    else if ('fjrt()[]{}'.includes(ch)) width += size * 0.39;
    else if (ch >= '0' && ch <= '9') width += size * 0.6;
    else if (ch === '&') width += size * 0.68;
    else if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) width += size * 0.68;
    else width += size * 0.56;
  }
  return width + spacing * str.length;
}

function truncateText(value, size, maxWidth, opts = {}) {
  const str = String(value);
  if (measureText(str, size, opts) <= maxWidth) return str;
  let out = str;
  while (out.length > 1 && measureText(`${out.trimEnd()}…`, size, opts) > maxWidth) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}
function wrapText(value, size, maxWidth, maxLines = 2, opts = {}) {
  const words = String(value || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const fits = (str) => measureText(str, size, opts) <= maxWidth;
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    if (!line) {
      line = fits(word) ? word : truncateText(word, size, maxWidth, opts);
      continue;
    }
    if (fits(`${line} ${word}`)) {
      line = `${line} ${word}`;
      continue;
    }
    if (lines.length === maxLines - 1) {
      return [...lines, truncateText(`${line} ${words.slice(i).join(' ')}`, size, maxWidth, opts)];
    }
    lines.push(truncateText(line, size, maxWidth, opts));
    line = fits(word) ? word : truncateText(word, size, maxWidth, opts);
  }
  if (line) lines.push(truncateText(line, size, maxWidth, opts));
  return lines.slice(0, maxLines);
}
function fitLines(lines, size, maxWidth, maxLines = 2) {
  const src = (Array.isArray(lines) ? lines : [lines]).map((line) => String(line ?? ''));
  return src.length <= maxLines && src.every((line) => measureText(line, size) <= maxWidth)
    ? src
    : wrapText(src.join(' '), size, maxWidth, maxLines);
}
function text(x, y, value, opts) {
  const { size = 12, weight = 400, fill, anchor = 'start', mono = false, spacing = 0 } = opts;
  const attrs = [`x="${x}"`, `y="${y}"`, `font-family="${mono ? FONT_MONO : FONT_SANS}"`, `font-size="${size}"`, `font-weight="${weight}"`, `fill="${fill}"`, `text-anchor="${anchor}"`];
  if (spacing) attrs.push(`letter-spacing="${spacing}"`);
  return `<text ${attrs.join(' ')}>${esc(value)}</text>`;
}
function svgDocument(width, height, title, body) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">`,
    `<title>${esc(title)}</title>`,
    body,
    '</svg>',
    '',
  ].join('\n');
}

function cardShell(width, height, p, { linked = false, rx = 16, fill = null, stroke = null } = {}) {
  const border = stroke || (linked ? p.borderStrong || p.muted : p.border);
  const background = fill || p.bg;
  return `<rect x="6" y="6" width="${width - 12}" height="${height - 12}" rx="${rx}" fill="${background}" stroke="${border}" stroke-width="1"/>`;
}
function topRightArrow(p, topY, x = 334) { return `<path d="M${x - 12} ${topY + 12}L${x} ${topY}M${x - 10} ${topY}h10v10" stroke="${p.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; }

function formatNumber(value) { const n = typeof value === 'number' ? value : Number(value); return Number.isFinite(n) ? n.toLocaleString('en-US') : '—'; }
function formatDate(isoDate) {
  if (!isoDate) return 'Recently';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(date);
}
function repoSlug(name) { return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'repo'; }
function githubHandle(profile) {
  const social = (profile.socials || []).find((item) => item && item.id === 'github');
  if (!social || !social.sub) return '@apiz23';
  return String(social.sub).startsWith('@') ? social.sub : `@${social.sub}`;
}
function renderLogo(key, x, y, p, size = 20, color = null) {
  const logo = LOGOS[key];
  if (!logo) return '';
  const [, , vbW = 24, vbH = 24] = String(logo.viewBox).trim().split(/\s+/).map(Number);
  const scale = size / Math.max(vbW, vbH);
  const tx = x + (size - vbW * scale) / 2;
  const ty = y + (size - vbH * scale) / 2;
  const fill = color || LOGO_COLORS[key]?.[p.theme] || p.text;
  return `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(4)})"><path d="${logo.path}" fill="${fill}"/></g>`;
}

/* -------------------------------------------------------------------------- */
/* Pills                                                                      */
/* -------------------------------------------------------------------------- */

function layoutPills(labels, { fontSize = 10.5, padX = 9, height = 22, gapX = 6, gapY = 6, maxWidth }) {
  const items = labels.map((raw) => {
    const label = truncateText(String(raw), fontSize, Math.max(40, maxWidth - padX * 2));
    return { label, width: Math.min(maxWidth, Math.ceil(measureText(label, fontSize) + padX * 2)) };
  });
  const rows = [];
  let row = [];
  let rowWidth = 0;
  for (const item of items) {
    const nextWidth = row.length ? rowWidth + gapX + item.width : item.width;
    if (row.length && nextWidth > maxWidth) {
      rows.push({ items: row, width: rowWidth });
      row = [item];
      rowWidth = item.width;
    } else {
      row.push(item);
      rowWidth = nextWidth;
    }
  }
  if (row.length) rows.push({ items: row, width: rowWidth });
  return { rows, height, gapX, gapY, fontSize };
}

function renderPills(pills, { startX, startY, palette }) {
  let y = startY;
  let out = '';
  for (const row of pills.rows) {
    let x = startX;
    for (const item of row.items) {
      const h = pills.height;
      out += `<rect x="${x}" y="${y}" width="${item.width}" height="${h}" rx="${h / 2}" fill="${palette.panel}" stroke="${palette.border}" stroke-width="1"/>`;
      out += text(x + item.width / 2, y + h / 2 + pills.fontSize * 0.35, item.label, {
        size: pills.fontSize, weight: 500, fill: palette.text, anchor: 'middle',
      });
      x += item.width + pills.gapX;
    }
    y += pills.height + pills.gapY;
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/* Card renderers                                                             */
/* -------------------------------------------------------------------------- */

function renderHero(p, profile, avatar = null) {
  const tagSize = 13;
  const tagLines = wrapText(profile.tagline || '', tagSize, CONTENT_W, 2);
  const H = 168 + Math.max(0, tagLines.length - 1) * 17;
  const monogram = String(profile.handle || 'H').trim().charAt(0).toUpperCase() || 'H';
  const eyebrow = truncateText(profile.eyebrow || '', 9.6, 232, { mono: true, spacing: 0.7 });
  const handle = truncateText(profile.handle || '', 48, 240, { spacing: -1.2 });
  const fullName = truncateText(profile.fullName || '', 13, 240);
  const portrait = avatar
    ? [
        `<defs><clipPath id="m-hero-avatar"><rect x="276" y="46" width="58" height="58" rx="14"/></clipPath></defs>`,
        `<rect x="274" y="44" width="62" height="62" rx="16" fill="${p.heroSat}" stroke="${p.heroTile}" stroke-width="2"/>`,
        `<image href="${esc(avatar)}" x="276" y="46" width="58" height="58" preserveAspectRatio="xMidYMid slice" clip-path="url(#m-hero-avatar)"/>`,
      ].join('')
    : [
        `<rect x="274" y="44" width="62" height="62" rx="16" fill="${p.heroTile}"/>`,
        text(305, 44 + 31 + 24 * 0.35, monogram, { size: 24, weight: 700, fill: p.heroTileInk, anchor: 'middle', mono: true }),
      ].join('');

  const body = [
    cardShell(W, H, p, { rx: 20, fill: p.heroBg, stroke: p.heroStroke }),
    `<rect x="24" y="29" width="7" height="7" rx="2" fill="${p.heroInk}"/>`,
    text(37, 38, eyebrow, { size: 9.6, weight: 600, fill: p.heroMuted, mono: true, spacing: 0.7 }),
    text(24, 94, handle, { size: 49, weight: 800, fill: p.heroInk, spacing: -1.3 }),
    text(24, 115, fullName, { size: 13, weight: 600, fill: p.heroMuted }),
    ...tagLines.map((line, index) => text(24, 138 + index * 17, line, { size: tagSize, weight: 500, fill: p.heroInk })),
    portrait,
  ].join('');

  return svgDocument(W, H, `${profile.handle || handle} — ${profile.fullName || fullName}`, body);
}

function renderProject(p, project) {
  const descSize = 12.8;
  const descLines = fitLines(project.lines || [], descSize, CONTENT_W, 2).slice(0, 2);
  const tags = (Array.isArray(project.tags) ? project.tags : []).slice(0, 4).map(String);
  const pills = layoutPills(tags, {
    fontSize: 10.5, padX: 9, height: 22, gapX: 6, gapY: 6, maxWidth: CONTENT_W,
  });
  const rowCount = pills.rows.length;
  const rowStride = pills.height + pills.gapY;
  const H = 150 + Math.max(0, rowCount - 1) * rowStride;
  const pillsHeight = rowCount ? rowCount * pills.height + (rowCount - 1) * pills.gapY : 0;
  const pillsStartY = H - 6 - 12 - pillsHeight;
  const eyebrow = project.index ? `${project.index} / PROJECT` : 'PROJECT';
  const title = truncateText(project.name || '', 21, CONTENT_W, { spacing: -0.4 });
  const tones = Array.isArray(p.projectTones) && p.projectTones.length ? p.projectTones : [{ bg: p.accentBright, fg: p.onAccent }];
  const toneIndex = Number.isFinite(Number(project.index)) ? Number(project.index) - 1 : 0;
  const tone = tones[(toneIndex + tones.length) % tones.length];
  const mark = project.mark || String(project.name || 'P').split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase();

  const body = [
    cardShell(W, H, p, { linked: true, rx: 18, fill: tone.surface }),
    text(24, 32, eyebrow, { size: 9.5, weight: 600, fill: p.muted, mono: true, spacing: 1.2 }),
    `<rect x="278" y="20" width="36" height="36" rx="10" fill="${tone.bg}"/>`,
    text(296, 42, mark, { size: 11.5, weight: 800, fill: tone.fg, anchor: 'middle', mono: true, spacing: 0.2 }),
    topRightArrow(p, 26, 334),
    text(24, 61, title, { size: 21, weight: 800, fill: p.text, spacing: -0.5 }),
    ...descLines.map((line, index) => text(24, 84 + index * 17, line, { size: descSize, fill: p.muted })),
    renderPills(pills, { startX: 24, startY: pillsStartY, palette: p }),
  ].join('');

  return svgDocument(W, H, `${project.name || title} — ${(project.lines || []).join(' ')}`, body);
}

function renderStats(p, profile, data, updatedPretty) {
  const H = 186;
  const handle = githubHandle(profile);
  const body = [
    cardShell(W, H, p, { rx: 18 }),
    text(PAD, 44, 'GitHub Stats', { size: 19, weight: 700, fill: p.text }),
    text(RIGHT, 44, handle, { size: 10, fill: p.muted, mono: true, anchor: 'end', spacing: 0.5 }),
    `<line x1="${PAD}" y1="60" x2="${RIGHT}" y2="60" stroke="${p.border}" stroke-width="1"/>`,
    text(PAD, 110, formatNumber(data.contributions), { size: 32, weight: 800, fill: p.accentText, spacing: -0.9 }),
    text(PAD, 129, 'CONTRIBUTIONS ALL TIME', { size: 9, weight: 500, fill: p.muted, mono: true, spacing: 0.5 }),
    text(192, 110, formatNumber(data.publicRepos), { size: 32, weight: 800, fill: p.accentText, spacing: -0.9 }),
    text(192, 129, 'PUBLIC REPOS', { size: 9, weight: 500, fill: p.muted, mono: true, spacing: 0.5 }),
    `<line x1="180" y1="78" x2="180" y2="136" stroke="${p.border}" stroke-width="1"/>`,
    `<line x1="${PAD}" y1="144" x2="${RIGHT}" y2="144" stroke="${p.border}" stroke-width="1"/>`,
    text(PAD, 166, `${formatNumber(data.followers)} FOLLOWERS · ${formatNumber(data.totalStars)} TOTAL STARS`, {
      size: 9,
      weight: 500,
      fill: p.muted,
      mono: true,
      spacing: 0.3,
    }),
    text(RIGHT, 166, updatedPretty, { size: 9.3, fill: p.muted, mono: true, anchor: 'end', spacing: 0.3 }),
  ].join('');

  const summary = `GitHub stats for ${handle}: ${formatNumber(data.contributions)} contributions all time, ${formatNumber(data.publicRepos)} public repos, ${formatNumber(data.followers)} followers, ${formatNumber(data.totalStars)} total stars`;
  return svgDocument(W, H, summary, body);
}

function renderStatus(p, profile, data, updatedPretty) {
  const H = 172;
  const activeDays = formatNumber(data.activeDays);
  const bestStreak = formatNumber(data.longestStreak);
  const meta = `${activeDays} ACTIVE DAYS · ${bestStreak}-DAY BEST STREAK`;
  const title = truncateText(profile.statusTitle || '', 25, 250, { spacing: -0.5 });
  const subtitle = truncateText(profile.statusSubtitle || '', 12.6, 252);

  const body = [
    cardShell(W, H, p, { rx: 18, fill: p.statusBg, stroke: p.statusBorder }),
    text(PAD, 36, 'CURRENTLY', { size: 9.5, weight: 500, fill: p.muted, mono: true, spacing: 1.4 }),
    `<rect x="268" y="22" width="68" height="22" rx="11" fill="${p.accentBright}" stroke="${p.accentBright}"/>`,
    `<circle cx="281" cy="33" r="3" fill="${p.onAccent}"/>`,
    text(289, 36.2, 'ACTIVE', { size: 8.8, weight: 700, fill: p.onAccent, mono: true, spacing: 0.7 }),
    text(PAD, 72, title, { size: 25, weight: 800, fill: p.text, spacing: -0.6 }),
    text(PAD, 96, subtitle, { size: 12.6, fill: p.muted }),
    `<circle cx="310" cy="72" r="20" fill="none" stroke="${p.borderStrong}" stroke-width="1"/>`,
    `<circle cx="310" cy="72" r="11" fill="${p.accentBright}" stroke="${p.onAccent}" stroke-width="1"/>`,
    `<circle cx="310" cy="72" r="3.5" fill="${p.onAccent}"/>`,
    `<circle cx="326" cy="56" r="2.8" fill="${p.accentBright}" stroke="${p.accent}" stroke-width="0.8"/>`,
    `<circle cx="26.8" cy="118.4" r="2.8" fill="${p.accentBright}" stroke="${p.accent}" stroke-width="0.8"/>`,
    text(35, 121, meta, { size: 9.2, weight: 500, fill: p.muted, mono: true, spacing: 0.85 }),
    `<line x1="${PAD}" y1="134" x2="${RIGHT}" y2="134" stroke="${p.border}" stroke-width="1"/>`,
    text(PAD, 153, 'LAST UPDATED', { size: 9, weight: 500, fill: p.muted, mono: true, spacing: 1 }),
    text(RIGHT, 153, updatedPretty, { size: 9, fill: p.muted, mono: true, anchor: 'end', spacing: 0.5 }),
  ].join('');

  return svgDocument(W, H, `${profile.statusTitle || title} — ${activeDays} active days, ${bestStreak}-day best streak, last updated ${updatedPretty}`, body);
}

function shadeAt(p, index) { return Array.isArray(p.langShades) && p.langShades.length ? p.langShades[Math.min(index, p.langShades.length - 1)] : p.accent; }

function renderLanguages(p, data) {
  const H = 186;
  const top = (Array.isArray(data.languages) ? data.languages : []).slice(0, 4)
    .map((entry) => ({ name: String(entry?.name || ''), size: Math.max(0, Number(entry?.size) || 0) }));
  const topSum = top.reduce((sum, entry) => sum + entry.size, 0);
  const totalBytes = Number(data.totalLanguageBytes);
  const otherSize = Number.isFinite(totalBytes) ? Math.max(0, totalBytes - topSum) : 0;
  const segments = [...top];
  if (otherSize > 0) segments.push({ name: 'Other', size: otherSize });
  const denom = segments.reduce((sum, entry) => sum + entry.size, 0) || 1;

  const barX = PAD;
  const barY = 58;
  const barW = CONTENT_W;
  const barH = 14;
  let acc = 0;
  let barSegments = '';
  segments.forEach((segment, index) => {
    const start = barX + Math.round((acc / denom) * barW);
    acc += segment.size;
    const end = barX + Math.round((acc / denom) * barW);
    barSegments += `<rect x="${start}" y="${barY}" width="${Math.max(1, end - start)}" height="${barH}" fill="${shadeAt(p, index)}"/>`;
  });

  const colW = 144;
  const rowBase = [100, 128, 156];
  let legend = '';
  const summary = [];
  segments.forEach((segment, index) => {
    const x = PAD + (index % 2) * 168;
    const baseline = rowBase[Math.min(Math.floor(index / 2), rowBase.length - 1)];
    const pct = `${((segment.size / denom) * 100).toFixed(1)}%`;
    const pctW = measureText(pct, 11, { mono: true });
    const name = truncateText(segment.name, 12, Math.max(24, colW - 16 - pctW - 6));
    legend += `<rect x="${x}" y="${baseline - 9}" width="9" height="9" rx="2" fill="${shadeAt(p, index)}" stroke="${p.border}" stroke-width="0.8"/>`;
    legend += text(x + 16, baseline, name, { size: 12, weight: 600, fill: p.text });
    legend += text(x + colW, baseline, pct, { size: 11, fill: p.muted, mono: true, anchor: 'end' });
    summary.push(`${segment.name} ${pct}`);
  });

  const body = [
    cardShell(W, H, p),
    text(PAD, 44, 'Top Languages', { size: 19, weight: 700, fill: p.text, spacing: -0.3 }),
    text(RIGHT, 44, 'BY CODE SIZE', { size: 9, weight: 500, fill: p.muted, mono: true, anchor: 'end', spacing: 0.9 }),
    `<defs><clipPath id="m-langbar"><rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="${barH / 2}"/></clipPath></defs>`,
    `<rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="${barH / 2}" fill="${p.panel}" stroke="${p.border}" stroke-width="1"/>`,
    `<g clip-path="url(#m-langbar)">${barSegments}</g>`,
    legend,
  ].join('');

  return svgDocument(W, H, `Top languages by code size: ${summary.join(', ')}`, body);
}

function renderHistory(p, data) {
  const H = 218;
  const entries = (Array.isArray(data.history) ? data.history : []).map((entry) => ({
    year: String(entry?.year ?? ''),
    total: Math.max(0, Number(entry?.total) || 0),
  }));
  const meta = entries.length ? `SINCE ${entries[0].year}` : '';
  const baseY = 174;
  const maxBarH = 88;
  const n = entries.length;
  const gap = n > 1 ? Math.min(16, Math.max(6, 64 / (n - 1))) : 0;
  const barW = n ? (CONTENT_W - gap * (n - 1)) / n : 0;
  const maxValue = Math.max(1, ...entries.map((entry) => entry.total));
  const inactive = p.chartBar || p.border;

  const bars = entries.map((entry, index) => {
    const isLatest = index === n - 1;
    const barH = Math.max(4, Math.round((entry.total / maxValue) * maxBarH));
    const x = PAD + index * (barW + gap);
    const y = baseY - barH;
    const center = x + barW / 2;
    const rx = Math.min(4, barH / 2);
    return [
      `<rect x="${x.toFixed(1)}" y="${y}" width="${barW.toFixed(1)}" height="${barH}" rx="${rx.toFixed(1)}" fill="${isLatest ? p.accent : inactive}"/>`,
      text(center, y - 8, formatNumber(entry.total), { size: 10.8, weight: 700, fill: isLatest ? p.accentText : p.text, anchor: 'middle' }),
      text(center, 194, entry.year, { size: 9.8, fill: p.muted, mono: true, anchor: 'middle', spacing: 0.5 }),
    ].join('');
  }).join('');

  const body = [
    cardShell(W, H, p),
    text(PAD, 46, 'Contributions per year', { size: 18.5, weight: 700, fill: p.text, spacing: -0.3 }),
    text(RIGHT, 46, meta, { size: 9, weight: 500, fill: p.muted, mono: true, anchor: 'end', spacing: 0.9 }),
    `<line x1="${PAD}" y1="${baseY}" x2="${RIGHT}" y2="${baseY}" stroke="${p.border}" stroke-width="1"/>`,
    bars,
  ].join('');

  const summary = entries.map((entry) => `${entry.year}: ${formatNumber(entry.total)}`).join(', ');
  return svgDocument(W, H, `Contributions per year: ${summary}`, body);
}

function renderOss(p, data) {
  const H = 194;
  const pr = data.pullRequests || {};
  const total = Number(pr.total) || 0;
  const merged = Number(pr.merged) || 0;
  const extTotal = Number(pr.externalTotal) || 0;
  const extMerged = Number(pr.externalMerged) || 0;
  const repos = Number(pr.repos) || 0;
  const pct = total > 0 ? Math.max(0, Math.min(1, merged / total)) : 0;
  const pctLabel = `${Math.round(pct * 100)}% MERGED`;
  const barY = 126;
  const barH = 10;
  const fillW = total > 0 ? Math.round(CONTENT_W * pct) : 0;

  const body = [
    cardShell(W, H, p),
    text(PAD, 44, 'Open Source', { size: 19, weight: 700, fill: p.text, spacing: -0.3 }),
    text(PAD, 92, `${formatNumber(merged)} / ${formatNumber(total)}`, { size: 29, weight: 800, fill: p.text, spacing: -0.7 }),
    text(PAD, 112, 'public PRs merged', { size: 12, fill: p.muted }),
    text(RIGHT, 92, `${formatNumber(extMerged)} / ${formatNumber(extTotal)}`, { size: 21, weight: 800, fill: p.accentText, anchor: 'end', spacing: -0.3 }),
    text(RIGHT, 112, 'external PRs merged', { size: 11, fill: p.muted, anchor: 'end' }),
    `<rect x="${PAD}" y="${barY}" width="${CONTENT_W}" height="${barH}" rx="${barH / 2}" fill="${p.panelStrong}" stroke="${p.border}" stroke-width="1"/>`,
    fillW > 0 ? `<rect x="${PAD}" y="${barY}" width="${Math.max(barH, Math.min(CONTENT_W, fillW))}" height="${barH}" rx="${barH / 2}" fill="${p.accent}"/>` : '',
    `<line x1="${PAD}" y1="152" x2="${RIGHT}" y2="152" stroke="${p.border}" stroke-width="1"/>`,
    text(PAD, 172, `ACROSS ${formatNumber(repos)} PUBLIC REPOS`, { size: 9, weight: 500, fill: p.muted, mono: true, spacing: 0.9 }),
    text(RIGHT, 172, pctLabel, { size: 9, weight: 500, fill: p.muted, mono: true, anchor: 'end', spacing: 0.9 }),
  ].join('');

  const external = extTotal ? `, ${extMerged} of ${extTotal} external pull requests merged` : '';
  return svgDocument(W, H, `Open source: ${formatNumber(merged)} of ${formatNumber(total)} public pull requests merged across ${repos} repos${external}`, body);
}

function renderCareer(p, item) {
  const H = 136;
  const kicker = String(item.kicker || '').toUpperCase();
  const title = truncateText(item.title || '', 21, CONTENT_W, { spacing: -0.4 });
  const org = truncateText(item.org || '', 13, CONTENT_W);
  const descLines = wrapText(item.desc || '', 11.8, CONTENT_W, 2);

  const body = [
    cardShell(W, H, p, { rx: 18 }),
    `<rect x="${PAD}" y="25" width="7" height="7" rx="2" fill="${p.accentBright}" stroke="${p.accent}" stroke-width="1"/>`,
    text(PAD + 13, 34, kicker, { size: 9.4, weight: 600, fill: p.muted, mono: true, spacing: 1.3 }),
    text(PAD, 61, title, { size: 21, weight: 800, fill: p.text, spacing: -0.5 }),
    text(PAD, 81, org, { size: 13, weight: 600, fill: p.accentText }),
    ...descLines.map((line, index) => text(PAD, 101 + index * 16.5, line, { size: 11.8, fill: p.muted })),
  ].join('');

  return svgDocument(W, H, `${kicker}: ${item.title || title} — ${item.org || org}`, body);
}

function renderRepo(p, repo) {
  const H = 118;
  const slug = repo.slug || repoSlug(repo.name);
  const name = truncateText(repo.name || slug, 17.5, 284, { spacing: -0.2 });
  const meta = truncateText(`${repo.language || 'Code'} · pushed ${formatDate(repo.pushedAt)}`, 10, 302, { mono: true, spacing: 0.2 });
  const description = repo.blurb || repo.description || 'No description yet.';
  const descLines = wrapText(description, 12.3, CONTENT_W, 2).slice(0, 2);

  const body = [
    cardShell(W, H, p, { linked: true, rx: 18 }),
    text(PAD, 36, name, { size: 17.5, weight: 700, fill: p.text, spacing: -0.2 }),
    topRightArrow(p, 22),
    `<circle cx="27" cy="50.5" r="2.4" fill="${p.muted}"/>`,
    text(34, 54, meta, { size: 10, fill: p.muted, mono: true, spacing: 0.2 }),
    ...descLines.map((line, index) => text(PAD, 76 + index * 17, line, { size: 12.3, fill: p.muted })),
  ].join('');

  return svgDocument(W, H, `${repo.name || name}${description ? ` — ${description}` : ''}`, body);
}

function renderTechStack(p, profile) {
  const items = Array.isArray(profile.techStack) ? profile.techStack : [];
  const colW = 150;
  const tileH = 44;
  const gapY = 10;
  const padY = 20;
  const rows = Math.ceil(items.length / 2);
  const contentH = rows ? rows * tileH + (rows - 1) * gapY : 0;
  const H = Math.max(120, 12 + padY * 2 + contentH);
  const startY = 6 + padY;
  const labelMaxW = colW - 48 - 10;

  const badges = items.map((item, index) => {
    const x = PAD + (index % 2) * (colW + 12);
    const y = startY + Math.floor(index / 2) * (tileH + gapY);
    const name = truncateText(item?.name || '', 13, labelMaxW);
    return [
      `<rect x="${x}" y="${y}" width="${colW}" height="${tileH}" rx="13" fill="${p.bg}" stroke="${p.border}" stroke-width="1"/>`,
      `<rect x="${x + 8}" y="${y + 7}" width="30" height="30" rx="9" fill="${p.panel}" stroke="${p.border}" stroke-width="1"/>`,
      renderLogo(item?.logo, x + 13, y + 12, p, 20),
      text(x + 48, y + 22 + 13 * 0.35, name, { size: 13, weight: 600, fill: p.text }),
    ].join('');
  }).join('');

  const names = items.map((item) => item?.name).filter(Boolean);
  return svgDocument(W, H, `Tech Stack: ${names.join(', ')}`, [cardShell(W, H, p, { rx: 20, fill: p.tintBg, stroke: p.tintBorder }), badges].join(''));
}

function renderSocialIcon(kind, p) {
  if (['github', 'linkedin', 'x', 'instagram', 'tiktok'].includes(kind) && LOGOS[kind]) return renderLogo(kind, 33, 28, p, 20, p.text);
  if (kind === 'mail' || kind === 'email') {
    return [
      `<rect x="33.5" y="29.5" width="19" height="17" rx="3" stroke="${p.text}" stroke-width="1.7" fill="none"/>`,
      `<path d="M34.8 31.6L43 38.2L51.2 31.6" stroke="${p.text}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    ].join('');
  }
  return [
    `<circle cx="43" cy="38" r="9.2" stroke="${p.text}" stroke-width="1.7" fill="none"/>`,
    `<ellipse cx="43" cy="38" rx="4" ry="9.2" stroke="${p.text}" stroke-width="1.4" fill="none"/>`,
    `<path d="M33.8 38h18.4" stroke="${p.text}" stroke-width="1.4" stroke-linecap="round"/>`,
  ].join('');
}

function renderSocial(p, social) {
  const H = 76;
  const label = truncateText(social.label || social.id || '', 14.5, 240);
  const sub = truncateText(social.sub || '', 10.8, 250, { mono: true });

  const body = [
    cardShell(W, H, p, { linked: true, rx: 18 }),
    `<rect x="24" y="19" width="38" height="38" rx="11" fill="${p.accentSoft}" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="1"/>`,
    renderSocialIcon(social.icon || social.id, p),
    text(74, 35, label, { size: 14.5, weight: 700, fill: p.text }),
    text(74, 51, sub, { size: 10.8, fill: p.muted, mono: true }),
    topRightArrow(p, 20),
  ].join('');

  return svgDocument(W, H, `${social.label || label} — ${social.sub || sub}`, body);
}

function renderFooter(p, profile) {
  const H = 190;
  const f = profile.footer || {};
  const email = (profile.socials || []).find((item) => item && item.id === 'email')?.sub || 'piz230601@gmail.com';
  const titleLines = wrapText(f.title || '', 23, 252, 2, { spacing: -0.5 }).filter(Boolean);
  const subtitleLines = wrapText(f.subtitle || '', 12.2, 248, 2).filter(Boolean);
  const titleLast = 60 + Math.max(0, titleLines.length - 1) * 25;
  const subBase = titleLast + 20;
  const eyebrow = truncateText(f.eyebrow || '', 9.5, 300, { mono: true, spacing: 1.2 });

  const body = [
    cardShell(W, H, p, { rx: 20, fill: p.footerBg, stroke: p.footerStroke }),
    `<rect x="24" y="24" width="7" height="7" rx="2" fill="${p.footerDot}"/>`,
    text(37, 32, eyebrow, { size: 9.5, weight: 600, fill: p.footerMuted, mono: true, spacing: 1.2 }),
    ...titleLines.map((line, index) => text(24, 62 + index * 26, line, { size: 24, weight: 800, fill: p.footerInk, spacing: -0.7 })),
    ...subtitleLines.map((line, index) => text(24, subBase + index * 16, line, { size: 12.2, weight: 450, fill: p.footerMuted })),
    `<rect x="24" y="142" width="250" height="32" rx="16" fill="${p.footerDot}"/>`,
    text(38, 162.5, email, { size: 11.8, weight: 600, fill: p.footerBg, mono: true, spacing: 0.2 }),
    `<path d="M246 164L256 154M246 154h10v10" stroke="${p.footerBg}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  ].join('');

  const title = [f.title, f.subtitle].filter(Boolean).join(' ') || f.eyebrow || 'Footer';
  return svgDocument(W, H, `${title} — email ${email}`, body);
}

/* -------------------------------------------------------------------------- */
/* Public entry point                                                         */
/* -------------------------------------------------------------------------- */

export function renderMobileCard(name, { palette, profile, data = {}, updatedPretty = '', avatar = null } = {}) {
  if (!palette || !profile) throw new Error(`Missing render context for mobile card: ${name}`);
  const p = palette;
  const updated = updatedPretty ?? '';

  switch (name) {
    case 'hero': return renderHero(p, profile, avatar);
    case 'stats': return renderStats(p, profile, data, updated);
    case 'status': return renderStatus(p, profile, data, updated);
    case 'languages': return renderLanguages(p, data);
    case 'history': return renderHistory(p, data);
    case 'oss': return renderOss(p, data);
    case 'experience': return renderCareer(p, profile.experience || {});
    case 'education': return renderCareer(p, profile.education || {});
    case 'tech-stack': return renderTechStack(p, profile);
    case 'footer': return renderFooter(p, profile);
    default: break;
  }

  if (typeof name === 'string' && name.startsWith('project-')) {
    const project = (profile.projects || []).find((item) => item && `project-${item.id}` === name);
    if (project) return renderProject(p, project);
  }
  if (typeof name === 'string' && name.startsWith('repo-')) {
    const repos = Array.isArray(data.latestRepos) ? data.latestRepos : [];
    const repo = repos.find((item) => item && `repo-${item.slug || repoSlug(item.name)}` === name);
    if (repo) return renderRepo(p, repo);
  }
  if (typeof name === 'string' && name.startsWith('social-')) {
    const id = name.slice('social-'.length);
    if (MOBILE_SOCIAL_IDS.includes(id)) {
      const social = (profile.socials || []).find((item) => item && item.id === id);
      if (!social) throw new Error(`Missing social profile for mobile card: ${name}`);
      return renderSocial(p, social);
    }
  }

  throw new Error(`Unknown mobile card: ${name}`);
}
