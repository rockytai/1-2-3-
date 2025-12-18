
let audioCtx: AudioContext | null = null;

const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
};

const playTone = (freq: number, type: OscillatorType, duration: number, volume: number = 0.1) => {
  initAudio();
  if (!audioCtx) return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
};

export const sounds = {
  click: () => {
    playTone(600, 'sine', 0.1, 0.05);
  },
  correct: () => {
    // A happy rising chime
    playTone(523.25, 'sine', 0.2, 0.1); // C5
    setTimeout(() => playTone(659.25, 'sine', 0.3, 0.1), 100); // E5
  },
  wrong: () => {
    // A duller falling tone
    playTone(220, 'square', 0.2, 0.03); // A3
    setTimeout(() => playTone(174.61, 'square', 0.4, 0.03), 100); // F3
  },
  levelUp: () => {
    // A triumphant arpeggio
    const notes = [261.63, 329.63, 392.0, 523.25]; // C4, E4, G4, C5
    notes.forEach((note, i) => {
      setTimeout(() => playTone(note, 'sine', 0.5, 0.1), i * 150);
    });
  },
  complete: () => {
    // Fanfare
    const notes = [392.0, 392.0, 523.25];
    notes.forEach((note, i) => {
      setTimeout(() => playTone(note, 'triangle', 0.4, 0.1), i * 200);
    });
  }
};
