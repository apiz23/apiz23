#!/usr/bin/env node
/**
 * Build-time Bento-grid SVG profile README generator.
 *
 * Zero external dependencies. Generates light/dark SVG cards into
 * profile/dist/cards/ and compiles profile/templates/README.md -> README.md.
 *
 * Usage:
 *   node profile/src/readme.mjs
 *
 * Optional environment variable:
 *   GH_TOKEN / GITHUB_TOKEN - enables GraphQL insights (contributions, streaks,
 *   language breakdown) and a higher REST/search rate limit.
 */

import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { LOGOS } from './logos.mjs';
import { renderMobileCard } from './mobile.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const PROFILE_DIR = path.join(ROOT_DIR, 'profile');
const TEMPLATE_PATH = path.join(PROFILE_DIR, 'templates', 'README.md');
const ASSETS_DIR = path.join(PROFILE_DIR, 'assets');
const CARDS_DIR = path.join(PROFILE_DIR, 'dist', 'cards');
const README_PATH = path.join(ROOT_DIR, 'README.md');
const ASSET_BASE = 'profile/dist/cards';

const USERNAME = 'apiz23';

const FONT_SANS = "system-ui, -apple-system, 'Segoe UI', sans-serif";
const FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const PROFILE = {
  handle: 'Hafizu',
  fullName: 'Muhammad Hafizuddin',
  eyebrow: 'SOFTWARE ENGINEERING STUDENT · UTHM',
  tagline: 'Software Engineering student & full-stack builder.',
  statusTitle: 'Always Shipping',
  statusSubtitle: 'Building, learning, and iterating daily.',
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      sub: '@apiz23',
      href: 'https://github.com/apiz23',
      icon: 'github',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      sub: 'in/muh-hafizuddin',
      href: 'https://www.linkedin.com/in/muh-hafizuddin/',
      icon: 'linkedin',
    },
    {
      id: 'website',
      label: 'Portfolio',
      sub: 'hafizuddin-portfolio',
      href: 'https://hafizuddin-portfolio.vercel.app/simple/',
      icon: 'globe',
    },
    {
      id: 'email',
      label: 'Email',
      sub: 'piz230601@gmail.com',
      href: 'mailto:piz230601@gmail.com',
      icon: 'mail',
    },
    {
      id: 'x',
      label: 'X',
      sub: '@piz230601',
      href: 'https://x.com/piz230601',
      icon: 'x',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      sub: '@apizuddin_2',
      href: 'https://www.instagram.com/apizuddin_2',
      icon: 'instagram',
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      sub: '@hafizu_2',
      href: 'https://www.tiktok.com/@hafizu_2',
      icon: 'tiktok',
    },
    {
      id: 'devtrack',
      label: 'DevTrack',
      sub: '/u/apiz23',
      href: 'https://devtrack.live/u/apiz23',
      icon: 'pulse',
    },
  ],
  projects: [
    {
      id: 'lingua-rakyat',
      repo: 'lingua-rakyat',
      index: '01',
      mark: 'LR',
      name: 'Lingua Rakyat',
      lines: ['Multilingual RAG assistant for', 'Malaysian government PDFs.'],
      tags: ['FastAPI', 'Next.js', 'Pinecone', 'Groq'],
      href: 'https://lingua-rakyat.my',
    },
    {
      id: 'curasync',
      repo: 'cura-sync',
      index: '02',
      mark: 'CS',
      name: 'CuraSync',
      lines: ['Full-stack web & mobile', 'healthcare platform.'],
      tags: ['Next.js', 'Expo', 'Supabase', 'Clerk'],
      href: 'https://cura-sync-app.vercel.app',
    },
    {
      id: 'nodus',
      repo: 'nodus',
      index: '03',
      mark: 'ND',
      name: 'nodus',
      lines: ['Local-first Markdown workspace', 'with Kanban & daily logs.'],
      tags: ['TypeScript', 'React', 'Node.js'],
      href: 'https://nodus-note.vercel.app',
    },
    {
      id: 'hextrail',
      repo: 'hextrail',
      index: '04',
      mark: 'HX',
      name: 'Hextrail',
      lines: ['Local-first AI agent, token &', 'skills monitor.'],
      tags: ['TypeScript', 'SQLite', 'OTLP', 'CLI'],
      href: 'https://github.com/apiz23/hextrail',
    },
  ],
  techStack: [
    { name: 'TypeScript', logo: 'typescript' },
    { name: 'Next.js', logo: 'nextdotjs' },
    { name: 'React', logo: 'react' },
    { name: 'React Native', logo: 'reactnative' },
    { name: 'Node.js', logo: 'nodedotjs' },
    { name: 'Python', logo: 'python' },
    { name: 'FastAPI', logo: 'fastapi' },
    { name: 'PostgreSQL', logo: 'postgresql' },
    { name: 'Supabase', logo: 'supabase' },
    { name: 'Docker', logo: 'docker' },
    { name: 'Tailwind CSS', logo: 'tailwindcss' },
  ],
  experience: {
    kicker: 'EXPERIENCE',
    title: 'QA Intern',
    org: 'OC Global Technology',
    desc: 'QA-focused builder — testing, APIs, and dev tooling.',
  },
  education: {
    kicker: 'EDUCATION',
    title: 'Software Engineering',
    org: 'Universiti Tun Hussein Onn Malaysia',
    desc: 'Software design, databases, testing, and applied AI.',
  },
  footer: {
    eyebrow: 'OPEN TO COLLABORATION',
    title: "Let's build something together.",
    subtitle: 'Open to internships, collaborations, and interesting problems.',
  },
};

const LOGO_COLORS = {
  typescript: { light: '#3178C6', dark: '#4D9BF0' },
  nextdotjs: { light: '#1f2328', dark: '#e6edf3' },
  react: { light: '#087EA4', dark: '#61DAFB' },
  reactnative: { light: '#087EA4', dark: '#61DAFB' },
  nodedotjs: { light: '#43853D', dark: '#5FA04E' },
  python: { light: '#3776AB', dark: '#4B8BBE' },
  fastapi: { light: '#009688', dark: '#14B8A6' },
  postgresql: { light: '#4169E1', dark: '#7C9BFF' },
  supabase: { light: '#249361', dark: '#3FCF8E' },
  docker: { light: '#1D7FCC', dark: '#2496ED' },
  tailwindcss: { light: '#0891B2', dark: '#38BDF8' },
};

