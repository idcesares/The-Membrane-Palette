const $ = id => document.getElementById(id);
const bells = [
  ['D3', 146.83, '#44d2c3', '#bafff6', 68, .32],
  ['F3', 174.61, '#ffa155', '#ffedb8', 78, -.24],
  ['G3', 196.00, '#f26950', '#ffdfac', 70, .24],
  ['A3', 220.00, '#a683ec', '#f1ceff', 69, -.32],
  ['C4', 261.63, '#58ceec', '#bbf8ff', 82, -.28],
].map(([name, frequency, ink, pearl, depth, tilt], index) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', 'Play ' + name + ', key ' + (index + 1));
  button.setAttribute('aria-keyshortcuts', String(index + 1));
  button.innerHTML = `<span>${index + 1} · ${name}</span>`;
  $('voices').append(button);
  return { name, frequency, ink, pearl, depth, tilt, button, pan: (index - 2) * .39,
    phase: 1.65 * index, speed: 1.05 + index * .145, hit: -Infinity };
});

const period = 8000;
const ocean = sea(document.querySelector('canvas'), bells);
const audio = chimes(bells, period);
const dialog = document.querySelector('dialog');
const notes = [];
let playing = false, reversed = false, sound = false, moving = false, saving = false;
let elapsed = 0, epoch = null, tick = () => performance.now();
let frame, lastFrame = 0, tide = 0, previous = 0;
const active = new Set();
const visiting = parent !== window && location.search === '?visit';
let present = !visiting, channel, visit = 0;
const visible = () => present && !document.hidden && !dialog.open;
const clock = () => elapsed + (epoch === null ? 0 : tick() - epoch);
const onset = note => reversed ? (period - note.time) % period : note.time;
const next = (at, after) => at + (Math.floor((after - at) / period) + 1) * period;

function ring(index, at) {
  const source = audio.note(index, at, playing);
  active.add(source);
  source.onended = () => active.delete(source);
}

function silence() {
  audio.hush();
  for (const source of active) source.stop();
  active.clear();
}

// Each live voice has an eight-second buffer including silence. Let the
// audio thread loop it at sample precision even if painting stalls.
function transport() {
  elapsed = clock();
  tick = sound ? audio.now : () => performance.now();
  epoch = playing && visible() ? tick() : null;
  previous = elapsed;
  silence();
  if (sound && visible()) {
    audio.listen();
    if (playing) {
      for (const note of notes) {
        const delay = (onset(note) - elapsed % period + period) % period;
        // Notes are stored to the millisecond. A chord entered while paused
        // belongs to the current beat even if the clock stopped between ticks.
        ring(note.index, epoch + (delay > period - 1 ? 0 : delay));
      }
    }
  }
  $('cursor').hidden = !moving || !notes.length;
  $('cursor').style.left = elapsed % period / period * 100 + '%';
}

function draw(now) {
  if (!moving || !visible()) return;
  frame = requestAnimationFrame(draw);
  if (lastFrame && now - lastFrame < 30) return;
  tide += Math.min(65, now - (lastFrame || now)) / 1000;
  lastFrame = now;
  const position = clock();
  if (playing) {
    for (const note of notes) {
      if (next(onset(note), previous) <= position) bells[note.index].hit = now;
    }
    $('cursor').style.left = position % period / period * 100 + '%';
  }
  previous = position;
  ocean.paint(tide, now);
}

function refresh() {
  cancelAnimationFrame(frame);
  lastFrame = 0;
  $('cursor').hidden = !moving || !notes.length;
  if (moving && visible()) frame = requestAnimationFrame(draw);
  else {
    for (const b of bells) b.hit = -Infinity;
    if (visible()) ocean.paint(tide, performance.now());
  }
}

const water = document.querySelector('.water');
let paintedSize;
function resize() {
  if (!present || !water.clientWidth) return;
  const size = [water.clientWidth, water.clientHeight, devicePixelRatio].join('/');
  if (size === paintedSize) return;
  paintedSize = size;
  ocean.size();
  ocean.paint(tide, performance.now());
}
resize();
new ResizeObserver(resize).observe(water);
const bellMotion = studyMotion($('motion'), enabled => { moving = enabled; refresh(); },
  motion => channel?.postMessage({ motion }));
document.addEventListener('visibilitychange', transport);

function score() {
  $('count').textContent = notes.length + (notes.length === 1 ? ' note' : ' notes');
  $('dots').replaceChildren();
  for (const note of notes) {
    const mark = document.createElement('i');
    mark.style.left = onset(note) / period * 100 + '%';
    mark.style.top = (4 - note.index) * 12 + 'px';
    mark.style.color = bells[note.index].ink;
    $('dots').append(mark);
  }
  for (const id of ['undo', 'reverse', 'clear', 'save']) $(id).disabled = !notes.length;
  $('save').disabled ||= saving;
  $('play').querySelector('span').hidden = notes.length > 0;
  $('play').setAttribute('aria-label', !notes.length ? 'Hear a melody' : playing ? 'Pause loop' : 'Play loop');
  $('play').querySelector('path').setAttribute('d', playing ? 'M5 3H9V17H5ZM12 3H16V17H12Z' : 'M6 3L17 10L6 17Z');
  $('reverse').setAttribute('aria-pressed', reversed);
  $('message').textContent = notes.length === 32 ? 'All 32 notes are in use. Undo a note to make room.' : '';
}

