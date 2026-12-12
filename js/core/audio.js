window.HokmAudio = (function () {
  let ctx = null;
  let musicMasterGain = null;
  let eqLowFilter = null;
  let eqHighFilter = null;
  let delayNode = null;
  let delayWetGain = null;
  let analyser = null;
  let freqData = null;
  let sfxGain = null;

  let synthTimer = null;
  let stepIndex = 0;
  let inTable = false;
  let playing = false;

  /* Custom MP3 Player */
  let customAudioEl = null;
  let customSourceNode = null;
  let customObjectUrl = null;
  let customTrackName = '';

  /* Studio Controls */
  let eqPreset = 'balanced'; // 'balanced' | 'warm' | 'lounge'
  let playbackMode = 'repeat_all'; // 'repeat_all' | 'repeat_one' | 'shuffle'

  function getStateSafe() {
    return window.HokmState && typeof window.HokmState.get === 'function'
      ? window.HokmState.get()
      : { settings: { sfx: true, music: false, vibration: true }, music: { enabled: false, trackId: 'default', volume: 60 } };
  }

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    ctx = new AudioCtx();

    /* Music Bus: sources -> musicMasterGain -> EQ Low -> EQ High -> Analyser -> Destination */
    musicMasterGain = ctx.createGain();
    musicMasterGain.gain.value = 0.35;

    eqLowFilter = ctx.createBiquadFilter();
    eqLowFilter.type = 'lowshelf';
    eqLowFilter.frequency.value = 150;
    eqLowFilter.gain.value = 0;

    eqHighFilter = ctx.createBiquadFilter();
    eqHighFilter.type = 'highshelf';
    eqHighFilter.frequency.value = 3200;
    eqHighFilter.gain.value = 0;

    analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.78;
    freqData = new Uint8Array(analyser.frequencyBinCount);

    /* Subtle Hall Echo Bus for Plucked Melody */
    delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.value = 0.27;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.24;
    const delayTone = ctx.createBiquadFilter();
    delayTone.type = 'lowpass';
    delayTone.frequency.value = 2100;
    delayWetGain = ctx.createGain();
    delayWetGain.gain.value = 0.22;

    delayNode.connect(delayTone);
    delayTone.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayTone.connect(delayWetGain);
    delayWetGain.connect(musicMasterGain);

    musicMasterGain.connect(eqLowFilter);
    eqLowFilter.connect(eqHighFilter);
    eqHighFilter.connect(analyser);
    analyser.connect(ctx.destination);

    /* Crisp Separate SFX Bus */
    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.55;
    sfxGain.connect(ctx.destination);

    applyEqNodeValues();
    applyVolume();
    return ctx;
  }

  function unlock() {
    const c = ensureContext();
    if (c && c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    const st = getStateSafe();
    if (st.settings.music && st.music && st.music.enabled && !playing) {
      startMusic();
    }
  }

  function applyEqNodeValues() {
    if (!eqLowFilter || !eqHighFilter || !ctx) return;
    const now = ctx.currentTime;
    if (eqPreset === 'warm') {
      eqLowFilter.gain.setTargetAtTime(6.5, now, 0.08);
      eqHighFilter.gain.setTargetAtTime(-1.5, now, 0.08);
    } else if (eqPreset === 'lounge') {
      eqLowFilter.gain.setTargetAtTime(2.0, now, 0.08);
      eqHighFilter.gain.setTargetAtTime(-5.5, now, 0.08);
    } else {
      eqLowFilter.gain.setTargetAtTime(0, now, 0.08);
      eqHighFilter.gain.setTargetAtTime(0, now, 0.08);
    }
  }

  function setEqPreset(preset) {
    if (!['balanced', 'warm', 'lounge'].includes(preset)) return eqPreset;
    eqPreset = preset;
    applyEqNodeValues();
    return eqPreset;
  }

  function getEqPreset() {
    return eqPreset;
  }

  function setPlaybackMode(mode) {
    if (!['repeat_all', 'repeat_one', 'shuffle'].includes(mode)) return playbackMode;
    playbackMode = mode;
    if (customAudioEl) {
      customAudioEl.loop = playbackMode === 'repeat_one';
    }
    return playbackMode;
  }

  function getPlaybackMode() {
    return playbackMode;
  }

  function applyVolume() {
    const st = getStateSafe();
    const volPct = st.music && st.music.volume !== undefined ? Number(st.music.volume) : 60;
    const duckMult = inTable ? 0.62 : 1.0;
    const targetGain = Math.max(0, Math.min(1, volPct / 100)) * 0.52 * duckMult;

    if (musicMasterGain && ctx) {
      musicMasterGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.07);
    }
    if (customAudioEl && !customSourceNode) {
      customAudioEl.volume = Math.max(0, Math.min(1, (volPct / 100) * duckMult));
    }
  }

  function setInTable(flag) {
    inTable = Boolean(flag);
    applyVolume();
  }

  function vibrate(pattern) {
    const st = getStateSafe();
    if (!st.settings || st.settings.vibration === false) return;
    if (navigator && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern || 18);
      } catch (_) {}
    }
  }

  /* ==========================================================
     4-LAYER STUDIO SYNTHESIS ENGINE (PERSIAN / LOUNGE / BRASS)
  ========================================================== */
  function getTrackConfig(trackId) {
    const tracks = (window.HokmCatalog && window.HokmCatalog.MUSIC_TRACKS) || [];
    const found = tracks.find((t) => t.id === trackId) || tracks[0] || {
      id: 'default',
      bpm: 84,
      wave: 'triangle',
      scale: [261.63, 293.66, 311.13, 392.0, 415.3, 523.25]
    };

    const id = String(found.id || 'default');
    let style = 'santoor';
    let pattern = [0, 2, 3, 5, 3, 2, 4, 3, 2, 1, 2, 0, -1, 3, 4, 2];
    let chordRoots = [0, 3, 4, 2];

    if (id.includes('trumpet')) {
      style = 'brass';
      pattern = [0, -1, 2, 3, 5, -1, 4, 3, 2, 3, 4, -1, 5, 4, 3, 2];
      chordRoots = [0, 2, 3, 1];
    } else if (id.includes('yalda') || id.includes('night') || id.includes('tar') || id.includes('shab')) {
      style = 'tar';
      pattern = [0, 3, 2, 4, 5, 4, 3, 2, 1, 3, 2, 0, 2, 4, 3, 1];
      chordRoots = [0, 1, 3, 2];
    } else if (id.includes('piano') || id.includes('relax') || id.includes('lounge') || id.includes('cafe')) {
      style = 'lounge';
      pattern = [0, 2, 4, 5, -1, 4, 2, 3, 1, 3, 5, 4, -1, 3, 2, 1];
      chordRoots = [0, 2, 4, 3];
    }

    return {
      raw: found,
      bpm: Number(found.bpm) || 88,
      scale: Array.isArray(found.scale) && found.scale.length >= 4 ? found.scale : [261.63, 293.66, 311.13, 392.0, 415.3, 523.25],
      style,
      pattern,
      chordRoots
    };
  }

  function playLeadNote(c, freq, startTime, duration, style) {
    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const filter = c.createBiquadFilter();
    const env = c.createGain();

    if (style === 'brass') {
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 1.003, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, startTime);
      filter.frequency.exponentialRampToValueAtTime(2100, startTime + 0.06);
      filter.frequency.exponentialRampToValueAtTime(900, startTime + duration);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.11, startTime + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    } else if (style === 'lounge') {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1900, startTime);
      filter.frequency.exponentialRampToValueAtTime(550, startTime + duration);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.14, startTime + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    } else {
      /* Santoor / Tar shimmering metallic-wood pluck */
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2.002, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(style === 'tar' ? 2400 : 3200, startTime);
      filter.frequency.exponentialRampToValueAtTime(620, startTime + duration);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.15, startTime + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    }

    const osc2Gain = c.createGain();
    osc2Gain.gain.value = style === 'brass' ? 0.5 : 0.24;

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(musicMasterGain);
    if (delayNode) env.connect(delayNode);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }

  function playWarmPadChord(c, freqs, startTime, duration) {
    freqs.forEach((f) => {
      const osc = c.createOscillator();
      const filt = c.createBiquadFilter();
      const env = c.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.5, startTime);

      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(780, startTime);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.042, startTime + 0.35);
      env.gain.setTargetAtTime(0.0001, startTime + duration * 0.72, 0.28);

      osc.connect(filt);
      filt.connect(env);
      env.connect(musicMasterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.4);
    });
  }

  function playBassPulse(c, freq, startTime, duration) {
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.25, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.16, startTime + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(musicMasterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  function playSoftPerc(c, kind, startTime) {
    if (kind === 'tom') {
      /* Warm Tombak "Tom" */
      const osc = c.createOscillator();
      const env = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(128, startTime);
      osc.frequency.exponentialRampToValueAtTime(58, startTime + 0.14);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.14, startTime + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.17);

      osc.connect(env);
      env.connect(musicMasterGain);
      osc.start(startTime);
      osc.stop(startTime + 0.19);
    } else {
      /* Crisp Tombak "Bak" / Daf rim */
      const len = Math.floor(c.sampleRate * 0.045);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.26));
      }
      const src = c.createBufferSource();
      src.buffer = buf;

      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1750, startTime);
      bp.Q.value = 2.4;

      const env = c.createGain();
      env.gain.setValueAtTime(0.065, startTime);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.05);

      src.connect(bp);
      bp.connect(env);
      env.connect(musicMasterGain);
      src.start(startTime);
    }
  }

  function stopSynthOnly() {
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
  }

  function startSynthLoop(trackId) {
    stopSynthOnly();
    const c = ensureContext();
    if (!c) return;

    const cfg = getTrackConfig(trackId);
    const stepMs = Math.max(210, Math.round((60 / cfg.bpm) * 500)); // eighth-note pulse
    stepIndex = 0;

    function tick() {
      if (!playing || !ctx) return;
      const now = ctx.currentTime + 0.02;
      const s = stepIndex;
      const scale = cfg.scale;
      const patIdx = cfg.pattern[s % cfg.pattern.length];

      /* Layer 1: Plucked / Brass Melody */
      if (patIdx >= 0) {
        const octaveBump = s % 32 >= 16 && patIdx % 2 === 1 ? 1.0 : 1.0;
        const noteFreq = scale[patIdx % scale.length] * octaveBump;
        playLeadNote(ctx, noteFreq, now, (stepMs / 1000) * 1.85, cfg.style);
      }

      /* Layer 2: Warm Chord Pad every 8 steps */
      if (s % 8 === 0) {
        const barIdx = Math.floor(s / 8) % cfg.chordRoots.length;
        const rootI = cfg.chordRoots[barIdx] % scale.length;
        const thirdI = (rootI + 2) % scale.length;
        const fifthI = (rootI + 4) % scale.length;
        playWarmPadChord(ctx, [scale[rootI], scale[thirdI], scale[fifthI]], now, (stepMs / 1000) * 7.8);
      }

      /* Layer 3: Grounding Bass every 4 steps */
      if (s % 4 === 0) {
        const barIdx = Math.floor(s / 8) % cfg.chordRoots.length;
        const bassNote = scale[cfg.chordRoots[barIdx] % scale.length];
        playBassPulse(ctx, bassNote, now, (stepMs / 1000) * 3.2);
      }

      /* Layer 4: Subtle Persian Percussion Groove */
      const grooveStep = s % 8;
      if (grooveStep === 0 || grooveStep === 5) {
        playSoftPerc(ctx, 'tom', now);
      } else if (grooveStep === 2 || grooveStep === 6) {
        playSoftPerc(ctx, 'bak', now);
      }

      stepIndex = (stepIndex + 1) % 64;
    }

    tick();
    synthTimer = setInterval(tick, stepMs);
  }

  /* ==========================================================
     CUSTOM MP3 AUDIO ELEMENT MANAGEMENT
  ========================================================== */
  function ensureCustomAudioEl() {
    if (customAudioEl) return customAudioEl;
    customAudioEl = new Audio();
    customAudioEl.crossOrigin = 'anonymous';
    customAudioEl.preload = 'auto';
    customAudioEl.loop = playbackMode === 'repeat_one';

    customAudioEl.addEventListener('ended', () => {
      if (playbackMode === 'repeat_one') {
        customAudioEl.currentTime = 0;
        customAudioEl.play().catch(() => {});
      } else {
        nextTrack();
      }
    });

    const c = ensureContext();
    if (c && !customSourceNode) {
      try {
        customSourceNode = c.createMediaElementSource(customAudioEl);
        customSourceNode.connect(musicMasterGain);
      } catch (_) {}
    }

    return customAudioEl;
  }

  function loadCustomFile(file) {
    if (!file) return false;
    const c = ensureContext();
    if (c && c.state === 'suspended') c.resume().catch(() => {});

    const el = ensureCustomAudioEl();
    if (customObjectUrl) {
      try {
        URL.revokeObjectURL(customObjectUrl);
      } catch (_) {}
    }

    customObjectUrl = URL.createObjectURL(file);
    customTrackName = String(file.name || 'آهنگ شخصی').replace(/\.[^.]+$/, '');
    el.src = customObjectUrl;
    el.currentTime = 0;

    const st = getStateSafe();
    if (st.music) {
      st.music.trackId = 'custom';
      st.music.enabled = true;
    }
    if (window.HokmState && typeof window.HokmState.setSetting === 'function') {
      window.HokmState.setSetting('music', true);
    }

    stopSynthOnly();
    playing = true;
    applyVolume();
    el.play().catch(() => {});
    return true;
  }

  function getCustomTrackInfo() {
    if (!customAudioEl || !customObjectUrl) {
      return { loaded: false, name: '', currentTime: 0, duration: 0, pct: 0 };
    }
    const dur = Number.isFinite(customAudioEl.duration) && customAudioEl.duration > 0 ? customAudioEl.duration : 0;
    const cur = Number.isFinite(customAudioEl.currentTime) ? customAudioEl.currentTime : 0;
    const pct = dur > 0 ? Math.min(100, Math.round((cur / dur) * 100)) : 0;
    return {
      loaded: true,
      name: customTrackName || 'آهنگ شخصی',
      currentTime: cur,
      duration: dur,
      pct
    };
  }

  function seekCustom(pct) {
    if (!customAudioEl || !Number.isFinite(customAudioEl.duration) || customAudioEl.duration <= 0) return;
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    customAudioEl.currentTime = (clamped / 100) * customAudioEl.duration;
  }

  /* ==========================================================
     MASTER TRANSPORT CONTROLS
  ========================================================== */
  function startMusic() {
    const c = ensureContext();
    if (c && c.state === 'suspended') c.resume().catch(() => {});

    const st = getStateSafe();
    const tid = (st.music && st.music.trackId) || 'default';
    playing = true;
    applyVolume();

    if (tid === 'custom' && customAudioEl && customObjectUrl) {
      stopSynthOnly();
      customAudioEl.play().catch(() => {});
    } else {
      if (customAudioEl && !customAudioEl.paused) customAudioEl.pause();
      startSynthLoop(tid === 'custom' ? 'default' : tid);
    }
  }

  function stopMusic() {
    playing = false;
    stopSynthOnly();
    if (customAudioEl && !customAudioEl.paused) {
      customAudioEl.pause();
    }
  }

  function saveTrackId(trackId) {
    const st = getStateSafe();
    if (st.music) {
      st.music.trackId = trackId;
      st.music.enabled = true;
    }
    if (window.HokmState) {
      if (typeof window.HokmState.setSetting === 'function') {
        window.HokmState.setSetting('music', true);
      } else if (typeof window.HokmState.save === 'function') {
        window.HokmState.save();
      }
    }
  }

  function selectTrack(trackId) {
    saveTrackId(trackId);
    stopMusic();
    startMusic();
  }

  function getPlayableTracks() {
    const tracks = (window.HokmCatalog && window.HokmCatalog.MUSIC_TRACKS) || [];
    const vip = window.HokmState && typeof window.HokmState.isVip === 'function' ? window.HokmState.isVip() : false;
    const list = tracks.filter((t) => !t.vip || vip).map((t) => t.id);
    if (customObjectUrl) list.push('custom');
    return list.length > 0 ? list : ['default'];
  }

  function nextTrack() {
    const list = getPlayableTracks();
    const st = getStateSafe();
    const cur = (st.music && st.music.trackId) || 'default';
    let nextId = list[0];

    if (playbackMode === 'shuffle' && list.length > 1) {
      const others = list.filter((id) => id !== cur);
      nextId = others[Math.floor(Math.random() * others.length)] || list[0];
    } else {
      const idx = list.indexOf(cur);
      nextId = list[(idx + 1) % list.length];
    }

    selectTrack(nextId);
    return nextId;
  }

  function prevTrack() {
    const list = getPlayableTracks();
    const st = getStateSafe();
    const cur = (st.music && st.music.trackId) || 'default';
    const idx = list.indexOf(cur);
    const prevId = list[(idx - 1 + list.length) % list.length];
    selectTrack(prevId);
    return prevId;
  }

  function toggleMusic() {
    const st = getStateSafe();
    const nextState = !playing;
    if (st.music) st.music.enabled = nextState;
    if (window.HokmState && typeof window.HokmState.setSetting === 'function') {
      window.HokmState.setSetting('music', nextState);
    }

    if (nextState) {
      startMusic();
    } else {
      stopMusic();
    }
    return nextState;
  }

  function isPlaying() {
    return playing;
  }

  /* ==========================================================
     LIVE SPECTRUM VISUALIZER DATA (0..1 ARRAY)
  ========================================================== */
  function getVisualizerData(barCount) {
    const count = barCount || 20;
    const out = new Array(count).fill(0.08);
    if (!playing || !analyser || !freqData) return out;

    analyser.getByteFrequencyData(freqData);
    const usableBins = Math.min(freqData.length, 44);
    for (let i = 0; i < count; i++) {
      const binIdx = Math.min(usableBins - 1, Math.floor((i / count) * usableBins));
      const raw = freqData[binIdx] / 255;
      out[i] = Math.max(0.1, Math.min(1, raw * 1.25));
    }
    return out;
  }

  /* ==========================================================
     PREMIUM GAMEPLAY SFX (CARD FLICK, HOKM GONG, COINS, WIN)
  ========================================================== */
  function playNoiseBurst(c, duration, filterFreq, gainVal) {
    const len = Math.max(1, Math.floor(c.sampleRate * duration));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    const src = c.createBufferSource();
    src.buffer = buf;

    const filt = c.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = filterFreq;
    filt.Q.value = 1.4;

    const env = c.createGain();
    env.gain.setValueAtTime(gainVal, c.currentTime);
    env.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);

    src.connect(filt);
    filt.connect(env);
    env.connect(sfxGain);
    src.start(c.currentTime);
  }

  function playTone(c, freq, startOffset, duration, type, peakGain, endFreq) {
    const t = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peakGain || 0.2, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(env);
    env.connect(sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function playSfx(name) {
    const st = getStateSafe();
    if (st.settings && st.settings.sfx === false) return;
    const c = ensureContext();
    if (!c) return;

    switch (name) {
      case 'click':
        playTone(c, 580, 0, 0.055, 'triangle', 0.12, 340);
        break;
      case 'deal':
        playNoiseBurst(c, 0.065, 2200, 0.18);
        playTone(c, 320, 0, 0.04, 'sine', 0.06, 210);
        break;
      case 'card':
        playNoiseBurst(c, 0.08, 1650, 0.26);
        playTone(c, 190, 0, 0.07, 'triangle', 0.16, 110);
        vibrate(14);
        break;
      case 'trick':
        playNoiseBurst(c, 0.12, 1200, 0.2);
        playTone(c, 440, 0, 0.11, 'triangle', 0.14, 660);
        playTone(c, 660, 0.08, 0.14, 'sine', 0.14, 880);
        vibrate(20);
        break;
      case 'hokm':
        playTone(c, 261.63, 0, 0.35, 'triangle', 0.2);
        playTone(c, 329.63, 0.06, 0.35, 'triangle', 0.18);
        playTone(c, 392.0, 0.12, 0.42, 'sine', 0.22);
        playTone(c, 523.25, 0.18, 0.5, 'sine', 0.18);
        vibrate([22, 30, 28]);
        break;
      case 'coin':
        playTone(c, 987.77, 0, 0.11, 'sine', 0.2);
        playTone(c, 1318.51, 0.075, 0.22, 'sine', 0.22);
        vibrate(18);
        break;
      case 'win':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          playTone(c, f, idx * 0.09, 0.34, 'triangle', 0.2);
        });
        vibrate([30, 40, 45]);
        break;
      case 'lose':
        playTone(c, 392.0, 0, 0.22, 'triangle', 0.16, 330);
        playTone(c, 311.13, 0.18, 0.32, 'triangle', 0.15, 240);
        break;
      case 'notify':
        playTone(c, 740, 0, 0.1, 'sine', 0.15);
        playTone(c, 987, 0.08, 0.16, 'sine', 0.15);
        break;
      case 'chat':
        playTone(c, 620, 0, 0.07, 'sine', 0.13, 840);
        break;
      default:
        playTone(c, 500, 0, 0.06, 'sine', 0.1);
        break;
    }
  }

  return {
    unlock,
    applyVolume,
    setInTable,
    vibrate,
    startMusic,
    stopMusic,
    selectTrack,
    nextTrack,
    prevTrack,
    loadCustomFile,
    getCustomTrackInfo,
    seekCustom,
    toggleMusic,
    isPlaying,
    setEqPreset,
    getEqPreset,
    setPlaybackMode,
    getPlaybackMode,
    getVisualizerData,
    playSfx
  };
})();
