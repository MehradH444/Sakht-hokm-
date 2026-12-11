window.HokmCatalog = (function () {
  const QUICK_PLAY_TIERS = [
    {
      id: 'normal',
      nameFa: 'عادی',
      nameEn: 'Normal',
      hands: 2,
      xpMult: 1,
      entryCoins: 500,
      winCoins: 1000,
      baseXp: 65,
      skillDeltaWin: 18,
      skillDeltaLose: -10,
      rarity: 'common',
      badge: '🌱'
    },
    {
      id: 'advanced',
      nameFa: 'پیشرفته',
      nameEn: 'Advanced',
      hands: 3,
      xpMult: 1.5,
      entryCoins: 5000,
      winCoins: 10000,
      baseXp: 110,
      skillDeltaWin: 26,
      skillDeltaLose: -14,
      rarity: 'rare',
      badge: '⚔️'
    },
    {
      id: 'pro',
      nameFa: 'حرفه‌ای',
      nameEn: 'Pro',
      hands: 5,
      xpMult: 2,
      entryCoins: 15000,
      winCoins: 30000,
      baseXp: 180,
      skillDeltaWin: 36,
      skillDeltaLose: -18,
      rarity: 'epic',
      badge: '🔥'
    },
    {
      id: 'legendary',
      nameFa: 'افسانه‌ای',
      nameEn: 'Legendary',
      hands: 7,
      xpMult: 3,
      entryCoins: 50000,
      winCoins: 100000,
      baseXp: 280,
      skillDeltaWin: 52,
      skillDeltaLose: -24,
      rarity: 'legendary',
      badge: '👑'
    }
  ];

  const DAILY_REWARDS = [
    { day: 1, type: 'coins', amount: 500, label: '۵۰۰ سکه' },
    { day: 2, type: 'coins', amount: 750, label: '۷۵۰ سکه' },
    { day: 3, type: 'tickets', amount: 2, label: '۲ بلیت' },
    { day: 4, type: 'coins', amount: 1200, label: '۱,۲۰۰ سکه' },
    { day: 5, type: 'diamonds', amount: 25, label: '۲۵ الماس' },
    { day: 6, type: 'coins', amount: 2500, label: '۲,۵۰۰ سکه' },
    { day: 7, type: 'bundle', coins: 5000, diamonds: 40, label: '۵,۰۰۰ سکه + ۴۰ الماس' }
  ];

  const VIP_PLANS = [
    {
      id: 'vip_30_diamonds',
      title: 'یک ماه (۳۰ روز)',
      days: 30,
      currency: 'diamonds',
      price: 250,
      tag: 'محبوب'
    },
    {
      id: 'vip_30_coins',
      title: 'یک ماه (۳۰ روز)',
      days: 30,
      currency: 'coins',
      price: 50000,
      tag: 'خرید با سکه'
    },
    {
      id: 'vip_90_diamonds',
      title: 'سه ماه (۹۰ روز)',
      days: 90,
      currency: 'diamonds',
      price: 650,
      tag: '۱۳٪ تخفیف'
    },
    {
      id: 'vip_365_diamonds',
      title: 'یک سال (۳۶۵ روز)',
      days: 365,
      currency: 'diamonds',
      price: 2000,
      tag: 'بهترین ارزش'
    }
  ];

  const VIP_BENEFITS = [
    { icon: '✏️', text: 'تغییر نام نمایشی دلخواه بدون محدودیت' },
    { icon: '👑', text: 'دسترسی به آیتم‌ها و عبارت‌های اختصاصی VIP' },
    { icon: '💬', text: 'گفت‌وگوی آزاد در اتاق خصوصی و میزهای بازی' },
    { icon: '🪙', text: '۲۵٪ سکه و XP اضافه در پایان تمام بازی‌ها' },
    { icon: '🎵', text: 'پخش آهنگ دلخواه از حافظه گوشی در جعبه موسیقی' }
  ];

  const AVATARS = [
    {
      id: 'av_classic',
      name: 'بازیکن اصیل',
      category: 'avatar',
      rarity: 'common',
      price: 0,
      currency: 'coins',
      seasonal: false,
      vipOnly: false,
      desc: 'آواتار پیش‌فرض حکم مستر با طراحی مدرن ایرانی.',
      palette: ['#1d4e89', '#0d253f', '#f0b93c'],
      symbol: '♠'
    },
    {
      id: 'av_yalda_leopard',
      name: 'پلنگ یلدا',
      category: 'avatar',
      rarity: 'legendary',
      price: 320,
      currency: 'diamonds',
      seasonal: true,
      daysLeft: 41,
      vipOnly: false,
      desc: 'آواتار افسانه‌ای فصل ۷ با الهام از پلنگ ایرانی در شب یلدا.',
      palette: ['#7f1d1d', '#f59e0b', '#fef3c7'],
      symbol: '🐆'
    },
    {
      id: 'av_yalda_storyteller',
      name: 'قصه‌گوی یلدا',
      category: 'avatar',
      rarity: 'epic',
      price: 180,
      currency: 'diamonds',
      seasonal: true,
      daysLeft: 41,
      vipOnly: false,
      desc: 'نقالی شاهنامه و حافظ‌خوانی در طولانی‌ترین شب سال.',
      palette: ['#581c87', '#c084fc', '#fde68a'],
      symbol: '📖'
    },
    {
      id: 'av_khorram_shah',
      name: 'شاه خرم‌روز',
      category: 'avatar',
      rarity: 'legendary',
      price: 25000,
      currency: 'coins',
      seasonal: true,
      daysLeft: 41,
      vipOnly: false,
      desc: 'تاج و ردای پادشاهی جشن خرم‌روز، ویژه اساتید حکم.',
      palette: ['#92400e', '#fbbf24', '#fffbeb'],
      symbol: '👑'
    },
    {
      id: 'av_lenj_captain',
      name: 'ناخدای لنج',
      category: 'avatar',
      rarity: 'rare',
      price: 8500,
      currency: 'coins',
      seasonal: false,
      vipOnly: false,
      desc: 'دریانورد باتجربه خلیج فارس که هر طوفانی را مدیریت می‌کند.',
      palette: ['#0c4a6e', '#38bdf8', '#e0f2fe'],
      symbol: '⚓'
    },
    {
      id: 'av_simorgh',
      name: 'سیمرغ البرز',
      category: 'avatar',
      rarity: 'epic',
      price: 16000,
      currency: 'coins',
      seasonal: false,
      vipOnly: false,
      desc: 'پرنده افسانه‌ای قله قاف با پرهای آتشین و درخشان.',
      palette: ['#7c2d12', '#fb923c', '#fde047'],
      symbol: '🦅'
    },
    {
      id: 'av_dervish',
      name: 'عارف شب‌گرد',
      category: 'avatar',
      rarity: 'special',
      price: 6000,
      currency: 'coins',
      seasonal: false,
      vipOnly: false,
      desc: 'آرام و خونسرد؛ حتی در دست‌های سخت هم تمرکزش را حفظ می‌کند.',
      palette: ['#115e59', '#2dd4bf', '#ccfbf1'],
      symbol: '🌙'
    },
    {
      id: 'av_ruby_queen',
      name: 'بانوی یاقوت',
      category: 'avatar',
      rarity: 'epic',
      price: 140,
      currency: 'diamonds',
      seasonal: false,
      vipOnly: true,
      desc: 'آواتار اختصاصی کاربران VIP با درخشش یاقوت سرخ.',
      palette: ['#881337', '#fb7185', '#ffe4e6'],
      symbol: '💎'
    }
  ];

  const FRAMES = [
    {
      id: 'fr_none',
      name: 'قاب ساده طلایی',
      category: 'frame',
      rarity: 'common',
      price: 0,
      currency: 'coins',
      seasonal: false,
      vipOnly: false,
      desc: 'قاب کلاسیک و سبک پیش‌فرض پروفایل.'
    },
    {
      id: 'fr_lantern',
      name: 'قاب فانوس',
      category: 'frame',
      rarity: 'epic',
      price: 150,
      currency: 'diamonds',
      seasonal: true,
      daysLeft: 41,
      vipOnly: false,
      desc: 'نور گرم فانوس‌های شب یلدا دور تصویر پروفایل شما.'
    },
    {
      id: 'fr_narcissus',
      name: 'قاب نرگس',
      category: 'frame',
      rarity: 'special',
      price: 9500,
      currency: 'coins',
      seasonal: true,
      daysLeft: 41,
      vipOnly: false,
      desc: 'تزئین‌شده با گل‌های نرگس زمستانی و برگ‌های طلایی.'
    },
    {
      id: 'fr_persepolis',
      name: 'قاب تخت جمشید',
      category: 'frame',
      rarity: 'legendary',
      price: 260,
      currency: 'diamonds',
      seasonal: false,
      vipOnly: false,
      desc: 'سرستون‌ها و نقوش هخامنشی با روکش زرین.'
    },
    {
      id: 'fr_elamite',
      name: 'قاب ایلامی',
      category: 'frame',
      rarity: 'rare',
      price: 7000,
      currency: 'coins',
      seasonal: false,
      vipOnly: false,
      desc: 'الهام‌گرفته از زیگورات چغازنبیل و هنر کهن ایلام.'
    },
    {
      id: 'fr_turquoise',
      name: 'قاب فیروزه نیشابور',
      category: 'frame',
      rarity: 'epic',
      price: 14000,
      currency: 'coins',
      seasonal: false,
      vipOnly: false,
      desc: 'ترکیب فیروزه اصیل نیشابوری و حاشیه نقره‌کوب.'
    }
  ];

  const CARD_BACKS = [
    {
      id: 'cb_classic',
      name: 'سرمه‌ای سلطنتی',
      category: 'cardBack',
      rarity: 'common',
      price: 0,
      currency: 'coins',
      seasonal: false,
      desc: 'پشت کارت رسمی حکم مستر با نقوش اسلیمی طلایی.'
    },
    {
      id: 'cb_yalda_pomegranate',
      name: 'انارهای یلدا',
      category: 'cardBack',
      rarity: 'legendary',
      price: 180,
      currency: 'diamonds',
      seasonal: true,
      daysLeft: 41,
      desc: 'طرح انار سرخ و دانه یاقوتی ویژه فصل یلدا.'
    },
    {
      id: 'cb_shabcheragh',
      name: 'شب چراغ',
      category: 'cardBack',
      rarity: 'epic',
      price: 12000,
      currency: 'coins',
      seasonal: true,
      daysLeft: 41,
      desc: 'درخشش جواهر شب‌چراغ روی مخمل سرمه‌ای.'
    },
    {
      id: 'cb_carpet',
      name: 'فرش تبریز',
      category: 'cardBack',
      rarity: 'special',
      price: 9000,
      currency: 'coins',
      seasonal: false,
      desc: 'ترنج و لچک اصیل فرش دستباف ایرانی.'
    },
    {
      id: 'cb_eslimi',
      name: 'اسلیمی فیروزه‌ای',
      category: 'cardBack',
      rarity: 'rare',
      price: 6500,
      currency: 'coins',
      seasonal: false,
      desc: 'کاشی‌کاری معرق اصفهان با هارمونی فیروزه و لاجورد.'
    }
  ];

  const CARD_FACES = [
    {
      id: 'cf_classic',
      name: 'کلاسیک مدرن',
      category: 'cardFace',
      rarity: 'common',
      price: 0,
      currency: 'coins',
      seasonal: false,
      desc: 'خوانا، شفاف و استاندارد برای بازی سریع روی موبایل.'
    },
    {
      id: 'cf_yalda_stamps',
      name: 'تمبرهای یلدا',
      category: 'cardFace',
      rarity: 'epic',
      price: 160,
      currency: 'diamonds',
      seasonal: true,
      daysLeft: 41,
      desc: 'حاشیه دندانه‌دار تمبرهای کلکسیونی با رنگ گرم اناری.'
    },
    {
      id: 'cf_yalda_cards',
      name: 'ورق یلدا',
      category: 'cardFace',
      rarity: 'legendary',
      price: 220,
      currency: 'diamonds',
      seasonal: true,
      daysLeft: 41,
      desc: 'زمینه تیره مخملی با خال‌های طلایی و یاقوتی چشم‌نواز.'
    },
    {
      id: 'cf_shahnameh',
      name: 'شاهنامه چاپ سنگی',
      category: 'cardFace',
      rarity: 'epic',
      price: 15000,
      currency: 'coins',
      seasonal: false,
      desc: 'کاغذ کاهی قدیمی با حس و حال نسخه‌های خطی شاهنامه.'
    },
    {
      id: 'cf_iranshahr',
      name: 'ایرانشهر حکاکی',
      category: 'cardFace',
      rarity: 'special',
      price: 11000,
      currency: 'coins',
      seasonal: false,
      desc: 'زمینه لاجوردی حکاکی‌شده با کنتراست بالا در شب.'
    }
  ];

  const TABLES = [
    {
      id: 'tb_emerald',
      name: 'زمرد کلاسیک',
      category: 'table',
      rarity: 'common',
      price: 0,
      currency: 'coins',
      seasonal: false,
      themeClass: 'theme-emerald',
      colors: ['#0f5243', '#0a1d31', '#f0b93c'],
      desc: 'میز استاندارد حکم مستر با سبز زمردی و حاشیه طلایی.'
    },
    {
      id: 'tb_pomegranate',
      name: 'میز انار',
      category: 'table',
      rarity: 'legendary',
      price: 240,
      currency: 'diamonds',
      seasonal: true,
      daysLeft: 41,
      themeClass: 'theme-pomegranate',
      colors: ['#6d152a', '#240b1a', '#f4b942'],
      desc: 'طراحی باشکوه اناری ویژه فصل ۷ با نورپردازی گرم.'
    },
    {
      id: 'tb_candlestick',
      name: 'میز شمعدان',
      category: 'table',
      rarity: 'epic',
      price: 18000,
      currency: 'coins',
      seasonal: true,
      daysLeft: 41,
      themeClass: 'theme-candlestick',
      colors: ['#4a3312', '#1c150c', '#ffd978'],
      desc: 'حال‌وهوای مجالس گرم سنتی زیر نور شمعدان طلایی.'
    },
    {
      id: 'tb_muqarnas',
      name: 'تالار مقرنس',
      category: 'table',
      rarity: 'epic',
      price: 16500,
      currency: 'coins',
      seasonal: false,
      themeClass: 'theme-muqarnas',
      colors: ['#144166', '#0b1e36', '#67e8f9'],
      desc: 'الهام‌گرفته از سقف‌های مقرنس آبی فیروزه‌ای.'
    },
    {
      id: 'tb_sarvestan',
      name: 'سروستان',
      category: 'table',
      rarity: 'rare',
      price: 9500,
      currency: 'coins',
      seasonal: false,
      themeClass: 'theme-sarvestan',
      colors: ['#14532d', '#0b2519', '#e9c46a'],
      desc: 'باغ سرو ایرانی با فضای آرامش‌بخش برای تمرکز کامل.'
    }
  ];

  const TICKET_ITEMS = [
    {
      id: 'tk_1',
      name: 'بلیت تورنمنت ×۱',
      desc: 'برای ثبت‌نام در جام‌ها و تورنمنت‌های حذفی',
      gives: { tickets: 1 },
      price: 500,
      currency: 'coins',
      icon: '🎟️'
    },
    {
      id: 'tk_10',
      name: 'بلیت تورنمنت ×۱۰',
      desc: 'پک کامل ۱۰ بلیت برای شرکت در چند تورنمنت پی‌درپی',
      gives: { tickets: 10 },
      price: 5000,
      currency: 'coins',
      icon: '🎫'
    }
  ];

  const BOOSTER_ITEMS = [
    {
      id: 'bst_reshuffle',
      key: 'reshuffle',
      name: 'بازچینش (×۳)',
      desc: 'در ابتدای دست، کارت‌ها را دوباره پخش کن',
      qty: 3,
      price: 1200,
      currency: 'coins',
      icon: '🔀'
    },
    {
      id: 'bst_double_xp',
      key: 'doubleXp',
      name: 'XP دوبل (×۳)',
      desc: 'XP بازی پایان یافته را دو برابر کن',
      qty: 3,
      price: 1500,
      currency: 'coins',
      icon: '⚡'
    },
    {
      id: 'bst_double_coins',
      key: 'doubleCoins',
      name: 'سکه دوبل (×۳)',
      desc: 'سکه‌های جایزه برد بازی را دو برابر کن',
      qty: 3,
      price: 40,
      currency: 'diamonds',
      icon: '🪙'
    }
  ];

  const PHRASES = [
    { id: 'ph_salam', text: 'سلام به همگی! دست خوش 🌹', price: 0, currency: 'coins', vipOnly: false },
    { id: 'ph_afarin', text: 'ایول یار! عالی زدی 👏', price: 0, currency: 'coins', vipOnly: false },
    { id: 'ph_fast', text: 'بزن دیگه معطل نکن ⏳', price: 0, currency: 'coins', vipOnly: false },
    { id: 'ph_silent', text: 'چی شد؟ ساکت شدی؟ 😏', price: 1500, currency: 'coins', vipOnly: false },
    { id: 'ph_luck', text: 'شانس با آدم ناشیه! 🎲', price: 2000, currency: 'coins', vipOnly: false },
    { id: 'ph_show', text: 'نشونت میدم کی حاکمه! 👑', price: 2500, currency: 'coins', vipOnly: false },
    { id: 'ph_cheat', text: 'تقلب نکن دیگه 😂', price: 1800, currency: 'coins', vipOnly: false },
    { id: 'ph_lost', text: 'باختی! جمعش کن بریم 🏆', price: 3000, currency: 'coins', vipOnly: false },
    { id: 'ph_rematch', text: 'اگه مردی یه دست دیگه بزنیم 🔥', price: 3500, currency: 'coins', vipOnly: false },
    { id: 'ph_once', text: 'یه بار بردیم کلی باختیم... 😅', price: 35, currency: 'diamonds', vipOnly: false },
    { id: 'ph_masters', text: 'اینجا همه استادن فقط موقع حرف زدن! 😎', price: 0, currency: 'coins', vipOnly: true }
  ];

  const STICKERS = [
    { id: 'st_crown', name: 'تاج حاکم', emoji: '👑', price: 0, currency: 'coins', rarity: 'common' },
    { id: 'st_fire', name: 'آتیشی', emoji: '🔥', price: 0, currency: 'coins', rarity: 'common' },
    { id: 'st_tea', name: 'چای تازه‌دم', emoji: '🫖', price: 1500, currency: 'coins', rarity: 'rare' },
    { id: 'st_pomegranate', name: 'انار یلدا', emoji: '🍎', price: 2500, currency: 'coins', rarity: 'special', seasonal: true },
    { id: 'st_lion', name: 'شیرمرد', emoji: '🦁', price: 45, currency: 'diamonds', rarity: 'epic' },
    { id: 'st_sunglass', name: 'خونسرد', emoji: '😎', price: 2000, currency: 'coins', rarity: 'rare' },
    { id: 'st_clap', name: 'تشویق', emoji: '👏', price: 1200, currency: 'coins', rarity: 'common' },
    { id: 'st_diamond', name: 'لوکس', emoji: '💎', price: 75, currency: 'diamonds', rarity: 'legendary' }
  ];

  const BUNDLES = [
    {
      id: 'bn_starter',
      name: 'بسته خوش‌آمدگویی یلدا',
      desc: '۱۰,۰۰۰ سکه + ۵۰ الماس + ۵ بلیت تورنمنت',
      price: 120,
      currency: 'diamonds',
      gives: { coins: 10000, diamonds: 50, tickets: 5 },
      rarity: 'epic',
      tag: 'پرفروش'
    },
    {
      id: 'bn_coins_pack',
      name: 'خزانه سکه',
      desc: '۲۵,۰۰۰ سکه فوری برای میزهای حرفه‌ای',
      price: 180,
      currency: 'diamonds',
      gives: { coins: 25000 },
      rarity: 'rare',
      tag: 'تخفیف ۲۰٪'
    },
    {
      id: 'bn_champion',
      name: 'بسته قهرمانان',
      desc: '۵۰,۰۰۰ سکه + ۱۵ بلیت + ۵ عدد از هر تقویت‌کننده',
      price: 380,
      currency: 'diamonds',
      gives: { coins: 50000, tickets: 15, reshuffle: 5, doubleXp: 5, doubleCoins: 5 },
      rarity: 'legendary',
      tag: 'افسانه‌ای'
    }
  ];

  const MISSIONS = [
    {
      id: 'm_warmup',
      title: 'گرم کردن',
      desc: '۱ بازی حکم را به پایان برسان',
      metric: 'gamesPlayedSession',
      target: 1,
      reward: { coins: 600, xp: 50 }
    },
    {
      id: 'm_set_by_set',
      title: 'ست به ست',
      desc: '۴ دست حکم را برنده شو',
      metric: 'handsWon',
      target: 4,
      reward: { coins: 1500, xp: 100 }
    },
    {
      id: 'm_hakem_master',
      title: 'سلطان حاکم',
      desc: '۲ بار به عنوان حاکم، دست را ببر',
      metric: 'hakemWins',
      target: 2,
      reward: { coins: 1200, tickets: 1, xp: 85 }
    },
    {
      id: 'm_tricks_hunter',
      title: 'شکارچی تریک',
      desc: '۱۵ تریک را از حریف‌ها بگیر',
      metric: 'tricksWon',
      target: 15,
      reward: { coins: 1000, xp: 75 }
    },
    {
      id: 'm_kot_king',
      title: 'کُتِ بی‌رحم',
      desc: 'یک بار حریف را کُت (۷-۰) کن',
      metric: 'kotsMade',
      target: 1,
      reward: { coins: 3000, diamonds: 15, xp: 160 }
    },
    {
      id: 'm_social_chat',
      title: 'هم‌صحبت میز',
      desc: '۳ عبارت یا استیکر روی میز ارسال کن',
      metric: 'chatSent',
      target: 3,
      reward: { coins: 500, xp: 40 }
    }
  ];

  const MUSIC_TRACKS = [
    { id: 'default', name: 'آهنگ پیش‌فرض (سنتی آرام)', duration: '۰۲:۴۰', size: 'داخلی', bpm: 84, wave: 'triangle', scale: [261.63, 293.66, 311.13, 392.0, 415.3, 523.25], vip: false },
    { id: 'trumpet2', name: 'ترومپت ۲', duration: '۰۲:۱۸', size: '۲.۱ MB', bpm: 106, wave: 'sawtooth', scale: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33], vip: false },
    { id: 'trumpet1', name: 'ترومپت ۱', duration: '۰۲:۰۵', size: '۱.۹ MB', bpm: 98, wave: 'sawtooth', scale: [261.63, 329.63, 392.0, 440.0, 523.25, 659.25], vip: false },
    { id: 'music2', name: 'موزیک ۲', duration: '۰۲:۵۲', size: '۲.۶ MB', bpm: 92, wave: 'sine', scale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0], vip: false },
    { id: 'music1', name: 'موزیک ۱', duration: '۰۲:۳۴', size: '۲.۳ MB', bpm: 88, wave: 'triangle', scale: [246.94, 293.66, 329.63, 369.99, 440.0, 493.88], vip: false },
    { id: 'tar', name: 'تار', duration: '۰۳:۱۲', size: '۲.۹ MB', bpm: 78, wave: 'triangle', scale: [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 587.33], vip: false },
    { id: 'santoor', name: 'سنتور', duration: '۰۳:۰۴', size: '۲.۷ MB', bpm: 96, wave: 'sine', scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33], vip: false },
    { id: 'piano', name: 'پیانو', duration: '۰۲:۴۵', size: '۲.۴ MB', bpm: 74, wave: 'sine', scale: [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 523.25], vip: false },
    { id: 'guitar', name: 'گیتار', duration: '۰۲:۲۸', size: '۲.۲ MB', bpm: 90, wave: 'triangle', scale: [196.0, 246.94, 293.66, 329.63, 392.0, 493.88], vip: false }
  ];

  function getAllCosmetics() {
    return [].concat(AVATARS, FRAMES, CARD_BACKS, CARD_FACES, TABLES);
  }

  function getSeasonalItems() {
    const cosmetics = getAllCosmetics().filter((i) => i.seasonal);
    const seasonalStickers = STICKERS.filter((s) => s.seasonal).map((s) => ({
      ...s,
      category: 'sticker',
      daysLeft: 41,
      desc: 'استیکر اختصاصی شب یلدا برای ارسال روی میز بازی.'
    }));
    return cosmetics.concat(seasonalStickers);
  }

  function findById(category, id) {
    const map = {
      avatar: AVATARS,
      frame: FRAMES,
      cardBack: CARD_BACKS,
      cardFace: CARD_FACES,
      table: TABLES,
      phrase: PHRASES,
      sticker: STICKERS,
      bundle: BUNDLES
    };
    const arr = map[category] || [];
    return arr.find((item) => item.id === id) || arr[0] || null;
  }

  return {
    QUICK_PLAY_TIERS,
    DAILY_REWARDS,
    VIP_PLANS,
    VIP_BENEFITS,
    AVATARS,
    FRAMES,
    CARD_BACKS,
    CARD_FACES,
    TABLES,
    TICKET_ITEMS,
    BOOSTER_ITEMS,
    PHRASES,
    STICKERS,
    BUNDLES,
    MISSIONS,
    MUSIC_TRACKS,
    getAllCosmetics,
    getSeasonalItems,
    findById
  };
})();
