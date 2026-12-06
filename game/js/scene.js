// scene.js — paints the whole dusk backdrop of Marrow Point in canvas 2D:
// gradient sky, setting sun, drifting storm cloud, animated sea with the
// ship on the horizon, cliff-top ground, lighthouse, cottage, fence and
// props. Every shape is drawn in code; the game loads no image at all.

let grainPattern = null;

function makeGrain(ctx) {
  const g = document.createElement('canvas');
  g.width = 140;
  g.height = 140;
  const gc = g.getContext('2d');
  const img = gc.createImageData(140, 140);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 200 + Math.floor(Math.random() * 55);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 14;
  }
  gc.putImageData(img, 0, 0);
  grainPattern = ctx.createPattern(g, 'repeat');
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, '#182634');
  sky.addColorStop(0.5, '#33465c');
  sky.addColorStop(0.8, '#a86a44');
  sky.addColorStop(1, '#e8a35c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 460);
  // Low sun, half sunk into the haze above the sea, throwing a path of
  // light across the water toward the cliff.
  const sun = ctx.createRadialGradient(950, 408, 8, 950, 408, 120);
  sun.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
  sun.addColorStop(0.4, 'rgba(240, 164, 90, 0.55)');
  sun.addColorStop(1, 'rgba(240, 164, 90, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(800, 280, 300, 180);
  ctx.fillStyle = '#f7c877';
  ellipse(ctx, 950, 408, 42, 42);
  // Storm cloud bank rolling in from the right.
  ctx.fillStyle = '#232f3d';
  const drift = (state.time * 6) % 140;
  ellipse(ctx, 1080 - drift, 96, 190, 34);
  ellipse(ctx, 1200 - drift, 120, 170, 30);
  ellipse(ctx, 940 - drift, 78, 130, 26);
  ctx.fillStyle = '#2c3a48';
  ellipse(ctx, 1120 - drift, 116, 150, 24);
  // A few early stars overhead.
  ctx.fillStyle = 'rgba(230, 238, 245, 0.7)';
  const stars = [[120, 60], [300, 40], [520, 80], [700, 44], [180, 130], [420, 120]];
  for (const [x, y] of stars) ellipse(ctx, x, y, 1.6, 1.6);
}

function drawSea(ctx, state) {
  const sea = ctx.createLinearGradient(0, 430, 0, 565);
  sea.addColorStop(0, '#c98a52');
  sea.addColorStop(0.25, '#3d6a6e');
  sea.addColorStop(1, '#123240');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 430, 1280, 135);
  // Animated wave lines catching the last light.
  for (let row = 0; row < 4; row++) {
    const y = 452 + row * 26;
    ctx.strokeStyle = row === 0 ? 'rgba(247, 200, 119, 0.5)' : 'rgba(180, 220, 215, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const yy = y + Math.sin(x * 0.02 + state.time * 1.4 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  drawShip(ctx, state);
}

function drawShip(ctx, state) {
  const p = state.shipProgress;
  const x = 1010 - p * 430;
  const y = 462;
  const s = 0.8 + p * 0.45;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Hull.
  ctx.fillStyle = '#141a20';
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(36, 0);
  ctx.lineTo(27, 13);
  ctx.lineTo(-27, 13);
  ctx.closePath();
  ctx.fill();
  // Masts and furled sails.
  ctx.strokeStyle = '#141a20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-14, -34);
  ctx.moveTo(12, 0);
  ctx.lineTo(12, -28);
  ctx.stroke();
  ctx.fillStyle = '#d8cfc0';
  ctx.fillRect(-24, -32, 20, 7);
  ctx.fillRect(4, -26, 16, 6);
  // Her masthead lantern answers the lighthouse once the beam is out.
  if (state.flags.lampLit) {
    ctx.fillStyle = '#ffd98a';
    ellipse(ctx, 12, -34, 4, 4);
  }
  ctx.restore();
  // Wake trailing her as she turns home.
  if (p > 0.05) {
    ctx.strokeStyle = 'rgba(220, 235, 230, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 12);
    ctx.quadraticCurveTo(x + 130, y + 20, x + 210, y + 10);
    ctx.stroke();
  }
}

function drawGround(ctx, state) {
  const g = ctx.createLinearGradient(0, 560, 0, 724);
  g.addColorStop(0, '#3a4438');
  g.addColorStop(0.35, '#2c352b');
  g.addColorStop(1, '#1d241e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, 1280, 164);
  // Headland edge where the cliff drops to the sea.
  ctx.fillStyle = '#232b22';
  ctx.fillRect(0, 560, 1280, 10);
  // Worn path stones the keeper walks.
  ctx.fillStyle = '#4a5248';
  const stones = [[180, 700], [330, 706], [500, 698], [700, 708], [880, 700], [1060, 706], [1200, 700]];
  for (const [x, y] of stones) ellipse(ctx, x, y, 26, 6);
  // Grass tufts and rocks, swaying a little in the wind.
  ctx.strokeStyle = '#55604f';
  ctx.lineWidth = 2;
  const sway = Math.sin(state.time * 1.2) * 2;
  for (const x of [90, 250, 560, 830, 990, 1230]) {
    ctx.beginPath();
    ctx.moveTo(x, 668);
    ctx.lineTo(x - 4 + sway, 650);
    ctx.moveTo(x + 6, 668);
    ctx.lineTo(x + 10 + sway, 652);
    ctx.stroke();
  }
  ctx.fillStyle = '#3d4540';
  ellipse(ctx, 60, 660, 18, 9);
  ellipse(ctx, 1230, 668, 22, 10);
  ellipse(ctx, 900, 664, 14, 7);
}

function drawLighthouse(ctx, state) {
  // Tower, tapering upward, with two warm bands.
  ctx.fillStyle = '#cfd4d6';
  ctx.beginPath();
  ctx.moveTo(78, 652);
  ctx.lineTo(96, 168);
  ctx.lineTo(164, 168);
  ctx.lineTo(182, 652);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b3543f';
  ctx.beginPath();
  ctx.moveTo(86, 480);
  ctx.lineTo(90, 420);
  ctx.lineTo(170, 420);
  ctx.lineTo(174, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b3543f';
  ctx.beginPath();
  ctx.moveTo(92, 300);
  ctx.lineTo(95, 248);
  ctx.lineTo(165, 248);
  ctx.lineTo(168, 300);
  ctx.closePath();
  ctx.fill();
  // Shadowed side so the tower reads round.
  ctx.fillStyle = 'rgba(20, 30, 40, 0.25)';
  ctx.beginPath();
  ctx.moveTo(150, 168);
  ctx.lineTo(164, 168);
  ctx.lineTo(182, 652);
  ctx.lineTo(158, 652);
  ctx.closePath();
  ctx.fill();
  // Gallery rail.
  ctx.strokeStyle = '#2b343c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(88, 172);
  ctx.lineTo(172, 172);
  ctx.stroke();
  // Lamp room.
  ctx.fillStyle = '#222b33';
  ctx.fillRect(96, 118, 68, 54);
  const lit = state.flags.lampLit;
  const lampGlow = ctx.createRadialGradient(130, 145, 4, 130, 145, 60);
  lampGlow.addColorStop(0, lit ? 'rgba(255, 214, 130, 0.95)' : 'rgba(120, 130, 140, 0.5)');
  lampGlow.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(60, 80, 140, 130);
  ctx.fillStyle = lit ? '#ffe6a3' : '#5d6b76';
  ellipse(ctx, 130, 145, 16, 18);
  // Roof cone.
  ctx.fillStyle = '#2b343c';
  ctx.beginPath();
  ctx.moveTo(92, 118);
  ctx.lineTo(130, 88);
  ctx.lineTo(168, 118);
  ctx.closePath();
  ctx.fill();
  // Door at the tower base.
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(112, 580, 36, 72);
  ctx.fillStyle = '#e8c15a';
  ellipse(ctx, 142, 616, 3, 3);
  if (lit) drawBeam(ctx, state);
}

function drawBeam(ctx, state) {
  const ox = 130;
  const oy = 145;
  const sweep = Math.sin(state.time * 0.45) * 0.5 + 0.28;
  const len = 1050;
  const spread = 0.16;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beam = ctx.createLinearGradient(ox, oy, ox + Math.cos(sweep) * len, oy + Math.sin(sweep) * len);
  beam.addColorStop(0, 'rgba(255, 220, 140, 0.55)');
  beam.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  const a1 = sweep - spread;
  const a2 = sweep + spread;
  ctx.lineTo(ox + Math.cos(a1) * len, oy + Math.sin(a1) * len);
  ctx.lineTo(ox + Math.cos(a2) * len, oy + Math.sin(a2) * len);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCottage(ctx, state) {
  // Stone walls.
  ctx.fillStyle = '#6d7278';
  ctx.fillRect(250, 500, 180, 145);
  ctx.fillStyle = 'rgba(20, 30, 40, 0.18)';
  for (let r = 0; r < 4; r++) {
    ctx.fillRect(250, 522 + r * 32, 180, 5);
  }
  // Roof.
  ctx.fillStyle = '#4a3a30';
  ctx.beginPath();
  ctx.moveTo(238, 502);
  ctx.lineTo(340, 442);
  ctx.lineTo(442, 502);
  ctx.closePath();
  ctx.fill();
  // Chimney with slow smoke.
  ctx.fillStyle = '#5d6167';
  ctx.fillRect(398, 448, 22, 56);
  ctx.fillStyle = 'rgba(200, 205, 210, 0.35)';
  for (let i = 0; i < 3; i++) {
    const rise = ((state.time * 14 + i * 26) % 78);
    ellipse(ctx, 409 + rise * 0.12, 440 - rise, 9 + rise * 0.12, 7 + rise * 0.1);
  }
  // Warm window.
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(266, 538, 44, 46);
  ctx.fillStyle = '#ffbf5e';
  ctx.fillRect(270, 542, 36, 38);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(288, 542);
  ctx.lineTo(288, 580);
  ctx.moveTo(270, 561);
  ctx.lineTo(306, 561);
  ctx.stroke();
  // Door.
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(322, 556, 40, 89);
  ctx.fillStyle = '#e8c15a';
  ellipse(ctx, 354, 602, 3, 3);
  // Gull's nest tucked under the eaves.
  ctx.strokeStyle = '#6b5232';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(416, 498, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(416, 500, 9, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  // The brass key glints in the nest once Pip has told you where it is.
  if (state.flags.keyKnown && !state.flags.keyTaken) {
    const tw = 0.6 + Math.sin(state.time * 4) * 0.4;
    ctx.fillStyle = `rgba(255, 214, 110, ${tw})`;
    ellipse(ctx, 416, 492, 5, 3);
  }
}

function drawFence(ctx) {
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 5;
  for (const x of [560, 620, 680, 740, 780]) {
    ctx.beginPath();
    ctx.moveTo(x, 600);
    ctx.lineTo(x, 664);
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(552, 612);
  ctx.lineTo(788, 612);
  ctx.moveTo(552, 640);
  ctx.lineTo(788, 640);
  ctx.stroke();
}

function drawChest(ctx, state) {
  const open = state.flags.chestUnlocked;
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(440, 622, 72, 44);
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(440, 622, 72, 10);
  // Iron bands.
  ctx.fillStyle = '#3c4148';
  ctx.fillRect(452, 622, 6, 44);
  ctx.fillRect(494, 622, 6, 44);
  if (open) {
    // Lid swung back, lamplight spilling out.
    ctx.fillStyle = '#8a5a30';
    ctx.beginPath();
    ctx.moveTo(440, 622);
    ctx.lineTo(424, 592);
    ctx.lineTo(452, 588);
    ctx.lineTo(470, 622);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(476, 622, 4, 476, 622, 46);
    glow.addColorStop(0, 'rgba(255, 205, 110, 0.5)');
    glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(430, 576, 92, 92);
  } else {
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.arc(476, 622, 36, Math.PI, 0);
    ctx.fill();
    // Brass lock.
    ctx.fillStyle = '#e8c15a';
    ctx.fillRect(470, 640, 12, 14);
    ellipse(ctx, 476, 638, 5, 5);
  }
}

function drawTelescope(ctx, state) {
  // Tripod legs.
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1115, 600);
  ctx.lineTo(1082, 662);
  ctx.moveTo(1115, 600);
  ctx.lineTo(1150, 662);
  ctx.moveTo(1115, 600);
  ctx.lineTo(1115, 664);
  ctx.stroke();
  // Brass tube, angled up toward the sea.
  ctx.save();
  ctx.translate(1115, 585);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(-52, -9, 104, 18);
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(38, -11, 14, 22);
  ctx.fillStyle = '#2b343c';
  ctx.fillRect(-58, -6, 8, 12);
  ctx.restore();
  // A glint on the brass.
  ctx.fillStyle = 'rgba(255, 235, 170, 0.8)';
  ellipse(ctx, 1098, 570, 8, 2);
}

export function paintScene(ctx, state) {
  drawSky(ctx, state);
  drawSea(ctx, state);
  drawGround(ctx, state);
  drawCottage(ctx, state);
  drawLighthouse(ctx, state);
  drawFence(ctx);
  drawChest(ctx, state);
  drawTelescope(ctx, state);
  if (grainPattern === null) makeGrain(ctx);
  ctx.fillStyle = grainPattern;
  ctx.fillRect(0, 0, 1280, 800);
}

export function paintTelescopeView(ctx, state) {
  ctx.fillStyle = 'rgba(8, 14, 20, 0.88)';
  ctx.fillRect(0, 0, 1280, 800);
  // Spyglass circle: sea, storm wall and the ship, close up.
  ctx.save();
  ctx.beginPath();
  ctx.arc(640, 370, 250, 0, Math.PI * 2);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, 180, 0, 620);
  sea.addColorStop(0, '#c98a52');
  sea.addColorStop(0.3, '#2e5a5e');
  sea.addColorStop(1, '#0e2836');
  ctx.fillStyle = sea;
  ctx.fillRect(390, 120, 500, 500);
  // Storm wall.
  ctx.fillStyle = '#1d2833';
  ellipse(ctx, 640, 190, 260, 70);
  ellipse(ctx, 520, 160, 180, 55);
  ellipse(ctx, 780, 170, 190, 60);
  // The Merrow, riding low.
  ctx.fillStyle = '#10161c';
  ctx.beginPath();
  ctx.moveTo(560, 430);
  ctx.lineTo(720, 430);
  ctx.lineTo(700, 460);
  ctx.lineTo(580, 460);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#10161c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(610, 430);
  ctx.lineTo(610, 330);
  ctx.moveTo(670, 430);
  ctx.lineTo(670, 350);
  ctx.stroke();
  ctx.fillStyle = '#d8cfc0';
  ctx.fillRect(585, 336, 50, 16);
  ctx.fillRect(650, 356, 40, 14);
  // Waves.
  ctx.strokeStyle = 'rgba(200, 230, 225, 0.35)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 3; row++) {
    const y = 480 + row * 40;
    ctx.beginPath();
    for (let x = 390; x <= 890; x += 20) {
      const yy = y + Math.sin(x * 0.03 + state.time * 1.6 + row) * 7;
      if (x === 390) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
  // Brass ring around the spyglass.
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(640, 370, 250, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(640, 370, 258, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Through the brass: the Merrow, riding low — and a black wall of storm behind her.', 640, 690);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#c9b896';
  ctx.fillText('Click anywhere to lower the telescope.', 640, 724);
  ctx.textAlign = 'left';
}
