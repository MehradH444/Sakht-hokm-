window.HokmI18n = (function () {
  const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

  const DICT = {
    fa: {
      appName: 'حکم مستر',
      appSub: 'HOKM MASTER',
      navHome: 'خانه',
      navLeaderboard: 'جدول',
      navProfile: 'پروفایل',
      navMore: 'بیشتر',
      market: 'بازار',
      vip: 'VIP',
      level: 'سطح',
      guest: 'میهمان',
      verified: 'تاییدشده',
      coins: 'سکه',
      diamonds: 'الماس',
      tickets: 'بلیت',
      hands: 'دست',
      entry: 'ورودی',
      free: 'رایگان',
      owned: 'دارید',
      equipped: 'فعال',
      equip: 'انتخاب',
      buy: 'خرید',
      cancel: 'انصراف',
      close: 'بستن',
      save: 'ذخیره',
      confirm: 'تایید',
      all: 'همه',
      search: 'جست‌وجو...',
      start: 'شروع',
      findMatch: 'پیدا کن',
      cancelSearch: 'لغو جست‌وجو',
      secureTitle: 'حساب خود را ایمن کنید',
      secureDesc: 'با ثبت شماره موبایل، پیشرفت و سکه‌های خود را همیشه حفظ کنید.',
      secureBtn: 'ثبت شماره',
      dailyRewards: 'جوایز روزانه',
      claim: 'دریافت',
      claimed: 'دریافت شد',
      freeCoins: 'پاداش رایگان',
      freeCoinsSub: 'هدیه ساعتی سکه',
      quickPlay: 'بازی فوری',
      quickPlayDesc: 'همین الان به یک میز بپیوند',
      quickPlayModalTitle: 'بازی سریع',
      quickPlayModalSub: 'یک سطح انتخاب کن تا با هم‌سطح‌های خودت جفت شوی.',
      otherModes: 'سایر حالت‌های بازی',
      tournaments: 'تورنمنت‌ها',
      tournamentsSub: 'مسابقات فعال',
      privateRoom: 'اتاق خصوصی',
      privateRoomSub: 'بازی با دوستان',
      spectate: 'تماشا',
      spectateSub: 'میزهای زنده',
      missions: 'ماموریت‌ها',
      featured: 'ویژه‌ها',
      boosters: 'تقویت‌کننده‌ها',
      doubleXp: 'XP دوبل',
      doubleXpDesc: 'XP بازی پایان یافته را دو برابر کن',
      doubleCoins: 'سکه دوبل',
      doubleCoinsDesc: 'سکه‌های جایزه برد بازی را دو برابر کن',
      reshuffle: 'بازچینش',
      reshuffleDesc: 'پخش مجدد کارت‌ها در ابتدای دست',
      findingTable: 'در حال یافتن میز',
      us: 'ما',
      them: 'حریف',
      hokm: 'حکم',
      dealing: 'در حال پخش کارت‌ها...',
      choosingHokm: 'انتخاب حکم...',
      yourTurn: '⚡ نوبت شماست',
      findingHakem: 'تعیین حاکم اولیه (آس آوردن)...',
      liveSpectate: 'تماشای زنده',
      leaderboard: 'جدول رده‌بندی',
      profile: 'پروفایل',
      more: 'بیشتر',
      clans: 'اتحادها',
      friends: 'دوستان',
      messages: 'پیام‌ها',
      notifications: 'اعلان‌ها',
      musicBox: 'جعبه موسیقی',
      settings: 'تنظیمات',
      rarity_common: 'معمولی',
      rarity_rare: 'کمیاب',
      rarity_special: 'خاص',
      rarity_epic: 'حماسی',
      rarity_legendary: 'افسانه‌ای',
      suit_spades: 'پیک',
      suit_hearts: 'دل',
      suit_clubs: 'خاج',
      suit_diamonds: 'خشت',
      tier_normal: 'عادی',
      tier_advanced: 'پیشرفته',
      tier_pro: 'حرفه‌ای',
      tier_legendary: 'افسانه‌ای'
    },
    en: {
      appName: 'Hokm Master',
      appSub: 'PERSIAN TRUMP',
      navHome: 'Home',
      navLeaderboard: 'Ranks',
      navProfile: 'Profile',
      navMore: 'More',
      market: 'Shop',
      vip: 'VIP',
      level: 'Lv.',
      guest: 'Guest',
      verified: 'Verified',
      coins: 'Coins',
      diamonds: 'Diamonds',
      tickets: 'Tickets',
      hands: 'Hands',
      entry: 'Entry',
      free: 'Free',
      owned: 'Owned',
      equipped: 'Active',
      equip: 'Equip',
      buy: 'Buy',
      cancel: 'Cancel',
      close: 'Close',
      save: 'Save',
      confirm: 'Confirm',
      all: 'All',
      search: 'Search...',
      start: 'Play',
      findMatch: 'Find Match',
      cancelSearch: 'Cancel Search',
      secureTitle: 'Secure Your Account',
      secureDesc: 'Link your phone number to protect progress and coins.',
      secureBtn: 'Link Now',
      dailyRewards: 'Daily Rewards',
      claim: 'Claim',
      claimed: 'Claimed',
      freeCoins: 'Free Bonus',
      freeCoinsSub: 'Hourly Coin Gift',
      quickPlay: 'Quick Play',
      quickPlayDesc: 'Join a live Hokm table instantly',
      quickPlayModalTitle: 'Quick Play',
      quickPlayModalSub: 'Pick a tier to match with players of your level.',
      otherModes: 'Other Game Modes',
      tournaments: 'Tournaments',
      tournamentsSub: 'Active Cups',
      privateRoom: 'Private Room',
      privateRoomSub: 'Play w/ Friends',
      spectate: 'Spectate',
      spectateSub: 'Live Tables',
      missions: 'Missions',
      featured: 'Featured',
      boosters: 'Boosters',
      doubleXp: 'Double XP',
      doubleXpDesc: 'Double the XP earned after match ends',
      doubleCoins: 'Double Coins',
      doubleCoinsDesc: 'Double your winning coin reward',
      reshuffle: 'Reshuffle',
      reshuffleDesc: 'Redeal cards at the start of a hand',
      findingTable: 'Finding a Table',
      us: 'Us',
      them: 'Them',
      hokm: 'Hokm',
      dealing: 'Dealing cards...',
      choosingHokm: 'Choosing Hokm...',
      yourTurn: '⚡ Your Turn',
      findingHakem: 'Determining Hakem (First Ace)...',
      liveSpectate: 'Live Spectate',
      leaderboard: 'Leaderboard',
      profile: 'Profile',
      more: 'More',
      clans: 'Clans',
      friends: 'Friends',
      messages: 'Messages',
      notifications: 'Notifications',
      musicBox: 'Music Box',
      settings: 'Settings',
      rarity_common: 'Common',
      rarity_rare: 'Rare',
      rarity_special: 'Special',
      rarity_epic: 'Epic',
      rarity_legendary: 'Legendary',
      suit_spades: 'Spades',
      suit_hearts: 'Hearts',
      suit_clubs: 'Clubs',
      suit_diamonds: 'Diamonds',
      tier_normal: 'Normal',
      tier_advanced: 'Advanced',
      tier_pro: 'Pro',
      tier_legendary: 'Legendary'
    }
  };

  const RANKS = [
    { minLevel: 1, fa: 'تازه‌کار', en: 'Rookie', badge: '🌱' },
    { minLevel: 3, fa: 'شاگرد', en: 'Apprentice', badge: '🃏' },
    { minLevel: 5, fa: 'رقیب', en: 'Contender', badge: '⚔️' },
    { minLevel: 8, fa: 'استادکار', en: 'Master', badge: '🎯' },
    { minLevel: 12, fa: 'حاکم ۱', en: 'Hakem I', badge: '👑' },
    { minLevel: 16, fa: 'حاکم ۲', en: 'Hakem II', badge: '👑' },
    { minLevel: 21, fa: 'وزیر', en: 'Vizier', badge: '💎' },
    { minLevel: 28, fa: 'سلطان', en: 'Sultan', badge: '🏆' },
    { minLevel: 36, fa: 'افسانه‌ای', en: 'Legend', badge: '🌟' }
  ];

  let currentLang = 'fa';

  function setLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'fa';
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'fa' ? 'rtl' : 'ltr';
  }

  function getLang() {
    return currentLang;
  }

  function t(key) {
    return (DICT[currentLang] && DICT[currentLang][key]) || DICT.fa[key] || key;
  }

  function toDigits(input) {
    const str = String(input);
    if (currentLang !== 'fa') return str;
    return str.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
  }

  function formatNumber(num) {
    const n = Math.floor(Number(num) || 0);
    const formatted = n.toLocaleString('en-US');
    return toDigits(formatted);
  }

  function formatCompact(num) {
    const n = Number(num) || 0;
    if (n >= 1000000) {
      const m = (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1);
      return toDigits(m) + 'M';
    }
    if (n >= 10000) {
      const k = (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1);
      return toDigits(k) + 'k';
    }
    return formatNumber(n);
  }

  function formatClock(totalSeconds) {
    const sec = Math.max(0, Math.floor(totalSeconds));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (v) => String(v).padStart(2, '0');
    const out = h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
    return toDigits(out);
  }

  function getRankInfo(level) {
    let matched = RANKS[0];
    for (let i = 0; i < RANKS.length; i++) {
      if (level >= RANKS[i].minLevel) matched = RANKS[i];
    }
    return {
      title: currentLang === 'fa' ? matched.fa : matched.en,
      badge: matched.badge
    };
  }

  function xpForLevel(level) {
    return Math.floor(250 + (level - 1) * 180 + Math.pow(level - 1, 1.35) * 45);
  }

  return {
    setLang,
    getLang,
    t,
    toDigits,
    formatNumber,
    formatCompact,
    formatClock,
    getRankInfo,
    xpForLevel
  };
})();
