// The same voice and stereo space serve live performance and offline export.
// Short, finite reflections let one previous bar supply the complete tail.
function chimes(voices, period) {
  let live;
  function instrument(context, loop = false) {
    const mix = context.createGain();
    const output = context.createDynamicsCompressor();
    output.threshold.value = -17;
    output.knee.value = 12;
    output.ratio.value = 5;
    output.attack.value = .004;
    output.release.value = .32;
    mix.connect(output).connect(context.destination);
    const buffers = voices.map((voice, index) => {
      const buffer = context.createBuffer(2, context.sampleRate * (loop ? period / 1000 : 4), context.sampleRate);
      const left = buffer.getChannelData(0);
      const right = buffer.getChannelData(1);
      // A soft mallet, an inharmonic glass edge and a slowly beating fundamental.
      const pitch = 2 * Math.PI * voice.frequency;
      const pan = voice.pan;
      const rate = context.sampleRate;
      const taps = [[0, 1, pan], [.283, .21, -pan * .8], [.514, .12, pan * .5], [.807, .065, -pan]];
      const tone = new Float32Array(rate * 3);
      for (let i = 0; i < tone.length; i++) {
        const t = i / rate;
        const a = pitch * t + .13 * (1 - Math.exp(-20 * t));
        const body = (Math.sin(a) + .35 * Math.sin(a * 1.003)) * Math.exp(-1.78 * t);
        const edge = (.72 - index * .08) * Math.sin(a * 2.006) * Math.exp(-2.55 * t)
          + (.23 + index * .07) * Math.sin(a * 3.012) * Math.exp(-3.6 * t)
          + .21 * Math.sin(a * (5.19 + index * .21)) * Math.exp(-8.8 * t);
        const shimmer = .29 * Math.sin(a * 4.003) * Math.exp(-2.2 * t) * (1 - Math.exp(-16 * t));
        tone[i] = .15 * (body + edge + shimmer) * (1 - Math.exp(-115 * t)) * Math.min(1, (3 - t) * 10);
      }
      for (const [delay, gain, position] of taps) {
        const first = Math.round(delay * rate);
        const l = gain * Math.sqrt((1 - position) * .5);
        const r = gain * Math.sqrt((1 + position) * .5);
        for (let i = 0; i < tone.length; i++) {
          left[first + i] += l * tone[i];
          right[first + i] += r * tone[i];
        }
      }
      return buffer;
    });
    return {
      play(index, at, repeat = false) {
        const source = context.createBufferSource();
        source.buffer = buffers[index];
        source.loop = repeat;
        source.connect(mix);
        source.start(at);
        return source;
      },
      mix,
    };
  }

  async function enable() {
    if (!live) {
      const context = new AudioContext({ latencyHint: 'interactive' });
      const ready = context.resume();
      live = { context, ...instrument(context, true) };
      await ready;
    } else await live.context.resume();
  }
  function now() {
    return live.context.currentTime * 1000;
  }
  function note(index, at, repeat) {
    return live.play(index, at / 1000, repeat);
  }
  function hush() {
    if (!live) return;
    const now = live.context.currentTime;
    live.mix.gain.cancelScheduledValues(now);
    live.mix.gain.setTargetAtTime(0, now, .004);
  }
  function listen() {
    if (!live) return;
    const now = live.context.currentTime;
    live.mix.gain.cancelScheduledValues(now);
    live.mix.gain.setTargetAtTime(1, now, .004);
  }
  async function render(events) {
    const rate = 44100;
    const frames = rate * period / 1000;
    const offline = new OfflineAudioContext(2, frames * 2, rate);
    const synth = instrument(offline);
    for (const event of events) {
      synth.play(event.index, event.at / 1000);
      synth.play(event.index, (event.at + period) / 1000);
    }
    const buffer = await offline.startRendering();
    const bytes = new ArrayBuffer(44 + frames * 4);
    const wav = new DataView(bytes);
    const word = (offset, value) => wav.setUint16(offset, value, true);
    const size = (offset, value) => wav.setUint32(offset, value, true);
    function tag(offset, value) {
      for (let i = 0; i < value.length; i++) wav.setUint8(offset + i, value.charCodeAt(i));
    }
    tag(0, 'RIFF'); size(4, bytes.byteLength - 8); tag(8, 'WAVE');
    tag(12, 'fmt '); size(16, 16); word(20, 1); word(22, 2);
    size(24, rate); size(28, rate * 4); word(32, 4); word(34, 16);
    tag(36, 'data'); size(40, frames * 4);
    for (let channel = 0; channel < 2; channel++) {
      const samples = buffer.getChannelData(channel);
      for (let i = 0; i < frames; i++) {
        const value = Math.max(-1, Math.min(1, samples[frames + i]));
        wav.setInt16(44 + 4 * i + 2 * channel, Math.round(value * 32767), true);
      }
    }
    return new Blob([bytes], { type: 'audio/wav' });
  }
  function sleep() { live?.context.suspend(); }
  return { enable, note, now, hush, listen, sleep, render };
}