const PALETTES = {
  light: {
    theme: 'light',
    bg: '#fbfaf3',
    panel: '#f2f1e6',
    panelStrong: '#e8e7d8',
    border: '#d7d6c7',
    borderStrong: '#7b806b',
    text: '#111711',
    muted: '#4d5949',
    faint: '#7f8877',
    accent: '#187a3f',
    accentBright: '#c9f24d',
    accentSoft: '#e8f7c4',
    accentText: '#116436',
    onAccent: '#101a0f',
    warm: '#ff8a65',
    amber: '#ffd166',
    mint: '#8fe3b0',
    tintBg: '#f3f9df',
    tintBorder: '#c6d79b',
    chartBar: '#7b806b',
    langShades: ['#1a7f3f', '#2b8a7e', '#b36b00', '#c24b34', '#66756a'],
    heroBg: '#c9f24d',
    heroInk: '#101a0f',
    heroMuted: '#2f4a20',
    heroStroke: '#101a0f',
    heroTile: '#101a0f',
    heroTileInk: '#c9f24d',
    heroSat: '#dcf87c',
    footerBg: '#101a0f',
    footerInk: '#f4f8ea',
    footerMuted: '#b6c5a9',
    footerStroke: '#101a0f',
    footerDot: '#c9f24d',
    statusBg: '#f4fadf',
    statusBorder: '#c6d79b',
    projectTones: [
      { bg: '#c9f24d', fg: '#101a0f', surface: '#f6fbe4' },
      { bg: '#ff8a65', fg: '#2b130b', surface: '#fff1ea' },
      { bg: '#ffd166', fg: '#2b1e05', surface: '#fff8e3' },
      { bg: '#8fe3b0', fg: '#0d2115', surface: '#edf9f2' },
    ],
  },
  dark: {
    theme: 'dark',
    bg: '#0b110d',
    panel: '#131c15',
    panelStrong: '#1d2a20',
    border: '#2c3a2f',
    borderStrong: '#6f8774',
    text: '#eff5e9',
    muted: '#9fb3a4',
    faint: '#7a907f',
    accent: '#c9f24d',
    accentBright: '#c9f24d',
    accentSoft: '#223514',
    accentText: '#c9f24d',
    onAccent: '#0d160f',
    warm: '#ff8a65',
    amber: '#ffd166',
    mint: '#8fe3b0',
    tintBg: '#111b12',
    tintBorder: '#2f4a2c',
    chartBar: '#6f8774',
    langShades: ['#c9f24d', '#54d3b4', '#ffb454', '#ff8a65', '#8fa596'],
    heroBg: '#173d27',
    heroInk: '#f4ffe6',
    heroMuted: '#b8d5a8',
    heroStroke: '#557f5f',
    heroTile: '#c9f24d',
    heroTileInk: '#0d160f',
    heroSat: '#1f4a2f',
    footerBg: '#c9f24d',
    footerInk: '#0d160f',
    footerMuted: '#2f4a20',
    footerStroke: '#c9f24d',
    footerDot: '#0d160f',
    statusBg: '#102016',
    statusBorder: '#2f4a2c',
    projectTones: [
      { bg: '#c9f24d', fg: '#101a0f', surface: '#101a0e' },
      { bg: '#ff8a65', fg: '#2b130b', surface: '#1c120f' },
      { bg: '#ffd166', fg: '#2b1e05', surface: '#1b170c' },
      { bg: '#8fe3b0', fg: '#0d2115', surface: '#0d1912' },
    ],
  },
};

// Last known public snapshot, used only when the network / API is unavailable.
const FALLBACK = {
  publicRepos: 80,
  followers: 13,
  following: 35,
  totalStars: 2,
  contributions: 3610,
  longestStreak: 22,
  activeDays: 228,
  history: [
    { year: 2022, total: 107 },
    { year: 2023, total: 338 },
    { year: 2024, total: 492 },
    { year: 2025, total: 544 },
    { year: 2026, total: 2129 },
  ],
  languages: [
    { name: 'TypeScript', size: 25100104 },
    { name: 'Python', size: 11175778 },
    { name: 'JavaScript', size: 3008274 },
    { name: 'C', size: 961051 },
    { name: 'Cython', size: 919527 },
    { name: 'Svelte', size: 651475 },
    { name: 'CSS', size: 526321 },
    { name: 'Java', size: 311271 },
    { name: 'C++', size: 241234 },
    { name: 'HTML', size: 191809 },
  ],
  totalLanguageBytes: 43800000,
  pullRequests: {
    total: 129,
    merged: 121,
    repos: 12,
    externalTotal: 14,
    externalMerged: 14,
    externalRepos: 3,
  },
  latestRepos: [
    {
      name: 'pocket-skills',
      description: 'Collection of reusable AI agent skills by Apiz23.',
      language: 'Python',
      pushedAt: '2026-12-10T01:23:20Z',
      url: 'https://github.com/apiz23/pocket-skills',
    },
    {
      name: 'agent-statusline',
      description: 'Terminal status lines for Antigravity CLI and Claude Code.',
      language: 'Shell',
      pushedAt: '2026-11-30T03:16:40Z',
      url: 'https://github.com/apiz23/agent-statusline',
    },
    {
      name: 'internship-logbook',
      description: 'AI workflow for daily internship logs and weekly reports.',
      language: 'Python',
      pushedAt: '2026-11-25T00:58:53Z',
      url: 'https://github.com/apiz23/internship-logbook',
    },
    {
      name: 'hermes-customization',
      description: 'Community skins and TUI widgets for Hermes Agent.',
      language: 'JavaScript',
      pushedAt: '2026-10-06T01:50:51Z',
      url: 'https://github.com/apiz23/hermes-customization',
    },
    {
      name: 'test-pulse',
      description: 'Self-hosted API testing dashboard with assertions and history.',
      language: 'TypeScript',
      pushedAt: '2026-07-21T13:32:20Z',
      url: 'https://github.com/apiz23/test-pulse',
    },
    {
      name: 'dev-insight',
      description: 'Developer consistency score built from GitHub activity data.',
      language: 'TypeScript',
      pushedAt: '2026-07-07T07:45:48Z',
      url: 'https://github.com/apiz23/dev-insight',
    },
  ],
};

// Keep auto-pulled repo cards readable even when upstream GitHub descriptions are long.
const REPO_BLURBS = {
  'pocket-skills': 'Reusable AI agent skills for everyday workflows.',
  'agent-statusline': 'Terminal status lines for Antigravity CLI and Claude Code.',
  'internship-logbook': 'AI workflow for daily internship logs and weekly reports.',
  'hermes-customization': 'Community skins and TUI widgets for Hermes Agent.',
  'test-pulse': 'Self-hosted API testing dashboard with assertions and history.',
  'dev-insight': 'Developer consistency score built from GitHub activity data.',
  'lingua-rakyat': 'Multilingual RAG assistant for Malaysian government PDFs.',
  'cura-sync': 'Full-stack web and mobile healthcare platform.',
  'nodus': 'Local-first Markdown workspace with Kanban and daily logs.',
  'hextrail': 'Local-first AI agent, token and skills monitor.',
};

/* -------------------------------------------------------------------------- */
/* Escaping + small SVG helpers                                               */
/* -------------------------------------------------------------------------- */

const XML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
};

function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => XML_ESCAPES[ch]);
}

