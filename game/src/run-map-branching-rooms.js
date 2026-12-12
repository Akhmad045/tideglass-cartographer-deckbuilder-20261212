// run-map-branching-rooms.js — a branching chart of 13 rows of rooms
// (combat / elite / rest / shop / event / treasure) ending in the boss.
// Every node is reachable from the start and can reach the boss.

export const ROOM_TYPES = {
  combat: { icon: '⚔', label: 'Combat', color: '#ff8c66' },
  elite: { icon: '☠', label: 'Elite', color: '#ff5d73' },
  rest: { icon: '🔥', label: 'Rest', color: '#ffd166' },
  shop: { icon: '🪙', label: 'Shop', color: '#ffe29a' },
  event: { icon: '?', label: 'Event', color: '#c77dff' },
  treasure: { icon: '💎', label: 'Treasure', color: '#80ed99' },
  boss: { icon: '👑', label: 'BOSS', color: '#ff3860' },
  start: { icon: '⛵', label: 'Harbour', color: '#8ecae6' },
};

export const MAP_ROWS = 13;

export function generateRunMap(rng) {
  const rows = [];
  // Row 0 is the harbour (start). Rows 1..12 are rooms, row 13 is the boss.
  rows.push([{ id: 'r0n0', row: 0, col: 2, type: 'start', next: [], visited: true }]);
  for (let row = 1; row < MAP_ROWS; row++) {
    const count = row === MAP_ROWS - 1 ? 2 : rng.int(3, 4);
    const cols = rng.shuffle([0, 1, 2, 3, 4]).slice(0, count).sort((a, b) => a - b);
    rows.push(cols.map((col, i) => ({
      id: `r${row}n${i}`, row, col, type: pickRoomType(row, rng), next: [], visited: false,
    })));
  }
  rows.push([{ id: 'boss', row: MAP_ROWS, col: 2, type: 'boss', next: [], visited: false }]);

  // Connect each node to 1-3 nodes in the next row (nearby columns), then
  // repair orphans so every node has an incoming and outgoing path.
  for (let row = 0; row < rows.length - 1; row++) {
    for (const node of rows[row]) {
      const targets = rows[row + 1]
        .slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      const links = node.type === 'start' ? targets.length : rng.int(1, Math.min(3, targets.length));
      node.next = targets.slice(0, links).map((t) => t.id);
    }
    for (const target of rows[row + 1]) {
      if (!rows[row].some((n) => n.next.includes(target.id))) {
        const nearest = rows[row].slice()
          .sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }
  const nodes = {};
  for (const row of rows) for (const n of row) nodes[n.id] = n;
  return { rows, nodes };
}

function pickRoomType(row, rng) {
  if (row === 1) return 'combat';
  if (row === MAP_ROWS - 1) return 'rest'; // camp before the boss
  if (row === 6) return rng.weighted([[3, 'treasure'], [2, 'event'], [2, 'shop']]);
  return rng.weighted([
    [46, 'combat'], [12, 'elite'], [13, 'event'],
    [11, 'rest'], [10, 'shop'], [8, 'treasure'],
  ]);
}

export function reachableFrom(map, nodeId) {
  return map.nodes[nodeId] ? map.nodes[nodeId].next.slice() : [];
}

export function mapStats(map) {
  const counts = {};
  for (const n of Object.values(map.nodes)) counts[n.type] = (counts[n.type] || 0) + 1;
  return counts;
}
