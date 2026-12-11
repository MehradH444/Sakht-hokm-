window.HokmAudio = (function () {
  let ctx = null;
  let masterMusicGain = null;
  let sfxGain = null;
  let seqTimer = null;
  let stepIndex = 0;
  let playing = false;
  let inTableMode = false;
  let unlocked = false;

  let customAudioEl = null;
  let customObjectUrl = null;

  const MELODY_PATTERNS = {
    default:  [0, 2, 3, 5, 3, 2, 1, 2, 0, 3, 4, 3, 2, 1, 0, -1],
    trumpet2: [0, 2, 4, 5, 4, 2, 3, 4, 5, 4, 2, 0, 2, 3, 2, -1],
    trumpet1: [0, 1, 2, 4, 3, 2, 1, 0, 2, 4, 5, 4, 3, 2, 0, -1],
    music2:   [0, 3, 2, 4, 5, 4, 3, 2, 1, 3, 2, 0, 1, 2, 0, -1],
    music1:   [0, 2, 1, 3, 4, 3, 2, 1, 0, 2, 4, 3, 2, 1, 0, -1],
    tar:      [0, 1, 2, 3, 2, 1, 0, 3, 4, 5, 4, 3, 2, 1, 0, 2],
    santoor:  [0, 2, 4, 5, 6, 5, 4, 2, 1, 3, 5, 4, 3, 2, 1, 0],
    piano:    [0, 2, 4, 6, 4, 2, 1, 3, 5, 3, 1, 0, 2, 4, 2, -1],
    guitar:   [0, 1, 2, 4, 2, 1, 0, 2, 3, 5, 3, 2, 1, 2, 0, -1]
  };

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterMusicGain = ctx.createGain();
      sfxGain = ctx.createGain();
      masterMusicGain.connect(ctx.destination);
      sfxGain.connect(ctx.destination);
      applyVolume();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    if (unlocked) {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    unlocked = true;
    ensureContext();
    const st = window.HokmState ? window.HokmState.get() : null;
    if (st && st.settings.music && st.music.enabled && !playing) {
      startMusic();
    }
  }

  function getEffectiveMusicVolume() {
    const st = window.HokmState ? window.HokmState.get() : null;
    if (!st || !st.settings.music || !st.music.enabled) return 0;
    const base = Math.max(0, Math.min(100, Number(st.music.volume) || 0)) / 100;
    const duckFactor = inTableMode ? 0.3 : 1.0;
    return base * duckFactor;
  }

  function applyVolume() {
    const eff = getEffectiveMusicVolume();
    if (masterMusicGain && ctx) {
      masterMusicGain.gain.setTargetAtTime(eff * 0.22, ctx.currentTime, 0.08);
    }
    if (customAudioEl) {
      customAudioEl.volume = Math.max(0, Math.min(1, eff));
    }
    const st = window.HokmState ? window.HokmState.get() : null;
    if (sfxGain && ctx) {
      const sfxOn = !st || st.settings.sfx !== false;
      sfxGain.gain.setTargetAtTime(sfxOn ? 0.38 : 0, ctx.currentTime, 0.03);
    }
  }

  function setInTable(flag) {
    inTableMode = Boolean(flag);
    applyVolume();
  }

  function vibrate(pattern) {
    try {
      const st = window.HokmState ? window.HokmState.get() : null;
      if (st && st.settings.vibration === false) return;
      if (navigator.vibrate) {
        navigator.vibrate(pattern || 14);
      }
    } catch (e) {}
  }

  /* ==================== Synth Music Player ==================== */
  function playMusicStep(track) {
    if (!playing || !ctx || ctx.state !== 'running') return;
    const eff = getEffectiveMusicVolume();
    if (eff <= 0.001) return;

    const pattern = MELODY_PATTERNS[track.id] || MELODY_PATTERNS.default;
    const scale = track.scale || [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const noteIdx = pattern[stepIndex % pattern.length];
    const now = ctx.currentTime;
    const beatSec = 60 / (track.bpm || 86);

    if (noteIdx >= 0) {
      const freq = scale[noteIdx % scale.length];
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = track.wave || 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(
        track.id === 'santoor' ? 2400 : track.id.startsWith('trumpet') ? 1500 : 1200,
        now
      );

      const attack = track.id === 'santoor' || track.id === 'tar' ? 0.012 : 0.04;
      const release = Math.min(0.65, beatSec * 0.9);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.55, now + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, now + release);

      osc.connect(filter);
      filter.connect(env);
      env.connect(masterMusicGain);

      osc.start(now);
      osc.stop(now + release + 0.03);
    }

    if (stepIndex % 4 === 0) {
      const bassFreq = (scale[0] || 261.63) / 2;
      const bassOsc = ctx.createOscillator();
      const bassEnv = ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassEnv.gain.setValueAtTime(0.0001, now);
      bassEnv.gain.linearRampToValueAtTime(0.32, now + 0.06);
      bassEnv.gain.exponentialRampToValueAtTime(0.0001, now + beatSec * 1.9);
      bassOsc.connect(bassEnv);
      bassEnv.connect(masterMusicGain);
      bassOsc.start(now);
      bassOsc.stop(now + beatSec * 2);
    }

    stepIndex += 1;
  }

  function startMusic() {
    const st = window.HokmState ? window.HokmState.get() : null;
    if (!st || !st.settings.music || !st.music.enabled) {
      stopMusic();
      return;
    }

    stopMusic();
    playing = true;

    if (st.music.trackId === 'custom' && customAudioEl) {
      applyVolume();
      customAudioEl.play().catch(() => {});
      return;
    }

    const audioCtx = ensureContext();
    if (!audioCtx) return;
    applyVolume();

    const track =
      (window.HokmCatalog &&
        window.HokmCatalog.MUSIC_TRACKS.find((t) => t.id === st.music.trackId)) ||
      (window.HokmCatalog && window.HokmCatalog.MUSIC_TRACKS[0]) || {
        id: 'default',
        bpm: 84,
        wave: 'triangle',
        scale: [261.63, 293.66, 311.13, 392.0, 415.3, 523.25]
      };

    stepIndex = 0;
    const stepMs = Math.max(180, Math.round((60 / (track.bpm || 84)) * 500));
    playMusicStep(track);
    seqTimer = setInterval(() => playMusicStep(track), stepMs);
  }

  function stopMusic() {
    playing = false;
    if (seqTimer) {
      clearInterval(seqTimer);
      seqTimer = null;
    }
    if (customAudioEl) {
      try {
        customAudioEl.pause();
      } catch (e) {}
    }
  }

  function selectTrack(trackId) {
    if (window.HokmState) {
      window.HokmState.setMusicTrack(trackId);
      if (!window.HokmState.get().settings.music) {
        window.HokmState.setSetting('music', true);
      }
    }
    ensureContext();
    startMusic();
  }

  function loadCustomFile(file) {
    if (!file) return false;
    if (customObjectUrl) {
      URL.revokeObjectURL(customObjectUrl);
      customObjectUrl = null;
    }
    if (!customAudioEl) {
      customAudioEl = new Audio();
      customAudioEl.loop = true;
    }
    customObjectUrl = URL.createObjectURL(file);
    customAudioEl.src = customObjectUrl;
    if (window.HokmState) {
      window.HokmState.setMusicTrack('custom', file.name);
      window.HokmState.setSetting('music', true);
    }
    startMusic();
    return true;
  }

  function toggleMusic() {
    const st = window.HokmState.get();
    const next = !st.settings.music;
    window.HokmState.setSetting('music', next);
    if (next) startMusic();
    else stopMusic();
    return next;
  }

  function isPlaying() {
    return playing;
  }

  /* ==================== Procedural SFX ==================== */
  function tone(freq, endFreq, duration, type, volume, delay) {
    const audioCtx = ensureContext();
    if (!audioCtx || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.3, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, filterFreq, volume) {
    const audioCtx = ensureContext();
    if (!audioCtx || audioCtx.state !== 'running') return;
    const length = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.35));
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq || 1400;
    const gain = audioCtx.createGain();
    gain.gain.value = volume || 0.25;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxGain);
    src.start();
  }

  function playSfx(type) {
    const st = window.HokmState ? window.HokmState.get() : null;
    if (st && st.settings.sfx === false) return;
    ensureContext();
    applyVolume();

    switch (type) {
      case 'click':
        tone(540, 680, 0.055, 'sine', 0.22);
        vibrate(10);
        break;
      case 'deal':
        noiseBurst(0.065, 1900, 0.28);
        tone(340, 220, 0.05, 'triangle', 0.14);
        break;
      case 'card':
        noiseBurst(0.08, 1600, 0.36);
        tone(280, 140, 0.075, 'triangle', 0.25);
        vibrate(14);
        break;
      case 'trick':
        tone(392, 523.25, 0.14, 'triangle', 0.28, 0);
        tone(523.25, 659.25, 0.16, 'sine', 0.25, 0.08);
        vibrate(18);
        break;
      case 'hokm':
        tone(329.63, 329.63, 0.14, 'triangle', 0.3, 0);
        tone(440.0, 440.0, 0.14, 'triangle', 0.3, 0.1);
        tone(587.33, 659.25, 0.28, 'triangle', 0.34, 0.2);
        vibrate([20, 30, 25]);
        break;
      case 'coin':
        tone(987.77, 1318.5, 0.11, 'sine', 0.3, 0);
        tone(1318.5, 1760.0, 0.18, 'sine', 0.28, 0.08);
        vibrate(16);
        break;
      case 'win':
        tone(523.25, 523.25, 0.14, 'triangle', 0.32, 0);
        tone(659.25, 659.25, 0.14, 'triangle', 0.32, 0.12);
        tone(783.99, 783.99, 0.16, 'triangle', 0.34, 0.24);
        tone(1046.5, 1046.5, 0.38, 'triangle', 0.38, 0.38);
        vibrate([30, 40, 30, 40, 60]);
        break;
      case 'lose':
        tone(392.0, 349.23, 0.18, 'sawtooth', 0.18, 0);
        tone(349.23, 293.66, 0.22, 'sawtooth', 0.18, 0.16);
        tone(293.66, 220.0, 0.34, 'triangle', 0.22, 0.34);
        vibrate([45, 50, 45]);
        break;
      case 'chat':
        tone(660, 880, 0.08, 'sine', 0.2, 0);
        break;
      case 'notify':
        tone(740, 920, 0.09, 'sine', 0.24, 0);
        tone(920, 1100, 0.12, 'sine', 0.22, 0.09);
        break;
      default:
        tone(500, 560, 0.05, 'sine', 0.15);
        break;
    }
  }

  document.addEventListener('pointerdown', unlock, { passive: true });
  document.addEventListener('touchstart', unlock, { passive: true });

  return {
    unlock,
    applyVolume,
    setInTable,
    vibrate,
    startMusic,
    stopMusic,
    selectTrack,
    loadCustomFile,
    toggleMusic,
    isPlaying,
    playSfx
  };
})();
