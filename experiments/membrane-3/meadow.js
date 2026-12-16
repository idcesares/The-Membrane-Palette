// Original landscape with separately printed flower heads.
// These pigments belong to the picture. Interface colours come from tokens.
function meadow(canvas) {
  const { width: w, height: h } = canvas;
  const ctx = canvas.getContext('2d', { alpha: false });
  const { sin, cos, PI } = Math;
  const turn = 2 * PI;
  let seed = 2603;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function layer(width, height) {
    const sheet = document.createElement('canvas');
    sheet.width = width;
    sheet.height = height;
    return sheet.getContext('2d');
  }
  function dot(c, x, y, r, ink) {
    c.fillStyle = ink;
    c.beginPath();
    c.arc(x, y, r, 0, turn);
    c.fill();
  }
  function wash(c, y, bottom, from, to) {
    const gradient = c.createLinearGradient(0, y, 0, bottom);
    gradient.addColorStop(0, from);
    gradient.addColorStop(1, to);
    return gradient;
  }
  const bay = layer(w, h);
  bay.fillStyle = wash(bay, 0, 410, '#e3d8b9', '#ffefc9');
  bay.fillRect(0, 0, w, h);
  dot(bay, 505, 223, 146, '#efa54d');
  const ridges = [
    ['#c1c1a1', 'M0 207 Q144 210 261 342 T540 334 Q690 298 759 218 T936 255 T1110 245 Q1210 110 1440 152'],
    ['#87aba0', 'M0 264 Q171 212 306 362 T659 349 Q729 278 838 274 C1010 271 1090 164 1178 137 S1338 223 1440 87'],
    ['#508b81', 'M0 314 Q146 257 263 343 T550 395 Q702 401 820 339 C990 258 1000 372 1176 243 Q1346 145 1440 205'],
  ];
  for (const [ink, coast] of ridges) {
    bay.fillStyle = ink;
    bay.fill(new Path2D(coast + ' V480 H0 Z'));
  }
  bay.fillStyle = wash(bay, 383, 620, '#8bb6a1', '#216d65');
  bay.fillRect(0, 383, w, 280);
  for (let i = 0; i < 1100; i++) {
    const x = random() * w, y = 384 + random() * 245;
    const glow = Math.abs(x - 505) < random() * 150;
    bay.fillStyle = glow ? '#ffdf93c0' : i % 2 ? '#ffedbf55' : '#17695750';
    bay.fillRect(x, y, 2 + random() * 56, 1 + random() * 1.8);
  }
  bay.fillStyle = '#26695e';
  bay.fill(new Path2D('M0 402 Q230 484 423 512 T772 472 C1010 358 1121 506 1440 306 V720 H0Z'));
  bay.fillStyle = '#103f3d';
  bay.fill(new Path2D('M0 435 C305 463 570 697 924 502 S1257 471 1440 398 V720 H0Z'));

  // Reuse a dry grain over the moving inks without regenerating noise per frame.
  const grain = layer(w, h);
  const pixels = grain.createImageData(w, h);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const shade = random() < .5 ? 28 : 255;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = shade;
    pixels.data[i + 3] = random() * 33;
  }
  grain.putImageData(pixels, 0, 0);

  // Each petal has its own fluted edge, translucent folds and fan of veins.
  function poppy(palette) {
    const c = layer(360, 360);
    c.translate(180, 180);
    c.rotate(random() * turn);
    const [shadow, base, tip] = palette;
    for (let i = 0; i < 7; i++) {
      c.rotate(turn / 7);
      const length = 116 + random() * 37;
      const spread = .58 + .28 * random();
      const edge = [];
      for (let j = -38; j <= 38; j++) {
        const a = spread * j / 38;
        const radius = length * (1 - .36 * (j / 38) ** 4) + sin(13 * a) * 5 + sin(33 * a) * 3 + random() * 4;
        edge.push([sin(a) * radius, -cos(a) * radius]);
      }
      c.beginPath();
      c.moveTo(0, 0);
      for (const [x, y] of edge) c.lineTo(x, y);
      c.closePath();
      const ink = wash(c, 0, -length, shadow, tip);
      ink.addColorStop(.63, base);
      c.fillStyle = ink;
      c.fill();
      for (const [j, [x, y]] of edge.entries()) {
        c.beginPath();
        c.moveTo(x * .13, y * .13);
        c.quadraticCurveTo(x * .61 + 7, y * .57, x, y);
        c.strokeStyle = j % 3 === 0 ? '#fff2c747' : '#63112b2e';
        c.lineWidth = .4 + random() * 1.7;
        c.stroke();
      }
    }
    dot(c, 0, 0, 33, '#4c1c25');
    for (let i = 0; i < 124; i++) {
      const a = random() * turn, r = 31 + random() * 28;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(cos(a) * r, sin(a) * r);
      c.lineWidth = 1.6;
      c.strokeStyle = '#311926';
      c.stroke();
      dot(c, cos(a) * r, sin(a) * r, random() * 2.8 + 1, i % 4 ? '#271a21' : '#ffc05c');
    }
    dot(c, 0, 0, 23, '#183b32');
    for (let i = 0; i < 42; i++) {
      dot(c, cos(i * 2.4) * Math.sqrt(i) * 3.2, sin(i * 2.4) * Math.sqrt(i) * 3.2, 1.9, '#c79d4f');
    }
    return c.canvas;
  }

  function umbel() {
    const c = layer(230, 220);
    for (let i = 0; i < 28; i++) {
      const a = random() * 2.45 - 1.225, r = random() * 45 + 58;
      const x = 115 + sin(a) * r, y = 153 - cos(a) * r;
      c.beginPath();
      c.moveTo(115, 153);
      c.quadraticCurveTo(115 + sin(a) * r * .4, y + 18, x, y);
      c.strokeStyle = '#d7b768';
      c.lineWidth = 1.2;
      c.stroke();
      for (let j = 0; j < 15; j++) dot(c, x + random() * 17 - 8, y + random() * 12 - 6, random() * 2.5 + .5, j % 3 ? '#fff4ca' : '#f1bf5b');
    }
    return c.canvas;
  }

  const coral = ['#67182c', '#d2381a', '#ff8250'];
  const wine = ['#38162a', '#972434', '#e85337'];
  const gold = ['#923621', '#f08a26', '#ffda79'];
  const plants = [];
  function plant(x, y, lean, thickness, ink, flower, scale, tilt = 0) {
    plants.push({ x, y, lean, thickness, ink, flower, scale, tilt,
      phase: random() * turn, stiffness: 22 + random() * 38, bend: 0, speed: 0, brush: 0 });
  }
  function grasses(n, min, max, inks) {
    for (let i = 0; i < n; i++) {
      const x = random() * (w + 180) - 90;
      const y = min + random() * (max - min) + 95 * sin(x / 380);
      plant(x, y, (random() - .52) * 280, 4 + random() * 25, inks[i % inks.length]);
    }
  }
  grasses(134, 340, 650, ['#2e7361', '#6d8960', '#215953', '#174742', '#8d965d']);
  for (const [x, y, lean, s] of [[85, 240, -60, .8], [296, 145, -34, .92], [601, 399, -34, .52],
    [835, 324, 90, 1.05], [1270, 128, 17, 1], [1430, 358, -25, .8]]) {
    plant(x, y, lean, 4, '#a79046', umbel(), s);
  }
  grasses(65, 435, 695, ['#0a3534', '#23685a', '#0f4942', '#38826b']);
  for (const [x, y, lean, s, rotation, palette] of [
    [120, 350, -109, .75, -.35, wine], [798, 225, -95, .62, -.53, gold],
    [1326, 334, 91, .86, .32, coral], [381, 436, 64, .48, .38, gold],
    [1056, 178, -88, 1.12, -.18, coral], [223, 246, -85, .92, .15, coral],
    [1170, 443, 116, .65, .52, wine], [726, 501, 151, .68, .33, coral],
  ]) plant(x, y, lean, 8, '#143b34', poppy(palette), s, rotation);
  grasses(88, 565, 760, ['#143a32', '#072f30', '#116051', '#357458']);
  const pollen = Array.from({ length: 72 }, () => ({
    x: random() * w, y: 55 + random() * 565, phase: random() * turn, size: 1 + random() * 3,
  }));

  function draw(time) {
    ctx.drawImage(bay.canvas, 0, 0);
    for (const p of plants) {
      const base = p.x - p.lean;
      const reach = h + 40 - p.y;
      const dx = p.bend * reach;
      const x = p.x + dx;
      const y = p.y + (Math.hypot(reach, dx + p.lean) - Math.hypot(reach, p.lean)) * .82;
      const curve = p.lean * .4 + dx * .2;
      ctx.beginPath();
      ctx.moveTo(base - p.thickness / 2, h + 40);
      ctx.bezierCurveTo(base - p.thickness, h - reach * .32, base + curve - p.thickness * .65, y + reach * .15, x, y);
      ctx.bezierCurveTo(base + curve + p.thickness * .65, y + reach * .15,
        base + p.thickness, h - reach * .32, base + p.thickness / 2, h + 40);
      ctx.fillStyle = p.ink;
      ctx.fill();
      if (!p.flower) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.tilt + p.bend * .86 + p.speed * .025);
      const isPoppy = p.flower.width === 360;
      ctx.scale(p.scale, p.scale * (isPoppy ? .8 + .08 * sin(p.bend * 4 + p.phase) : 1));
      ctx.drawImage(p.flower, isPoppy ? -180 : -115, isPoppy ? -180 : -153);
      ctx.restore();
    }
    for (const p of pollen) {
      const x = (p.x + 20 * sin(p.phase + time) + w) % w;
      dot(ctx, x, p.y + 18 * sin(p.phase + time * .8), p.size, '#ffe9a9bc');
    }
    ctx.drawImage(grain.canvas, 0, 0);
  }

  function move(time, delta, wind) {
    for (const p of pollen) p.x = (p.x + wind * delta * 195 * p.size + w) % w;
    for (const p of plants) {
      const gust = wind * (.95 + .25 * sin(time * 2.1 - p.x * .006 + p.phase * .2));
      const target = Math.max(-.48, Math.min(.48, gust + p.brush));
      // Independent bending and recovery, with a shorter delay for stiffer stems.
      p.speed += ((target - p.bend) * p.stiffness - p.speed * 7) * delta;
      p.bend += p.speed * delta;
    }
  }
  function pose(slope) {
    for (const p of plants) {
      p.bend = Math.max(-.48, Math.min(.48, slope * (1 + sin(p.phase) * .14) + p.brush));
      p.speed = 0;
    }
  }
  // Integrate along the stroke, so a fast sweep still catches the stems
  // between pointer samples. A short counterstroke leaves distant flowers alone.
  function brush(from, to, radius) {
    const steps = Math.ceil(Math.abs(to - from) / 36);
    const dx = (to - from) / steps;
    for (let i = 0; i < steps; i++) {
      const x = from + dx * (i + .5);
      for (const p of plants) {
        const distance = (p.x + p.bend * (h + 40 - p.y) - x) / radius;
        const weight = Math.exp(-distance * distance);
        p.brush = Math.max(-.4, Math.min(.4, p.brush + dx * weight / 690));
      }
    }
  }
  function center() {
    for (const p of plants) p.brush = 0;
  }
  return { draw, move, pose, brush, center };
}
