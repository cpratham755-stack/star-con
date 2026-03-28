/* ============================================================
   AUDIO.JS — Web Audio API 8D Mechanic Engine
   Star Confectionery POS 2026
   ============================================================ */
let _ac = null;
function _ctx() {
    if (!_ac) _ac = new (window.AudioContext || window.webkitAudioContext)();
    if (_ac.state === 'suspended') _ac.resume();
    return _ac;
}

function _synth({ freq = 440, type = 'sine', dur = 0.08, vol = 0.25, freqEnd = null, detune = 0, delay = 0 }) {
    const ac = _ctx(), t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const bpf = ac.createBiquadFilter();
    osc.type = type; osc.frequency.value = freq; osc.detune.value = detune;
    bpf.type = 'lowpass'; bpf.frequency.value = 5000;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    osc.connect(bpf); bpf.connect(gain); gain.connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.01);
}

const Audio = {
    click() {
        _synth({ freq: 880, type: 'sine', dur: 0.055, vol: 0.22 });
        _synth({ freq: 440, type: 'square', dur: 0.04, vol: 0.07 });
    },
    heavy() {
        _synth({ freq: 140, type: 'square', dur: 0.13, vol: 0.4, freqEnd: 55 });
        _synth({ freq: 80, type: 'sawtooth', dur: 0.15, vol: 0.2 });
    },
    addItem() {
        _synth({ freq: 660, type: 'sine', dur: 0.07, vol: 0.18 });
        _synth({ freq: 880, type: 'sine', dur: 0.07, vol: 0.12, delay: 0.04 });
    },
    scan() {
        _synth({ freq: 440, type: 'sawtooth', dur: 0.22, vol: 0.15, freqEnd: 880 });
        _synth({ freq: 1200, type: 'sine', dur: 0.15, vol: 0.1, delay: 0.12 });
    },
    success() {
        [0, 0.12, 0.24].forEach((d, i) => {
            const notes = [523, 659, 784];
            _synth({ freq: notes[i], type: 'sine', dur: 0.2, vol: 0.28 + i * 0.04, delay: d });
        });
    },
    error() {
        _synth({ freq: 220, type: 'sawtooth', dur: 0.15, vol: 0.3 });
        _synth({ freq: 180, type: 'square', dur: 0.12, vol: 0.2, delay: 0.1 });
    },
    royalDiscount() {
        [0, 0.1, 0.2, 0.35].forEach((d, i) => {
            _synth({ freq: [330, 440, 550, 660][i], type: 'sine', dur: 0.25, vol: 0.2, delay: d });
        });
    },
    pin() {
        _synth({ freq: 1000, type: 'sine', dur: 0.04, vol: 0.15 });
    }
};
