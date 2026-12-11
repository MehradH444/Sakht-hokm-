window.HokmArt = (function () {
  const SUIT_SYMBOLS = {
    spades: '♠',
    hearts: '♥',
    clubs: '♣',
    diamonds: '♦'
  };

  function icon(name) {
    const map = {
      coin: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none"><defs><linearGradient id="icCoinG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff4bf"/><stop offset="45%" stop-color="#f7c43e"/><stop offset="100%" stop-color="#b57409"/></linearGradient></defs><circle cx="12" cy="12" r="10.2" fill="url(#icCoinG)" stroke="#fff3c4" stroke-width="1.4"/><circle cx="12" cy="12" r="6.8" fill="none" stroke="#8a5204" stroke-width="1.2" opacity="0.8"/><path d="M12 7.5v9M9.6 10.2c0-1.1 1.1-1.8 2.4-1.8s2.4.7 2.4 1.7c0 2-4.8 1.3-4.8 3.6 0 1.1 1.1 1.9 2.4 1.9s2.4-.7 2.4-1.8" stroke="#573100" stroke-width="1.55" stroke-linecap="round"/></svg>`,
      diamond: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none"><defs><linearGradient id="icDiaG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="48%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs><path d="M6 3h12l4 6-10 12L2 9l4-6z" fill="url(#icDiaG)" stroke="#e0f2fe" stroke-width="1.35" stroke-linejoin="round"/><path d="M2 9h20M12 21L8.5 9 12 3l3.5 6L12 21z" stroke="#0c4a6e" stroke-width="1.05" opacity="0.7"/></svg>`,
      ticket: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none"><path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v3a2 2 0 000 4v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3a2 2 0 000-4V7z" fill="#a855f7" stroke="#f3e8ff" stroke-width="1.4"/><path d="M10 6v12" stroke="#f3e8ff" stroke-width="1.3" stroke-dasharray="2 2"/></svg>`,
      bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>`,
      mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.8"/><path d="M3.5 7.5l8.5 5.8 8.5-5.8"/></svg>`,
      music: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,

      /* Outline Navigation Icons (Inactive) */
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1v-9.5z"/></svg>`,
      trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4a2 2 0 01-2-2V5h4M18 9h2a2 2 0 002-2V5h-4"/><path d="M6 4h12v6a6 6 0 01-12 0V4z"/><path d="M12 16v4M8 20h8"/></svg>`,
      user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`,
      more: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2.2"/></svg>`,

      /* Duotone Filled Gold Navigation Icons (Active) */
      home_active: `<svg viewBox="0 0 24 24" fill="none"><path d="M3 10.5L12 3l9 7.5V19.8a1.2 1.2 0 01-1.2 1.2h-5.3v-6.2h-5V21H4.2A1.2 1.2 0 013 19.8v-9.3z" fill="rgba(240,185,60,0.3)" stroke="#ffdd80" stroke-width="2" stroke-linejoin="round"/><rect x="9.5" y="14.5" width="5" height="6.5" rx="1" fill="#f0b93c"/></svg>`,
      trophy_active: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 9H4a2 2 0 01-2-2V5h4M18 9h2a2 2 0 002-2V5h-4" stroke="#f0b93c" stroke-width="2" stroke-linecap="round"/><path d="M6 4h12v6a6 6 0 01-12 0V4z" fill="rgba(240,185,60,0.34)" stroke="#ffdd80" stroke-width="2"/><path d="M12 16v4M8 20h8" stroke="#ffdd80" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="9" r="1.8" fill="#fff4c9"/></svg>`,
      user_active: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4.2" fill="rgba(240,185,60,0.38)" stroke="#ffdd80" stroke-width="2"/><path d="M4.2 20c0-3.9 3.5-6.8 7.8-6.8s7.8 2.9 7.8 6.8" fill="rgba(240,185,60,0.28)" stroke="#ffdd80" stroke-width="2" stroke-linecap="round"/></svg>`,
      more_active: `<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="7" height="7" rx="2.2" fill="#f0b93c" stroke="#fff2b2" stroke-width="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="2.2" fill="rgba(240,185,60,0.35)" stroke="#ffdd80" stroke-width="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="2.2" fill="rgba(240,185,60,0.35)" stroke="#ffdd80" stroke-width="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="2.2" fill="#f0b93c" stroke="#fff2b2" stroke-width="1.6"/></svg>`,

      back: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>`,
      crown: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18z"/></svg>`,
      shop: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 01-8 0"/></svg>`,
      wifi: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12.55a11 11 0 0114.08 0M8.53 16.11a6 6 0 016.95 0M12 20h.01"/></svg>`,
      search: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>`
    };
    return map[name] || '';
  }

  function getAvatarArtSvg(avatarId) {
    const item = window.HokmCatalog.findById('avatar', avatarId) || window.HokmCatalog.AVATARS[0];
    const [c1, c2, c3] = item.palette || ['#1d4e89', '#0d253f', '#f0b93c'];
    const uid = 'av_' + item.id + '_' + Math.floor(Math.random() * 9999);

    let centerGlyph = '';
    switch (item.id) {
      case 'av_yalda_leopard':
        centerGlyph = `
          <circle cx="50" cy="54" r="24" fill="#f59e0b"/>
          <polygon points="30,36 39,24 44,37" fill="#d97706"/>
          <polygon points="70,36 61,24 56,37" fill="#d97706"/>
          <circle cx="41" cy="50" r="3.2" fill="#1c1917"/>
          <circle cx="59" cy="50" r="3.2" fill="#1c1917"/>
          <polygon points="50,55 45,61 55,61" fill="#7f1d1d"/>
          <circle cx="35" cy="44" r="2" fill="#78350f"/>
          <circle cx="65" cy="44" r="2" fill="#78350f"/>
          <path d="M44 65 Q50 70 56 65" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>`;
        break;
      case 'av_yalda_storyteller':
        centerGlyph = `
          <circle cx="50" cy="44" r="16" fill="#fde68a"/>
          <path d="M26 84 C26 65 74 65 74 84 Z" fill="#6b21a8"/>
          <path d="M35 34 Q50 20 65 34 L62 40 Q50 32 38 40 Z" fill="#f59e0b"/>
          <rect x="34" y="64" width="32" height="16" rx="3" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
          <line x1="50" y1="64" x2="50" y2="80" stroke="#d97706" stroke-width="1.8"/>`;
        break;
      case 'av_khorram_shah':
        centerGlyph = `
          <path d="M26 86 C26 66 74 66 74 86 Z" fill="#b45309"/>
          <circle cx="50" cy="50" r="16" fill="#fef3c7"/>
          <path d="M31 37 L28 21 L41 30 L50 15 L59 30 L72 21 L69 37 Z" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>
          <path d="M39 58 Q50 70 61 58" fill="#451a03"/>`;
        break;
      case 'av_lenj_captain':
        centerGlyph = `
          <path d="M26 86 C26 66 74 66 74 86 Z" fill="#0369a1"/>
          <circle cx="50" cy="48" r="15" fill="#fed7aa"/>
          <path d="M32 38 Q50 28 68 38 L70 43 L30 43 Z" fill="#f8fafc" stroke="#0c4a6e" stroke-width="2"/>
          <path d="M50 64 L50 82 M42 75 Q50 82 58 75" stroke="#fde047" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
        break;
      case 'av_simorgh':
        centerGlyph = `
          <path d="M18 56 Q34 28 50 42 Q66 28 82 56 Q68 62 50 76 Q32 62 18 56 Z" fill="#fb923c" stroke="#fde047" stroke-width="2"/>
          <circle cx="50" cy="40" r="10" fill="#fde047"/>
          <polygon points="50,44 46,52 54,52" fill="#9a3412"/>
          <circle cx="46" cy="38" r="2" fill="#1c1917"/>
          <circle cx="54" cy="38" r="2" fill="#1c1917"/>`;
        break;
      case 'av_dervish':
        centerGlyph = `
          <path d="M62 24 A24 24 0 1 0 62 76 A19 19 0 1 1 62 24 Z" fill="#fde68a"/>
          <circle cx="64" cy="42" r="3" fill="#fff"/>
          <circle cx="72" cy="54" r="2" fill="#5eead4"/>
          <circle cx="58" cy="58" r="2.2" fill="#fff"/>`;
        break;
      case 'av_ruby_queen':
        centerGlyph = `
          <polygon points="50,18 76,44 50,82 24,44" fill="#fb7185" stroke="#ffe4e6" stroke-width="2.5"/>
          <polygon points="50,26 66,44 50,70 34,44" fill="#be123c"/>
          <polygon points="50,18 62,44 50,48 38,44" fill="#fda4af" opacity="0.7"/>`;
        break;
      default:
        centerGlyph = `
          <path d="M50 22 C40 36 28 45 28 56 C28 65 36 70 44 68 C47 67 48.5 65 50 63 C51.5 65 53 67 56 68 C64 70 72 65 72 56 C72 45 60 36 50 22 Z" fill="${c3}"/>
          <path d="M47 62 L42 78 L58 78 L53 62 Z" fill="${c3}"/>`;
        break;
    }

    return `
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <defs>
          <radialGradient id="${uid}" cx="35%" cy="25%" r="75%">
            <stop offset="0%" stop-color="${c1}"/>
            <stop offset="100%" stop-color="${c2}"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#${uid})"/>
        <circle cx="50" cy="50" r="45" fill="none" stroke="${c3}" stroke-width="1.5" opacity="0.35"/>
        ${centerGlyph}
      </svg>`;
  }

  function getFrameSvg(frameId) {
    switch (frameId) {
      case 'fr_lantern':
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="53" fill="none" stroke="#f59e0b" stroke-width="4.5"/>
            <circle cx="60" cy="60" r="48" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-dasharray="6 4"/>
            <circle cx="60" cy="8" r="6" fill="#ef4444" stroke="#fde047" stroke-width="2"/>
            <circle cx="14" cy="60" r="5" fill="#fbbf24"/>
            <circle cx="106" cy="60" r="5" fill="#fbbf24"/>
            <path d="M48 111 L60 104 L72 111 L60 118 Z" fill="#f59e0b"/>
          </svg>`;
      case 'fr_narcissus':
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="53" fill="none" stroke="#2dd4bf" stroke-width="4"/>
            <circle cx="60" cy="60" r="48" fill="none" stroke="#fef08a" stroke-width="1.6"/>
            <g fill="#ffffff" stroke="#eab308" stroke-width="1.4">
              <circle cx="60" cy="8" r="6"/>
              <circle cx="104" cy="35" r="5"/>
              <circle cx="16" cy="35" r="5"/>
              <circle cx="60" cy="112" r="5.5"/>
            </g>
            <circle cx="60" cy="8" r="2.5" fill="#eab308"/>
            <circle cx="60" cy="112" r="2.5" fill="#eab308"/>
          </svg>`;
      case 'fr_persepolis':
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="54" fill="none" stroke="#fbbf24" stroke-width="5"/>
            <circle cx="60" cy="60" r="47" fill="none" stroke="#92400e" stroke-width="2"/>
            <path d="M42 10 L50 3 L60 9 L70 3 L78 10 L72 16 L48 16 Z" fill="#fde047" stroke="#78350f" stroke-width="1.5"/>
            <rect x="48" y="106" width="24" height="8" rx="3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/>
            <circle cx="8" cy="60" r="4.5" fill="#fde047"/>
            <circle cx="112" cy="60" r="4.5" fill="#fde047"/>
          </svg>`;
      case 'fr_elamite':
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="53" fill="none" stroke="#38bdf8" stroke-width="4.5"/>
            <circle cx="60" cy="60" r="47" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="10 5"/>
            <polygon points="60,3 66,13 54,13" fill="#38bdf8"/>
            <polygon points="60,117 66,107 54,107" fill="#38bdf8"/>
          </svg>`;
      case 'fr_turquoise':
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="53" fill="none" stroke="#06b6d4" stroke-width="5"/>
            <circle cx="60" cy="60" r="47" fill="none" stroke="#e2e8f0" stroke-width="1.8"/>
            <polygon points="60,2 67,10 60,18 53,10" fill="#67e8f9" stroke="#fff" stroke-width="1.2"/>
            <polygon points="60,102 67,110 60,118 53,110" fill="#67e8f9" stroke="#fff" stroke-width="1.2"/>
            <polygon points="2,60 10,67 18,60 10,53" fill="#67e8f9"/>
            <polygon points="102,60 110,67 118,60 110,53" fill="#67e8f9"/>
          </svg>`;
      default:
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="53" fill="none" stroke="#f0b93c" stroke-width="3" opacity="0.8"/>
          </svg>`;
    }
  }

  function renderAvatar(avatarId, frameId, sizeClass, opts) {
    const o = opts || {};
    const onlineHtml = o.online ? `<span class="avatar-online-dot"></span>` : '';
    const rankHtml = o.level ? `<span class="avatar-rank-pill">${window.HokmI18n.toDigits(o.level)}</span>` : '';
    return `
      <div class="avatar-box ${sizeClass || 'avatar-md'}">
        <div class="avatar-inner">${getAvatarArtSvg(avatarId)}</div>
        <div class="avatar-frame-overlay">${getFrameSvg(frameId)}</div>
        ${onlineHtml}
        ${rankHtml}
      </div>`;
  }

  function renderAvatarWithXpRing(avatarId, frameId, xpPct, level, opts) {
    const o = opts || {};
    const pct = Math.max(4, Math.min(100, Number(xpPct) || 0));
    const r = 23.5;
    const circumference = 2 * Math.PI * r;
    const offset = (circumference * (1 - pct / 100)).toFixed(2);
    const gid = 'xpRingGrad_' + Math.floor(Math.random() * 9999);

    return `
      <div class="header-avatar-xp">
        <svg class="xp-ring-svg" viewBox="0 0 52 52" aria-hidden="true">
          <defs>
            <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#22e3b3"/>
              <stop offset="55%" stop-color="#ffdd80"/>
              <stop offset="100%" stop-color="#f0b93c"/>
            </linearGradient>
          </defs>
          <circle class="xp-ring-track" cx="26" cy="26" r="${r}"/>
          <circle class="xp-ring-fill" cx="26" cy="26" r="${r}" stroke="url(#${gid})" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset}"/>
        </svg>
        ${renderAvatar(avatarId, frameId, 'avatar-sm', { online: o.online })}
        <span class="header-xp-lvl-badge">${window.HokmI18n.toDigits(level)}</span>
      </div>`;
  }

  function renderCardBack(cardBackId) {
    switch (cardBackId) {
      case 'cb_yalda_pomegranate':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#5c0b1e"/>
            <rect x="4" y="4" width="62" height="92" rx="4" fill="none" stroke="#fbbf24" stroke-width="1.6"/>
            <circle cx="35" cy="50" r="18" fill="#991b1b" stroke="#fde047" stroke-width="1.6"/>
            <path d="M29 31 L35 24 L41 31" fill="#fbbf24"/>
            <circle cx="30" cy="48" r="3" fill="#fda4af"/>
            <circle cx="40" cy="48" r="3" fill="#fda4af"/>
            <circle cx="35" cy="56" r="3.2" fill="#fda4af"/>
            <circle cx="35" cy="43" r="2.6" fill="#fecdd3"/>
          </svg>`;
      case 'cb_shabcheragh':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#1e1038"/>
            <rect x="4" y="4" width="62" height="92" rx="4" fill="none" stroke="#c084fc" stroke-width="1.5"/>
            <polygon points="35,20 55,50 35,80 15,50" fill="#4c1d95" stroke="#fde047" stroke-width="1.8"/>
            <polygon points="35,34 45,50 35,66 25,50" fill="#e9d5ff"/>
            <circle cx="35" cy="50" r="4" fill="#fbbf24"/>
          </svg>`;
      case 'cb_carpet':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#7c1d24"/>
            <rect x="4" y="4" width="62" height="92" rx="4" fill="none" stroke="#f5d08a" stroke-width="2"/>
            <rect x="9" y="9" width="52" height="82" rx="3" fill="#0f2942" stroke="#f59e0b" stroke-width="1.2"/>
            <polygon points="35,22 50,50 35,78 20,50" fill="#991b1b" stroke="#fde68a" stroke-width="1.4"/>
            <circle cx="35" cy="50" r="7" fill="#fbbf24"/>
          </svg>`;
      case 'cb_eslimi':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#0b3b49"/>
            <rect x="4" y="4" width="62" height="92" rx="4" fill="none" stroke="#5eead4" stroke-width="1.6"/>
            <circle cx="35" cy="50" r="20" fill="none" stroke="#2dd4bf" stroke-width="1.5"/>
            <polygon points="35,24 43,42 61,50 43,58 35,76 27,58 9,50 27,42" fill="#14b8a6" stroke="#fef08a" stroke-width="1.2"/>
            <circle cx="35" cy="50" r="5" fill="#fef08a"/>
          </svg>`;
      default:
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#0c223b"/>
            <rect x="4" y="4" width="62" height="92" rx="4" fill="none" stroke="#f0b93c" stroke-width="1.6"/>
            <rect x="8" y="8" width="54" height="84" rx="2.5" fill="none" stroke="#f0b93c" stroke-width="0.8" opacity="0.55"/>
            <polygon points="35,22 52,50 35,78 18,50" fill="#15375c" stroke="#f0b93c" stroke-width="1.5"/>
            <text x="35" y="56" text-anchor="middle" fill="#ffd978" font-size="18" font-weight="900">♠</text>
          </svg>`;
    }
  }

  function renderPlayingCard(card, faceThemeId, isTrump) {
    const suitSym = SUIT_SYMBOLS[card.suit] || '♠';
    const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
    const colorClass = isRed ? 'suit-red' : 'suit-black';
    const faceClass = faceThemeId && faceThemeId !== 'cf_classic' ? 'face-' + faceThemeId.replace('cf_', '') : '';
    const trumpClass = isTrump ? 'is-trump' : '';
    const isCourt = ['J', 'Q', 'K', 'A'].includes(card.rank);
    const courtLabel = card.rank === 'A' ? 'آس' : card.rank === 'K' ? 'شاه' : card.rank === 'Q' ? 'بی‌بی' : 'سرباز';

    const centerHtml = isCourt
      ? `<div class="card-court-badge"><span>${suitSym}</span><span style="font-size:9px">${courtLabel}</span></div>`
      : `<span class="card-center-suit">${suitSym}</span>`;

    return `
      <div class="playing-card ${colorClass} ${faceClass} ${trumpClass}">
        <div class="card-corner">
          <span class="card-rank">${card.rank}</span>
          <span class="card-suit-mini">${suitSym}</span>
        </div>
        <div class="card-center-art">${centerHtml}</div>
        <div class="card-corner bottom-corner">
          <span class="card-rank">${card.rank}</span>
          <span class="card-suit-mini">${suitSym}</span>
        </div>
      </div>`;
  }

  function renderTableThumb(tableItem) {
    const [outer, inner, border] = tableItem.colors || ['#0f5243', '#0a1d31', '#f0b93c'];
    return `
      <svg viewBox="0 0 120 76" width="106" height="68">
        <rect width="120" height="76" rx="10" fill="${outer}"/>
        <rect x="14" y="10" width="92" height="56" rx="14" fill="${inner}" stroke="${border}" stroke-width="2.5"/>
        <rect x="18" y="14" width="84" height="48" rx="10" fill="none" stroke="${border}" stroke-width="0.9" opacity="0.5"/>
        <text x="60" y="44" text-anchor="middle" fill="${border}" font-size="14" opacity="0.6">♠ ♥ ♣ ♦</text>
      </svg>`;
  }

  function getTableWatermarkSvg() {
    return `
      <svg viewBox="0 0 140 160" width="126" height="142">
        <path d="M40 32 L34 12 L54 24 L70 6 L86 24 L106 12 L100 32 Z" fill="#ffd978"/>
        <path d="M70 40 L114 52 L114 88 C114 118 92 138 70 148 C48 138 26 118 26 88 L26 52 Z" fill="none" stroke="#ffd978" stroke-width="4"/>
        <line x1="70" y1="44" x2="70" y2="144" stroke="#ffd978" stroke-width="1.8"/>
        <line x1="30" y1="90" x2="110" y2="90" stroke="#ffd978" stroke-width="1.8"/>
        <text x="50" y="78" text-anchor="middle" fill="#ffd978" font-size="22">♠</text>
        <text x="90" y="78" text-anchor="middle" fill="#ffd978" font-size="22">♥</text>
        <text x="50" y="120" text-anchor="middle" fill="#ffd978" font-size="22">♦</text>
        <text x="90" y="120" text-anchor="middle" fill="#ffd978" font-size="22">♣</text>
      </svg>`;
  }

  return {
    SUIT_SYMBOLS,
    icon,
    getAvatarArtSvg,
    getFrameSvg,
    renderAvatar,
    renderAvatarWithXpRing,
    renderCardBack,
    renderPlayingCard,
    renderTableThumb,
    getTableWatermarkSvg
  };
})();
