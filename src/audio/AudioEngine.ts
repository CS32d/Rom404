/**
 * محرّك صوت إجرائي بالكامل عبر WebAudio — بلا ملفات صوتية، فلا شيء ناقص ولا ادّعاء.
 * كل الأصوات مولّدة من ضجيج وأشعة (oscillators) داخل المتصفح.
 * القنوات: master → ambient / sfx. كل شيء محاط بـ try/catch كي لا يُسقط الصوت اللعبة.
 */
type Bus = 'ambient' | 'sfx';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private rain: { src: AudioBufferSourceNode; gain: GainNode; hiss: AudioBufferSourceNode } | null = null;
  private ringTimer: number | null = null;
  private voiceBuffers = new Map<string, AudioBuffer>();
  private drone: { osc: OscillatorNode; gain: GainNode } | null = null;
  private creakTimer: number | null = null;
  private lastPresenceCueAt = -Infinity;
  /** آخر ملف صوت مكالمة حُمّل — يستخدمه الاختبار للتأكد من التحميل لا السماع */
  lastVoice = '';
  lastVoiceDuration = 0;
  room = 'living';
  private rainGain: GainNode | null = null;
  ready = false;
  muted = false;
  volumes = { master: 0.8, ambient: 0.75, sfx: 0.85 };

  get context(): AudioContext | null {
    return this.ctx;
  }

  /** يُستدعى من إيماءة مستخدم (نقرة زر) — لا يبدأ تلقائياً. */
  unlock(): boolean {
    try {
      if (this.ready && this.ctx) {
        if (this.ctx.state === 'suspended') void this.ctx.resume();
        return true;
      }
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return false;
      const ctx = new Ctor();
      this.ctx = ctx;
      this.masterGain = ctx.createGain();
      this.ambientGain = ctx.createGain();
      this.sfxGain = ctx.createGain();
      this.masterGain.connect(ctx.destination);
      this.ambientGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.applyVolumes();
      this.noiseBuffer = this.makeNoise(ctx, 2.4);
      this.ready = true;
      if (ctx.state === 'suspended') void ctx.resume();
      return true;
    } catch {
      this.ready = false;
      return false;
    }
  }

  private makeNoise(ctx: AudioContext, seconds: number): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.94 + white * 0.06;
      data[i] = white * 0.55 + last * 1.4;
    }
    return buf;
  }

  setVolumes(v: Partial<{ master: number; ambient: number; sfx: number }>): void {
    this.volumes = { ...this.volumes, ...v };
    this.applyVolumes();
  }

  setMuted(m: boolean): void {
    this.muted = m;
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const m = this.muted ? 0 : this.volumes.master;
    this.masterGain?.gain.setTargetAtTime(m, t, 0.05);
    this.ambientGain?.gain.setTargetAtTime(this.volumes.ambient, t, 0.05);
    this.sfxGain?.gain.setTargetAtTime(this.volumes.sfx, t, 0.05);
  }

  private bus(name: Bus): GainNode | null {
    return name === 'ambient' ? this.ambientGain : this.sfxGain;
  }

  startAmbience(): void {
    try {
      if (!this.ctx || !this.noiseBuffer || this.rain) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 820;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 180;
      const gain = ctx.createGain();
      gain.gain.value = 0.22;
      this.rainGain = gain;
      src.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
      gain.connect(this.ambientGain!);
      src.start();

      const hiss = ctx.createBufferSource();
      hiss.buffer = this.noiseBuffer;
      hiss.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 3400;
      bp.Q.value = 0.6;
      const hg = ctx.createGain();
      hg.gain.value = 0.035;
      hiss.connect(bp);
      bp.connect(hg);
      hg.connect(this.ambientGain!);
      hiss.start();

      this.rain = { src, gain, hiss };
    } catch {
      /* الصوت ليس شرطاً للعب */
    }
  }

  stopAmbience(): void {
    try {
      this.rain?.src.stop();
      this.rain?.hiss.stop();
    } catch {
      /* ignore */
    }
    this.rain = null;
  }

  /** رنين الهاتف: نغمتان متبادلتان مع فاصل */
  startRing(): void {
    if (!this.ctx || this.ringTimer !== null) return;
    const pulse = () => {
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        [0, 0.42].forEach((offset, i) => {
          const osc = this.ctx!.createOscillator();
          const osc2 = this.ctx!.createOscillator();
          const g = this.ctx!.createGain();
          osc.type = 'sine';
          osc2.type = 'sine';
          osc.frequency.value = i === 0 ? 440 : 480;
          osc2.frequency.value = i === 0 ? 452 : 494;
          g.gain.setValueAtTime(0, now + offset);
          g.gain.linearRampToValueAtTime(0.16, now + offset + 0.03);
          g.gain.setValueAtTime(0.16, now + offset + 0.26);
          g.gain.linearRampToValueAtTime(0, now + offset + 0.32);
          osc.connect(g);
          osc2.connect(g);
          g.connect(this.bus('sfx')!);
          osc.start(now + offset);
          osc2.start(now + offset);
          osc.stop(now + offset + 0.34);
          osc2.stop(now + offset + 0.34);
        });
      } catch {
        /* ignore */
      }
    };
    pulse();
    this.ringTimer = window.setInterval(pulse, 1900);
  }

  stopRing(): void {
    if (this.ringTimer !== null) {
      window.clearInterval(this.ringTimer);
      this.ringTimer = null;
    }
  }

  knock(pan = 0): void {
    try {
      if (!this.ctx || !this.noiseBuffer) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);
      panner.connect(this.bus('sfx')!);

      [0, 0.34, 0.88].forEach((offset, i) => {
        const start = now + offset;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer!;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 210 + i * 24;
        filter.Q.value = 1.2;
        const hit = ctx.createGain();
        hit.gain.setValueAtTime(0.0001, start);
        hit.gain.linearRampToValueAtTime(0.14, start + 0.012);
        hit.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
        src.connect(filter);
        filter.connect(hit);
        hit.connect(panner);
        src.start(start);
        src.stop(start + 0.22);

        const tone = ctx.createOscillator();
        tone.type = 'sine';
        tone.frequency.setValueAtTime(82 - i * 5, start);
        tone.frequency.exponentialRampToValueAtTime(48, start + 0.16);
        const body = ctx.createGain();
        body.gain.setValueAtTime(0.0001, start);
        body.gain.linearRampToValueAtTime(0.075, start + 0.01);
        body.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
        tone.connect(body);
        body.connect(panner);
        tone.start(start);
        tone.stop(start + 0.21);
      });
    } catch {
      /* الصوت الإضافي لا يوقف اللعب إن تعذّر إنشاؤه */
    }
  }

  creak(opening = true): void {
    try {
      if (!this.ctx || !this.noiseBuffer) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 8;
      bp.frequency.setValueAtTime(opening ? 340 : 520, now);
      bp.frequency.exponentialRampToValueAtTime(opening ? 720 : 260, now + 0.75);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.1, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.bus('sfx')!);
      src.start(now);
      src.stop(now + 0.9);
    } catch {
      /* ignore */
    }
  }

  /** صوت المكالمة: ملف WAV حقيقي عبر مرشّح هاتف (نحيف، قريب، منخفض تحت الجو). */
  async playVoice(name: string): Promise<boolean> {
    try {
      if (!this.ctx) return false;
      let buf = this.voiceBuffers.get(name);
      if (!buf) {
        const res = await fetch(`/audio/voice/${name}.wav`);
        if (!res.ok) return false;
        const data = await res.arrayBuffer();
        buf = await this.ctx.decodeAudioData(data);
        this.voiceBuffers.set(name, buf);
      }
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 330;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3100;
      const peak = ctx.createBiquadFilter();
      peak.type = 'peaking';
      peak.frequency.value = 1200;
      peak.gain.value = 4;
      peak.Q.value = 1.1;
      const g = ctx.createGain();
      g.gain.value = 0.62;
      src.connect(hp);
      hp.connect(lp);
      lp.connect(peak);
      peak.connect(g);
      g.connect(this.bus('sfx')!);
      src.start();
      this.lastVoice = name;
      this.lastVoiceDuration = buf.duration;
      return true;
    } catch {
      return false;
    }
  }

  /** لكل غرفة جوّها: القبو أجفّ وأعمق، والغرفة 404 أسوأ من البيت. */
  setRoom(room: string): void {
    if (this.room === room) return;
    this.room = room;
    try {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const profile: Record<string, { rain: number; drone: number }> = {
        living: { rain: 0.2, drone: 0.032 },
        corridor: { rain: 0.12, drone: 0.03 },
        kitchen: { rain: 0.15, drone: 0.028 },
        bedroom: { rain: 0.13, drone: 0.026 },
        basement: { rain: 0.03, drone: 0.05 },
        room404: { rain: 0.02, drone: 0.06 },
      };
      const target = profile[room] ?? { rain: 0.12, drone: 0.03 };
      if (this.rainGain) this.rainGain.gain.linearRampToValueAtTime(target.rain, now + 1.6);
      if (this.drone) this.drone.gain.gain.linearRampToValueAtTime(target.drone, now + 2.4);
    } catch {
      /* ignore */
    }
  }

  /** حالة قابلة للفحص الآلي فقط. */
  state() {
    return {
      ready: this.ready,
      muted: this.muted,
      room: this.room,
      lastVoice: this.lastVoice,
      lastVoiceDuration: this.lastVoiceDuration,
      cachedVoices: [...this.voiceBuffers.keys()],
    };
  }

  /** طبقة جو منخفضة مستمرة: درون بطيء + تنفّس غرفة. */
  startDrone(): void {
    try {
      if (!this.ctx || this.drone) return;
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 46;
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = 69;
      const g = ctx.createGain();
      g.gain.value = 0.035;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.07;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.014;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      osc.connect(g);
      osc2.connect(g);
      g.connect(this.ambientGain!);
      osc.start();
      osc2.start();
      lfo.start();
      this.drone = { osc, gain: g };
    } catch {
      /* ignore */
    }
  }

  /** طقطقة خشب متفرقة — بلا إيقاع ثابت، كي لا تصير موسيقى. */
  startCreaks(): void {
    if (this.creakTimer !== null) return;
    const tick = () => {
      const delay = 9000 + Math.random() * 16000;
      this.creakTimer = window.setTimeout(() => {
        if (!this.muted) this.creak(Math.random() > 0.4);
        tick();
      }, delay);
    };
    tick();
  }

  /** نغمة صدمة قصيرة عند حدث: حل لغز، فتح باب ثقيل، نهاية. */
  stinger(kind: 'solve' | 'open' | 'ending' = 'solve'): void {
    try {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const base = kind === 'ending' ? 38 : kind === 'open' ? 58 : 74;
      const freqs = kind === 'solve' ? [base, base * 1.5, base * 2.02] : [base, base * 1.06, base * 0.5];
      freqs.forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = kind === 'solve' ? 'triangle' : 'sawtooth';
        o.frequency.value = f;
        const g = ctx.createGain();
        const dur = kind === 'ending' ? 3.4 : 1.2;
        g.gain.setValueAtTime(0, now + i * 0.02);
        g.gain.linearRampToValueAtTime(kind === 'ending' ? 0.05 : 0.028, now + 0.06 + i * 0.02);
        g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        o.connect(lp);
        lp.connect(g);
        g.connect(this.bus('sfx')!);
        o.start(now + i * 0.02);
        o.stop(now + dur + 0.05);
      });
    } catch {
      /* ignore */
    }
  }

  /** نفَس منخفض ومتحرّك مكانياً عند ظهور الظل، مع مهلة تمنع تكراره بسرعة. */
  presenceCue(pan = 0): void {
    try {
      const ctx = this.ctx;
      if (!ctx || ctx.currentTime - this.lastPresenceCueAt < 5.5) return;
      this.lastPresenceCueAt = ctx.currentTime;
      const now = ctx.currentTime;
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);
      panner.connect(this.bus('sfx')!);

      const breath = ctx.createBufferSource();
      breath.buffer = this.noiseBuffer!;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.8;
      filter.frequency.setValueAtTime(1500, now);
      filter.frequency.exponentialRampToValueAtTime(170, now + 1.35);
      const breathGain = ctx.createGain();
      breathGain.gain.setValueAtTime(0.0001, now);
      breathGain.gain.linearRampToValueAtTime(0.12, now + 0.22);
      breathGain.gain.setValueAtTime(0.07, now + 0.55);
      breathGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.15);
      breath.connect(filter);
      filter.connect(breathGain);
      breathGain.connect(panner);
      breath.start(now);
      breath.stop(now + 2.2);

      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(52, now);
      sub.frequency.exponentialRampToValueAtTime(31, now + 1.1);
      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.0001, now);
      subGain.gain.linearRampToValueAtTime(0.045, now + 0.18);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
      sub.connect(subGain);
      subGain.connect(panner);
      sub.start(now);
      sub.stop(now + 2);
    } catch {
      /* الصوت الإضافي لا يوقف اللعب إن تعذّر إنشاؤه */
    }
  }

  footstep(running = false): void {
    try {
      if (!this.ctx || !this.noiseBuffer) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = (running ? 620 : 460) * (0.85 + Math.random() * 0.3);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(running ? 0.1 : 0.06, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
      src.connect(lp);
      lp.connect(g);
      g.connect(this.bus('sfx')!);
      src.start(now, Math.random() * 1.2, 0.2);
    } catch {
      /* ignore */
    }
  }

  thunder(): void {
    try {
      if (!this.ctx || !this.noiseBuffer) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, now);
      lp.frequency.exponentialRampToValueAtTime(90, now + 1.8);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
      src.connect(lp);
      lp.connect(g);
      g.connect(this.bus('ambient')!);
      src.start(now);
      src.stop(now + 2.2);
    } catch {
      /* ignore */
    }
  }

  click(): void {
    try {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
      g.gain.setValueAtTime(0.05, now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.09);
      osc.connect(g);
      g.connect(this.bus('sfx')!);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      /* ignore */
    }
  }
}

export const audio = new AudioEngine();
