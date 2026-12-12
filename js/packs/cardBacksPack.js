(function () {
  const NEW_CARD_BACKS = [
    /* --- COMMON (معمولی) --- */
    {
      id: 'cb_ivory_silk',
      name: 'ابریشم عاجی',
      rarity: 'common',
      price: 1800,
      currency: 'coins',
      desc: 'بافت ظریف ابریشم کرم با حاشیه طلایی و لوزی مرکزی کلاسیک.'
    },
    {
      id: 'cb_emerald_velvet',
      name: 'مخمل زمردی',
      rarity: 'common',
      price: 2200,
      currency: 'coins',
      desc: 'مخمل سبز شاهانه هم‌رنگ میزهای حکم مستر با شمسه هشت‌پر زرین.'
    },
    {
      id: 'cb_copper_kashan',
      name: 'مس قلم‌زنی کاشان',
      rarity: 'common',
      price: 2600,
      currency: 'coins',
      desc: 'فلز مس و برنز چکش‌کاری‌شده با دوایر متقارن هنر قلم‌زنی.'
    },

    /* --- RARE (کمیاب) --- */
    {
      id: 'cb_lapis_dome',
      name: 'گنبد لاجوردی',
      rarity: 'rare',
      price: 5500,
      currency: 'coins',
      desc: 'لاجورد عمیق فیروزه‌فام با طاق محرابی زرکوب و ستارگان شب.'
    },
    {
      id: 'cb_pomegranate_ruby',
      name: 'یاقوت سرخابی',
      rarity: 'rare',
      price: 6200,
      currency: 'coins',
      desc: 'مخمل زرشکی درباری با نگین یاقوت تراش‌خورده در قاب طلا.'
    },
    {
      id: 'cb_obsidian_spade',
      name: 'آبسیدین پیک',
      rarity: 'rare',
      price: 7000,
      currency: 'coins',
      desc: 'سنگ سیاه آتشفشانی با بافت کربنی و نشان پیک طلایی برجسته.'
    },
    {
      id: 'cb_saffron_sun',
      name: 'خورشید زعفرانی',
      rarity: 'rare',
      price: 7800,
      currency: 'coins',
      desc: 'رنگ گرم زعفران خراسان با خورشید دوازده‌شعاعی اصیل ایرانی.'
    },

    /* --- SPECIAL (خاص) --- */
    {
      id: 'cb_isfahan_tile',
      name: 'کاشی هفت‌رنگ اصفهان',
      rarity: 'special',
      price: 9500,
      currency: 'coins',
      desc: 'گره‌چینی هندسی کاشی‌های فیروزه‌ای، لاجوردی و طلایی نقش‌جهان.'
    },
    {
      id: 'cb_persian_garden',
      name: 'باغ ارم شیراز',
      rarity: 'special',
      price: 11000,
      currency: 'coins',
      desc: 'نقش سرو زرین ایرانی در قاب طاق‌بندی‌شده باغ‌های شیراز.'
    },
    {
      id: 'cb_moonlight_shiraz',
      name: 'مهتاب حافظیه',
      rarity: 'special',
      price: 12500,
      currency: 'coins',
      desc: 'هلال ماه نقره‌ای بر فراز طاق شبانه حافظیه با بارش ستارگان.'
    },
    {
      id: 'cb_silver_filigree',
      name: 'ملیله‌کاری زنجان',
      rarity: 'special',
      price: 130,
      currency: 'diamonds',
      desc: 'شبکه ظریف نقره خالص روی سرمه‌ای یخی با الماس مرکزی درخشان.'
    },

    /* --- EPIC (حماسی) --- */
    {
      id: 'cb_damascus_steel',
      name: 'فولاد دمشقی',
      rarity: 'epic',
      price: 170,
      currency: 'diamonds',
      desc: 'موج‌های آب‌دیده فولاد جوهردار با دو خنجر متقاطع طلایی.'
    },
    {
      id: 'cb_peacock_throne',
      name: 'طاووس زرین',
      rarity: 'epic',
      price: 16500,
      currency: 'coins',
      desc: 'نقش پرهای متقارن طاووس سلطنتی با چشم‌های زمرد و طلا.'
    },
    {
      id: 'cb_astrolabe_khayyam',
      name: 'اسطرلاب خیام',
      rarity: 'epic',
      price: 195,
      currency: 'diamonds',
      desc: 'مدارهای نجومی برنجی، ستاره‌های رصدی و عقربه طلایی اسطرلاب.'
    },
    {
      id: 'cb_ruby_phoenix',
      name: 'ققنوس آتشین',
      rarity: 'epic',
      price: 210,
      currency: 'diamonds',
      desc: 'بال‌های گشوده ققنوس افسانه‌ای با درخشش اخگر و طلای مذاب.'
    },

    /* --- LEGENDARY (افسانه‌ای) --- */
    {
      id: 'cb_persepolis_king',
      name: 'تخت جمشید هخامنشی',
      rarity: 'legendary',
      price: 320,
      currency: 'diamonds',
      desc: 'نشان بالدار سلطنتی و ستون‌های زرین پارسه روی مرمر سیاه.'
    },
    {
      id: 'cb_simorgh_crown',
      name: 'تاج سیمرغ',
      rarity: 'legendary',
      price: 28000,
      currency: 'coins',
      desc: 'تاج سه‌پر زرکوب سیمرغ قاف با نگین یاقوت و هاله خورشیدی.'
    },
    {
      id: 'cb_galaxy_hokm',
      name: 'کهکشان حکم',
      rarity: 'legendary',
      price: 360,
      currency: 'diamonds',
      desc: 'سحابی کیهانی بنفش و فیروزه‌ای با منظومه درخشان چهار خال طلایی.'
    },
    {
      id: 'cb_darya_noor',
      name: 'الماس دریای نور',
      rarity: 'legendary',
      price: 390,
      currency: 'diamonds',
      vipOnly: true,
      desc: 'تراش افسانه‌ای الماس صورتی دریای نور در قاب الماس‌نشان سلطنتی (ویژه VIP).'
    }
  ];

  /* 1. Register into HokmCatalog.CARD_BACKS cleanly without duplicates */
  if (window.HokmCatalog && Array.isArray(window.HokmCatalog.CARD_BACKS)) {
    NEW_CARD_BACKS.forEach((item) => {
      if (!window.HokmCatalog.CARD_BACKS.some((x) => x.id === item.id)) {
        window.HokmCatalog.CARD_BACKS.push(item);
      }
    });
  }

  /* 2. World-Class Museum-Grade SVG Renderer for all 19 New Collector Backs */
  function renderPackCardBack(id) {
    switch (id) {
      case 'cb_ivory_silk':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <linearGradient id="cbb_iv_bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fbf4e4"/><stop offset="55%" stop-color="#ebd9b7"/><stop offset="100%" stop-color="#d4ba8d"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_iv_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#9e6d1c" stroke-width="1.6"/>
            <rect x="7" y="7" width="56" height="86" rx="3" fill="none" stroke="#c5943c" stroke-width="0.8" stroke-dasharray="2.5 2"/>
            <path d="M10 10 L18 10 L10 18 Z M60 10 L52 10 L60 18 Z M10 90 L18 90 L10 82 Z M60 90 L52 90 L60 82 Z" fill="#b47b1e"/>
            <polygon points="35,16 54,50 35,84 16,50" fill="rgba(180,123,30,0.12)" stroke="#9e6d1c" stroke-width="1.3"/>
            <polygon points="35,25 46,50 35,75 24,50" fill="#fffaf0" stroke="#c5943c" stroke-width="1"/>
            <path d="M35 35 L38.5 46.5 L47 50 L38.5 53.5 L35 65 L31.5 53.5 L23 50 L31.5 46.5 Z" fill="#b47b1e"/>
            <circle cx="35" cy="50" r="3.2" fill="#fff8e6" stroke="#8a5a10" stroke-width="0.9"/>
          </svg>`;

      case 'cb_emerald_velvet':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_em_bg" cx="50%" cy="45%" r="65%">
                <stop offset="0%" stop-color="#146c54"/><stop offset="65%" stop-color="#083d30"/><stop offset="100%" stop-color="#031f19"/>
              </radialGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_em_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#f0c050" stroke-width="1.6"/>
            <rect x="7.5" y="7.5" width="55" height="85" rx="3" fill="none" stroke="#4ade80" stroke-width="0.7" opacity="0.5"/>
            <circle cx="35" cy="50" r="21" fill="none" stroke="#f0c050" stroke-width="1" stroke-dasharray="3 2"/>
            <polygon points="35,23 41,42 58,50 41,58 35,77 29,58 12,50 29,42" fill="#0d5442" stroke="#ffd978" stroke-width="1.2"/>
            <polygon points="35,31 44,50 35,69 26,50" fill="#188467" stroke="#fff0b3" stroke-width="0.9"/>
            <circle cx="35" cy="50" r="5" fill="#ffd978"/>
            <circle cx="35" cy="50" r="2.2" fill="#063026"/>
            <circle cx="35" cy="14" r="2" fill="#ffd978"/><circle cx="35" cy="86" r="2" fill="#ffd978"/>
          </svg>`;

      case 'cb_copper_kashan':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_cp_bg" cx="45%" cy="40%" r="70%">
                <stop offset="0%" stop-color="#8a441e"/><stop offset="55%" stop-color="#4f220c"/><stop offset="100%" stop-color="#240e04"/>
              </radialGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_cp_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#f2a966" stroke-width="1.6"/>
            <rect x="8" y="8" width="54" height="84" rx="3" fill="none" stroke="#d97736" stroke-width="0.9"/>
            <circle cx="35" cy="50" r="22" fill="none" stroke="#f7be86" stroke-width="1.2"/>
            <circle cx="35" cy="50" r="16" fill="#6b3012" stroke="#f2a966" stroke-width="1" stroke-dasharray="2.5 2"/>
            <circle cx="35" cy="50" r="9.5" fill="#9a4b21" stroke="#ffe0bd" stroke-width="1.2"/>
            <circle cx="35" cy="50" r="4" fill="#ffe0bd"/>
            <circle cx="35" cy="20" r="3" fill="none" stroke="#f2a966" stroke-width="1.1"/>
            <circle cx="35" cy="80" r="3" fill="none" stroke="#f2a966" stroke-width="1.1"/>
          </svg>`;

      case 'cb_lapis_dome':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <linearGradient id="cbb_lp_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#133d82"/><stop offset="52%" stop-color="#0b2454"/><stop offset="100%" stop-color="#05112c"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_lp_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#f5c656" stroke-width="1.6"/>
            <path d="M11 88 V36 Q11 16 35 10 Q59 16 59 36 V88 Z" fill="#0f316d" stroke="#ffd978" stroke-width="1.2"/>
            <path d="M17 83 V40 Q17 24 35 19 Q53 24 53 40 V83 Z" fill="none" stroke="#38bdf8" stroke-width="0.9" opacity="0.8"/>
            <polygon points="35,28 42,46 53,52 42,58 35,76 28,58 17,52 28,46" fill="#1d4ed8" stroke="#fde68a" stroke-width="1.1"/>
            <circle cx="35" cy="52" r="5" fill="#fde68a"/>
            <circle cx="20" cy="22" r="1.4" fill="#fff4c4"/><circle cx="50" cy="22" r="1.4" fill="#fff4c4"/>
            <circle cx="35" cy="14.5" r="1.6" fill="#38bdf8"/>
          </svg>`;

      case 'cb_pomegranate_ruby':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_rb_bg" cx="50%" cy="45%" r="68%">
                <stop offset="0%" stop-color="#7c102d"/><stop offset="60%" stop-color="#450719"/><stop offset="100%" stop-color="#1c020a"/>
              </radialGradient>
              <linearGradient id="cbb_rb_gem" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fda4af"/><stop offset="45%" stop-color="#e11d48"/><stop offset="100%" stop-color="#7f1d1d"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_rb_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#f5c041" stroke-width="1.6"/>
            <rect x="7.5" y="7.5" width="55" height="85" rx="3" fill="none" stroke="#fb7185" stroke-width="0.7" opacity="0.55"/>
            <ellipse cx="35" cy="50" rx="20" ry="30" fill="none" stroke="#ffd978" stroke-width="1"/>
            <polygon points="35,26 49,50 35,74 21,50" fill="url(#cbb_rb_gem)" stroke="#fff0b3" stroke-width="1.4"/>
            <polygon points="35,33 43,50 35,67 27,50" fill="none" stroke="#ffe4e6" stroke-width="0.85" opacity="0.85"/>
            <line x1="21" y1="50" x2="49" y2="50" stroke="#ffe4e6" stroke-width="0.6" opacity="0.6"/>
            <circle cx="35" cy="14" r="2.3" fill="#ffd978"/><circle cx="35" cy="86" r="2.3" fill="#ffd978"/>
          </svg>`;

      case 'cb_obsidian_spade':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <linearGradient id="cbb_ob_bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#1e2430"/><stop offset="50%" stop-color="#0d1118"/><stop offset="100%" stop-color="#04060a"/>
              </linearGradient>
              <linearGradient id="cbb_ob_g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fff4c2"/><stop offset="50%" stop-color="#f0b93c"/><stop offset="100%" stop-color="#9e6408"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_ob_bg)"/>
            <path d="M8 22 L22 8 M8 42 L42 8 M8 62 L62 8 M8 82 L62 28 M18 92 L62 48 M38 92 L62 68" stroke="#ffffff" stroke-width="0.5" opacity="0.06"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="url(#cbb_ob_g)" stroke-width="1.8"/>
            <rect x="8" y="8" width="54" height="84" rx="2.5" fill="none" stroke="#64748b" stroke-width="0.7" opacity="0.5"/>
            <polygon points="35,17 55,50 35,83 15,50" fill="#111622" stroke="url(#cbb_ob_g)" stroke-width="1.4"/>
            <path d="M35 33 C28 43 22 48 22 54 C22 59 26 62 31 61 C33 60.5 34 59.5 35 58 C36 59.5 37 60.5 39 61 C44 62 48 59 48 54 C48 48 42 43 35 33 Z" fill="url(#cbb_ob_g)"/>
            <path d="M33 58 L30 67 L40 67 L37 58 Z" fill="url(#cbb_ob_g)"/>
          </svg>`;

      case 'cb_saffron_sun':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_sf_bg" cx="50%" cy="50%" r="65%">
                <stop offset="0%" stop-color="#c2590a"/><stop offset="58%" stop-color="#6e2706"/><stop offset="100%" stop-color="#2b0d03"/>
              </radialGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_sf_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#fde047" stroke-width="1.6"/>
            <g stroke="#fbbf24" stroke-width="1.4" stroke-linecap="round">
              <line x1="35" y1="18" x2="35" y2="82"/><line x1="11" y1="50" x2="59" y2="50"/>
              <line x1="17" y1="32" x2="53" y2="68"/><line x1="53" y1="32" x2="17" y2="68"/>
              <line x1="23" y1="22" x2="47" y2="78"/><line x1="47" y1="22" x2="23" y2="78"/>
            </g>
            <circle cx="35" cy="50" r="14.5" fill="#9a3412" stroke="#fef08a" stroke-width="1.8"/>
            <circle cx="35" cy="50" r="9" fill="#fbbf24"/>
            <circle cx="35" cy="50" r="4" fill="#fffbeb"/>
          </svg>`;

      case 'cb_isfahan_tile':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#0b2847"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#f5c041" stroke-width="1.7"/>
            <rect x="8" y="8" width="54" height="84" rx="2.5" fill="#0e3b63" stroke="#38bdf8" stroke-width="1"/>
            <polygon points="35,12 58,31 58,69 35,88 12,69 12,31" fill="#115e73" stroke="#fde047" stroke-width="1.2"/>
            <polygon points="35,20 51,35 51,65 35,80 19,65 19,35" fill="#0d2a52" stroke="#67e8f9" stroke-width="1.1"/>
            <polygon points="35,27 41,43 55,50 41,57 35,73 29,57 15,50 29,43" fill="#f5c041" stroke="#fff7d6" stroke-width="0.9"/>
            <circle cx="35" cy="50" r="6" fill="#06b6d4" stroke="#ffffff" stroke-width="1"/>
            <circle cx="35" cy="50" r="2.2" fill="#0b2847"/>
          </svg>`;

      case 'cb_persian_garden':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <linearGradient id="cbb_pg_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0d4a3a"/><stop offset="100%" stop-color="#051c1b"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_pg_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#eab308" stroke-width="1.6"/>
            <path d="M12 87 V34 Q12 14 35 11 Q58 14 58 34 V87 Z" fill="#0a332b" stroke="#fde047" stroke-width="1.1"/>
            <!-- Iconic Persian Bent Cypress (Sarv) -->
            <path d="M35 22 C43 32 46 49 42 64 C40 71 37 74 35 76 C33 74 30 71 28 64 C24 49 27 32 35 22 Z" fill="#15803d" stroke="#fde047" stroke-width="1.3"/>
            <path d="M35 22 Q41 20 43 26" fill="none" stroke="#fde047" stroke-width="1.3" stroke-linecap="round"/>
            <line x1="35" y1="30" x2="35" y2="80" stroke="#fde68a" stroke-width="1.2"/>
            <circle cx="22" cy="70" r="2.4" fill="#fb7185"/><circle cx="48" cy="70" r="2.4" fill="#fb7185"/>
            <circle cx="22" cy="36" r="1.8" fill="#fde047"/><circle cx="48" cy="36" r="1.8" fill="#fde047"/>
          </svg>`;

      case 'cb_moonlight_shiraz':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <linearGradient id="cbb_ms_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#172554"/><stop offset="58%" stop-color="#0f172a"/><stop offset="100%" stop-color="#020617"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_ms_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#cbd5e1" stroke-width="1.5"/>
            <rect x="7" y="7" width="56" height="86" rx="3" fill="none" stroke="#60a5fa" stroke-width="0.7" opacity="0.5"/>
            <path d="M40 24 A16 16 0 1 0 40 56 A12.5 12.5 0 1 1 40 24 Z" fill="#fef08a"/>
            <circle cx="44" cy="35" r="2" fill="#ffffff"/><circle cx="51" cy="27" r="1.3" fill="#bae6fd"/>
            <circle cx="20" cy="24" r="1.3" fill="#fef08a"/><circle cx="48" cy="48" r="1.2" fill="#ffffff"/>
            <!-- Hafezieh Pavilion Silhouette -->
            <path d="M13 84 H57 M18 84 V66 M30 84 V66 M40 84 V66 M52 84 V66" stroke="#cbd5e1" stroke-width="1.4"/>
            <path d="M14 66 Q35 55 56 66 Z" fill="#1e3a8a" stroke="#fde68a" stroke-width="1.2"/>
          </svg>`;

      case 'cb_silver_filigree':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_sf2_bg" cx="50%" cy="50%" r="65%">
                <stop offset="0%" stop-color="#1e3a5f"/><stop offset="65%" stop-color="#0c1b30"/><stop offset="100%" stop-color="#050b16"/>
              </radialGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_sf2_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#e2e8f0" stroke-width="1.7"/>
            <rect x="7.5" y="7.5" width="55" height="85" rx="3" fill="none" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="2 2"/>
            <circle cx="35" cy="50" r="22" fill="none" stroke="#e2e8f0" stroke-width="1.1"/>
            <circle cx="35" cy="28" r="7" fill="none" stroke="#cbd5e1" stroke-width="1"/>
            <circle cx="35" cy="72" r="7" fill="none" stroke="#cbd5e1" stroke-width="1"/>
            <circle cx="19" cy="50" r="7" fill="none" stroke="#cbd5e1" stroke-width="1"/>
            <circle cx="51" cy="50" r="7" fill="none" stroke="#cbd5e1" stroke-width="1"/>
            <polygon points="35,34 45,50 35,66 25,50" fill="#38bdf8" stroke="#ffffff" stroke-width="1.3"/>
            <polygon points="35,40 40,50 35,60 30,50" fill="#e0f2fe"/>
          </svg>`;

      case 'cb_damascus_steel':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <linearGradient id="cbb_dm_bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#273242"/><stop offset="50%" stop-color="#111824"/><stop offset="100%" stop-color="#06090f"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_dm_bg)"/>
            <g fill="none" stroke="#94a3b8" stroke-width="0.8" opacity="0.24">
              <path d="M5 18 Q20 12 35 18 T65 18"/><path d="M5 32 Q20 26 35 32 T65 32"/>
              <path d="M5 46 Q20 40 35 46 T65 46"/><path d="M5 60 Q20 54 35 60 T65 60"/>
              <path d="M5 74 Q20 68 35 74 T65 74"/><path d="M5 88 Q20 82 35 88 T65 88"/>
            </g>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#38bdf8" stroke-width="1.5"/>
            <rect x="7" y="7" width="56" height="86" rx="3" fill="none" stroke="#f5c041" stroke-width="0.9"/>
            <!-- Crossed Shamshir Blades -->
            <path d="M18 74 Q32 54 52 24" fill="none" stroke="#e2e8f0" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M52 74 Q38 54 18 24" fill="none" stroke="#e2e8f0" stroke-width="2.6" stroke-linecap="round"/>
            <circle cx="35" cy="50" r="10" fill="#0f172a" stroke="#f5c041" stroke-width="1.6"/>
            <polygon points="35,43 41,50 35,57 29,50" fill="#38bdf8"/>
          </svg>`;

      case 'cb_peacock_throne':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_pk_bg" cx="50%" cy="45%" r="68%">
                <stop offset="0%" stop-color="#0f5e6e"/><stop offset="55%" stop-color="#0a2847"/><stop offset="100%" stop-color="#061224"/>
              </radialGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_pk_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#f5c041" stroke-width="1.7"/>
            <!-- Peacock Feather Eyes -->
            <ellipse cx="35" cy="24" rx="7" ry="10" fill="#0d9488" stroke="#fde047" stroke-width="1.1"/>
            <circle cx="35" cy="24" r="3.2" fill="#1e3a8a" stroke="#67e8f9" stroke-width="1"/>
            <ellipse cx="35" cy="76" rx="7" ry="10" fill="#0d9488" stroke="#fde047" stroke-width="1.1"/>
            <circle cx="35" cy="76" r="3.2" fill="#1e3a8a" stroke="#67e8f9" stroke-width="1"/>
            <ellipse cx="18" cy="50" rx="6" ry="8" fill="#0d9488" stroke="#fde047" stroke-width="1"/>
            <circle cx="18" cy="50" r="2.6" fill="#1e3a8a"/>
            <ellipse cx="52" cy="50" rx="6" ry="8" fill="#0d9488" stroke="#fde047" stroke-width="1"/>
            <circle cx="52" cy="50" r="2.6" fill="#1e3a8a"/>
            <circle cx="35" cy="50" r="11" fill="#f5c041" stroke="#fff6d6" stroke-width="1.3"/>
            <circle cx="35" cy="50" r="6" fill="#065f46" stroke="#fde047" stroke-width="1"/>
          </svg>`;

      case 'cb_astrolabe_khayyam':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_as_bg" cx="50%" cy="50%" r="65%">
                <stop offset="0%" stop-color="#1e1b4b"/><stop offset="65%" stop-color="#0c102b"/><stop offset="100%" stop-color="#040614"/>
              </radialGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_as_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#eab308" stroke-width="1.6"/>
            <circle cx="35" cy="17" r="4" fill="none" stroke="#fde047" stroke-width="1.4"/>
            <circle cx="35" cy="52" r="23" fill="none" stroke="#f5c041" stroke-width="1.5"/>
            <circle cx="35" cy="52" r="17" fill="none" stroke="#fde68a" stroke-width="0.9" stroke-dasharray="3 2"/>
            <circle cx="35" cy="46" r="11" fill="none" stroke="#38bdf8" stroke-width="0.9"/>
            <line x1="12" y1="52" x2="58" y2="52" stroke="#f5c041" stroke-width="0.9"/>
            <line x1="35" y1="29" x2="35" y2="75" stroke="#f5c041" stroke-width="0.9"/>
            <line x1="18" y1="36" x2="52" y2="68" stroke="#fde047" stroke-width="1.7" stroke-linecap="round"/>
            <circle cx="35" cy="52" r="3.5" fill="#fde047"/>
            <circle cx="24" cy="42" r="1.4" fill="#fff"/><circle cx="46" cy="41" r="1.4" fill="#67e8f9"/><circle cx="45" cy="63" r="1.4" fill="#fff"/>
          </svg>`;

      case 'cb_ruby_phoenix':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_ph_bg" cx="50%" cy="46%" r="65%">
                <stop offset="0%" stop-color="#7c1d18"/><stop offset="55%" stop-color="#36090e"/><stop offset="100%" stop-color="#120306"/>
              </radialGradient>
              <linearGradient id="cbb_ph_w" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f97316"/><stop offset="100%" stop-color="#dc2626"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_ph_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#fb923c" stroke-width="1.7"/>
            <path d="M11 46 Q22 26 35 42 Q48 26 59 46 Q48 56 35 76 Q22 56 11 46 Z" fill="url(#cbb_ph_w)" stroke="#fef08a" stroke-width="1.2"/>
            <path d="M18 48 Q26 37 35 47 Q44 37 52 48" fill="none" stroke="#fff7ed" stroke-width="1.1"/>
            <circle cx="35" cy="36" r="5" fill="#fde047" stroke="#9a3412" stroke-width="1"/>
            <path d="M35 74 L30 85 L35 81 L40 85 Z" fill="#fbbf24"/>
          </svg>`;

      case 'cb_persepolis_king':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <linearGradient id="cbb_pr_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1f1b15"/><stop offset="50%" stop-color="#110e0a"/><stop offset="100%" stop-color="#070604"/>
              </linearGradient>
              <linearGradient id="cbb_pr_g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fff6cc"/><stop offset="48%" stop-color="#f4be3f"/><stop offset="100%" stop-color="#9a6108"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_pr_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="url(#cbb_pr_g)" stroke-width="2"/>
            <rect x="8" y="8" width="54" height="84" rx="2.5" fill="none" stroke="#d99a1e" stroke-width="0.9"/>
            <!-- Achaemenid Winged Royal Emblem -->
            <path d="M12 43 H58 L53 50 H17 Z" fill="url(#cbb_pr_g)"/>
            <path d="M16 51 H54 L49 56 H21 Z" fill="#d99a1e"/>
            <circle cx="35" cy="48" r="8" fill="#110e0a" stroke="url(#cbb_pr_g)" stroke-width="2"/>
            <circle cx="35" cy="48" r="3.5" fill="#fff4c4"/>
            <path d="M29 58 L35 74 L41 58 Z" fill="url(#cbb_pr_g)"/>
            <path d="M25 22 L35 16 L45 22 L42 26 H28 Z" fill="url(#cbb_pr_g)"/>
            <line x1="16" y1="82" x2="54" y2="82" stroke="url(#cbb_pr_g)" stroke-width="1.6"/>
          </svg>`;

      case 'cb_simorgh_crown':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_sm_bg" cx="50%" cy="44%" r="65%">
                <stop offset="0%" stop-color="#4c1d52"/><stop offset="56%" stop-color="#1c1138"/><stop offset="100%" stop-color="#09071a"/>
              </radialGradient>
              <linearGradient id="cbb_sm_g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fff8d6"/><stop offset="50%" stop-color="#f5c041"/><stop offset="100%" stop-color="#b4690e"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_sm_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="url(#cbb_sm_g)" stroke-width="2"/>
            <circle cx="35" cy="50" r="23" fill="rgba(245,192,65,0.12)" stroke="#fde047" stroke-width="1" stroke-dasharray="4 2"/>
            <path d="M16 62 L13 38 L25 48 L35 28 L45 48 L57 38 L54 62 Z" fill="url(#cbb_sm_g)" stroke="#fff7d6" stroke-width="1.1" stroke-linejoin="round"/>
            <rect x="17" y="63" width="36" height="6" rx="2.5" fill="url(#cbb_sm_g)"/>
            <polygon points="35,44 40,52 35,60 30,52" fill="#e11d48" stroke="#fff" stroke-width="0.9"/>
            <circle cx="24" cy="54" r="2.2" fill="#22e3b3"/><circle cx="46" cy="54" r="2.2" fill="#22e3b3"/>
          </svg>`;

      case 'cb_galaxy_hokm':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_gx_bg" cx="50%" cy="48%" r="68%">
                <stop offset="0%" stop-color="#4c1d95"/><stop offset="45%" stop-color="#172554"/><stop offset="100%" stop-color="#030712"/>
              </radialGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_gx_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#c084fc" stroke-width="1.7"/>
            <ellipse cx="35" cy="50" rx="25" ry="12" transform="rotate(-28 35 50)" fill="none" stroke="#38bdf8" stroke-width="1.2" opacity="0.8"/>
            <ellipse cx="35" cy="50" rx="25" ry="12" transform="rotate(28 35 50)" fill="none" stroke="#fde047" stroke-width="1.1" opacity="0.75"/>
            <circle cx="35" cy="50" r="9" fill="#f5c041" opacity="0.24"/>
            <circle cx="35" cy="50" r="4.5" fill="#fff8d6"/>
            <text x="35" y="26" text-anchor="middle" fill="#ffdd80" font-size="11" font-weight="900">♠</text>
            <text x="35" y="81" text-anchor="middle" fill="#fb7185" font-size="11" font-weight="900">♥</text>
            <text x="16" y="54" text-anchor="middle" fill="#67e8f9" font-size="10" font-weight="900">♣</text>
            <text x="54" y="54" text-anchor="middle" fill="#fb7185" font-size="10" font-weight="900">♦</text>
            <circle cx="15" cy="18" r="1.2" fill="#fff"/><circle cx="55" cy="20" r="1.4" fill="#67e8f9"/>
            <circle cx="54" cy="82" r="1.2" fill="#fde047"/><circle cx="16" cy="80" r="1.3" fill="#fff"/>
          </svg>`;

      case 'cb_darya_noor':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <defs>
              <radialGradient id="cbb_dn_bg" cx="50%" cy="46%" r="65%">
                <stop offset="0%" stop-color="#3b1236"/><stop offset="55%" stop-color="#120b24"/><stop offset="100%" stop-color="#05040c"/>
              </radialGradient>
              <linearGradient id="cbb_dn_dia" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#fbcfe8"/><stop offset="70%" stop-color="#f472b6"/><stop offset="100%" stop-color="#a21caf"/>
              </linearGradient>
            </defs>
            <rect width="70" height="100" rx="6" fill="url(#cbb_dn_bg)"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#ffdd80" stroke-width="2"/>
            <rect x="7.5" y="7.5" width="55" height="85" rx="3" fill="none" stroke="#f9a8d4" stroke-width="0.9" stroke-dasharray="2 2"/>
            <circle cx="35" cy="50" r="24" fill="rgba(244,114,182,0.12)" stroke="#fde68a" stroke-width="0.9"/>
            <!-- Darya-i-Noor Emerald-Cut Pink Diamond -->
            <polygon points="24,30 46,30 53,39 53,61 46,70 24,70 17,61 17,39" fill="url(#cbb_dn_dia)" stroke="#ffffff" stroke-width="1.4"/>
            <polygon points="27,36 43,36 47,42 47,58 43,64 27,64 23,58 23,42" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="0.9"/>
            <line x1="24" y1="30" x2="27" y2="36" stroke="#fff" stroke-width="0.8"/>
            <line x1="46" y1="30" x2="43" y2="36" stroke="#fff" stroke-width="0.8"/>
            <line x1="24" y1="70" x2="27" y2="64" stroke="#fff" stroke-width="0.8"/>
            <line x1="46" y1="70" x2="43" y2="64" stroke="#fff" stroke-width="0.8"/>
            <path d="M35 13 L37 18 L42 20 L37 22 L35 27 L33 22 L28 20 L33 18 Z" fill="#fff8d6"/>
            <path d="M35 74 L36.5 78 L40.5 79.5 L36.5 81 L35 85 L33.5 81 L29.5 79.5 L33.5 78 Z" fill="#fff8d6"/>
          </svg>`;

      default:
        return null;
    }
  }

  /* 3. Wrap HokmArt.renderCardBack seamlessly */
  if (window.HokmArt && typeof window.HokmArt.renderCardBack === 'function' && !window.HokmArt.__cbPackWrapped) {
    const origRender = window.HokmArt.renderCardBack;
    window.HokmArt.renderCardBack = function (cardBackId) {
      const customSvg = renderPackCardBack(cardBackId);
      return customSvg || origRender(cardBackId);
    };
    window.HokmArt.__cbPackWrapped = true;
  }
})();
