// Bell coordinates run from -100 to 100 across the rim. The two faces
// of a translucent bell sandwich its moving arms, as in a colour print.
function sea(canvas, bells) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const { PI, cos, sin, exp } = Math;
  const turn = 2 * PI;
  let seed = 731;
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function sheet(w, h) {
    const element = document.createElement('canvas');
    element.width = w;
    element.height = h;
    return element.getContext('2d');
  }
  function dot(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, turn);
    c.fill();
  }
  function glow(c, x, y, r, color) {
    const glow = c.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, color);
    glow.addColorStop(1, color.slice(0, 7) + '00');
    dot(c, x, y, r, glow);
  }
  function line(c, coords, color, width) {
    c.beginPath();
    c.moveTo(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  // A projected, slightly fluted dome. Latitude controls both the height
  // and the amount of foreshortening of the circular ribs.
  function point(angle, latitude, depth) {
    const r = sin(latitude * PI * .52) * (1 + .021 * cos(angle * 16));
    const x = cos(angle) * r * 100;
    const y = sin(angle) * r * 22 - depth * cos(latitude * PI * .5)
      + (3 * cos(angle * 16) + 1.6 * sin(angle * 32)) * latitude ** 4;
    return [x, y];
  }
  function dome(bell, front) {
    const c = sheet(720, 450);
    c.scale(3, 3);
    c.translate(120, 105);
    const { ink, pearl, depth } = bell;
    const start = front ? 0 : PI;
    const surface = new Path2D();
    for (let j = 0; j <= 120; j++) surface.lineTo(...point(start, j / 120, depth));
    for (let j = 0; j <= 240; j++) surface.lineTo(...point(start + PI * j / 240, 1, depth));
    for (let j = 120; j >= 0; j--) surface.lineTo(...point(start + PI, j / 120, depth));
    surface.closePath();
    const wash = c.createLinearGradient(0, -depth, 0, 22);
    wash.addColorStop(0, pearl + 'ed');
    wash.addColorStop(.13, ink + 'a8');
    wash.addColorStop(.58, ink + '43');
    wash.addColorStop(.86, ink + '75');
    wash.addColorStop(1, pearl + 'aa');
    c.fillStyle = wash;
    c.fill(surface);
    c.save();
    c.clip(surface);
    glow(c, -29, -depth + 12, 58, pearl + 'ae');
    glow(c, 40, -23, 61, ink + '77');
    for (let j = 0; j < 8; j++) {
      const a = start + j * PI / 8;
      for (let strand = 0; strand < 25; strand++) {
        const points = [];
        const angle = a + random() * PI / 8;
        for (let i = 0; i <= 32; i++) {
          const t = i / 32;
          points.push(...point(angle + .03 * sin(t * 9 + j) + .005 * sin(32 * t + strand), t, depth));
        }
        line(c, points, pearl + (strand % 3 ? '22' : '44'), .35);
      }
      const vein = [];
      for (let i = 0; i <= 45; i++) {
        const t = i / 45;
        const a1 = a + .035 * sin(t * 12 + j) + .011 * sin(35 * t);
        const xy = point(a1, t, depth);
        vein.push(...xy);
        if (i % 5 === 0 && i > 9) {
          for (const side of [-1, 1]) {
            const split = [...xy];
            for (let k = 1; k <= 9; k++) {
              split.push(...point(a1 + side * k * .017, t + .015 * k + random() * .013, depth));
            }
            line(c, split, pearl + '60', .47);
          }
        }
      }
      line(c, vein, pearl + '8d', .83);
    }
    for (let i = 0; i < 1550; i++) {
      const t = random();
      const [x, y] = point(start + random() * PI, t ** .62, depth);
      dot(c, x, y, random() ** 4 * 1.2 + .11, pearl + (i % 4 ? '78' : 'ca'));
    }
    c.restore();
    c.strokeStyle = pearl + 'd8';
    c.lineWidth = .85;
    c.stroke(surface);
    for (let j = 0; j <= 160; j++) {
      const [x, y] = point(start + j * PI / 160, 1, depth);
      const size = random() * 1.4;
      glow(c, x, y, 4 + size, ink + 'a0');
      dot(c, x, y, .5 + size, pearl);
      if (j % 3) dot(c, x, y + random() * 6, .5, pearl + 'bd');
    }
    return c.canvas;
  }
  const dust = Array.from({ length: 440 }, () => [random(), random(), random(), random() * turn]);
  for (const bell of bells) {
    bell.back = dome(bell, false);
    bell.front = dome(bell, true);
    bell.threads = Array.from({ length: 26 }, (_, i) => ({
      x: cos(PI * i / 25) * 96, length: 120 + random() * 210, phase: turn * random(),
      bend: random() * 1.5 + .5, width: .32 + random() * .66,
    }));
  }
  let width, height, ratio, seaFloor;
  function water() {
    const c = sheet(canvas.width, canvas.height);
    c.scale(ratio, ratio);
    const base = c.createLinearGradient(0, 0, 0, height);
    base.addColorStop(0, '#0c4751');
    base.addColorStop(.42, '#083440');
    base.addColorStop(.86, '#051b29');
    base.addColorStop(1, '#04131d');
    c.fillStyle = base;
    c.fillRect(0, 0, width, height);
    c.save();
    c.scale(width, height);
    glow(c, .65, -.06, .59, '#37988caa');
    for (let i = 0; i < 82; i++) {
      const x = .35 + random() * .65;
      const dx = (x - 1.1) * .48;
      const span = random() ** 2 * .07;
      const shaft = c.createLinearGradient(x, 0, x + dx, .6 + random() * .4);
      shaft.addColorStop(0, '#b6ffe922');
      shaft.addColorStop(1, '#6bc8c200');
      c.fillStyle = shaft;
      c.globalAlpha = .12 + random() * .32;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + span, 0);
      c.lineTo(x + dx + span * 1.9, 1);
      c.lineTo(x + dx, 1);
      c.fill();
    }
    c.globalAlpha = 1;
    glow(c, .04, .02, .64, '#031623f5');
    glow(c, .99, .11, .41, '#051a23b0');
    c.restore();
    for (let i = 0; i < width * height / 180; i++) {
      dot(c, random() * width, random() * height, random() * .86, '#bbead448');
    }
    // A fixed layer of grain holds the light together as the animals drift.
    const film = c.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < film.data.length; i += 4) {
      const d = random() * 9 - 4;
      for (let channel = 0; channel < 3; channel++) film.data[i + channel] += d;
    }
    c.putImageData(film, 0, 0);
    return c.canvas;
  }

  function size() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(devicePixelRatio, 2, 2100 / width);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    seaFloor = water();
    const narrow = width < 768;
    const coords = narrow
      ? [[.16,.56,.12], [.35,.78,.088], [.52,.47,.165], [.72,.69,.098], [.86,.36,.079]]
      : [[.14,.64,.085], [.34,.54,.056], [.57,.39,.127], [.745,.69,.065], [.872,.35,.073]];
    bells.forEach((bell, i) => {
      const [x, y, r] = coords[i];
      bell.x = x * width;
      bell.y = y * height;
      bell.radius = r * Math.min(width, height * 2.05);
      bell.button.style.width = Math.max(48, bell.radius * 2.2) + 'px';
      bell.button.style.height = Math.max(48, bell.radius * 1.32) + 'px';
    });
  }

  function animal(b, time, pulse) {
    const { ink, pearl, phase } = b;
    const beat = time * b.speed + phase;
    const wave = sin(beat);
    const r = b.radius;
    const x = b.x + r * .13 * sin(.7 * time + phase);
    const y = b.y + r * (.15 * wave + .06 * cos(.6 * time)) - r * .075 * pulse;
    b.button.style.left = x + 'px';
    b.button.style.top = y - r * .23 + 'px';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(b.tilt + sin(beat * .55) * .09);
    ctx.scale(r / 100, r / 100);
    const spread = 1 + .056 * wave + pulse * .08;
    glow(ctx, 0, -10, 180, ink + '32');
    if (pulse > 0) {
      ctx.globalAlpha = pulse;
      glow(ctx, 0, -15, 185, pearl + 'bc');
      ctx.beginPath();
      ctx.ellipse(0, -20, 100 + (1 - pulse) * 80, 72 + (1 - pulse) * 78, 0, 0, turn);
      ctx.strokeStyle = pearl;
      ctx.lineWidth = .86;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    function shell(image) {
      ctx.drawImage(image, -120 * spread, -105 / spread, 240 * spread, 150 / spread);
    }
    shell(b.back);
    // Water passing down the tentacles lags behind each contraction.
    for (const thread of b.threads) {
      const path = [];
      for (let j = 0; j <= 40; j++) {
        const t = j / 40;
        const a = beat - t * 6 * thread.bend;
        const drift = t * (30 * sin(beat * .62 - t * 5) + 14 * sin(a + thread.phase) + 23);
        const u = thread.x * spread * (1 - .52 * t) + drift + 4 * sin(3 * a + thread.phase) * t;
        path.push(u, t * thread.length - 7 + 10 * t * cos(a));
      }
      line(ctx, path, ink + '80', thread.width);
      if (pulse) {
        const j = Math.floor((1 - pulse) * 40) * 2;
        dot(ctx, path[j], path[j + 1], 1.5 * pulse, pearl);
      }
    }
    // Four folded oral arms. A moving edge alternates between shadow and light.
    for (let j = 0; j < 4; j++) {
      const edge = [], other = [], spine = [];
      const length = 160 + 32 * j;
      for (let i = 0; i <= 100; i++) {
        const t = i / 100;
        const a = beat * .85 - t * 9 + j * 1.8;
        const u = (j - 1.5) * 17 + 12 * sin(a) + t * (28 * sin(beat * .62 - t * 5) + 20);
        const v = -12 + t * length;
        const frill = (1 - t) ** .64 * (9 + 4 * sin(6 * a) + 2.5 * sin(16 * a));
        edge.push(u - frill, v);
        other.push(u + frill * (.75 + .42 * sin(a * 3)), v + frill * .3);
        spine.push(u, v);
      }
      const ribbon = ctx.createLinearGradient(0, 0, 0, length);
      ribbon.addColorStop(0, pearl + '9a');
      ribbon.addColorStop(.55, ink + '73');
      ribbon.addColorStop(1, ink + '00');
      ctx.beginPath();
      for (let i = 0; i < edge.length; i += 2) ctx.lineTo(edge[i], edge[i+1]);
      for (let i = other.length - 2; i >= 0; i -= 2) ctx.lineTo(other[i], other[i+1]);
      ctx.fillStyle = ribbon;
      ctx.fill();
      line(ctx, edge, pearl + '75', .66);
      line(ctx, other, ink + 'b0', .9);
      line(ctx, spine, pearl + '68', .48);
    }
    glow(ctx, 0, -20, 67, ink + 'dc');
    shell(b.front);
    if (pulse) {
      ctx.globalAlpha = pulse;
      glow(ctx, 0, -25, 94, pearl);
    }
    ctx.restore();
  }
  function paint(time, now) {
    ctx.drawImage(seaFloor, 0, 0);
    ctx.save();
    ctx.scale(ratio, ratio);
    for (const [u, v, z, phase] of dust) {
      const x = u * width + 12 * sin(time * .35 + phase);
      const y = ((v + 1 - (time * .013 * z) % 1) % 1) * height;
      ctx.globalAlpha = .32 + .25 * sin(phase + time * z);
      if (z > .92) glow(ctx, x, y, 6, '#b2fff4ac');
      dot(ctx, x, y, .4 + z ** 3 * 1.5, '#bfeadc');
    }
    ctx.globalAlpha = 1;
    for (const b of bells) animal(b, time, Math.max(0, 1 - (now - b.hit) / 1500) ** 2);
    const edge = ctx.createLinearGradient(0, height * .78, 0, height);
    edge.addColorStop(0, '#04131d00');
    edge.addColorStop(1, '#04131d');
    ctx.fillStyle = edge;
    ctx.fillRect(0, height * .78, width, height * .22);
    ctx.restore();
  }
  return { size, paint };
}
