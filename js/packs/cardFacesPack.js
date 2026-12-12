(function () {
  const NEW_CARD_FACES = [
    /* --- COMMON (معمولی) --- */
    {
      id: 'cf_ivory_royal',
      name: 'عاج سلطنتی',
      rarity: 'common',
      price: 2000,
      currency: 'coins',
      style: 'persian',
      bg: 'linear-gradient(160deg,#fffdf7 0%,#f5ead6 65%,#e6d3b3 100%)',
      border: '#c59b45',
      frame: 'rgba(180,130,38,0.42)',
      red: '#be123c',
      black: '#182234',
      robeRed: '#9f1239',
      robeBlack: '#1e3a5f',
      accent: '#eab308',
      dark: false,
      desc: 'کاغذ عاجی گرم با پرتره‌های درباری کلاسیک و قاب زرین.'
    },
    {
      id: 'cf_mint_breeze',
      name: 'نسیم نعنایی',
      rarity: 'common',
      price: 2500,
      currency: 'coins',
      style: 'persian',
      bg: 'linear-gradient(160deg,#f2fffb 0%,#dcf7ee 65%,#bfe9db 100%)',
      border: '#10b981',
      frame: 'rgba(16,185,129,0.38)',
      red: '#e11d48',
      black: '#064e3b',
      robeRed: '#be123c',
      robeBlack: '#047857',
      accent: '#f59e0b',
      dark: false,
      desc: 'زمینه خنک زمردی روشن با خوانایی بسیار بالا در بازی‌های سریع.'
    },
    {
      id: 'cf_parchment_gold',
      name: 'کاغذ کهن زرین',
      rarity: 'common',
      price: 3000,
      currency: 'coins',
      style: 'ancient',
      bg: 'linear-gradient(160deg,#fbf0d9 0%,#ebd5ae 65%,#d6b885 100%)',
      border: '#9a671a',
      frame: 'rgba(154,103,26,0.45)',
      red: '#991b1b',
      black: '#291d12',
      robeRed: '#7f1d1d',
      robeBlack: '#3f2a17',
      accent: '#d97706',
      dark: false,
      desc: 'کاغذ دست‌ساز باستانی با پرتره‌های حکاکی‌شده هخامنشی.'
    },

    /* --- RARE (کمیاب) --- */
    {
      id: 'cf_azure_porcelain',
      name: 'چینی آبی اصفهان',
      rarity: 'rare',
      price: 6000,
      currency: 'coins',
      style: 'persian',
      bg: 'linear-gradient(160deg,#f4f9ff 0%,#dbeafe 65%,#bfdbfe 100%)',
      border: '#2563eb',
      frame: 'rgba(37,99,235,0.4)',
      red: '#dc2626',
      black: '#1e3a8a',
      robeRed: '#b91c1c',
      robeBlack: '#1d4ed8',
      accent: '#f59e0b',
      dark: false,
      desc: 'الهام‌گرفته از ظروف چینی لاجوردی با پرتره‌های آبی و طلایی.'
    },
    {
      id: 'cf_crimson_court',
      name: 'دربار ارغوانی',
      rarity: 'rare',
      price: 6800,
      currency: 'coins',
      style: 'gothic',
      bg: 'radial-gradient(circle at 50% 35%,#4a0e22 0%,#260612 65%,#120208 100%)',
      border: '#fb7185',
      frame: 'rgba(251,113,133,0.42)',
      red: '#fda4af',
      black: '#fde68a',
      robeRed: '#be123c',
      robeBlack: '#4c1d95',
      accent: '#f5c041',
      dark: true,
      desc: 'ورق تیره ارغوانی با چهره‌های باشکوه و خال‌های طلایی درخشان.'
    },
    {
      id: 'cf_emerald_sultan',
      name: 'سلطان زمرد',
      rarity: 'rare',
      price: 7500,
      currency: 'coins',
      style: 'persian',
      bg: 'radial-gradient(circle at 50% 35%,#0e4f40 0%,#062c24 65%,#031612 100%)',
      border: '#34d399',
      frame: 'rgba(52,211,153,0.4)',
      red: '#fb7185',
      black: '#a7f3d0',
      robeRed: '#9f1239',
      robeBlack: '#047857',
      accent: '#fde047',
      dark: true,
      desc: 'مخمل زمردی عمیق با تاج‌های طلایی و خال‌های زمردین.'
    },
    {
      id: 'cf_bronze_warrior',
      name: 'سردار برنزی',
      rarity: 'rare',
      price: 8200,
      currency: 'coins',
      style: 'ancient',
      bg: 'radial-gradient(circle at 50% 35%,#4a2c17 0%,#26150a 65%,#120904 100%)',
      border: '#f59e0b',
      frame: 'rgba(245,158,11,0.44)',
      red: '#fb923c',
      black: '#fde68a',
      robeRed: '#9a3412',
      robeBlack: '#78350f',
      accent: '#fef08a',
      dark: true,
      desc: 'فلز برنز چکش‌کاری‌شده با پرتره سرداران باستانی.'
    },

    /* --- SPECIAL (خاص) --- */
    {
      id: 'cf_samurai_gold',
      name: 'شوگان زرین',
      rarity: 'special',
      price: 10500,
      currency: 'coins',
      style: 'shogun',
      bg: 'radial-gradient(circle at 50% 35%,#2b1818 0%,#140b0d 65%,#080406 100%)',
      border: '#ef4444',
      frame: 'rgba(245,192,65,0.48)',
      red: '#f87171',
      black: '#fef08a',
      robeRed: '#991b1b',
      robeBlack: '#1e293b',
      accent: '#fbbf24',
      dark: true,
      desc: 'چهره‌های زرهی سامورایی با کلاه‌خود کابوتو و هلال ماه طلایی.'
    },
    {
      id: 'cf_desert_pharaoh',
      name: 'فرعون طلایی',
      rarity: 'special',
      price: 11800,
      currency: 'coins',
      style: 'ancient',
      bg: 'radial-gradient(circle at 50% 35%,#3b2d0c 0%,#1e1605 65%,#0d0902 100%)',
      border: '#fbbf24',
      frame: 'rgba(56,189,248,0.45)',
      red: '#fb7185',
      black: '#38bdf8',
      robeRed: '#b45309',
      robeBlack: '#0369a1',
      accent: '#fde047',
      dark: true,
      desc: 'طلا و فیروزه باستانی با پرتره‌های زرین سلطنتی.'
    },
    {
      id: 'cf_frost_queen',
      name: 'ملکه یخ',
      rarity: 'special',
      price: 13000,
      currency: 'coins',
      style: 'cosmic',
      bg: 'radial-gradient(circle at 50% 30%,#123859 0%,#081c33 65%,#040d1a 100%)',
      border: '#67e8f9',
      frame: 'rgba(103,232,249,0.48)',
      red: '#f472b6',
      black: '#e0f2fe',
      robeRed: '#be185d',
      robeBlack: '#0284c7',
      accent: '#a5f3fc',
      dark: true,
      desc: 'کریستال‌های یخی آبی و نقره‌ای با پرتره‌های درخشان.'
    },
    {
      id: 'cf_safavid_miniature',
      name: 'مینیاتور صفوی',
      rarity: 'special',
      price: 140,
      currency: 'diamonds',
      style: 'persian',
      bg: 'linear-gradient(160deg,#fff9eb 0%,#f4e2bc 65%,#e2c58c 100%)',
      border: '#0284c7',
      frame: 'rgba(217,119,6,0.55)',
      red: '#b91c1c',
      black: '#1e3a8a',
      robeRed: '#9f1239',
      robeBlack: '#0369a1',
      accent: '#f59e0b',
      dark: false,
      desc: 'نگارگری اصیل ایرانی با ترکیب لاجورد، شنگرف و ورق طلا.'
    },

    /* --- EPIC (حماسی) --- */
    {
      id: 'cf_cyber_neon',
      name: 'سایبر نئون ۲۰۹۹',
      rarity: 'epic',
      price: 180,
      currency: 'diamonds',
      style: 'cyber',
      bg: 'radial-gradient(circle at 50% 35%,#1e1042 0%,#0c0721 65%,#04020d 100%)',
      border: '#22d3ee',
      frame: 'rgba(232,121,249,0.5)',
      red: '#f472b6',
      black: '#22d3ee',
      robeRed: '#a21caf',
      robeBlack: '#0891b2',
      accent: '#fde047',
      dark: true,
      desc: 'چهره‌های آینده‌نگر با عینک نئونی، مدارهای لیزری و درخشش سایبری.'
    },
    {
      id: 'cf_obsidian_gold',
      name: 'آبسیدین و طلا',
      rarity: 'epic',
      price: 17500,
      currency: 'coins',
      style: 'gothic',
      bg: 'radial-gradient(circle at 50% 35%,#222630 0%,#0e1017 65%,#05060a 100%)',
      border: '#f5c041',
      frame: 'rgba(245,192,65,0.52)',
      red: '#f87171',
      black: '#ffdd80',
      robeRed: '#991b1b',
      robeBlack: '#334155',
      accent: '#fff0b3',
      dark: true,
      desc: 'سنگ سیاه مات با حکاکی طلای ۲۴ عیار و پرتره‌های مرموز.'
    },
    {
      id: 'cf_amethyst_mage',
      name: 'ساحر آمیتیست',
      rarity: 'epic',
      price: 200,
      currency: 'diamonds',
      style: 'cosmic',
      bg: 'radial-gradient(circle at 50% 35%,#3b1263 0%,#1a0730 65%,#0a0214 100%)',
      border: '#c084fc',
      frame: 'rgba(192,132,252,0.5)',
      red: '#fb7185',
      black: '#e9d5ff',
      robeRed: '#be185d',
      robeBlack: '#6d28d9',
      accent: '#fde047',
      dark: true,
      desc: 'کریستال بنفش جادویی با چهره‌های کیهانی و هاله نورانی.'
    },
    {
      id: 'cf_fire_dragon',
      name: 'اژدهای آتشین',
      rarity: 'epic',
      price: 215,
      currency: 'diamonds',
      style: 'shogun',
      bg: 'radial-gradient(circle at 50% 35%,#5c140e 0%,#290706 65%,#120202 100%)',
      border: '#fb923c',
      frame: 'rgba(251,146,60,0.52)',
      red: '#fde047',
      black: '#fdba74',
      robeRed: '#dc2626',
      robeBlack: '#9a3412',
      accent: '#fef08a',
      dark: true,
      desc: 'شعله‌های طلایی و نارنجی با جنگجویان زره‌پوش آتش.'
    },

    /* --- LEGENDARY (افسانه‌ای) --- */
    {
      id: 'cf_cyrus_empire',
      name: 'امپراتوری کورش',
      rarity: 'legendary',
      price: 330,
      currency: 'diamonds',
      style: 'ancient',
      bg: 'radial-gradient(circle at 50% 32%,#2e2412 0%,#140f08 65%,#080603 100%)',
      border: '#ffdd80',
      frame: 'rgba(255,221,128,0.62)',
      red: '#fb7185',
      black: '#ffdd80',
      robeRed: '#9f1239',
      robeBlack: '#1e3a5f',
      accent: '#fff4c4',
      dark: true,
      desc: 'شاهکار هخامنشی با چهره پادشاهان، تاج زرین و شکوه پارسه.'
    },
    {
      id: 'cf_celestial_zodiac',
      name: 'افلاک و ستارگان',
      rarity: 'legendary',
      price: 29500,
      currency: 'coins',
      style: 'cosmic',
      bg: 'radial-gradient(circle at 50% 35%,#172a6b 0%,#091236 65%,#030617 100%)',
      border: '#fde047',
      frame: 'rgba(56,189,248,0.55)',
      red: '#f472b6',
      black: '#fef08a',
      robeRed: '#9d174d',
      robeBlack: '#1d4ed8',
      accent: '#67e8f9',
      dark: true,
      desc: 'پرتره‌های آسمانی با هاله خورشید و ماه روی آسمان پرستاره.'
    },
    {
      id: 'cf_cyber_emperor',
      name: 'امپراتور کوانتوم',
      rarity: 'legendary',
      price: 360,
      currency: 'diamonds',
      style: 'cyber',
      bg: 'radial-gradient(circle at 50% 30%,#0f3d4c 0%,#061826 65%,#020810 100%)',
      border: '#38bdf8',
      frame: 'rgba(255,221,128,0.58)',
      red: '#fb7185',
      black: '#67e8f9',
      robeRed: '#be123c',
      robeBlack: '#0369a1',
      accent: '#fde047',
      dark: true,
      desc: 'نسل آینده ورق‌های حکم با چهره‌های هولوگرافیک و تاج نوری.'
    },
    {
      id: 'cf_imperial_diamond',
      name: 'الماس شاهنشاهی',
      rarity: 'legendary',
      price: 400,
      currency: 'diamonds',
      vipOnly: true,
      style: 'persian',
      bg: 'radial-gradient(circle at 50% 30%,#3d153b 0%,#170821 65%,#08030d 100%)',
      border: '#fff0b3',
      frame: 'rgba(244,114,182,0.58)',
      red: '#f9a8d4',
      black: '#fff4c4',
      robeRed: '#9d174d',
      robeBlack: '#581c87',
      accent: '#fde047',
      dark: true,
      desc: 'کلکسیونی‌ترین روی کارت حکم مستر با جواهرات صورتی و تاج طلا (ویژه VIP).'
    }
  ];

  const THEME_MAP = {};
  NEW_CARD_FACES.forEach((t) => { THEME_MAP[t.id] = t; });

  /* 1. Register into HokmCatalog.CARD_FACES cleanly */
  if (window.HokmCatalog && Array.isArray(window.HokmCatalog.CARD_FACES)) {
    NEW_CARD_FACES.forEach((item) => {
      if (!window.HokmCatalog.CARD_FACES.some((x) => x.id === item.id)) {
        window.HokmCatalog.CARD_FACES.push(item);
      }
    });
  }

  /* 2. Ultra-Graphic Illustrated Court Portraits (6 Distinct Archetypes x K/Q/J/A) */
  function renderUltraPortrait(rank, suitSym, isRed, theme) {
    const robe = isRed ? theme.robeRed : theme.robeBlack;
    const suitCol = isRed ? theme.red : theme.black;
    const gold = theme.accent || '#f5c041';
    const skin = theme.style === 'cyber' ? '#e2e8f0' : '#f8d7b5';
    const skinShade = theme.style === 'cyber' ? '#94a3b8' : '#dca77a';
    const frameBg = theme.dark ? 'rgba(255,255,255,0.06)' : 'rgba(240,185,60,0.09)';

    /* Ornate Ace Medallion */
    if (rank === 'A') {
      return `
        <svg viewBox="0 0 64 88" class="court-art-svg" aria-hidden="true">
          <rect x="6" y="10" width="52" height="68" rx="8" fill="${frameBg}" stroke="${gold}" stroke-width="1.2"/>
          <polygon points="32,14 52,44 32,74 12,44" fill="none" stroke="${gold}" stroke-width="0.9" opacity="0.7"/>
          <circle cx="32" cy="44" r="18" fill="${frameBg}" stroke="${suitCol}" stroke-width="1" stroke-dasharray="3 2"/>
          <text x="32" y="54" text-anchor="middle" fill="${suitCol}" font-size="31" font-weight="900">${suitSym}</text>
          <path d="M23 20 L26 13 L32 18 L38 13 L41 20 Z" fill="${gold}"/>
          <circle cx="32" cy="70" r="2.4" fill="${gold}"/>
        </svg>`;
    }

    /* Style-specific Headgear & Facial Details */
    let headgear = '';
    let faceExtra = '';
    let aura = '';

    if (theme.style === 'cyber') {
      aura = `<circle cx="32" cy="40" r="19" fill="none" stroke="${suitCol}" stroke-width="0.9" stroke-dasharray="4 2" opacity="0.75"/>`;
      headgear = rank === 'K'
        ? `<path d="M18 33 L21 20 L28 26 L32 15 L36 26 L43 20 L46 33 Z" fill="${gold}" stroke="#fff" stroke-width="0.8"/>`
        : rank === 'Q'
        ? `<path d="M19 32 Q32 17 45 32 L41 34 Q32 25 23 34 Z" fill="${suitCol}" stroke="#fff" stroke-width="0.8"/>`
        : `<path d="M20 35 C20 22 44 22 44 35 Z" fill="#1e293b" stroke="${suitCol}" stroke-width="1.2"/>`;
      faceExtra = `
        <rect x="22" y="37" width="20" height="6.5" rx="3" fill="#090d1a" stroke="${suitCol}" stroke-width="1.2"/>
        <line x1="25" y1="40.2" x2="39" y2="40.2" stroke="${gold}" stroke-width="1.6" stroke-linecap="round"/>`;
    } else if (theme.style === 'shogun') {
      headgear = rank === 'K'
        ? `<path d="M18 35 C18 22 46 22 46 35 Z" fill="#1e293b" stroke="${gold}" stroke-width="1.2"/>
           <path d="M20 26 Q14 14 26 22 M44 26 Q50 14 38 22" fill="none" stroke="${gold}" stroke-width="2" stroke-linecap="round"/>
           <circle cx="32" cy="24" r="3" fill="${suitCol}"/>`
        : rank === 'Q'
        ? `<path d="M20 33 Q32 18 44 33" fill="none" stroke="${gold}" stroke-width="2.4" stroke-linecap="round"/>
           <circle cx="32" cy="24" r="3.2" fill="${suitCol}" stroke="${gold}" stroke-width="1"/>`
        : `<path d="M19 35 C19 23 45 23 45 35 Z" fill="#334155" stroke="${gold}" stroke-width="1.1"/>
           <polygon points="32,16 35,26 29,26" fill="${gold}"/>`;
      faceExtra = `
        <path d="M25 39 L29 40 M39 39 L35 40" stroke="#1e1b18" stroke-width="1.3" stroke-linecap="round"/>
        <circle cx="27.5" cy="41.5" r="1.2" fill="#111"/><circle cx="36.5" cy="41.5" r="1.2" fill="#111"/>
        ${rank === 'K' ? `<path d="M25 47 Q32 51 39 47" fill="none" stroke="#1e1b18" stroke-width="1.8" stroke-linecap="round"/>` : `<path d="M29 47 Q32 49 35 47" fill="none" stroke="#8a3b2c" stroke-width="1.1" stroke-linecap="round"/>`}`;
    } else if (theme.style === 'cosmic') {
      aura = `<circle cx="32" cy="39" r="18" fill="${gold}" opacity="0.14"/><circle cx="32" cy="39" r="16" fill="none" stroke="${gold}" stroke-width="0.9" stroke-dasharray="2 2"/>`;
      headgear = rank === 'K'
        ? `<path d="M20 33 L24 20 L32 25 L40 20 L44 33 Z" fill="${gold}"/><circle cx="32" cy="18" r="3.2" fill="${suitCol}" stroke="#fff" stroke-width="0.8"/>`
        : rank === 'Q'
        ? `<path d="M24 24 A8 8 0 1 0 40 24 A6.5 6.5 0 1 1 24 24 Z" fill="${gold}"/><circle cx="32" cy="27" r="2.2" fill="${suitCol}"/>`
        : `<path d="M21 34 Q32 20 43 34 Z" fill="${robe}" stroke="${gold}" stroke-width="1.1"/>`;
      faceExtra = `
        <circle cx="27.5" cy="40.5" r="1.4" fill="${suitCol}"/><circle cx="36.5" cy="40.5" r="1.4" fill="${suitCol}"/>
        <path d="M29 46.5 Q32 48.5 35 46.5" fill="none" stroke="#7c2d12" stroke-width="1.1" stroke-linecap="round"/>`;
    } else if (theme.style === 'gothic') {
      headgear = rank === 'K'
        ? `<path d="M18 34 L17 19 L25 27 L32 14 L39 27 L47 19 L46 34 Z" fill="#18181b" stroke="${gold}" stroke-width="1.2"/>
           <polygon points="32,21 35,27 32,32 29,27" fill="${suitCol}"/>`
        : rank === 'Q'
        ? `<path d="M19 33 L24 21 L32 28 L40 21 L45 33 Z" fill="#18181b" stroke="${suitCol}" stroke-width="1.1"/>`
        : `<path d="M19 36 L32 18 L45 36 Z" fill="#18181b" stroke="${gold}" stroke-width="1.1"/>`;
      faceExtra = `
        <circle cx="27.5" cy="40.5" r="1.4" fill="${suitCol}"/><circle cx="36.5" cy="40.5" r="1.4" fill="${suitCol}"/>
        ${rank === 'K' ? `<path d="M24 46 Q32 55 40 46 Q35 50 32 50 Q29 50 24 46 Z" fill="#18181b"/>` : `<path d="M29 47 Q32 48.5 35 47" fill="none" stroke="${suitCol}" stroke-width="1.1"/>`}`;
    } else if (theme.style === 'ancient') {
      headgear = rank === 'K'
        ? `<rect x="20" y="21" width="24" height="12" rx="2" fill="${gold}" stroke="#78350f" stroke-width="1"/>
           <path d="M20 21 V17 H25 V21 H29 V17 H35 V21 H39 V17 H44 V21" fill="${gold}" stroke="#78350f" stroke-width="0.9"/>`
        : rank === 'Q'
        ? `<path d="M20 33 Q32 18 44 33 Z" fill="${gold}" stroke="#78350f" stroke-width="0.9"/><circle cx="32" cy="26" r="2.6" fill="${suitCol}"/>`
        : `<path d="M20 35 C20 22 44 22 44 35 Z" fill="${gold}" stroke="#78350f" stroke-width="1"/>`;
      faceExtra = `
        <circle cx="27.5" cy="40" r="1.3" fill="#1c1917"/><circle cx="36.5" cy="40" r="1.3" fill="#1c1917"/>
        ${rank !== 'Q' ? `<path d="M23 45 L25 54 H39 L41 45 Q32 49 23 45 Z" fill="#291d12"/>` : `<path d="M29 46.5 Q32 48.5 35 46.5" fill="none" stroke="#9f1239" stroke-width="1.2"/>`}`;
    } else {
      /* Royal Persian Court */
      headgear = rank === 'K'
        ? `<path d="M19 34 L17 21 L25 27 L32 16 L39 27 L47 21 L45 34 Z" fill="${gold}" stroke="#78350f" stroke-width="1"/>
           <circle cx="32" cy="26" r="2.4" fill="${suitCol}"/>`
        : rank === 'Q'
        ? `<path d="M21 44 C19 31 24 24 32 24 C40 24 45 31 43 44" fill="none" stroke="#291d12" stroke-width="3" stroke-linecap="round"/>
           <path d="M22 31 Q32 19 42 31 L39 33 Q32 26 25 33 Z" fill="${gold}" stroke="#78350f" stroke-width="0.9"/>
           <circle cx="32" cy="24" r="2.3" fill="${suitCol}"/>`
        : `<path d="M20 36 C20 23 44 23 44 36 Z" fill="#475569" stroke="${gold}" stroke-width="1.2"/>
           <line x1="32" y1="16" x2="32" y2="26" stroke="${gold}" stroke-width="2" stroke-linecap="round"/>
           <circle cx="32" cy="17" r="2.2" fill="${suitCol}"/>`;
      faceExtra = `
        <path d="M25 38 Q27.5 36.8 30 38 M34 38 Q36.5 36.8 39 38" fill="none" stroke="#3b2614" stroke-width="1" stroke-linecap="round"/>
        <circle cx="27.5" cy="40.5" r="1.3" fill="#1c1917"/><circle cx="36.5" cy="40.5" r="1.3" fill="#1c1917"/>
        ${rank === 'K' ? `<path d="M23 46 Q32 56 41 46 Q36 50 32 50 Q28 50 23 46 Z" fill="#291d12"/>` : `<path d="M29 46.5 Q32 48.5 35 46.5" fill="none" stroke="#9f1239" stroke-width="1.1" stroke-linecap="round"/>`}`;
    }

    return `
      <svg viewBox="0 0 64 88" class="court-art-svg" aria-hidden="true">
        <rect x="6" y="10" width="52" height="68" rx="8" fill="${frameBg}" stroke="${gold}" stroke-width="1.2"/>
        ${aura}
        <!-- Royal Shoulders & Robe -->
        <path d="M14 75 C14 55 50 55 50 75 Z" fill="${robe}" stroke="${gold}" stroke-width="1.2"/>
        <path d="M23 60 L32 71 L41 60" fill="none" stroke="${gold}" stroke-width="1.4"/>
        <!-- Shaded Portrait Face -->
        <ellipse cx="32" cy="42" rx="10.5" ry="11.5" fill="${skin}" stroke="${skinShade}" stroke-width="1"/>
        <path d="M32 30.5 A10.5 11.5 0 0 1 32 53.5" fill="${skinShade}" opacity="0.22"/>
        ${headgear}
        ${faceExtra}
        <text x="32" y="73" text-anchor="middle" fill="#fff8dc" font-size="11.5" font-weight="900">${suitSym}</text>
      </svg>`;
  }

  /* 3. Wrap HokmArt.renderPlayingCard seamlessly for the 19 new themes */
  if (window.HokmArt && typeof window.HokmArt.renderPlayingCard === 'function' && !window.HokmArt.__cfPackWrapped) {
    const origRender = window.HokmArt.renderPlayingCard;
    window.HokmArt.renderPlayingCard = function (card, faceThemeId, isTrump) {
      const theme = THEME_MAP[faceThemeId];
      if (!theme) return origRender(card, faceThemeId, isTrump);

      const suitSym = (window.HokmArt.SUIT_SYMBOLS && window.HokmArt.SUIT_SYMBOLS[card.suit]) || '♠';
      const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
      const textCol = isRed ? theme.red : theme.black;
      const isCourt = ['J', 'Q', 'K', 'A'].includes(card.rank);
      const trumpClass = isTrump ? 'is-trump' : '';

      const centerHtml = isCourt
        ? renderUltraPortrait(card.rank, suitSym, isRed, theme)
        : `<div class="card-pip-medallion" style="background:radial-gradient(circle,${theme.frame} 0%,transparent 72%)">
             <span class="card-center-suit" style="color:${textCol}">${suitSym}</span>
           </div>`;

      return `
        <div class="playing-card ${isRed ? 'suit-red' : 'suit-black'} ${trumpClass}" style="background:${theme.bg};border-color:${isTrump ? '#f0b93c' : theme.border};color:${textCol}">
          ${isTrump ? `<span class="card-trump-star" title="حکم">★</span>` : ''}
          <div class="card-inner-frame" style="border-color:${theme.frame}"></div>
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
    };
    window.HokmArt.__cfPackWrapped = true;
  }
})();
