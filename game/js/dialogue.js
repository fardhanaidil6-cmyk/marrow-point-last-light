// dialogue.js — the dialogue box and every spoken line. Pip the gull is the
// NPC who remembers: what he says depends on whether you have met him,
// fed him, and whether the lamp is lit yet.

export function showDialogue(state, speaker, text) {
  state.dialogue = { speaker, text, visible: true };
}

export function hideDialogue(state) {
  state.dialogue.visible = false;
}

export function narratorLine(state, text) {
  showDialogue(state, 'Ila', text);
}

export function pipLine(state) {
  if (state.flags.lampLit) {
    return "The light holds! She'll see it now. Caw — finest keeper on this cliff, Ila.";
  }
  if (state.flags.pipFed && !state.flags.keyTaken) {
    return "You've got the key? No — wait. It's still in my nest, under the eaves. Go on, take it. And mind the mice — they think it's theirs now.";
  }
  if (state.flags.pipFed) {
    return "The chest by the door — oil and flint inside, I saw the old keeper stash them. Hurry, the storm's coming.";
  }
  if (state.flags.metPip) {
    return "Caw! Still here, Keeper. Got anything to eat? A gull remembers a kindness. A gull also forgets an empty hand.";
  }
  return "Caw! Keeper Ila! The ship's due before dawn, and the lamp's gone dark as a cellar. You'll lose her to the rocks!";
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : line + ' ' + word;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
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

export function drawDialogue(ctx, state) {
  if (!state.dialogue.visible) return;
  // The dialogue box sits near the top, below the title, so the keeper,
  // Pip and the hotspots all stay visible while someone is speaking.
  const boxX = 200;
  const boxY = 84;
  const boxW = 940;
  const boxH = 148;
  ctx.fillStyle = 'rgba(14, 22, 30, 0.92)';
  roundRect(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 205, 110, 0.7)';
  ctx.lineWidth = 2;
  roundRect(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.stroke();
  // Speaker name in amber, line in warm white.
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.dialogue.speaker, boxX + 24, boxY + 34);
  ctx.fillStyle = '#f2e9d8';
  ctx.font = '20px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, boxW - 48);
  lines.forEach((line, i) => {
    ctx.fillText(line, boxX + 24, boxY + 66 + i * 27);
  });
  ctx.fillStyle = '#c9b896';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▼', boxX + boxW - 20, boxY + boxH - 14);
  ctx.textAlign = 'left';
}
