// Wraps Tone.js synth logic
class AudioEngine {
  constructor() {
    this.isReady = false;
    this.polySynth = null;
    // Pentatonic scale frequencies for harmonic pleasing sounds (C major pentatonic across octaves)
    this.scale = [
      130.81, 146.83, 164.81, 196.00, 220.00, // C3, D3, E3, G3, A3
      261.63, 293.66, 329.63, 392.00, 440.00, // C4, D4, E4, G4, A4
      523.25, 587.33, 659.25, 783.99, 880.00, // C5...
      1046.50, 1174.66, 1318.51, 1567.98, 1760.00 // C6...
    ];
  }

  async initialize() {
    if (this.isReady) return;
    
    // Tone is globally available via CDN
    await Tone.start();
    Tone.Destination.volume.value = -6; // slightly lower master

    // Create a lush, ambient synth
    this.polySynth = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 1.5,
      modulationIndex: 2,
      oscillator: { type: "sine" },
      envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 1.5 },
      modulation: { type: "triangle" },
      modulationEnvelope: { attack: 0.05, decay: 0.1, sustain: 0.1, release: 0.5 }
    });

    // Add some effects: Reverb and PingPongDelay for the "ambient" feel
    const delay = new Tone.PingPongDelay("8n", 0.4);
    const reverb = new Tone.Reverb({
      decay: 4,
      preDelay: 0.1,
      wet: 0.5
    });

    await reverb.generate(); // Need to generate impulse response
    
    this.polySynth.chain(delay, reverb, Tone.Destination);
    this.isReady = true;
  }

  // Play a note based on a normalized vertical position (0.0 to 1.0)
  playNote(normalizedY, velocity = 0.8) {
    if (!this.isReady || !this.polySynth) return;
    
    // Map the Y coordinate to an index in the pentatonic scale
    // Lower on screen (higher Y) -> lower pitch
    // Higher on screen (lower Y) -> higher pitch
    const scaleIndex = Math.floor((1 - normalizedY) * (this.scale.length - 1));
    const clampedIndex = Math.max(0, Math.min(this.scale.length - 1, scaleIndex));
    const freq = this.scale[clampedIndex];

    this.polySynth.triggerAttackRelease(freq, "8n", undefined, velocity);
  }
}
