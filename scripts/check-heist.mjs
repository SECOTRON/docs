// Checks the Key Heist easter egg (public/heist/index.html): every guard can patrol,
// and the start reaches every access item and the vault without walking through a guard
// that never moves. Run: node scripts/check-heist.mjs
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../public/heist/index.html', import.meta.url), 'utf8');
const match = src.match(/var LEVELS = (\[[\s\S]*?\n {2}\]);/);
if (!match) throw new Error('LEVELS not found in public/heist/index.html');
const LEVELS = new Function(`return ${match[1]};`)();
const W = 20, H = 14;
const problems = [];

LEVELS.forEach((level, n) => {
  const map = level.maps;
  const name = `level ${n + 1} (${level.name})`;
  if (map.length !== H || map.some((row) => row.length !== W)) problems.push(`${name}: map is not ${W}x${H}`);
  const blocked = (x, y) => x < 0 || y < 0 || x >= W || y >= H || map[y][x] === '#' || map[y][x] === 'V';
  const stuck = new Set();
  const targets = [];
  let start;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = map[y][x];
    if (c === 'h' || c === 'v') {
      const dx = c === 'h' ? 1 : 0, dy = 1 - dx;
      if (blocked(x + dx, y + dy) && blocked(x - dx, y - dy)) {
        stuck.add(`${x},${y}`);
        problems.push(`${name}: guard '${c}' at ${x},${y} is walled in and never moves`);
      }
    }
    if (c === 'P') start = [x, y];
    if ('123V'.includes(c)) targets.push([c, x, y]);
  }
  if (!start) { problems.push(`${name}: no start P`); return; }
  if (targets.length !== 4) problems.push(`${name}: expected items 1, 2, 3 and vault V`);
  const reached = new Set([`${start}`]);
  const queue = [start];
  while (queue.length) {
    const [x, y] = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || map[ny][nx] === '#' || stuck.has(k) || reached.has(k)) continue;
      reached.add(k);
      if (map[ny][nx] !== 'V') queue.push([nx, ny]);
    }
  }
  for (const [c, x, y] of targets) if (!reached.has(`${x},${y}`)) problems.push(`${name}: '${c}' at ${x},${y} cannot be reached`);
});

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Key Heist: ${LEVELS.length} levels playable`);
