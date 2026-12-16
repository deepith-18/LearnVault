export type AmbientSoundType = 'none' | 'brown' | 'rain' | 'drone';

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private activeSource: AudioNode | null = null;
  private secondaryOsc: OscillatorNode | null = null;
  private currentType: AmbientSoundType = 'none';

  start(type: AmbientSoundType, volume = 0.25): void {
    this.stop();
    if (type === 'none' || typeof window === 'undefined') return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = volume;
    this.gainNode.connect(this.ctx.destination);
    this.currentType = type;

    if (type === 'brown' || type === 'rain') {
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'brown') {
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 3.2;
        } else {
          // Soft filtered rain
          data[i] = (lastOut + 0.08 * white) / 1.08;
          lastOut = data[i];
          data[i] *= 1.6;
        }
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = type === 'brown' ? 320 : 950;

      noise.connect(filter);
      filter.connect(this.gainNode);
      noise.start();
      this.activeSource = noise;
    } else if (type === 'drone') {
      // Warm binaural-style focus drone (110Hz + 164.8Hz)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.value = 110;
      osc2.frequency.value = 164.81;

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.18;
      osc1.connect(subGain);
      osc2.connect(subGain);
      subGain.connect(this.gainNode);

      osc1.start();
      osc2.start();
      this.activeSource = osc1;
      this.secondaryOsc = osc2;
    }
  }

  stop(): void {
    try {
      if (this.activeSource && 'stop' in this.activeSource) {
        (this.activeSource as AudioScheduledSourceNode).stop();
      }
      if (this.secondaryOsc) {
        this.secondaryOsc.stop();
      }
      if (this.ctx) {
        void this.ctx.close();
      }
    } catch {
      // ignore
    }
    this.activeSource = null;
    this.secondaryOsc = null;
    this.gainNode = null;
    this.ctx = null;
    this.currentType = 'none';
  }

  getCurrentType(): AmbientSoundType {
    return this.currentType;
  }
}

export const ambientAudio = new AmbientAudioEngine();