function touch(index) {
  if (notes.length === 32 || !visible()) return;
  const time = Math.floor(clock()) % period;
  if (notes.some(note => note.index === index && note.time === (reversed ? (period - time) % period : time))) return;
  notes.push({ index, time: reversed ? (period - time) % period : time });
  if (notes.length === 1) {
    playing = true;
    transport();
  } else if (sound) ring(index, audio.now());
  if (moving) bells[index].hit = performance.now();
  score();
}

const hands = new Map();
for (const [index, { button }] of bells.entries()) {
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    hands.set(event.pointerId, index);
    button.setPointerCapture(event.pointerId);
    touch(index);
  });
  button.onpointermove = event => {
    if (!hands.has(event.pointerId)) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('button');
    const i = bells.findIndex(bell => bell.button === target);
    if (i >= 0 && hands.get(event.pointerId) !== i) {
      hands.set(event.pointerId, i);
      touch(i);
    }
  };
  button.onlostpointercapture = event => hands.delete(event.pointerId);
  button.onclick = event => { if (event.detail === 0) touch(index); };
}

function play() {
  if (!notes.length) return;
  playing = !playing;
  transport();
  score();
}
$('play').onclick = async () => {
  if (notes.length) return play();
  const started = visit;
  if (!sound) await toggleSound();
  if (started !== visit || notes.length || !visible()) return;
  // An original twelve-beat phrase with room for a second hand.
  const phrase = [[0,0], [3,2], [4,3], [3,5], [1,8], [2,10], [4,11], [0,14], [3,14], [2,17], [1,18], [2,20]];
  for (const [index, step] of phrase) notes.push({ index, time: Math.round(step * period / 24) });
  playing = true;
  transport();
  if (moving) bells[0].hit = performance.now();
  score();
};
document.addEventListener('keydown', event => {
  if (!visible() || event.altKey || event.metaKey || event.ctrlKey || event.repeat) return;
  if (/^[1-5]$/.test(event.key)) touch(Number(event.key) - 1);
  if (event.code === 'Space' && !event.target.closest('button, a')) {
    event.preventDefault();
    play();
  }
});
$('reverse').onclick = () => {
  reversed = !reversed;
  transport();
  score();
};
function remove(count) {
  notes.splice(notes.length - count, count);
  if (!notes.length) {
    playing = reversed = false;
    epoch = null;
    elapsed = 0;
  }
  transport();
  score();
  if (!notes.length) bells[0].button.focus({ preventScroll: true });
}
$('undo').onclick = () => remove(1);
$('clear').onclick = () => remove(notes.length);

function setSound(enabled) {
  sound = enabled;
  $('sound').setAttribute('aria-pressed', sound);
  $('sound').querySelector('span').textContent = sound ? 'Sound on' : 'Sound off';
  transport();
}
async function toggleSound() {
  const button = $('sound');
  if (button.hasAttribute('aria-busy')) return;
  const started = visit;
  button.setAttribute('aria-busy', 'true');
  try {
    if (!sound) await audio.enable();
    if (started !== visit) return audio.sleep();
    setSound(!sound);
  } catch {
    $('message').textContent = 'Sound is unavailable here. You can still compose with light.';
  } finally { button.removeAttribute('aria-busy'); }
}
$('sound').onclick = toggleSound;

$('guide').onclick = () => {
  const list = $('notation');
  list.replaceChildren();
  for (const note of [...notes].sort((a, b) => onset(a) - onset(b))) {
    const item = document.createElement('li');
    item.textContent = bells[note.index].name + ' · ' + (onset(note) / 1000).toFixed(3) + ' s';
    list.append(item);
  }
  if (!notes.length) list.textContent = 'No notes yet.';
  dialog.showModal();
  refresh();
  transport();
};
dialog.onclose = () => { refresh(); transport(); };

if (visiting) {
  document.querySelector('.edition').hidden = true;
  $('wind').lastElementChild.textContent = 'Back to your print';
  $('wind').onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    channel.postMessage('back');
  };
  function connect(event) {
    const origin = location.protocol === 'file:' ? 'null' : location.origin;
    if (event.source !== parent || event.origin !== origin ||
        event.data !== 'visit' || !event.ports.length) return;
    window.removeEventListener('message', connect);
    channel = event.ports[0];
    channel.onmessage = ({ data }) => {
      present = data.visible;
      if (present) {
        resize();
        scrollTo(0, 0);
        document.querySelector('h1').focus({ preventScroll: true });
      } else {
        visit++;
        hands.clear();
        dialog.close();
        playing = false;
        setSound(false);
        audio.sleep();
        score();
      }
      bellMotion.show(present, data.motion);
    };
  }
  window.addEventListener('message', connect);
}

$('save').onclick = async () => {
  saving = true;
  $('save').disabled = true;
  try {
    const clip = await audio.render(notes.map(note => ({ index: note.index, at: onset(note) })));
    const link = document.createElement('a');
    link.href = URL.createObjectURL(clip);
    link.download = 'a-sea-of-bells.wav';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  } catch {
    $('message').textContent = 'This browser couldn’t render the audio file. Your notes are still here.';
  } finally {
    saving = false;
    $('save').disabled = !notes.length;
  }
};
