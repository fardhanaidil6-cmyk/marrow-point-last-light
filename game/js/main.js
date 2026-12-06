// main.js — boot and game loop for The Last Light of Marrow Point.
// Click to walk: the keeper walks to the clicked ground point, and clicking
// a hotspot from far away walks there first, THEN uses it. The ?shot=
// parameter stages a state for screenshots: cover, dialogue, puzzle, ending.

import { createGameState } from './state.js';
import { paintScene, paintTelescopeView } from './scene.js';
import { drawKeeper, drawPip } from './character.js';
import { drawHotspots, hotspotAt } from './hotspots.js';
import { drawDialogue, showDialogue, hideDialogue } from './dialogue.js';
import { drawInventory, inventoryHit } from './inventory.js';
import { activateHotspot } from './puzzles.js';
import { ensureAudio, setMuted, startWaves, playClick } from './audio.js';
import { drawCursor } from './cursor.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createGameState();
const WALK_SPEED = 280;
const MUTE_BOX = { x: 1208, y: 12, w: 56, h: 44 };

function stageShot(shot) {
  state.shot = shot;
  if (shot === 'cover') {
    // Mid-game: brass key and storm lantern in the pack, Pip's line on
    // screen, all three hotspots visible.
    state.inventory = ['brassKey', 'stormLantern'];
    state.flags.metPip = true;
    state.flags.pipFed = true;
    state.flags.keyKnown = true;
    state.flags.keyTaken = true;
    state.player.x = 700;
    state.player.targetX = 700;
    // Pip's fed line: he remembers the biscuit, and the key, and the mice.
    showDialogue(
      state,
      'Pip',
      "A biscuit! You're alright, Keeper. The brass key? It's in my nest, under the eaves — don't tell the mice.",
    );
  } else if (shot === 'dialogue') {
    state.player.x = 600;
    state.player.targetX = 600;
    showDialogue(
      state,
      'Pip',
      "Caw! Keeper Ila! The ship's due before dawn, and the lamp's gone dark as a cellar. You'll lose her to the rocks!",
    );
  } else if (shot === 'puzzle') {
    state.inventory = ['oilCan', 'flint', 'stormLantern'];
    state.flags.metPip = true;
    state.flags.pipFed = true;
    state.flags.keyKnown = true;
    state.flags.keyTaken = true;
    state.flags.chestUnlocked = true;
    state.player.x = 545;
    state.player.targetX = 545;
    showDialogue(
      state,
      'Ila',
      "The chest clicks open. Inside: an oil can, a flint striker, and my storm lantern — the old keeper's kit.",
    );
  } else if (shot === 'ending') {
    state.inventory = ['stormLantern'];
    state.flags.lampLit = true;
    state.flags.litAt = -10;
    state.flags.ending = true;
    state.shipProgress = 1;
    state.player.x = 300;
    state.player.targetX = 300;
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) stageShot(shot);

function toCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function update(dt) {
  const p = state.player;
  if (p.walking) {
    const dx = p.targetX - p.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      p.x = p.targetX;
      p.walking = false;
      if (state.pendingAction !== null) {
        const action = state.pendingAction;
        state.pendingAction = null;
        activateHotspot(state, action);
      }
    } else {
      p.x += Math.sign(dx) * step;
      p.facing = Math.sign(dx);
      p.bob += dt * 11;
    }
  }
  // The ship turns home over a few seconds once the lamp is lit.
  if (state.flags.lampLit && state.shipProgress < 1) {
    state.shipProgress = Math.min(1, state.shipProgress + dt * 0.25);
  }
  // The ending card arrives a little after the lamp wakes.
  if (state.flags.lampLit && !state.flags.ending && state.time - state.flags.litAt > 3) {
    state.flags.ending = true;
  }
}

function drawTitle(ctx) {
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(14, 22, 30, 0.55)';
  ctx.fillRect(16, 14, 470, 58);
  ctx.fillStyle = '#f2d492';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('The Last Light of Marrow Point', 28, 40);
  ctx.fillStyle = '#c9b896';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Relight the lamp before the ship grounds.', 28, 62);
}

