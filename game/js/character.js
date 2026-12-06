// character.js — Keeper Ila and Pip the gull. Both read by silhouette:
// Ila in a flared oilskin coat and hood, Pip a white gull with grey wings.
// Walking is a bob and a leg swing; Pip bobs his head and flutters when fed.

export function drawKeeper(ctx, state) {
  const p = state.player;
  const walkPhase = p.bob;
  const bob = p.walking ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(state.time * 1.6) * 1.2;
  const x = p.x;
  const groundY = p.y;
  const topY = groundY - 78 - bob;
  // Soft shadow on the ground.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 2, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const swing = p.walking ? Math.sin(walkPhase) * 7 : 0;
  // Boots and legs.
  ctx.fillStyle = '#1d262b';
  ctx.beginPath();
  ctx.ellipse(x - 6 + swing, groundY - 6, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 6 - swing, groundY - 6, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oilskin coat: flared trapezoid, deep teal with an amber hem.
  ctx.fillStyle = '#274b52';
  ctx.beginPath();
  ctx.moveTo(x - 13, topY + 26);
  ctx.lineTo(x + 13, topY + 26);
  ctx.lineTo(x + 20, groundY - 12);
  ctx.lineTo(x - 20, groundY - 12);
  ctx.closePath();
  ctx.fill();
  // Coat shadow side.
  ctx.fillStyle = 'rgba(10, 20, 26, 0.3)';
  ctx.beginPath();
  ctx.moveTo(x + 6, topY + 26);
  ctx.lineTo(x + 13, topY + 26);
  ctx.lineTo(x + 20, groundY - 12);
  ctx.lineTo(x + 8, groundY - 12);
  ctx.closePath();
  ctx.fill();
  // Amber hem and belt.
  ctx.fillStyle = '#d99a3d';
  ctx.fillRect(x - 20, groundY - 16, 40, 4);
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(x - 14, topY + 44, 28, 5);
  // Arms: one swings with the walk, the other steadies a lantern when carried.
  const hasLantern = state.inventory.includes('stormLantern');
  ctx.strokeStyle = '#274b52';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 12, topY + 30);
  ctx.lineTo(x - 17 - swing * 0.6, topY + 52);
  ctx.stroke();
  if (hasLantern) {
    ctx.beginPath();
    ctx.moveTo(x + 12, topY + 30);
    ctx.lineTo(x + 20, topY + 50);
    ctx.stroke();
    // The storm lantern in her hand, glowing amber.
    ctx.fillStyle = '#2b343c';
    ctx.fillRect(x + 14, topY + 50, 12, 16);
    const glow = ctx.createRadialGradient(x + 20, topY + 58, 2, x + 20, topY + 58, 26);
    glow.addColorStop(0, 'rgba(255, 205, 110, 0.9)');
    glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 6, topY + 32, 52, 52);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(x + 17, topY + 54, 6, 8);
  } else {
    ctx.beginPath();
    ctx.moveTo(x + 12, topY + 30);
    ctx.lineTo(x + 17 + swing * 0.6, topY + 52);
    ctx.stroke();
  }
  // Hood and face: a dark hood, one warm cheek catching the dusk.
  ctx.fillStyle = '#1e3a40';
  ctx.beginPath();
  ctx.arc(x, topY + 13, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + p.facing * 5, topY + 15, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e3a40';
  ctx.beginPath();
  ctx.arc(x + p.facing * 4, topY + 8, 9, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  // Amber scarf, fluttering behind her.
  ctx.strokeStyle = '#d99a3d';
  ctx.lineWidth = 4;
  const flutter = Math.sin(state.time * 3 + walkPhase) * 4;
  ctx.beginPath();
  ctx.moveTo(x - p.facing * 10, topY + 26);
  ctx.quadraticCurveTo(x - p.facing * 22, topY + 30 + flutter, x - p.facing * 30, topY + 26 + flutter * 1.4);
  ctx.stroke();
}

export function drawPip(ctx, state) {
  const x = 660;
  const railY = 612;
  const headBob = Math.sin(state.time * 2.2) * 2;
  const flutter = state.flags.pipFed ? Math.sin(state.time * 9) * 6 : 0;
  // Tail.
  ctx.fillStyle = '#8a939c';
  ctx.beginPath();
  ctx.moveTo(x - 16, railY - 12);
  ctx.lineTo(x - 30, railY - 4);
  ctx.lineTo(x - 16, railY - 4);
  ctx.closePath();
  ctx.fill();
  // Body: white breast, grey back.
  ctx.fillStyle = '#f2f4f5';
  ctx.beginPath();
  ctx.ellipse(x, railY - 14, 17, 12, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9aa5ad';
  ctx.beginPath();
  ctx.ellipse(x - 2, railY - 20, 14, 7, -0.2 + flutter * 0.01, 0, Math.PI * 2);
  ctx.fill();
  // Wing, lifting a little when he is excited.
  ctx.fillStyle = '#7d8891';
  ctx.beginPath();
  ctx.ellipse(x - 2, railY - 14 - Math.abs(flutter) * 0.4, 11, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = '#f2f4f5';
  ctx.beginPath();
  ctx.arc(x + 13, railY - 30 + headBob, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(x + 20, railY - 31 + headBob);
  ctx.lineTo(x + 29, railY - 28 + headBob);
  ctx.lineTo(x + 20, railY - 26 + headBob);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#141a20';
  ctx.beginPath();
  ctx.arc(x + 15, railY - 32 + headBob, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Legs on the rail.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 4, railY - 4);
  ctx.lineTo(x - 4, railY);
  ctx.moveTo(x + 4, railY - 4);
  ctx.lineTo(x + 4, railY);
  ctx.stroke();
}
