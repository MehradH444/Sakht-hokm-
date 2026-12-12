window.HokmFX = (function () {
  const STORAGE_KEY = 'hokm_gfx_quality_v1';
  const PRESETS = {
    smooth: { id: 'smooth', label: 'روان', motes: 0, burstScale: 0.35, tapGlint: false, tilt3d: false },
    high: { id: 'high', label: 'بالا', motes: 12, burstScale: 0.75, tapGlint: false, tilt3d: false },
    ultra: { id: 'ultra', label: 'مکس الترا', motes: 22, burstScale: 1.0, tapGlint: true, tilt3d: true }
  };

  let quality = 'ultra';
  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastTs = 0;
  let initialized = false;
  let activeTiltEl = null;

  let ambientMotes = [];
  let particles = [];
  let rings = [];

  function loadQuality() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && PRESETS[saved]) return saved;
    } catch (_) {}
    return 'ultra';
  }

  function saveQuality(q) {
    try {
      localStorage.setItem(STORAGE_KEY, q);
    } catch (_) {}
  }

  function getQuality() {
    return quality;
  }

  function getPreset() {
    return PRESETS[quality] || PRESETS.ultra;
  }

  function seedAmbientMotes() {
    ambientMotes = [];
    const count = getPreset().motes;
    if (!count || !width || !height) return;

    for (let i = 0; i < count; i++) {
      const isEmerald = i % 4 === 0;
      ambientMotes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 2.2 + Math.random() * 3.6,
        vy: -(6 + Math.random() * 11),
        vx: (Math.random() - 0.5) * 5,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 1.0 + Math.random() * 1.4,
        baseAlpha: isEmerald ? 0.24 : 0.3,
        rgb: isEmerald ? '34, 227, 179' : '255, 221, 128'
      });
    }
  }

  function resize() {
    if (!canvas) return;
    const host = document.getElementById('app-shell') || document.body;
    const rect = host.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width));
    height = Math.max(480, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, quality === 'ultra' ? 2 : 1.5);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    seedAmbientMotes();
  }

  function setQuality(nextQ) {
    if (!PRESETS[nextQ]) return quality;
    quality = nextQ;
    saveQuality(quality);
    document.documentElement.setAttribute('data-gfx', quality);
    clearTilt();
    resize();
    ensureLoop();
    return quality;
  }

  function pulseTableImpact() {
    if (quality === 'smooth') return;
    const felt = document.querySelector('.inner-table-felt');
    if (!felt) return;
    felt.classList.remove('table-impact-pulse');
    void felt.offsetWidth;
    felt.classList.add('table-impact-pulse');
  }

  /* ==========================================================
     PARTICLE BURST GENERATORS
  ========================================================== */
  function burst(type, relX, relY) {
    if (!canvas) init();
    const preset = getPreset();
    const scale = preset.burstScale;
    const cx = typeof relX === 'number' ? relX : width * 0.5;
    const cy = typeof relY === 'number' ? relY : height * 0.44;

    if (type === 'gold_coins') {
      const n = Math.max(5, Math.round(20 * scale));
      for (let i = 0; i < n; i++) {
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.55;
        const speed = 150 + Math.random() * 210;
        particles.push({
          kind: 'coin',
          x: cx + (Math.random() - 0.5) * 34,
          y: cy + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          gravity: 540,
          size: 5 + Math.random() * 3.5,
          rot: Math.random() * Math.PI * 2,
          vrot: 6 + Math.random() * 8,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.45,
          color: '#ffd978'
        });
      }
      addSparks(cx, cy, Math.round(12 * scale), ['#fff4c4', '#f5c041', '#22e3b3']);
    } else if (type === 'hokm_wave') {
      rings.push({
        x: cx,
        y: cy,
        r: 16,
        maxR: Math.min(width, height) * 0.42,
        life: 0,
        maxLife: 0.72,
        color: '#ffdd80',
        lineWidth: 3.5
      });
      if (quality === 'ultra') {
        rings.push({
          x: cx,
          y: cy,
          r: 8,
          maxR: Math.min(width, height) * 0.3,
          life: 0,
          maxLife: 0.55,
          color: '#22e3b3',
          lineWidth: 2
        });
      }
      addSparks(cx, cy, Math.round(24 * scale), ['#fff6d6', '#f5c041', '#22e3b3']);
    } else if (type === 'cut_impact') {
      rings.push({
        x: cx,
        y: cy,
        r: 14,
        maxR: Math.min(width, height) * 0.32,
        life: 0,
        maxLife: 0.56,
        color: '#22e3b3',
        lineWidth: 3.8
      });
      rings.push({
        x: cx,
        y: cy,
        r: 8,
        maxR: Math.min(width, height) * 0.22,
        life: 0,
        maxLife: 0.44,
        color: '#ffdd80',
        lineWidth: 2.2
      });
      addSparks(cx, cy, Math.round(22 * scale), ['#22e3b3', '#fff6d6', '#f5c041'], 220);
      pulseTableImpact();
    } else if (type === 'kot_explosion') {
      rings.push({
        x: cx,
        y: cy,
        r: 20,
        maxR: Math.min(width, height) * 0.52,
        life: 0,
        maxLife: 0.85,
        color: '#fde047',
        lineWidth: 4.2
      });
      addSparks(cx, cy, Math.round(34 * scale), ['#fde047', '#fb7185', '#22e3b3', '#fff8d6'], 280);
      pulseTableImpact();
      burst('gold_coins', cx, cy);
      return;
    } else if (type === 'trick_spark') {
      addSparks(cx, cy, Math.round(14 * scale), ['#ffdd80', '#fff4c4', '#38bdf8']);
    } else if (type === 'victory_confetti') {
      const n = Math.max(14, Math.round(52 * scale));
      const palette = ['#ffdd80', '#f5c041', '#22e3b3', '#fb7185', '#c084fc', '#38bdf8'];
      for (let i = 0; i < n; i++) {
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9;
        const speed = 170 + Math.random() * 290;
        particles.push({
          kind: 'confetti',
          x: width * (0.2 + Math.random() * 0.6),
          y: height * 0.34 + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          gravity: 340,
          w: 6 + Math.random() * 5,
          h: 3.5 + Math.random() * 3,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 11,
          life: 0,
          maxLife: 1.45 + Math.random() * 0.8,
          color: palette[i % palette.length]
        });
      }
      rings.push({
        x: width * 0.5,
        y: height * 0.36,
        r: 20,
        maxR: Math.min(width, height) * 0.5,
        life: 0,
        maxLife: 0.85,
        color: '#ffdd80',
        lineWidth: 3
      });
    } else if (type === 'tap_glint') {
      if (!preset.tapGlint) return;
      addSparks(cx, cy, 7, ['#fff6d6', '#ffdd80', '#22e3b3'], 95);
    }

    if (particles.length > 150) {
      particles = particles.slice(particles.length - 150);
    }
    ensureLoop();
  }

  function addSparks(cx, cy, count, colors, maxSpeed) {
    const n = Math.max(4, count);
    const spd = maxSpeed || 180;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.35;
      const v = 45 + Math.random() * spd;
      particles.push({
        kind: 'spark',
        x: cx,
        y: cy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        drag: 0.94,
        size: 2.2 + Math.random() * 2.6,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.32,
        color: colors[i % colors.length]
      });
    }
  }

  /* ==========================================================
     60FPS RENDER LOOP (SOFT CINEMATIC BOKEH + BURSTS)
  ========================================================== */
  function step(ts) {
    if (document.hidden) {
      rafId = null;
      return;
    }

    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;

    ctx.clearRect(0, 0, width, height);

    /* 1. Soft Cinematic Bokeh Light Motes */
    for (let i = 0; i < ambientMotes.length; i++) {
      const m = ambientMotes[i];
      m.phase += m.phaseSpeed * dt;
      m.y += m.vy * dt;
      m.x += (m.vx + Math.sin(m.phase) * 6) * dt;

      if (m.y < -12) {
        m.y = height + 12;
        m.x = Math.random() * width;
      }
      if (m.x < -12) m.x = width + 12;
      if (m.x > width + 12) m.x = -12;

      const alpha = m.baseAlpha * (0.42 + 0.58 * Math.sin(m.phase));
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 2.2);
      g.addColorStop(0, 'rgba(' + m.rgb + ',' + alpha.toFixed(3) + ')');
      g.addColorStop(0.45, 'rgba(' + m.rgb + ',' + (alpha * 0.42).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + m.rgb + ',0)');

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    /* 2. Shockwave Rings */
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.life += dt;
      if (rg.life >= rg.maxLife) {
        rings.splice(i, 1);
        continue;
      }
      const p = rg.life / rg.maxLife;
      const eased = 1 - Math.pow(1 - p, 3);
      const curR = rg.r + (rg.maxR - rg.r) * eased;
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.8;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = Math.max(0.8, rg.lineWidth * (1 - p));
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, curR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    /* 3. Dynamic Particles */
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      const alpha = t < 0.72 ? 1 : (1 - t) / 0.28;

      if (p.kind === 'coin') {
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        const spinW = Math.max(0.22, Math.abs(Math.cos(p.rot)));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.scale(spinW, 1);
        ctx.fillStyle = '#f5c041';
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff8d6';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'confetti') {
        p.vy += p.gravity * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        ctx.restore();
      } else {
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const r = p.size * (1 - t * 0.55);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }
    }

    const needsNext = ambientMotes.length > 0 || particles.length > 0 || rings.length > 0;
    if (needsNext) {
      rafId = requestAnimationFrame(step);
    } else {
      rafId = null;
      lastTs = 0;
    }
  }

  function ensureLoop() {
    if (rafId || document.hidden || !ctx) return;
    if (ambientMotes.length === 0 && particles.length === 0 && rings.length === 0) return;
    lastTs = 0;
    rafId = requestAnimationFrame(step);
  }

  /* ==========================================================
     3D TOUCH-REACTIVE TILT & SPECULAR SHEEN (ULTRA ONLY)
  ========================================================== */
  const TILT_SELECTOR =
    '.quick-play-hero, .vip-royal-card, .market-item, .podium-card.rank-1, .brk-spotlight-card, .profile-hero, .featured-card';

  function applyTilt(el, clientX, clientY) {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
    const rx = (-ny * 4.5).toFixed(2);
    const ry = (nx * 5.2).toFixed(2);
    const gx = Math.round(((nx + 1) * 0.5) * 100);
    const gy = Math.round(((ny + 1) * 0.5) * 100);

    el.style.setProperty('--tilt-rx', rx + 'deg');
    el.style.setProperty('--tilt-ry', ry + 'deg');
    el.style.setProperty('--glare-x', gx + '%');
    el.style.setProperty('--glare-y', gy + '%');
    el.classList.add('fx-tilting');
  }

  function clearTilt() {
    if (!activeTiltEl) return;
    activeTiltEl.classList.remove('fx-tilting');
    activeTiltEl.style.removeProperty('--tilt-rx');
    activeTiltEl.style.removeProperty('--tilt-ry');
    activeTiltEl = null;
  }

  function attachAutoHooks() {
    if (window.HokmAudio && typeof window.HokmAudio.playSfx === 'function' && !window.HokmAudio.__fxWrapped) {
      const origPlaySfx = window.HokmAudio.playSfx;
      window.HokmAudio.playSfx = function (name) {
        const res = origPlaySfx.apply(this, arguments);
        if (name === 'coin') burst('gold_coins', width * 0.5, height * 0.28);
        else if (name === 'hokm') burst('hokm_wave', width * 0.5, height * 0.44);
        else if (name === 'trick') burst('trick_spark', width * 0.5, height * 0.44);
        else if (name === 'win') burst('victory_confetti');
        return res;
      };
      window.HokmAudio.__fxWrapped = true;
    }

    document.addEventListener(
      'pointerdown',
      (e) => {
        const preset = getPreset();
        if (preset.tapGlint && canvas) {
          const cta = e.target && e.target.closest
            ? e.target.closest('.btn-gold, .btn-emerald, .quick-play-hero, .vip-pill-btn')
            : null;
          if (cta) {
            const rect = canvas.getBoundingClientRect();
            burst('tap_glint', e.clientX - rect.left, e.clientY - rect.top);
          }
        }
        if (preset.tilt3d) {
          const card = e.target && e.target.closest ? e.target.closest(TILT_SELECTOR) : null;
          if (card) {
            clearTilt();
            activeTiltEl = card;
            applyTilt(card, e.clientX, e.clientY);
          }
        }
      },
      { passive: true }
    );

    document.addEventListener(
      'pointermove',
      (e) => {
        if (!activeTiltEl || !getPreset().tilt3d) return;
        applyTilt(activeTiltEl, e.clientX, e.clientY);
      },
      { passive: true }
    );

    document.addEventListener('pointerup', clearTilt, { passive: true });
    document.addEventListener('pointercancel', clearTilt, { passive: true });
  }

  function init() {
    if (initialized) return;
    initialized = true;
    quality = loadQuality();
    document.documentElement.setAttribute('data-gfx', quality);

    canvas = document.getElementById('fx-canvas');
    if (!canvas) {
      const shell = document.getElementById('app-shell') || document.body;
      canvas = document.createElement('canvas');
      canvas.id = 'fx-canvas';
      canvas.className = 'fx-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      shell.appendChild(canvas);
    }

    ctx = canvas.getContext('2d');
    resize();
    attachAutoHooks();
    ensureLoop();

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) ensureLoop();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    init,
    burst,
    pulseTableImpact,
    getQuality,
    setQuality,
    PRESETS
  };
})();
