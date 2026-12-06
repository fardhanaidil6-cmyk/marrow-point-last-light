// cursor.js — the custom cursor: a small brass pointer that turns into a
// ring with the verb ("Look", "Talk", "Give", "Unlock", "Light"...) over a
// hotspot, so the cursor itself says what will answer back.

import { verbFor } from './hotspots.js';

export function drawCursor(ctx, state) {
  const { x, y } = state.mouse;
  if (x < 0 || y < 0) return;
  const hovered = state.hover !== null;
  // Pointer: a small arrow in brass with a dark outline.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffd98a';
  ctx.strokeStyle = '#141a20';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 18);
  ctx.lineTo(5, 13);
  ctx.lineTo(8, 20);
  ctx.lineTo(11, 18);
  ctx.lineTo(8, 11);
  ctx.lineTo(14, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  if (hovered) {
    const hotspot = state.hover;
    const verb = verbFor(state, hotspot);
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(verb).width + 20;
    const lx = x + 16;
    const ly = y + 14;
    ctx.fillStyle = 'rgba(20, 28, 36, 0.92)';
    ctx.beginPath();
    ctx.moveTo(lx + 10, ly);
    ctx.arcTo(lx + w, ly, lx + w, ly + 22, 10);
    ctx.arcTo(lx + w, ly + 22, lx, ly + 22, 10);
    ctx.arcTo(lx, ly + 22, lx, ly, 10);
    ctx.arcTo(lx, ly, lx + w, ly, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(verb, lx + 10, ly + 12);
    ctx.textBaseline = 'alphabetic';
  }
}
