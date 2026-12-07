let audio;

export function chime(correct) {
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
    const tones = correct ? [523.25, 783.99] : [246.94, 196];
    tones.forEach((hz, i) => {
      const osc = audio.createOscillator(), gain = audio.createGain();
      const start = audio.currentTime + 0.085 * i;
      osc.type = 'triangle';
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(start); osc.stop(start + 0.16);
    });
  } catch { /* Audio availability varies by device. */ }
}