function text(x, y, value, opts = {}) {
  const {
    size = 14,
    weight = 400,
    fill = '#000000',
    anchor = 'start',
    mono = false,
    spacing = 0,
    opacity = 1,
  } = opts;

  const attrs = [
    `x="${x}"`,
    `y="${y}"`,
    `font-family="${mono ? FONT_MONO : FONT_SANS}"`,
    `font-size="${size}"`,
    `font-weight="${weight}"`,
    `fill="${fill}"`,
    `text-anchor="${anchor}"`,
  ];
  if (spacing) attrs.push(`letter-spacing="${spacing}"`);
  if (opacity !== 1) attrs.push(`opacity="${opacity}"`);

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

function cardShell(width, height, palette, radius = 18, stroke = palette.border, fill = palette.bg) {
  return `<rect x="6" y="6" width="${width - 12}" height="${height - 12}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
}

function measureText(value, size) {
  let width = 0;
  for (const ch of String(value)) {
    if (ch === ' ') width += size * 0.28;
    else if ('ilI.,:;|!'.includes(ch)) width += size * 0.28;
    else if ('mwMW'.includes(ch)) width += size * 0.86;
    else if ('fjrt()[]{}'.includes(ch)) width += size * 0.38;
    else if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) width += size * 0.66;
    else width += size * 0.56;
  }
  return width;
}

function truncateText(value, size, maxWidth) {
  const str = String(value);
  if (measureText(str, size) <= maxWidth) return str;
  let out = str;
  while (out.length > 1 && measureText(`${out}…`, size) > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out.trimEnd()}…`;
}

function wrapText(value, size, maxWidth, maxLines = 2) {
  const words = String(value || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [''];

  const lines = [];
  let line = '';
  let index = 0;

  while (index < words.length) {
    const word = words[index];
    const candidate = line ? `${line} ${word}` : word;
    if (measureText(candidate, size) <= maxWidth || !line) {
      line = candidate;
      index += 1;
      continue;
    }
    lines.push(line);
    line = '';
    if (lines.length === maxLines) break;
  }

  if (lines.length < maxLines && line) lines.push(line);

  if (index < words.length) {
    const last = lines.length ? lines[lines.length - 1] : '';
    const extra = words.slice(index).join(' ');
    lines[lines.length ? lines.length - 1 : 0] = truncateText(`${last} ${extra}`.trim(), size, maxWidth);
  }

  return lines.slice(0, maxLines);
}

function layoutPills(labels, { fontSize = 12.5, padX = 13, height = 34, gapX = 8, maxWidth }) {
  const items = labels.map((label) => ({
    label,
    width: Math.ceil(measureText(label, fontSize) + padX * 2),
  }));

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

  return { rows, height, gapX, fontSize };
}

function renderPills(pills, { startX, startY, centerX = null, palette, gapY = 10, weight = 500 }) {
  let y = startY;
  let out = '';

  for (const row of pills.rows) {
    let x = centerX === null ? startX : Math.round(centerX - row.width / 2);
    for (const item of row.items) {
      const h = pills.height;
      out += `<rect x="${x}" y="${y}" width="${item.width}" height="${h}" rx="${h / 2}" fill="${palette.panel}" stroke="${palette.border}" stroke-width="1"/>`;
      out += text(x + item.width / 2, y + h / 2 + pills.fontSize * 0.35, item.label, {
        size: pills.fontSize,
        weight,
        fill: palette.text,
        anchor: 'middle',
      });
      x += item.width + pills.gapX;
    }
    y += pills.height + gapY;
  }

  return out;
}

function layoutBadges(items, { fontSize = 15.5, gapX = 12, maxWidth }) {
  const measured = items.map((item) => ({
    ...item,
    width: Math.ceil(10 + 36 + 12 + measureText(item.name, fontSize) + 20),
  }));

  const rows = [];
  let row = [];
  let rowWidth = 0;

  for (const item of measured) {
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

  return { rows, gapX, fontSize };
}

function renderLogo(key, x, y, palette, size = 20, color = null) {
  const logo = LOGOS[key];
  if (!logo) return '';
  const [, , vbWidth, vbHeight] = logo.viewBox.split(/\s+/).map(Number);
  const scale = size / Math.max(vbWidth, vbHeight);
  const tx = x + (size - vbWidth * scale) / 2;
  const ty = y + (size - vbHeight * scale) / 2;
  const fill = color || LOGO_COLORS[key]?.[palette.theme] || palette.text;
  return `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(4)})"><path d="${logo.path}" fill="${fill}"/></g>`;
}

function renderBadges(badges, { startX, startY, palette, height = 52, gapY = 12 }) {
  let y = startY;
  let out = '';

  for (const row of badges.rows) {
    let x = startX;
    for (const item of row.items) {
      out += `<rect x="${x}" y="${y}" width="${item.width}" height="${height}" rx="15" fill="${palette.bg}" stroke="${palette.border}" stroke-width="1"/>`;
      out += `<rect x="${x + 10}" y="${y + 8}" width="36" height="36" rx="11" fill="${palette.panel}" stroke="${palette.border}" stroke-width="1"/>`;
      out += renderLogo(item.logo, x + 17, y + 15, palette, 22);
      out += text(x + 58, y + 26 + badges.fontSize * 0.35, item.name, {
        size: badges.fontSize,
        weight: 600,
        fill: palette.text,
      });
      x += item.width + badges.gapX;
    }
    y += height + gapY;
  }

  return out;
}

function formatNumber(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return value.toLocaleString('en-US');
}

function formatDate(isoDate) {
  if (!isoDate) return 'Recently';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function repoSlug(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'repo';
}

/* -------------------------------------------------------------------------- */
/* GitHub data fetching                                                       */
/* -------------------------------------------------------------------------- */

function githubHeaders(token) {
  const headers = {
    'User-Agent': 'apiz23-profile-readme-generator',
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function parseNextLink(linkHeader) {
  if (!linkHeader) return null;
  const nextPart = linkHeader.split(',').find((part) => part.includes('rel="next"'));
  const match = nextPart && nextPart.match(/<([^>]+)>/);
  return match ? match[1] : null;
}

async function fetchGitHubRest(token) {
  const headers = githubHeaders(token);
  const timeout = () => AbortSignal.timeout(8000);

  const [userRes, firstReposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${USERNAME}`, { headers, signal: timeout() }),
    fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner&page=1`, {
      headers,
      signal: timeout(),
    }),
  ]);

  if (!userRes.ok) throw new Error(`REST user request failed (HTTP ${userRes.status})`);
  if (!firstReposRes.ok) throw new Error(`REST repos request failed (HTTP ${firstReposRes.status})`);

  const user = await userRes.json();
  let repos = await firstReposRes.json();
  if (!Array.isArray(repos)) throw new Error('REST repos response was not an array');

  let nextUrl = parseNextLink(firstReposRes.headers.get('link'));
  let page = 1;
  while (nextUrl && page < 5) {
    const res = await fetch(nextUrl, { headers, signal: timeout() });
    if (!res.ok) break;
    const more = await res.json();
    if (!Array.isArray(more)) break;
    repos = repos.concat(more);
    nextUrl = parseNextLink(res.headers.get('link'));
    page += 1;
  }

  const totalStars = repos.reduce((sum, repo) => sum + (Number(repo.stargazers_count) || 0), 0);

  return {
    publicRepos: Number(user.public_repos) || 0,
    followers: Number(user.followers) || 0,
    following: Number(user.following) || 0,
    totalStars,
    repos,
  };
}

async function graphqlRequest(token, query, variables = {}) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'apiz23-profile-readme-generator',
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) throw new Error(`GraphQL request failed (HTTP ${res.status})`);
  const payload = await res.json();
  if (Array.isArray(payload.errors) && payload.errors.length) {
    throw new Error(`GraphQL error: ${payload.errors[0].message || 'unknown'}`);
  }
  if (!payload.data || !payload.data.user) throw new Error('GraphQL response missing user');
  return payload.data.user;
}

async function fetchGraphQLInsights(token) {
  const user = await graphqlRequest(
    token,
    `query($login: String!) {
      user(login: $login) {
        createdAt
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks { contributionDays { date contributionCount } }
          }
        }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
          nodes {
            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
              edges { size node { name } }
            }
          }
        }
      }
    }`,
    { login: USERNAME },
  );

  const days = (user.contributionsCollection?.contributionCalendar?.weeks || [])
    .flatMap((week) => week.contributionDays || []);

  if (!days.length) throw new Error('GraphQL contribution calendar was empty');

  let longestStreak = 0;
  let run = 0;
  let activeDays = 0;
  for (const day of days) {
    if ((Number(day.contributionCount) || 0) > 0) {
      run += 1;
      activeDays += 1;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 0;
    }
  }

  const languageSizes = new Map();
  for (const node of user.repositories?.nodes || []) {
    for (const edge of node?.languages?.edges || []) {
      const name = edge?.node?.name;
      const size = Number(edge?.size) || 0;
      if (name && size > 0) languageSizes.set(name, (languageSizes.get(name) || 0) + size);
    }
  }
  const languages = [...languageSizes.entries()]
    .map(([name, size]) => ({ name, size }))
    .sort((a, b) => b.size - a.size);
  if (!languages.length) throw new Error('GraphQL languages data was empty');

  const totalLanguageBytes = languages.reduce((sum, language) => sum + language.size, 0);

  const createdYear = new Date(user.createdAt).getUTCFullYear();
  const currentYear = new Date().getUTCFullYear();
  const years = [];
  for (let year = createdYear; year <= currentYear; year += 1) years.push(year);

  const yearFields = years
    .map(
      (year) =>
        `y${year}: contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z") { contributionCalendar { totalContributions } }`,
    )
    .join(' ');

  const historyUser = await graphqlRequest(
    token,
    `query($login: String!) { user(login: $login) { ${yearFields} } }`,
    { login: USERNAME },
  );

  const history = years.map((year) => ({
    year,
    total: Number(historyUser[`y${year}`]?.contributionCalendar?.totalContributions) || 0,
  }));

  const contributions = history.reduce((sum, entry) => sum + entry.total, 0);
  if (!contributions) throw new Error('GraphQL yearly contributions were empty');

  return {
    contributions,
    longestStreak,
    activeDays,
    history,
    languages,
    totalLanguageBytes,
  };
}

async function fetchPullRequests(token) {
  const headers = githubHeaders(token);
  const query = encodeURIComponent(`is:pr author:${USERNAME} is:public`);
  const items = [];
  let total = null;

  for (let page = 1; page <= 5; page += 1) {
    const res = await fetch(`https://api.github.com/search/issues?q=${query}&per_page=100&page=${page}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`PR search failed (HTTP ${res.status})`);
    const payload = await res.json();
    if (total === null) total = Number(payload.total_count) || 0;
    const batch = Array.isArray(payload.items) ? payload.items : [];
    items.push(...batch);
    if (batch.length < 100 || items.length >= total) break;
  }

  if (!items.length) throw new Error('PR search returned no items');
  if (items.length < total) throw new Error('PR search was truncated');

  let merged = 0;
  let externalTotal = 0;
  let externalMerged = 0;
  const repos = new Set();
  const externalRepos = new Set();

  for (const item of items) {
    const repoFullName = String(item.repository_url || '').split('/repos/')[1] || '';
    const mergedFlag = Boolean(item.pull_request && item.pull_request.merged_at);
    repos.add(repoFullName);
    if (mergedFlag) merged += 1;

    if (repoFullName && !repoFullName.startsWith(`${USERNAME}/`)) {
      externalTotal += 1;
      externalRepos.add(repoFullName);
      if (mergedFlag) externalMerged += 1;
    }
  }

  return {
    total,
    merged,
    repos: repos.size,
    externalTotal,
    externalMerged,
    externalRepos: externalRepos.size,
  };
}

function selectLatestRepos(repos) {
  const featured = new Set(PROFILE.projects.map((project) => project.repo.toLowerCase()));
  const mapped = (Array.isArray(repos) ? repos : [])
    .filter(
      (repo) =>
        repo &&
        !repo.fork &&
        !repo.archived &&
        repo.name &&
        repo.name !== USERNAME &&
        !featured.has(repo.name.toLowerCase()),
    )
    .sort((a, b) => new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0))
    .slice(0, 6)
    .map((repo) => ({
      name: repo.name,
      description: repo.description || '',
      language: repo.language || '',
      pushedAt: repo.pushed_at || '',
      url: repo.html_url || `https://github.com/${USERNAME}/${repo.name}`,
    }));

  for (const fallbackRepo of FALLBACK.latestRepos) {
    if (mapped.length >= 6) break;
    if (!mapped.some((repo) => repo.name === fallbackRepo.name) && !featured.has(fallbackRepo.name.toLowerCase())) {
      mapped.push(fallbackRepo);
    }
  }

  return mapped.slice(0, 6);
}

async function collectData() {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
  const data = {
    ...FALLBACK,
    contributionsLive: false,
    history: FALLBACK.history.map((entry) => ({ ...entry })),
    languages: FALLBACK.languages.map((entry) => ({ ...entry })),
    pullRequests: { ...FALLBACK.pullRequests },
    latestRepos: FALLBACK.latestRepos.map((entry) => ({ ...entry })),
  };

  let restOk = false;
  try {
    const rest = await fetchGitHubRest(token);
    restOk = true;
    data.publicRepos = rest.publicRepos;
    data.followers = rest.followers;
    data.following = rest.following;
    data.totalStars = rest.totalStars;
    data.latestRepos = selectLatestRepos(rest.repos);
  } catch (error) {
    console.warn(`[stats] GitHub REST unavailable, using cached snapshot: ${error.message}`);
  }

  let graphOk = false;
  if (token) {
    try {
      const insights = await fetchGraphQLInsights(token);
      graphOk = true;
      data.contributionsLive = true;
      Object.assign(data, insights);
    } catch (error) {
      console.warn(`[stats] GraphQL insights unavailable, using REST + cache: ${error.message}`);
    }
  }

  if (restOk || graphOk) {
    try {
      data.pullRequests = await fetchPullRequests(token);
    } catch (error) {
      console.warn(`[stats] PR search unavailable, using cached snapshot: ${error.message}`);
    }
  }

  data.source = graphOk
    ? 'GITHUB GRAPHQL + REST'
    : restOk
      ? 'GITHUB REST + CACHE'
      : 'CACHED SNAPSHOT';

  return data;
}

/* -------------------------------------------------------------------------- */
/* Shared summaries (used by SVG titles and dynamic image alt text)           */
/* -------------------------------------------------------------------------- */

function languageBreakdown(data) {
  const top = data.languages.slice(0, 4);
  const topSum = top.reduce((sum, entry) => sum + entry.size, 0);
  const otherSize = Math.max(0, data.totalLanguageBytes - topSum);
  const segments = [...top];
  if (otherSize > 0) segments.push({ name: 'Other', size: otherSize });
  const total = segments.reduce((sum, entry) => sum + entry.size, 0) || 1;
  return { segments, total };
}

function summarizeLanguages(data) {
  const { segments, total } = languageBreakdown(data);
  return `Top languages by code size: ${segments
    .map((segment) => `${segment.name} ${((segment.size / total) * 100).toFixed(1)}%`)
    .join(', ')}`;
}

function summarizeStats(data) {
  return `GitHub stats for ${USERNAME}: ${formatNumber(data.contributions)} contributions all time, ${formatNumber(data.publicRepos)} public repos, ${formatNumber(data.followers)} followers, ${formatNumber(data.totalStars)} total stars`;
}

function summarizeStatus(data, updatedPretty) {
  return `${PROFILE.statusTitle} — ${formatNumber(data.activeDays)} active days and a ${data.longestStreak}-day best streak in the past 12 months, last updated ${updatedPretty}`;
}

function summarizeHistory(data) {
  const entries = data.history.map((entry) => `${entry.year}: ${formatNumber(entry.total)}`).join(', ');
  const total = data.history.reduce((sum, entry) => sum + entry.total, 0);
  return `Contributions per year: ${entries}; ${formatNumber(total)} all time`;
}

function summarizeOss(data) {
  const pr = data.pullRequests;
  return `Open source: ${formatNumber(pr.merged)} of ${formatNumber(pr.total)} public pull requests merged across ${pr.repos} repos${pr.externalTotal ? `, ${pr.externalMerged} of ${pr.externalTotal} external pull requests merged` : ''}`;
}

/* -------------------------------------------------------------------------- */
/* Card renderers                                                            */
/* -------------------------------------------------------------------------- */

function renderHero(p, avatar = null) {
  const w = 1200;
  const h = 260;
  const title = `${PROFILE.handle} — ${PROFILE.fullName}`;

  const portrait = avatar
    ? [
        `<defs><clipPath id="hero-avatar"><rect x="978" y="54" width="148" height="148" rx="34"/></clipPath></defs>`,
        `<rect x="976" y="52" width="152" height="152" rx="36" fill="${p.heroSat}" stroke="${p.heroTile}" stroke-width="2"/>`,
        `<image href="${esc(avatar)}" x="978" y="54" width="148" height="148" preserveAspectRatio="xMidYMid slice" clip-path="url(#hero-avatar)"/>`,
      ].join('')
    : [
        `<rect x="976" y="52" width="152" height="152" rx="36" fill="${p.heroTile}"/>`,
        text(1052, 157, 'H', { size: 80, weight: 700, fill: p.heroTileInk, anchor: 'middle', spacing: -2.5 }),
      ].join('');

  const motif = [
    `<rect x="920" y="64" width="42" height="42" rx="12" fill="${p.heroSat}" stroke="${p.heroStroke}" stroke-opacity="0.35" stroke-width="1"/>`,
    `<circle cx="1130" cy="84" r="22" fill="${p.heroSat}" stroke="${p.heroStroke}" stroke-opacity="0.35" stroke-width="1"/>`,
    `<circle cx="1138" cy="176" r="7" fill="${p.heroInk}"/>`,
    `<rect x="920" y="144" width="42" height="60" rx="12" fill="${p.heroSat}" stroke="${p.heroStroke}" stroke-opacity="0.35" stroke-width="1"/>`,
    portrait,
  ].join('');

  const body = [
    cardShell(w, h, p, 22, p.heroStroke, p.heroBg),
    `<rect x="44" y="49" width="8" height="8" rx="2" fill="${p.heroInk}"/>`,
    text(61, 58, PROFILE.eyebrow, { size: 14.5, weight: 600, fill: p.heroMuted, mono: true, spacing: 1.5 }),
    text(44, 142, PROFILE.handle, { size: 92, weight: 800, fill: p.heroInk, spacing: -2.2 }),
    text(46, 179, PROFILE.fullName, { size: 21, weight: 600, fill: p.heroMuted, spacing: 0.2 }),
    text(46, 222, PROFILE.tagline, { size: 24.5, weight: 500, fill: p.heroInk }),
    motif,
  ].join('');

  return svgDocument(w, h, title, body);
}

function renderStats(p, data, updatedPretty) {
  const w = 600;
  const h = 250;

  const primary = [
    { label: 'CONTRIBUTIONS ALL TIME', value: formatNumber(data.contributions) },
    { label: 'PUBLIC REPOS', value: formatNumber(data.publicRepos) },
  ];

  const parts = [
    cardShell(w, h, p),
    `<rect x="36" y="35" width="8" height="8" rx="2" fill="${p.accentBright}" stroke="${p.accent}" stroke-width="1"/>`,
    text(53, 56, 'GitHub Stats', { size: 27, weight: 700, fill: p.text, spacing: -0.4 }),
    text(564, 56, `@${USERNAME}`, { size: 14.5, fill: p.muted, mono: true, anchor: 'end' }),
    `<line x1="300" y1="100" x2="300" y2="166" stroke="${p.border}" stroke-width="1"/>`,
  ];

  primary.forEach((metric, index) => {
    const x = index === 0 ? 36 : 332;
    parts.push(text(x, 141, metric.value, { size: 48, weight: 800, fill: p.accentText, spacing: -1.3 }));
    parts.push(text(x, 167, metric.label, { size: 14.3, weight: 500, fill: p.muted, mono: true, spacing: 0.55 }));
  });

  parts.push(
    `<line x1="36" y1="190" x2="564" y2="190" stroke="${p.border}" stroke-width="1"/>`,
    text(36, 220, `${formatNumber(data.followers)} FOLLOWERS · ${formatNumber(data.totalStars)} TOTAL STARS`, {
      size: 14.3,
      weight: 500,
      fill: p.muted,
      mono: true,
      spacing: 0.4,
    }),
    text(564, 220, updatedPretty, { size: 15, fill: p.muted, mono: true, anchor: 'end', spacing: 0.3 }),
  );

  return svgDocument(w, h, summarizeStats(data), parts.join(''));
}

function renderStatus(p, data, updatedPretty) {
  const w = 600;
  const h = 250;

  const body = [
    cardShell(w, h, p, 18, p.statusBorder, p.statusBg),
    text(36, 54, 'CURRENTLY', { size: 14.5, weight: 500, fill: p.muted, mono: true, spacing: 1.4 }),
    `<rect x="460" y="29" width="104" height="31" rx="15.5" fill="${p.accentBright}" stroke="${p.accentBright}"/>`,
    `<circle cx="477" cy="44.5" r="3.5" fill="${p.onAccent}"/>`,
    text(488, 49.5, 'ACTIVE', { size: 14, weight: 700, fill: p.onAccent, mono: true, spacing: 0.7 }),
    text(36, 123, PROFILE.statusTitle, { size: 43, weight: 800, fill: p.text, spacing: -1.3 }),
    text(36, 155, PROFILE.statusSubtitle, { size: 19.5, weight: 450, fill: p.muted }),
    `<rect x="36" y="175" width="8" height="8" rx="2" fill="${p.accentBright}" stroke="${p.accent}" stroke-width="1"/>`,
    text(52, 184, `${formatNumber(data.activeDays)} ACTIVE DAYS · ${data.longestStreak}-DAY BEST STREAK`, {
      size: 14.3,
      weight: 500,
      fill: p.muted,
      mono: true,
      spacing: 0.55,
    }),
    `<circle cx="508" cy="111" r="30" fill="none" stroke="${p.borderStrong}" stroke-width="1.2"/>`,
    `<circle cx="508" cy="111" r="18" fill="${p.accentBright}" stroke="${p.onAccent}" stroke-width="1"/>`,
    `<circle cx="508" cy="111" r="5.5" fill="${p.onAccent}"/>`,
    `<circle cx="529" cy="90" r="3.5" fill="${p.accentBright}" stroke="${p.accent}" stroke-width="1"/>`,
    `<line x1="36" y1="198" x2="564" y2="198" stroke="${p.border}" stroke-width="1"/>`,
    text(36, 225, 'LAST UPDATED', { size: 15, weight: 500, fill: p.muted, mono: true, spacing: 0.8 }),
    text(564, 225, updatedPretty, { size: 15, fill: p.muted, mono: true, anchor: 'end', spacing: 0.3 }),
  ].join('');

  return svgDocument(
    w,
    h,
    `${PROFILE.statusTitle} — ${data.longestStreak}-day best streak, ${formatNumber(data.activeDays)} active days, last updated ${updatedPretty}`,
    body,
  );
}

function renderLanguages(p, data) {
  const w = 1200;
  const h = 180;

  const { segments, total } = languageBreakdown(data);

  const barX = 36;
  const barY = 84;
  const barW = 1128;
  const barH = 18;

  let acc = 0;
  let barSegments = '';
  segments.forEach((segment, index) => {
    const start = barX + Math.round((acc / total) * barW);
    acc += segment.size;
    const end = barX + Math.round((acc / total) * barW);
    const width = Math.max(1, end - start);
    barSegments += `<rect x="${start}" y="${barY}" width="${width}" height="${barH}" fill="${p.langShades[Math.min(index, p.langShades.length - 1)]}"/>`;
  });

  const legendItems = segments.map((segment, index) => {
    const pct = `${((segment.size / total) * 100).toFixed(1)}%`;
    const color = p.langShades[Math.min(index, p.langShades.length - 1)];
    return {
      name: segment.name,
      pct,
      color,
      width: 10 + 8 + measureText(segment.name, 16) + 8 + measureText(pct, 16),
    };
  });
  const itemsWidth = legendItems.reduce((sum, item) => sum + item.width, 0);
  const legendGap = legendItems.length > 1
    ? Math.max(14, Math.min(28, (barW - itemsWidth) / (legendItems.length - 1)))
    : 0;

  let legendX = barX;
  let legend = '';
  for (const item of legendItems) {
    legend += `<rect x="${legendX}" y="128" width="11" height="11" rx="2.5" fill="${item.color}" stroke="${p.border}" stroke-width="0.8"/>`;
    legend += text(legendX + 19, 139, item.name, { size: 16, weight: 600, fill: p.text });
    legend += text(
      legendX + 19 + measureText(item.name, 16) + 8,
      139,
      item.pct,
      { size: 15, fill: p.muted, mono: true },
    );
    legendX += item.width + legendGap;
  }

  const summary = summarizeLanguages(data);

  const body = [
    cardShell(w, h, p),
    text(36, 52, 'Top Languages', { size: 28, weight: 700, fill: p.text, spacing: -0.4 }),
    text(1164, 52, 'BY CODE SIZE · OWNED REPOS', {
      size: 14,
      weight: 600,
      fill: p.muted,
      mono: true,
      anchor: 'end',
      spacing: 1.0,
    }),
    `<defs><clipPath id="langbar"><rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="${barH / 2}"/></clipPath></defs>`,
    `<rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="${barH / 2}" fill="${p.panelStrong}"/>`,
    `<g clip-path="url(#langbar)">${barSegments}</g>`,
    legend,
  ].join('');

  return svgDocument(w, h, summary, body);
}

function renderHistory(p, data) {
  const w = 600;
  const h = 250;
  const history = data.history;
  const totalAll = history.reduce((sum, entry) => sum + entry.total, 0);
  const maxValue = Math.max(...history.map((entry) => entry.total), 1);

  const chartX = 48;
  const chartW = 504;
  const baseY = 184;
  const maxBarH = 104;
  const gap = history.length > 1 ? 22 : 0;
  const barW = (chartW - gap * (history.length - 1)) / history.length;

  const bars = history
    .map((entry, index) => {
      const isLatest = index === history.length - 1;
      const barH = Math.max(6, Math.round((entry.total / maxValue) * maxBarH));
      const x = chartX + index * (barW + gap);
      const y = baseY - barH;
      const center = x + barW / 2;
      return [
        `<rect x="${x.toFixed(1)}" y="${y}" width="${barW.toFixed(1)}" height="${barH}" rx="7" fill="${isLatest ? p.accent : p.chartBar}"/>`,
        text(center, y - 10, formatNumber(entry.total), {
          size: 15.5,
          weight: 700,
          fill: isLatest ? p.accentText : p.text,
          anchor: 'middle',
        }),
        text(center, 210, String(entry.year), {
          size: 14.5,
          fill: p.muted,
          mono: true,
          anchor: 'middle',
          spacing: 0.4,
        }),
      ].join('');
    })
    .join('');

  const summary = history.map((entry) => `${entry.year}: ${formatNumber(entry.total)}`).join(', ');

  const body = [
    cardShell(w, h, p),
    text(36, 52, 'Contributions per year', { size: 26, weight: 700, fill: p.text, spacing: -0.3 }),
    text(564, 52, `${formatNumber(totalAll)} ALL TIME`, {
      size: 15,
      weight: 600,
      fill: p.muted,
      mono: true,
      anchor: 'end',
      spacing: 0.4,
    }),
    `<line x1="36" y1="${baseY}" x2="564" y2="${baseY}" stroke="${p.border}" stroke-width="1"/>`,
    bars,
  ].join('');

  return svgDocument(w, h, `Contributions per year: ${summary}`, body);
}

function renderOss(p, data) {
  const w = 600;
  const h = 250;
  const pr = data.pullRequests;
  const pct = pr.total > 0 ? Math.min(1, pr.merged / pr.total) : 0;
  const barX = 36;
  const barY = 176;
  const barW = 528;
  const barH = 10;
  const fillW = Math.max(0, Math.round(barW * pct));
  const externalValue = pr.externalTotal > 0
    ? `${formatNumber(pr.externalMerged)} / ${formatNumber(pr.externalTotal)}`
    : '—';

  const body = [
    cardShell(w, h, p),
    text(36, 54, 'Open Source', { size: 27, weight: 700, fill: p.text, spacing: -0.3 }),
    text(36, 128, `${formatNumber(pr.merged)} / ${formatNumber(pr.total)}`, {
      size: 44,
      weight: 800,
      fill: p.text,
      spacing: -1.1,
    }),
    text(36, 154, 'public PRs merged', { size: 18, weight: 450, fill: p.muted }),
    text(344, 128, externalValue, {
      size: 32,
      weight: 800,
      fill: p.accentText,
      spacing: -0.7,
    }),
    text(344, 154, 'external PRs merged', { size: 15.5, fill: p.muted }),
    `<rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="${barH / 2}" fill="${p.panelStrong}" stroke="${p.border}" stroke-width="1"/>`,
    fillW > 0
      ? `<rect x="${barX}" y="${barY}" width="${Math.max(barH, fillW)}" height="${barH}" rx="${barH / 2}" fill="${p.accent}"/>`
      : '',
    text(36, 220, `ACROSS ${pr.repos} PUBLIC REPOS`, {
      size: 15,
      weight: 500,
      fill: p.muted,
      mono: true,
      spacing: 0.6,
    }),
    text(564, 220, `${Math.round(pct * 100)}% MERGED`, {
      size: 15,
      weight: 500,
      fill: p.muted,
      mono: true,
      anchor: 'end',
      spacing: 0.6,
    }),
  ].join('');

  return svgDocument(
    w,
    h,
    `Open source: ${formatNumber(pr.merged)} of ${formatNumber(pr.total)} public pull requests merged across ${pr.repos} repos${pr.externalTotal ? `, ${pr.externalMerged} of ${pr.externalTotal} external pull requests merged` : ''}`,
    body,
  );
}

function renderCareer(p, item) {
  const w = 600;
  const h = 190;

  const body = [
    cardShell(w, h, p),
    `<rect x="36" y="42" width="8" height="8" rx="2" fill="${p.accentBright}" stroke="${p.accent}" stroke-width="1"/>`,
    text(52, 49, item.kicker, { size: 14, weight: 600, fill: p.muted, mono: true, spacing: 1.3 }),
    text(36, 96, item.title, { size: 32, weight: 700, fill: p.text, spacing: -0.6 }),
    text(36, 126, item.org, { size: 19, weight: 600, fill: p.accentText }),
    text(36, 158, item.desc, { size: 17, fill: p.muted }),
  ].join('');

  return svgDocument(w, h, `${item.kicker}: ${item.title} — ${item.org}`, body);
}

function renderProject(p, project) {
  const w = 600;
  const h = 240;

  const pills = layoutPills(project.tags, {
    fontSize: 14.5,
    padX: 15,
    height: 38,
    gapX: 8,
    maxWidth: 532,
  });

  const rowGap = 10;
  const pillsTotalHeight = pills.rows.length * pills.height + (pills.rows.length - 1) * rowGap;
  const pillsBottom = h - 6 - 26;
  const pillsStartY = pillsBottom - pillsTotalHeight;

  const tone = p.projectTones[(Number(project.index) - 1 + p.projectTones.length) % p.projectTones.length] || p.projectTones[0];
  const mark = project.mark || project.name.split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase();
  const body = [
    cardShell(w, h, p, 20, p.borderStrong, tone.surface),
    text(34, 46, `${project.index} / PROJECT`, { size: 14, weight: 600, fill: p.muted, mono: true, spacing: 1.2 }),
    `<rect x="464" y="26" width="68" height="68" rx="18" fill="${tone.bg}"/>`,
    text(498, 67, mark, { size: 19, weight: 800, fill: tone.fg, anchor: 'middle', mono: true, spacing: 0.4 }),
    `<path d="M552 45L566 31M556 31h10v10" stroke="${p.accent}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    text(34, 102, project.name, { size: 37, weight: 800, fill: p.text, spacing: -0.9 }),
    ...project.lines.map((line, index) =>
      text(34, 136 + index * 21, line, { size: 19, fill: p.muted }),
    ),
    renderPills(pills, { startX: 34, startY: pillsStartY + 4, palette: p, gapY: rowGap, weight: 500 }),
  ].join('');

  return svgDocument(w, h, `${project.name} — ${project.lines.join(' ')}`, body);
}

function renderRepoCard(p, repo) {
  const w = 400;
  const h = 150;

  const name = truncateText(repo.name, 24.5, 300);
  const meta = `${repo.language || 'Code'} · pushed ${formatDate(repo.pushedAt)}`;
  const blurb = repo.blurb || REPO_BLURBS[repo.name] || repo.description || 'No description yet.';
  const descLines = wrapText(blurb, 16, 344, 2);

  const body = [
    cardShell(w, h, p, 18, p.borderStrong),
    text(28, 46, name, { size: 24.5, weight: 700, fill: p.text, spacing: -0.5 }),
    `<path d="M352 45L366 31M356 31h10v10" stroke="${p.accent}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    `<circle cx="32" cy="70" r="3.5" fill="${p.muted}"/>`,
    text(42, 75, meta, { size: 14.2, fill: p.muted, mono: true }),
    ...descLines.map((line, index) =>
      text(28, 103 + index * 18, line, { size: 16.5, fill: p.muted }),
    ),
  ].join('');

  return svgDocument(w, h, `${repo.name} — ${blurb}`, body);
}

function renderTechStack(p) {
  const w = 1200;
  const h = 172;

  const badges = layoutBadges(PROFILE.techStack, {
    fontSize: 15.5,
    gapX: 12,
    maxWidth: 960,
  });

  const body = [
    cardShell(w, h, p, 20, p.tintBorder, p.tintBg),
    renderBadges(badges, { startX: 36, startY: 28, palette: p, height: 52, gapY: 12 }),
  ].join('');

  return svgDocument(w, h, `Tech Stack: ${PROFILE.techStack.map((item) => item.name).join(', ')}`, body);
}

function renderIcon(kind, p) {
  // Icons are drawn inside a 40x40 tile centered at (44, 62).
  if (['github', 'linkedin'].includes(kind) && LOGOS[kind]) {
    return renderLogo(kind, 33, 51, p, 22, p.text);
  }

  if (kind === 'globe') {
    return [
      `<circle cx="44" cy="62" r="9" stroke="${p.text}" stroke-width="1.7" fill="none"/>`,
      `<ellipse cx="44" cy="62" rx="4" ry="9" stroke="${p.text}" stroke-width="1.4" fill="none"/>`,
      `<path d="M35 62h18" stroke="${p.text}" stroke-width="1.4" stroke-linecap="round"/>`,
    ].join('');
  }

  if (kind === 'pulse') {
    return `<path d="M34 62h5l3-7 4 14 3-7h5" stroke="${p.text}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  }

  // mail
  return [
    `<rect x="34.5" y="53" width="19" height="15" rx="3" stroke="${p.text}" stroke-width="1.7" fill="none"/>`,
    `<path d="M35.6 55L44 61.8L52.4 55" stroke="${p.text}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  ].join('');
}

function renderSocial(p, social) {
  const w = 300;
  const h = 124;

  const body = [
    cardShell(w, h, p, 18, p.borderStrong),
    `<rect x="22" y="40" width="44" height="44" rx="13" fill="${p.accentSoft}" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="1"/>`,
    renderIcon(social.icon, p),
    text(78, 58, social.label, { size: 21, weight: 700, fill: p.text, spacing: -0.4 }),
    text(78, 80, social.sub, { size: 15.5, fill: p.muted, mono: true }),
    `<path d="M264 40L277 27M266 27h11v11" stroke="${p.accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  ].join('');

  return svgDocument(w, h, `${social.label} — ${social.sub}`, body);
}

function renderFooter(p) {
  const w = 1200;
  const h = 180;
  const email = PROFILE.socials.find((item) => item.id === 'email')?.sub || 'piz230601@gmail.com';

  const body = [
    cardShell(w, h, p, 22, p.footerStroke, p.footerBg),
    `<rect x="44" y="46" width="8" height="8" rx="2" fill="${p.footerDot}"/>`,
    text(61, 55, PROFILE.footer.eyebrow, { size: 14.5, weight: 600, fill: p.footerMuted, mono: true, spacing: 1.4 }),
    text(44, 108, PROFILE.footer.title, { size: 52, weight: 800, fill: p.footerInk, spacing: -1.6 }),
    text(44, 145, PROFILE.footer.subtitle, { size: 20, weight: 450, fill: p.footerMuted }),
    `<rect x="892" y="66" width="268" height="48" rx="24" fill="${p.footerDot}"/>`,
    text(914, 96, email, { size: 15.5, weight: 600, fill: p.footerBg, mono: true, spacing: 0.2 }),
    `<path d="M1128 96L1144 80M1130 80h14v14" stroke="${p.footerBg}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  ].join('');

  return svgDocument(w, h, `${PROFILE.footer.title} ${PROFILE.footer.subtitle} — email ${email}`, body);
}

/* -------------------------------------------------------------------------- */
/* Template tokens                                                           */
/* -------------------------------------------------------------------------- */

function buildShippedTiles(repos) {
  return repos
    .map((repo) => {
      const slug = repo.slug || repoSlug(repo.name);
      const blurb = repo.blurb || REPO_BLURBS[repo.name] || truncateText(repo.description || 'GitHub repository', 14, 90);
      const alt = `${repo.name} — ${blurb}`;
      return `<a href="${esc(repo.url)}"><picture><source media="(prefers-color-scheme: dark) and (max-width: 900px)" width="480" srcset="${ASSET_BASE}/repo-${slug}-m-dark.svg"><source media="(max-width: 900px)" width="480" srcset="${ASSET_BASE}/repo-${slug}-m-light.svg"><source media="(prefers-color-scheme: dark)" srcset="${ASSET_BASE}/repo-${slug}-dark.svg"><img src="${ASSET_BASE}/repo-${slug}-light.svg" alt="${esc(alt)}" width="33.33%"></picture></a>`;
    })
    .join('');
}

function tokenValues(data, updatedPretty) {
  const social = Object.fromEntries(PROFILE.socials.map((item) => [item.id, item.href]));
  const email = PROFILE.socials.find((item) => item.id === 'email')?.sub || 'piz230601@gmail.com';
  const tokens = {
    ASSET_BASE,
    UPDATED_AT: updatedPretty,
    ALT_STATS: summarizeStats(data),
    ALT_STATUS: summarizeStatus(data, updatedPretty),
    ALT_LANGUAGES: summarizeLanguages(data),
    ALT_HISTORY: summarizeHistory(data),
    ALT_OSS: summarizeOss(data),
    ALT_FOOTER: `${PROFILE.footer.title} — email ${email} about internships, collaborations, and interesting problems`,
    URL_GITHUB: social.github,
    URL_LINKEDIN: social.linkedin,
    URL_WEBSITE: social.website,
    URL_EMAIL: social.email,
    URL_X: social.x,
    URL_INSTAGRAM: social.instagram,
    URL_TIKTOK: social.tiktok,
    URL_DEVTRACK: social.devtrack,
    URL_GITHUB_OVERVIEW: `https://github.com/${USERNAME}?tab=overview`,
    URL_PULLS: `https://github.com/pulls?q=is%3Apr+author%3A${USERNAME}+is%3Apublic`,
    SHIPPED_TILES: buildShippedTiles(data.latestRepos),
  };

  for (const project of PROFILE.projects) {
    const key = `URL_PROJECT_${project.id.replace(/[^a-z0-9]+/gi, '_').toUpperCase()}`;
    tokens[key] = project.href;
  }

  return tokens;
}

/* -------------------------------------------------------------------------- */
/* Avatar + Build                                                            */
/* -------------------------------------------------------------------------- */

async function loadAvatar() {
  const avatarPath = path.join(ASSETS_DIR, 'avatar.jpg');
  try {
    const bytes = await readFile(avatarPath);
    if (!bytes.length) return null;
    return `data:image/jpeg;base64,${bytes.toString('base64')}`;
  } catch {
    console.warn('[avatar] profile/assets/avatar.jpg not found; using monogram fallback');
    return null;
  }
}

async function build() {
  await mkdir(CARDS_DIR, { recursive: true });

  const now = new Date();
  const updatedIso = now.toISOString().slice(0, 10);
  const updatedPretty = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(now);

  const data = await collectData();
  const avatar = await loadAvatar();
  const repos = data.latestRepos.map((repo) => ({
    ...repo,
    slug: repoSlug(repo.name),
    blurb: REPO_BLURBS[repo.name] || truncateText(repo.description || 'GitHub repository', 14, 90),
  }));
  const mobileData = { ...data, latestRepos: repos };

  const primarySocials = PROFILE.socials.slice(0, 4);
  const renderers = [
    ['hero', (p) => renderHero(p, avatar)],
    ...PROFILE.projects.map((project) => [
      `project-${project.id}`,
      (p) => renderProject(p, project),
    ]),
    ['stats', (p) => renderStats(p, data, updatedPretty)],
    ['status', (p) => renderStatus(p, data, updatedPretty)],
    ['languages', (p) => renderLanguages(p, data)],
    ['history', (p) => renderHistory(p, data)],
    ['oss', (p) => renderOss(p, data)],
    ['experience', (p) => renderCareer(p, PROFILE.experience)],
    ['education', (p) => renderCareer(p, PROFILE.education)],
    ...repos.map((repo) => [`repo-${repo.slug}`, (p) => renderRepoCard(p, repo)]),
    ['tech-stack', (p) => renderTechStack(p)],
    ...primarySocials.map((social) => [
      `social-${social.id}`,
      (p) => renderSocial(p, social),
    ]),
    ['footer', (p) => renderFooter(p)],
  ];

  const written = new Set();
  for (const theme of ['light', 'dark']) {
    const palette = PALETTES[theme];
    for (const [name, render] of renderers) {
      const filename = `${name}-${theme}.svg`;
      const mobileFilename = `${name}-m-${theme}.svg`;
      const svg = render(palette);
      const mobileSvg = renderMobileCard(name, {
        palette,
        profile: PROFILE,
        data: mobileData,
        updatedPretty,
        avatar,
      });
      await writeFile(path.join(CARDS_DIR, filename), svg, 'utf8');
      await writeFile(path.join(CARDS_DIR, mobileFilename), mobileSvg, 'utf8');
      written.add(filename);
      written.add(mobileFilename);
    }
  }

  // Remove stale generated cards when lists or layouts change.
  const existing = await readdir(CARDS_DIR);
  const generatedCard = /^(hero|stats|status|languages|history|oss|now|experience|education|tech-stack|footer|social-.*|project-.*|repo-.*|section-.*|cta-.*)-(m-)?(light|dark)\.svg$/;
  for (const filename of existing) {
    if (generatedCard.test(filename) && !written.has(filename)) {
      await unlink(path.join(CARDS_DIR, filename));
    }
  }

  const template = await readFile(TEMPLATE_PATH, 'utf8');
  const tokens = tokenValues(data, updatedPretty);
  const rawTokens = new Set(['SHIPPED_TILES']);
  let readme = template;
  for (const [key, value] of Object.entries(tokens)) {
    readme = readme.replaceAll(`{{${key}}}`, rawTokens.has(key) ? value : esc(value));
  }

  const unresolved = readme.match(/\{\{[A-Z0-9_]+\}\}/g);
  if (unresolved) {
    throw new Error(`Unresolved template tokens: ${[...new Set(unresolved)].join(', ')}`);
  }

  await writeFile(README_PATH, readme, 'utf8');

  console.log(`Generated ${written.size} SVG cards in ${path.relative(ROOT_DIR, CARDS_DIR)}/`);
  console.log(
    `Compiled README.md (updated ${updatedIso}, stats: ${data.source}, ${data.pullRequests.merged}/${data.pullRequests.total} PRs, ${repos.length} shipped repos)`,
  );
}

build().catch((error) => {
  console.error(`Build failed: ${error.stack || error.message}`);
  process.exitCode = 1;
});
