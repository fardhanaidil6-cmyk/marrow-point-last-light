// inventory.js — the strip along the bottom of the screen, always visible.
// Items are small canvas-drawn icons with names; click one to select it,
// then click a hotspot to use it there.

export const ITEMS = {
  biscuit: { name: "Ship's biscuit" },
  brassKey: { name: 'Brass key' },
  oilCan: { name: 'Oil can' },
  flint: { name: 'Flint striker' },
  stormLantern: { name: 'Storm lantern' },
};

export const STRIP_Y = 724;
export const STRIP_H = 76;
const SLOT_X0 = 110;
const SLOT_W = 104;

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

function slotRect(i) {
  return { x: SLOT_X0 + i * SLOT_W, y: STRIP_Y + 10, w: 92, h: 56 };
}

export function inventoryHit(state, x, y) {
  if (y < STRIP_Y || y > STRIP_Y + STRIP_H) return null;
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return state.inventory[i];
    }
  }
  return null;
}

function drawIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'biscuit') {
    ctx.fillStyle = '#d9a05b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8763a';
    ctx.beginPath();
    ctx.arc(-6, -3, 1.8, 0, Math.PI * 2);
    ctx.arc(4, 2, 1.8, 0, Math.PI * 2);
    ctx.arc(7, -4, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'brassKey') {
    ctx.strokeStyle = '#e8c15a';
    ctx.fillStyle = '#e8c15a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-10, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
    ctx.fillRect(9, 0, 3, 7);
    ctx.fillRect(14, 0, 3, 5);
  } else if (id === 'oilCan') {
    ctx.fillStyle = '#7a8a99';
    ctx.fillRect(-12, -6, 20, 16);
    ctx.fillStyle = '#5d6b78';
    ctx.fillRect(-12, -10, 20, 4);
    ctx.strokeStyle = '#7a8a99';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.lineTo(16, -12);
    ctx.stroke();
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath();
    ctx.arc(17, -13, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'flint') {
    ctx.fillStyle = '#9aa5b1';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(-2, -10);
    ctx.lineTo(12, 6);
    ctx.lineTo(2, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(10, -10, 2.5, 0, Math.PI * 2);
    ctx.arc(14, -4, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'stormLantern') {
    ctx.fillStyle = '#2b343c';
    ctx.fillRect(-9, -8, 18, 22);
    ctx.strokeStyle = '#2b343c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -8, 6, Math.PI, 0);
    ctx.stroke();
    const glow = ctx.createRadialGradient(0, 3, 1, 0, 3, 16);
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-16, -13, 32, 32);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(-5, -3, 10, 12);
  }
  ctx.restore();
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

export function drawInventory(ctx, state) {
  ctx.fillStyle = '#131c25';
  ctx.fillRect(0, STRIP_Y, 1280, STRIP_H);
  ctx.fillStyle = '#3a2f1e';
  ctx.fillRect(0, STRIP_Y, 1280, 2);
  ctx.fillStyle = '#c9b896';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('PACK', 24, STRIP_Y + 32);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#8fa0ad';
  ctx.fillText('click an item,', 24, STRIP_Y + 52);
  ctx.fillText('then a hotspot', 24, STRIP_Y + 68);
  state.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255, 205, 110, 0.18)' : 'rgba(255, 255, 255, 0.05)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : 'rgba(200, 210, 220, 0.3)';
    ctx.lineWidth = selected ? 2.5 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    drawIcon(ctx, id, r.x + r.w / 2, r.y + 20);
    ctx.fillStyle = selected ? '#ffd98a' : '#d8dee3';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + 48);
    ctx.textAlign = 'left';
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#8fa0ad';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Nothing carried.', SLOT_X0, STRIP_Y + 42);
  }
}
