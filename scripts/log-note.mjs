import fs from 'fs';
import path from 'path';

const NOTE_PATH = path.resolve(process.cwd(), 'NOTE.md');
const ALLOWED_TYPES = new Set(['Added', 'Updated', 'Fixed', 'Docs', 'Config', 'Removed']);

function formatDhakaTimestamp(date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const pick = (t) => parts.find((p) => p.type === t)?.value || '00';
  return `${pick('year')}-${pick('month')}-${pick('day')} ${pick('hour')}:${pick('minute')} BST`;
}

function getNextSequenceNumber(content) {
  const matches = content.matchAll(/^### #(\d{3,})\b/gm);
  let max = 0;
  for (const m of matches) {
    const n = Number(m[1]);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return String(max + 1).padStart(3, '0');
}

const [, , rawTitle, rawSummary, rawFiles = 'Not specified', rawType = 'Updated'] = process.argv;

if (!rawTitle || !rawTitle.trim() || !rawSummary || !rawSummary.trim()) {
  console.error(
    'Usage: npm run log-note -- "Short title" "Summary of change" "file1, file2" "Added|Updated|Fixed|Docs|Config|Removed"'
  );
  process.exit(1);
}

const title = rawTitle.trim().replace(/\s+/g, ' ').slice(0, 120);
const summary = rawSummary.trim().replace(/\s+/g, ' ').slice(0, 600);
const files = rawFiles.trim().replace(/\s+/g, ' ').slice(0, 300) || 'Not specified';
const type = ALLOWED_TYPES.has(rawType.trim()) ? rawType.trim() : 'Updated';

if (!fs.existsSync(NOTE_PATH)) {
  console.error('NOTE.md not found in the project root.');
  process.exit(1);
}

const current = fs.readFileSync(NOTE_PATH, 'utf8');
const seq = getNextSequenceNumber(current);
const timestamp = formatDhakaTimestamp(new Date());

const entry = [
  '',
  `### #${seq} — ${timestamp} — ${title}`,
  `- **Type:** ${type}`,
  `- **Summary:** ${summary}`,
  `- **Files:** ${files}`,
  `- **Verification:** Run \`npm run lint && npm run build\``,
  '',
].join('\n');

const separator = current.endsWith('\n') ? '' : '\n';
fs.writeFileSync(NOTE_PATH, `${current}${separator}${entry}`, 'utf8');
console.log(`Logged entry #${seq} to NOTE.md`);
