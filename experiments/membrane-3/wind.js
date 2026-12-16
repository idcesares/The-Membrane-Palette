const field = document.getElementById('field');
const held = document.getElementById('held');
const statusLine = document.getElementById('status');
const state = document.getElementById('state');
const reach = document.getElementById('reach');
const scene = meadow(field);
let time = 0, last = 0, frame;
let hand = null, bias = 0, moving = false, pair = false;
let impression = 0;
let strokeName = '';
scene.draw(time);
held.getContext('2d').drawImage(field, 0, 0);

const select = comparison(document.querySelector('.mp-comparison'), 'single', (key, view, reference) => {
  pair = key === 'pair';
  reference.hidden = !pair;
  document.getElementById('save').textContent = pair ? 'Save pair' : 'Save print';
  statusLine.textContent = '';
});

function label() {
  const wind = bias < 0 ? 'Left wind' : bias > 0 ? 'Right wind' : moving ? 'Breeze' : 'Calm';
  state.textContent = strokeName || (moving ? wind : 'Still · ' + wind);
}

function advance(now) {
  if (!moving) return;
  frame = requestAnimationFrame(advance);
  if (last && now - last < 30) return;
  const delta = Math.min(.05, (now - last) / 1000);
  time += delta;
  last = now;
  const breeze = .066 * Math.sin(time * 1.52) + .042 * Math.cos(time * 2.7);
  scene.move(time, delta, bias + breeze);
  scene.draw(time);
}

const windMotion = studyMotion(document.getElementById('motion'), enabled => {
  cancelAnimationFrame(frame);
  moving = enabled;
  last = 0;
  label();
  if (moving) frame = requestAnimationFrame(advance);
});

function steer(direction) {
  statusLine.textContent = '';
  strokeName = '';
  scene.center();
  bias = direction * Math.min(.36, direction * bias > 0 ? Math.abs(bias) + .07 : .21);
  if (!moving) {
    scene.pose(bias);
    scene.draw(time);
  }
  label();
}
document.getElementById('left').onclick = () => steer(-1);
document.getElementById('right').onclick = () => steer(1);
document.getElementById('calm').onclick = () => steer(0);
field.onkeydown = event => {
  if (!field.getClientRects().length) return;
  const direction = { ArrowLeft: -1, ArrowRight: 1, Home: 0 }[event.key];
  if (direction === undefined) return;
  event.preventDefault();
  steer(direction);
};
function position(event) {
  const bounds = field.getBoundingClientRect();
  return field.width * (event.clientX - bounds.left) / bounds.width;
}
field.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return;
  field.setPointerCapture(event.pointerId);
  const x = position(event);
  hand = { id: event.pointerId, x };
};
field.onpointermove = event => {
  if (hand?.id !== event.pointerId) return;
  const x = position(event);
  if (x === hand.x) return;
  stroke(hand.x, x);
  hand.x = x;
};
field.onlostpointercapture = () => { hand = null; };

function stroke(from, to, name = 'Hand swept') {
  scene.brush(from, to, field.width * reach.valueAsNumber / 100);
  strokeName = name + ' · ' + reach.value + '% reach';
  statusLine.textContent = '';
  if (!moving) {
    scene.pose(bias);
    scene.draw(time);
  }
  label();
}
function repeat() {
  bias = 0;
  scene.center();
  scene.pose(0);
  stroke(938, 1174, 'Test stroke');
}
reach.oninput = () => {
  document.getElementById('amount').value = reach.value + '% of the print';
  repeat();
};
document.getElementById('repeat').onclick = repeat;

document.getElementById('hold').onclick = () => {
  held.getContext('2d').drawImage(field, 0, 0);
  document.getElementById('reference').textContent = 'Held ' + ++impression + ' · ' + state.textContent;
  select('pair');
  document.querySelector('.passage').hidden = false;
  statusLine.textContent = document.getElementById('reference').textContent +
    (impression === 1 ? '. You can now play A sea of bells.' : '.');
};

document.getElementById('save').onclick = () => {
  const print = document.createElement('canvas');
  print.width = pair ? field.width * 2 + 32 : field.width;
  print.height = field.height;
  const c = print.getContext('2d');
  if (pair) {
    c.fillStyle = '#faf6ee';
    c.fillRect(0, 0, print.width, print.height);
    c.drawImage(held, 0, 0);
  }
  c.drawImage(field, print.width - field.width, 0);
  const link = document.createElement('a');
  link.download = pair ? 'wind-pair.png' : 'wind.png';
  link.href = print.toDataURL('image/png');
  link.click();
};
