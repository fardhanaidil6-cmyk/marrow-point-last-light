// hotspots.js — the usable points of the scene: telescope, sea-chest, Pip,
// lighthouse door and (once Pip tells you) the gull's nest. Each one glows
// and pulses with a clear label, and names the verb it will answer with.

import { hasItem } from './inventory.js';

export const HOTSPOTS = [
  { id: 'telescope', label: 'Brass telescope', x: 1115, y: 580, r: 74, approachX: 1030 },
  { id: 'chest', label: 'Locked sea-chest', x: 476, y: 640, r: 58, approachX: 545 },
  { id: 'pip', label: 'Pip the gull', x: 660, y: 585, r: 58, approachX: 595 },
  { id: 'door', label: 'Lighthouse door', x: 130, y: 616, r: 66, approachX: 225 },
  // The nest only becomes usable once Pip tells you the key is hidden there.
  { id: 'nest', label: "Pip's nest", x: 416, y: 496, r: 38, approachX: 380 },
];

export function isVisible(state, h) {
  if (h.id === 'nest') return state.flags.keyKnown && !state.flags.keyTaken;
  return true;
}

export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => isVisible(state, h));
}

export function hotspotAt(state, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const h of visibleHotspots(state)) {
    const d = Math.hypot(x - h.x, y - h.y);
    if (d <= h.r + 12 && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}

export function verbFor(state, h) {
  if (h.id === 'pip') {
    if (state.selected === 'biscuit' && !state.flags.pipFed) return 'Give';
    return 'Talk';
  }
  if (h.id === 'chest') {
    if (state.flags.chestUnlocked) return 'Open';
    if (hasItem(state, 'brassKey')) return 'Unlock';
    return 'Look';
  }
  if (h.id === 'door') {
    if (state.flags.lampLit) return 'Look';
    if (!state.flags.lampOiled && hasItem(state, 'oilCan')) return 'Oil';
    if (state.flags.lampOiled && hasItem(state, 'flint')) return 'Light';
    return 'Enter';
  }
  if (h.id === 'nest') return 'Take';
  return 'Look';
}

export function labelFor(state, h) {
  if (h.id === 'chest' && state.flags.chestUnlocked) return 'Sea-chest (open)';
  return h.label;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawHotspots(ctx, state) {
  const pulse = 0.5 + Math.sin(state.time * 2.4) * 0.3;
  for (const h of visibleHotspots(state)) {
    const hovered = state.hover === h.id;
    const alpha = hovered ? 0.95 : 0.45 + pulse * 0.3;
    // Pulsing glow ring around the hotspot.
    ctx.strokeStyle = `rgba(255, 205, 110, ${alpha})`;
    ctx.lineWidth = hovered ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * (0.92 + pulse * 0.08), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 205, 110, ${hovered ? 0.16 : 0.06 + pulse * 0.05})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * (0.92 + pulse * 0.08), 0, Math.PI * 2);
    ctx.fill();
    // Label pill above the ring.
    const label = labelFor(state, h);
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    const lx = h.x - w / 2;
    const ly = h.y - h.r - 30;
    ctx.fillStyle = hovered ? 'rgba(20, 28, 36, 0.92)' : 'rgba(20, 28, 36, 0.72)';
    roundRect(ctx, lx, ly, w, 22, 11);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 205, 110, ${hovered ? 0.9 : 0.45})`;
    ctx.lineWidth = 1;
    roundRect(ctx, lx, ly, w, 22, 11);
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffd98a' : '#e8d9b0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, h.x, ly + 11);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
}