function drawMuteButton(ctx) {
  ctx.fillStyle = 'rgba(14, 22, 30, 0.6)';
  ctx.fillRect(MUTE_BOX.x, MUTE_BOX.y, MUTE_BOX.w, MUTE_BOX.h);
  ctx.strokeStyle = 'rgba(255, 205, 110, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(MUTE_BOX.x, MUTE_BOX.y, MUTE_BOX.w, MUTE_BOX.h);
  // Speaker shape.
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath();
  ctx.moveTo(MUTE_BOX.x + 12, MUTE_BOX.y + 18);
  ctx.lineTo(MUTE_BOX.x + 20, MUTE_BOX.y + 18);
  ctx.lineTo(MUTE_BOX.x + 27, MUTE_BOX.y + 11);
  ctx.lineTo(MUTE_BOX.x + 27, MUTE_BOX.y + 33);
  ctx.lineTo(MUTE_BOX.x + 20, MUTE_BOX.y + 26);
  ctx.lineTo(MUTE_BOX.x + 12, MUTE_BOX.y + 26);
  ctx.closePath();
  ctx.fill();
  if (state.muted) {
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(MUTE_BOX.x + 32, MUTE_BOX.y + 14);
    ctx.lineTo(MUTE_BOX.x + 46, MUTE_BOX.y + 30);
    ctx.moveTo(MUTE_BOX.x + 46, MUTE_BOX.y + 14);
    ctx.lineTo(MUTE_BOX.x + 32, MUTE_BOX.y + 30);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#e8d9b0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(MUTE_BOX.x + 30, MUTE_BOX.y + 22, 7, -0.9, 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(MUTE_BOX.x + 30, MUTE_BOX.y + 22, 12, -0.9, 0.9);
    ctx.stroke();
  }
}

function drawEnding(ctx) {
  ctx.fillStyle = 'rgba(8, 16, 22, 0.82)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The light holds.', 640, 340);
  ctx.fillStyle = '#f2e9d8';
  ctx.font = 'italic 34px Georgia, serif';
  ctx.fillText('The ship turns home.', 640, 400);
  ctx.fillStyle = '#c9b896';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Marrow Point is safe — for tonight. Keeper Ila did her work.', 640, 452);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click to play again.', 640, 500);
  ctx.textAlign = 'left';
}

function render() {
  paintScene(ctx, state);
  drawPip(ctx, state);
  drawKeeper(ctx, state);
  drawHotspots(ctx, state);
  if (state.flags.telescopeView) paintTelescopeView(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawTitle(ctx);
  drawMuteButton(ctx);
  if (state.flags.ending) drawEnding(ctx);
  drawCursor(ctx, state);
}

let lastTime = 0;
function loop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0);
  lastTime = timestamp;
  state.time = timestamp / 1000;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

canvas.addEventListener('mousemove', (event) => {
  const pos = toCanvasCoords(event);
  state.mouse = pos;
  state.hover = hotspotAt(state, pos.x, pos.y);
});

canvas.addEventListener('click', (event) => {
  ensureAudio(state);
  startWaves();
  const pos = toCanvasCoords(event);
  // Mute toggle, top right.
  if (pos.x >= MUTE_BOX.x && pos.x <= MUTE_BOX.x + MUTE_BOX.w && pos.y >= MUTE_BOX.y && pos.y <= MUTE_BOX.y + MUTE_BOX.h) {
    setMuted(state, !state.muted);
    playClick();
    return;
  }
  // The ending card restarts the game.
  if (state.flags.ending) {
    const fresh = createGameState();
    Object.assign(state, fresh);
    state.muted = false;
    return;
  }
  // The spyglass view closes on any click.
  if (state.flags.telescopeView) {
    state.flags.telescopeView = false;
    return;
  }
  // A dialogue line dismisses on the first click.
  if (state.dialogue.visible) {
    hideDialogue(state);
    return;
  }
  // Inventory: click an item to select it, click again to put it down.
  const item = inventoryHit(state, pos.x, pos.y);
  if (item !== null) {
    state.selected = state.selected === item ? null : item;
    playClick();
    return;
  }
  // Hotspot: walk there first, then use it.
  const hotspot = hotspotAt(state, pos.x, pos.y);
  if (hotspot !== null) {
    state.player.targetX = hotspot.approachX;
    state.player.walking = true;
    state.pendingAction = hotspot.id;
    return;
  }
  // Open ground: just walk.
  if (pos.y > 560 && pos.y < 724) {
    state.player.targetX = Math.max(50, Math.min(1230, pos.x));
    state.player.walking = true;
    state.pendingAction = null;
  }
});

requestAnimationFrame(loop);
