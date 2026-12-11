window.HokmWorld = (function () {
  const BOTS = [
    { id: 'b1', name: 'آرش_تهران', level: 24, avatar: 'av_khorram_shah', frame: 'fr_persepolis', skill: 2140, online: true },
    { id: 'b2', name: 'سارا_شیراز', level: 19, avatar: 'av_ruby_queen', frame: 'fr_narcissus', skill: 1980, online: true },
    { id: 'b3', name: 'امیرحاکم', level: 31, avatar: 'av_yalda_leopard', frame: 'fr_lantern', skill: 2390, online: true },
    { id: 'b4', name: 'پویا_اصفهان', level: 15, avatar: 'av_lenj_captain', frame: 'fr_turquoise', skill: 1840, online: true },
    { id: 'b5', name: 'نگار_مستر', level: 22, avatar: 'av_yalda_storyteller', frame: 'fr_lantern', skill: 2075, online: true },
    { id: 'b6', name: 'مهدی_تبریز', level: 28, avatar: 'av_simorgh', frame: 'fr_persepolis', skill: 2260, online: false },
    { id: 'b7', name: 'فرهاد_کُت‌زن', level: 17, avatar: 'av_dervish', frame: 'fr_elamite', skill: 1910, online: true },
    { id: 'b8', name: 'نیلوفر۹۹', level: 12, avatar: 'av_classic', frame: 'fr_narcissus', skill: 1715, online: true },
    { id: 'b9', name: 'سهراب_شاهنامه', level: 37, avatar: 'av_khorram_shah', frame: 'fr_persepolis', skill: 2610, online: true },
    { id: 'b10', name: 'کیان_گیلان', level: 14, avatar: 'av_lenj_captain', frame: 'fr_none', skill: 1790, online: false },
    { id: 'b11', name: 'پارسا_البرز', level: 20, avatar: 'av_simorgh', frame: 'fr_turquoise', skill: 2020, online: true },
    { id: 'b12', name: 'یلدا_بانو', level: 26, avatar: 'av_yalda_storyteller', frame: 'fr_lantern', skill: 2195, online: true },
    { id: 'b13', name: 'شایان_بندر', level: 9, avatar: 'av_lenj_captain', frame: 'fr_elamite', skill: 1620, online: true },
    { id: 'b14', name: 'رضا_کرمان', level: 18, avatar: 'av_dervish', frame: 'fr_none', skill: 1930, online: false },
    { id: 'b15', name: 'تارا_شمال', level: 29, avatar: 'av_ruby_queen', frame: 'fr_persepolis', skill: 2310, online: true }
  ];

  function pickMatchBots(count) {
    const shuffled = BOTS.slice().sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  const LIVE_TABLES = [
    {
      id: 'lt_1',
      mode: 'casual',
      tier: 'normal',
      entry: 500,
      handNum: 1,
      targetHands: 2,
      scoreUs: 0,
      scoreThem: 0,
      viewers: 14,
      hasFriend: false,
      createdAgo: 2,
      players: [BOTS[0], BOTS[1], BOTS[3], BOTS[7]]
    },
    {
      id: 'lt_2',
      mode: 'casual',
      tier: 'advanced',
      entry: 2500,
      handNum: 2,
      targetHands: 3,
      scoreUs: 1,
      scoreThem: 1,
      viewers: 31,
      hasFriend: true,
      createdAgo: 5,
      players: [BOTS[2], BOTS[4], BOTS[6], BOTS[10]]
    },
    {
      id: 'lt_3',
      mode: 'casual',
      tier: 'pro',
      entry: 15000,
      handNum: 4,
      targetHands: 5,
      scoreUs: 3,
      scoreThem: 2,
      viewers: 68,
      hasFriend: false,
      createdAgo: 1,
      players: [BOTS[8], BOTS[11], BOTS[5], BOTS[14]]
    },
    {
      id: 'lt_4',
      mode: 'casual',
      tier: 'legendary',
      entry: 50000,
      handNum: 5,
      targetHands: 7,
      scoreUs: 4,
      scoreThem: 3,
      viewers: 142,
      hasFriend: false,
      createdAgo: 3,
      players: [BOTS[8], BOTS[2], BOTS[14], BOTS[11]]
    },
    {
      id: 'lt_5',
      mode: 'tournament',
      tier: 'pro',
      entry: 5000,
      handNum: 3,
      targetHands: 5,
      scoreUs: 2,
      scoreThem: 1,
      viewers: 95,
      hasFriend: true,
      cupName: 'جام بلده (۱۴) • نیمه‌نهایی',
      createdAgo: 1,
      players: [BOTS[0], BOTS[4], BOTS[1], BOTS[12]]
    },
    {
      id: 'lt_6',
      mode: 'tournament',
      tier: 'advanced',
      entry: 5000,
      handNum: 2,
      targetHands: 3,
      scoreUs: 1,
      scoreThem: 0,
      viewers: 53,
      hasFriend: false,
      cupName: 'جام آق قلا (۱۸) • یک‌چهارم',
      createdAgo: 4,
      players: [BOTS[3], BOTS[6], BOTS[9], BOTS[13]]
    }
  ];

  const TOURNAMENTS = [
    {
      id: 'tr_baladeh_14',
      name: 'جام بلده (۱۴)',
      status: 'ثبت‌نام',
      minLevel: 1,
      levelText: 'همه سطوح',
      format: 'تک‌حذفی',
      capacity: 64,
      registered: 49,
      startsInSec: 43 * 60 + 32,
      entryTickets: 4,
      prizeCoins: 120000,
      prizeDiamonds: 150,
      handsPerMatch: 3
    },
    {
      id: 'tr_aqgala_18',
      name: 'جام آق قلا (۱۸)',
      status: 'ثبت‌نام',
      minLevel: 3,
      levelText: 'سطح ۳ به بالا',
      format: 'تک‌حذفی',
      capacity: 64,
      registered: 38,
      startsInSec: 2 * 3600 + 15 * 60,
      entryTickets: 6,
      prizeCoins: 240000,
      prizeDiamonds: 280,
      handsPerMatch: 5
    },
    {
      id: 'tr_bijar_23',
      name: 'جام بیجار (۲۳)',
      status: 'ثبت‌نام',
      minLevel: 5,
      levelText: 'سطح ۵ به بالا',
      format: 'تک‌حذفی',
      capacity: 64,
      registered: 27,
      startsInSec: 5 * 3600 + 40 * 60,
      entryTickets: 8,
      prizeCoins: 450000,
      prizeDiamonds: 500,
      handsPerMatch: 5
    },
    {
      id: 'tr_yalda_grand',
      name: 'جام بزرگ شب یلدا (۷)',
      status: 'ویژه فصل',
      minLevel: 1,
      levelText: 'سطح ۱ به بالا',
      format: 'تک‌حذفی',
      capacity: 128,
      registered: 102,
      startsInSec: 11 * 3600 + 12 * 60,
      entryTickets: 10,
      prizeCoins: 900000,
      prizeDiamonds: 1000,
      handsPerMatch: 7
    }
  ];

  const CHAMPIONS = [
    { id: 'ch_1', cup: 'جام بیستون (۱۲)', date: '۱۴۰۵/۰۹/۱۹', prize: '۳۵۰,۰۰۰ سکه', playersCount: 64, winner: BOTS[8], runnerUp: BOTS[2] },
    { id: 'ch_2', cup: 'جام تفت (۹)', date: '۱۴۰۵/۰۹/۱۷', prize: '۲۰۰,۰۰۰ سکه', playersCount: 64, winner: BOTS[14], runnerUp: BOTS[0] },
    { id: 'ch_3', cup: 'جام سردشت (۱۵)', date: '۱۴۰۵/۰۹/۱۴', prize: '۱۸۰,۰۰۰ سکه', playersCount: 64, winner: BOTS[5], runnerUp: BOTS[11] },
    { id: 'ch_4', cup: 'جام میانه (۷)', date: '۱۴۰۵/۰۹/۱۱', prize: '۱۵۰,۰۰۰ سکه', playersCount: 64, winner: BOTS[4], runnerUp: BOTS[1] },
    { id: 'ch_5', cup: 'جام نمین (۱۱)', date: '۱۴۰۵/۰۹/۰۸', prize: '۱۲۰,۰۰۰ سکه', playersCount: 64, winner: BOTS[2], runnerUp: BOTS[10] }
  ];

  const MEDAL_LEADERS = [
    { bot: BOTS[8], gold: 9, silver: 4, bronze: 3 },
    { bot: BOTS[2], gold: 7, silver: 6, bronze: 2 },
    { bot: BOTS[14], gold: 6, silver: 3, bronze: 5 },
    { bot: BOTS[5], gold: 5, silver: 5, bronze: 4 },
    { bot: BOTS[0], gold: 4, silver: 7, bronze: 2 },
    { bot: BOTS[11], gold: 4, silver: 4, bronze: 6 },
    { bot: BOTS[4], gold: 3, silver: 5, bronze: 3 },
    { bot: BOTS[1], gold: 2, silver: 4, bronze: 5 }
  ];

  const CLANS = [
    {
      id: 'cl_1',
      name: 'سلاطین حکم',
      emblem: '👑',
      privacy: 'public',
      level: 14,
      members: 59,
      maxMembers: 60,
      power: 148200,
      desc: 'اتحاد حرفه‌ای‌ترین بازیکنان حکم مستر؛ شرط ماندگاری فعالیت هفتگی و بازی تیمی.'
    },
    {
      id: 'cl_2',
      name: 'با جنبه‌ها',
      emblem: '🎭',
      privacy: 'public',
      level: 11,
      members: 48,
      maxMembers: 60,
      power: 112450,
      desc: 'اینجا برد و باخت مهم نیست، کل‌کل محترمانه و رفاقت مهمه!'
    },
    {
      id: 'cl_3',
      name: 'جمع باحالا',
      emblem: '🔥',
      privacy: 'public',
      level: 9,
      members: 41,
      maxMembers: 50,
      power: 89600,
      desc: 'اتاق خصوصی هر شب ساعت ۱۰ به همراه تورنمنت داخلی.'
    },
    {
      id: 'cl_4',
      name: 'کاربران ویژه',
      emblem: '💎',
      privacy: 'private',
      level: 16,
      members: 54,
      maxMembers: 60,
      power: 176900,
      desc: 'ورود فقط با تایید فرمانده اتحاد و مهارت بالای ۱۸۰۰.'
    },
    {
      id: 'cl_5',
      name: 'کوروش کبیر',
      emblem: '🦅',
      privacy: 'public',
      level: 13,
      members: 52,
      maxMembers: 60,
      power: 134800,
      desc: 'پندار نیک، گفتار نیک، بازی نیک! افتخارآفرینان فصل ۷.'
    },
    {
      id: 'cl_6',
      name: 'شب‌زنده‌داران یلدا',
      emblem: '🌙',
      privacy: 'private',
      level: 8,
      members: 33,
      maxMembers: 50,
      power: 72100,
      desc: 'مخصوص بازیکنانی که تا صبح پای میز حکم بیدارند.'
    }
  ];

  function getLeaderboard(period, userState) {
    const mult = period === 'daily' ? 0.14 : period === 'weekly' ? 0.42 : period === 'all' ? 3.2 : 1;
    const rows = BOTS.map((b, idx) => {
      const games = Math.max(8, Math.round((45 + (15 - idx) * 14) * mult));
      const wins = Math.max(4, Math.round(games * (0.52 + (b.level % 7) * 0.03)));
      const score = Math.round((b.skill - 1100) * mult * 1.45);
      return {
        id: b.id,
        name: b.name,
        level: b.level,
        avatar: b.avatar,
        frame: b.frame,
        games,
        wins,
        score,
        isMe: false
      };
    });

    const myScore = Math.max(120, Math.round((userState.stats.skill - 1100 + userState.stats.wins * 45) * mult));
    rows.push({
      id: 'me',
      name: userState.user.name,
      level: userState.user.level,
      avatar: userState.equipped.avatar,
      frame: userState.equipped.frame,
      games: userState.stats.games,
      wins: userState.stats.wins,
      score: myScore,
      isMe: true
    });

    rows.sort((a, b) => b.score - a.score);
    return rows.map((r, i) => ({ ...r, rank: i + 1 }));
  }

  function getInitialNotifications() {
    return [
      {
        id: 'n1',
        category: 'system',
        title: 'فصل ۷ (فصل یلدا) آغاز شد!',
        body: '۱۱ آیتم کلکسیونی جدید شامل پلنگ یلدا، میز انار و ورق یلدا در بازار قرار گرفت.',
        time: '۱۰ دقیقه پیش',
        read: false
      },
      {
        id: 'n2',
        category: 'tournaments',
        title: 'ثبت‌نام جام بلده (۱۴) باز است',
        body: 'ظرفیت ۶۴ نفره تک‌حذفی به زودی تکمیل می‌شود. با ۴ بلیت وارد رقابت شوید.',
        time: '۳۵ دقیقه پیش',
        read: false
      },
      {
        id: 'n3',
        category: 'missions',
        title: 'ماموریت‌های روزانه آماده دریافت',
        body: 'ماموریت «گرم کردن» و «ست به ست» را تکمیل کنید و سکه رایگان بگیرید.',
        time: '۲ ساعت پیش',
        read: false
      },
      {
        id: 'n4',
        category: 'financial',
        title: 'هدیه خوش‌آمدگویی واریز شد',
        body: 'مبلغ ۱۰,۰۰۰ سکه، ۱۰۰ الماس و ۶ بلیت تورنمنت به حساب شما اضافه شد.',
        time: 'دیروز',
        read: true
      },
      {
        id: 'n5',
        category: 'offers',
        title: 'پیشنهاد ویژه VIP فصل یلدا',
        body: 'با عضویت VIP، ۲۵٪ جایزه بیشتر بگیرید و آهنگ دلخواه خود را روی میز پخش کنید.',
        time: '۲ روز پیش',
        read: true
      }
    ];
  }

  function getInitialMessages() {
    return {
      private: [
        { id: 'pm1', sender: 'سارا_شیراز', text: 'سلام! پایه هستی یه دست پیشرفته بزنیم؟', time: '۱۴:۱۲', mine: false }
      ],
      public: [
        { id: 'pub1', sender: 'امیرحاکم', text: 'بچه‌ها جام بلده ۴۳ دقیقه دیگه شروع میشه، بلیت یادتون نره!', time: '۱۴:۰۵', mine: false },
        { id: 'pub2', sender: 'فرهاد_کُت‌زن', text: 'کی میاد اتاق خصوصی؟ کد بدید بیام.', time: '۱۴:۱۱', mine: false },
        { id: 'pub3', sender: 'یلدا_بانو', text: 'میز انار جدید بازار خیلی خفنه 😍', time: '۱۴:۱۸', mine: false }
      ],
      court: [
        { id: 'crt1', sender: 'دربار حکم مستر', text: 'به تالار دربار خوش آمدید! اساتید سطح بالا در این بخش تجربیات حکم خود را به اشتراک می‌گذارند.', time: '۱۲:۰۰', mine: false },
        { id: 'crt2', sender: 'سهراب_شاهنامه', text: 'قانون طلایی حکم: وقتی حاکم یارته، خال تک خودت رو زود رد کن تا بتونه ببره.', time: '۱۳:۴۰', mine: false }
      ],
      clan: []
    };
  }

  return {
    BOTS,
    LIVE_TABLES,
    TOURNAMENTS,
    CHAMPIONS,
    MEDAL_LEADERS,
    CLANS,
    pickMatchBots,
    getLeaderboard,
    getInitialNotifications,
    getInitialMessages
  };
})();
