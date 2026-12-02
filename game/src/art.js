// Every picture in Sunpatch Hollow is drawn here, in code: the five crops at all five
// growth stages, the gardener's hand and its tools, the weather glyphs and the little
// aphids. No image files, no fonts to load — just canvas paths in the garden's palette.

/** Rounded rectangle path (not filled) — the game's one shape language. */
export function rrect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRRect(ctx, x, y, w, h, r, color) {
  rrect(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

/** A simple leaf: a pointed ellipse rotated around its base point. */
export function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.28, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.28, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/** Stem with two leaves — the shared body every crop grows from. */
function stemAndLeaves(ctx, cx, baseY, height, leafColor, spread = 1) {
  ctx.strokeStyle = '#3c7a34';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + 3, baseY - height * 0.6, cx, baseY - height);
  ctx.stroke();
  leaf(ctx, cx, baseY - height * 0.45, 20 * spread, -2.6, leafColor);
  leaf(ctx, cx, baseY - height * 0.45, 20 * spread, -0.55, leafColor);
  leaf(ctx, cx, baseY - height * 0.8, 16 * spread, -2.9, leafColor);
  leaf(ctx, cx, baseY - height * 0.8, 16 * spread, -0.25, leafColor);
}

/**
 * Draw one crop centred at (cx, baseY) — the soil line — at growth stage 0..4.
 * Each crop keeps its silhouette at every stage: pea pods, round red solatos, pale
 * mooncarrot shoulders, tall maize, and the dewmellon's sprawling vine and crystal fruit.
 */
export function drawPlant(ctx, crop, stage, cx, baseY, sway = 0) {
  ctx.save();
  ctx.translate(sway, 0);
  if (stage === 0) {
    // Fresh seed: a small mound with the seed just visible.
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 2, 16, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#5d4126';
    ctx.fill();
    circle(ctx, cx, baseY - 5, 4.5, crop.fruit);
    ctx.restore();
    return;
  }
  if (stage === 1) {
    // Sprout: two cotyledons on a thread of stem.
    ctx.strokeStyle = '#4c9440';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 14);
    ctx.stroke();
    leaf(ctx, cx, baseY - 14, 13, -2.7, crop.leaf);
    leaf(ctx, cx, baseY - 14, 13, -0.45, crop.leaf);
    ctx.restore();
    return;
  }
  if (crop.id === 'ambermaize') {
    // Maize grows tall and straight, cobs swelling at the sides by stage 3.
    const h = stage === 2 ? 58 : stage === 3 ? 82 : 96;
    ctx.strokeStyle = '#5d943a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - h);
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      const y = baseY - 14 - i * (h / 4.4);
      leaf(ctx, cx, y, 30, i % 2 ? -0.5 : -2.65, crop.leaf);
    }
    if (stage >= 3) {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(cx + side * 7, baseY - h * 0.45);
        ctx.rotate(side * 0.5);
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 15, 0, 0, Math.PI * 2);
        ctx.fillStyle = crop.fruit;
        ctx.fill();
        ctx.restore();
      }
    }
    if (stage === 4) {
      // Golden tassel on top.
      ctx.strokeStyle = '#e8d189';
      ctx.lineWidth = 3;
      for (const a of [-0.5, 0, 0.5]) {
        ctx.beginPath();
        ctx.moveTo(cx, baseY - h);
        ctx.lineTo(cx + a * 16, baseY - h - 13);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }
  if (crop.id === 'dewmellon') {
    // A sprawling vine along the soil; the melon swells at stage 3 and glows at 4.
    ctx.strokeStyle = '#2f7d4f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 34, baseY - 3);
    ctx.quadraticCurveTo(cx - 12, baseY - 12, cx + 4, baseY - 4);
    ctx.quadraticCurveTo(cx + 20, baseY + 2, cx + 36, baseY - 6);
    ctx.stroke();
    leaf(ctx, cx - 22, baseY - 6, 19, -2.4, crop.leaf);
    leaf(ctx, cx + 2, baseY - 6, 19, -0.7, crop.leaf);
    leaf(ctx, cx + 24, baseY - 5, 16, -2.9, crop.leaf);
    if (stage === 2) circle(ctx, cx - 8, baseY - 12, 5, crop.flower);
    if (stage >= 3) {
      const r = stage === 3 ? 13 : 17;
      ctx.beginPath();
      ctx.ellipse(cx + 6, baseY - r + 4, r + 4, r, 0, 0, Math.PI * 2);
      ctx.fillStyle = crop.fruit;
      ctx.fill();
      ctx.strokeStyle = '#4fc79b';
      ctx.lineWidth = 2.5;
      for (const off of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.ellipse(cx + 6 + off, baseY - r + 4, 3.4, r - 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (stage === 4) {
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx + 1, baseY - r - 2, 4, Math.PI * 1.1, Math.PI * 1.6);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }
  // Bushy crops: quickpea, solato, mooncarrot share a leafy body, fruit tells them apart.
  const h = stage === 2 ? 40 : stage === 3 ? 56 : 64;
  stemAndLeaves(ctx, cx, baseY, h, crop.leaf, stage === 2 ? 0.8 : 1.05);
  if (crop.id === 'quickpea') {
    if (stage === 2) {
      circle(ctx, cx - 10, baseY - h - 2, 4.5, crop.flower);
      circle(ctx, cx + 11, baseY - h + 4, 4.5, crop.flower);
    }
    if (stage >= 3) {
      for (const [dx, dy] of [[-14, -22], [13, -30], [-4, -42]]) {
        ctx.save();
        ctx.translate(cx + dx, baseY + dy);
        ctx.rotate(0.35);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5, stage === 4 ? 13 : 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = crop.fruit;
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (crop.id === 'solato') {
    if (stage === 2) {
      circle(ctx, cx - 9, baseY - h + 2, 4, crop.flower);
      circle(ctx, cx + 10, baseY - h - 4, 4, crop.flower);
    }
    if (stage >= 3) {
      const r = stage === 4 ? 10 : 8;
      for (const [dx, dy] of [[-13, -18], [12, -26], [0, -38]]) {
        circle(ctx, cx + dx, baseY + dy, r, stage === 4 ? crop.fruit : '#e8933a');
        if (stage === 4) circle(ctx, cx + dx - 3, baseY + dy - 3, 2.6, 'rgba(255,255,255,0.5)');
      }
    }
  } else if (crop.id === 'mooncarrot') {
    // Feathery tops; at stage 3 the pale shoulders push out of the soil, full at 4.
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - h * 0.55);
      ctx.quadraticCurveTo(cx + a * 14, baseY - h * 0.85, cx + a * 20, baseY - h - 4);
      ctx.stroke();
    }
    if (stage >= 3) {
      for (const dx of [-11, 0, 11]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, baseY - 3, 6.5, 5, 0, Math.PI, Math.PI * 2);
        ctx.fillStyle = crop.fruit;
        ctx.fill();
        if (stage === 4) {
          ctx.beginPath();
          ctx.moveTo(cx + dx - 5, baseY - 3);
          ctx.lineTo(cx + dx + 5, baseY - 3);
          ctx.lineTo(cx + dx, baseY + 11);
          ctx.closePath();
          ctx.fillStyle = '#e8d9ae';
          ctx.fill();
        }
      }
    }
  }
  ctx.restore();
}

/** A cluster of aphids: five dark dots with legs, unmistakable on a leaf. */
export function drawAphids(ctx, cx, cy, t) {
  ctx.fillStyle = '#3a2b18';
  ctx.strokeStyle = '#3a2b18';
  ctx.lineWidth = 1.2;
  const spots = [[-9, 0], [0, -5], [9, 1], [-4, 6], [5, 7]];
  for (let i = 0; i < spots.length; i += 1) {
    const [dx, dy] = spots[i];
    const wob = Math.sin(t * 6 + i * 1.7) * 0.8;
    circle(ctx, cx + dx + wob, cy + dy, 3.1, '#3a2b18');
    ctx.beginPath();
    ctx.moveTo(cx + dx - 3, cy + dy + 2);
    ctx.lineTo(cx + dx - 5, cy + dy + 5);
    ctx.moveTo(cx + dx + 3, cy + dy + 2);
    ctx.lineTo(cx + dx + 5, cy + dy + 5);
    ctx.stroke();
  }
}

/** The watering can, drawn tilted as if mid-pour, spout to the left. */
export function drawWateringCan(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.28);
  // Body
  fillRRect(ctx, -16, -8, 34, 26, 6, '#3e8fb5');
  fillRRect(ctx, -16, -8, 34, 8, 6, '#57a9cf');
  // Spout with rose head
  ctx.beginPath();
  ctx.moveTo(-14, 2);
  ctx.lineTo(-30, 12);
  ctx.lineTo(-26, 19);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fillStyle = '#357d9f';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-29, 16, 6, 4, 0.7, 0, Math.PI * 2);
  ctx.fillStyle = '#2c6a86';
  ctx.fill();
  // Handle
  ctx.strokeStyle = '#2c6a86';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(14, -4, 11, Math.PI * 0.9, Math.PI * 2.05);
  ctx.stroke();
  ctx.restore();
}

/** Falling droplets from a point — the visible answer of a watering click. */
export function drawDroplets(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(120, 200, 245, 0.9)';
  for (let i = 0; i < 7; i += 1) {
    const phase = (t * 2.4 + i / 7) % 1;
    const dx = -16 + i * 5 + Math.sin(i * 3.1) * 3;
    const dy = phase * 34;
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy, 2.1, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A seed pouch with the crop's colour band and a seed dot pattern. */
export function drawSeedPouch(ctx, x, y, s, bandColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  fillRRect(ctx, -14, -12, 28, 32, 5, '#e8dcc0');
  fillRRect(ctx, -14, -12, 28, 10, 5, bandColor);
  ctx.fillStyle = '#8a6f3c';
  for (const [dx, dy] of [[-6, 6], [2, 10], [7, 4], [-1, 15]]) circle(ctx, dx, dy, 2.2, '#8a6f3c');
  ctx.restore();
}

/** The pest spray bottle: green body, trigger nozzle. */
export function drawSprayBottle(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  fillRRect(ctx, -8, -2, 17, 24, 4, '#7fae4c');
  fillRRect(ctx, -3, -12, 7, 11, 2, '#5d8a36');
  ctx.beginPath();
  ctx.moveTo(1, -12);
  ctx.lineTo(16, -10);
  ctx.lineTo(16, -5);
  ctx.lineTo(3, -5);
  ctx.closePath();
  ctx.fillStyle = '#476b28';
  ctx.fill();
  ctx.restore();
}

/** A woven harvest basket. */
export function drawBasket(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-17, -4);
  ctx.lineTo(17, -4);
  ctx.lineTo(13, 16);
  ctx.lineTo(-13, 16);
  ctx.closePath();
  ctx.fillStyle = '#b07f3f';
  ctx.fill();
  ctx.strokeStyle = '#8a5f2a';
  ctx.lineWidth = 2;
  for (const yy of [2, 8]) {
    ctx.beginPath();
    ctx.moveTo(-15 + (yy / 2), yy);
    ctx.lineTo(15 - (yy / 2), yy);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a5f2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -4, 13, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.restore();
}

/** The gardener's hand: a simple warm mitten the tool sits in. */
export function drawHand(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.ellipse(6, 8, 11, 13, 0.5, 0, Math.PI * 2);
  ctx.fillStyle = '#f2b183';
  ctx.fill();
  ctx.strokeStyle = '#d18d5a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Thumb
  ctx.beginPath();
  ctx.ellipse(-4, 2, 5, 8, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = '#f2b183';
  ctx.fill();
  ctx.restore();
}

/** Weather glyphs for the calendar and the top bar. kind: sun | cloud | rain | storm. */
export function drawWeatherGlyph(ctx, kind, cx, cy, s = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (kind === 'sun') {
    ctx.strokeStyle = '#f5a623';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.stroke();
    }
    circle(ctx, 0, 0, 6.5, '#ffd94d');
  } else {
    ctx.beginPath();
    ctx.ellipse(-4, 2, 8, 5.5, 0, 0, Math.PI * 2);
    ctx.ellipse(4, 0, 9, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 5, 10, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = kind === 'sun' ? '#fff' : '#dfe7ee';
    ctx.fill();
    if (kind === 'rain' || kind === 'storm') {
      ctx.strokeStyle = '#5aa7d6';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (const dx of [-6, 0, 6]) {
        ctx.beginPath();
        ctx.moveTo(dx, 10);
        ctx.lineTo(dx - 2, 15);
        ctx.stroke();
      }
    }
    if (kind === 'storm') {
      ctx.beginPath();
      ctx.moveTo(3, 8);
      ctx.lineTo(-2, 16);
      ctx.lineTo(2, 16);
      ctx.lineTo(-3, 23);
      ctx.lineTo(6, 13);
      ctx.lineTo(2, 13);
      ctx.closePath();
      ctx.fillStyle = '#ffd94d';
      ctx.fill();
    }
  }
  ctx.restore();
}

/** A five-point star for ratings and ready-crop sparkle. */
export function drawStar(ctx, cx, cy, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
