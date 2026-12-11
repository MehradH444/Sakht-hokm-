window.HokmState = (function () {
  const STORAGE_KEY = 'hokm_master_pwa_state_v1';
  const listeners = new Set();
  let state = null;

  function createDefaultState() {
    const randNum = Math.floor(1000 + Math.random() * 8999);
    const defaultName = 'Guest3178';
    return {
      version: 1,
      user: {
        id: 'u_' + randNum,
        name: defaultName,
        phone: null,
        isGuest: true,
        level: 1,
        xp: 40,
        inviteCode: 'HKM-' + randNum,
        invitedCount: 0,
        vipUntil: 0,
        badges: [],
        createdAt: Date.now()
      },
      wallet: {
        coins: 10000,
        diamonds: 120,
        tickets: 6
      },
      boosters: {
        reshuffle: 2,
        doubleXp: 1,
        doubleCoins: 1
      },
      activeBoosters: {
        doubleXp: false,
        doubleCoins: false
      },
      owned: {
        avatar: ['av_classic'],
        frame: ['fr_none'],
        cardBack: ['cb_classic'],
        cardFace: ['cf_classic'],
        table: ['tb_emerald'],
        phrase: ['ph_salam', 'ph_afarin', 'ph_fast'],
        sticker: ['st_crown', 'st_fire']
      },
      equipped: {
        avatar: 'av_classic',
        frame: 'fr_none',
        cardBack: 'cb_classic',
        cardFace: 'cf_classic',
        table: 'tb_emerald'
      },
      stats: {
        skill: 1500,
        wins: 0,
        games: 0,
        likes: 4,
        dislikes: 0,
        handsWon: 0,
        hakemWins: 0,
        tricksWon: 0,
        kotsMade: 0,
        chatSent: 0,
        gamesPlayedSession: 0,
        medals: { gold: 0, silver: 0, bronze: 0 }
      },
      daily: {
        lastClaimDate: null,
        streak: 0,
        lastFreeBonusAt: 0
      },
      missionsClaimed: {},
      registeredTournaments: [],
      clan: null,
      friends: {
        list: ['b2', 'b4'],
        requests: ['b5', 'b11'],
        blocked: []
      },
      messages: window.HokmWorld ? window.HokmWorld.getInitialMessages() : { private: [], public: [], court: [], clan: [] },
      notifications: window.HokmWorld ? window.HokmWorld.getInitialNotifications() : [],
      music: {
        trackId: 'default',
        volume: 70,
        enabled: true,
        customName: null
      },
      settings: {
        vibration: true,
        sfx: true,
        music: true,
        notificationsEnabled: true,
        notifPrefs: {
          system: true,
          financial: true,
          missions: true,
          tournaments: true,
          social: true,
          offers: true,
          messages: true,
          clan: true
        },
        privacy: {
          whoCanMessage: 'all',
          showOnline: true,
          whoCanInvite: 'all'
        },
        lang: 'fa'
      }
    };
  }

  function deepMerge(target, source) {
    if (!source || typeof source !== 'object') return target;
    const out = Array.isArray(target) ? target.slice() : Object.assign({}, target);
    Object.keys(source).forEach((key) => {
      const sv = source[key];
      const tv = out[key];
      if (sv && typeof sv === 'object' && !Array.isArray(sv) && tv && typeof tv === 'object' && !Array.isArray(tv)) {
        out[key] = deepMerge(tv, sv);
      } else if (sv !== undefined) {
        out[key] = sv;
      }
    });
    return out;
  }

  function init() {
    const def = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = deepMerge(def, parsed);
      } else {
        state = def;
        save(false);
      }
    } catch (e) {
      console.warn('[State] Resetting due to storage error:', e);
      state = def;
    }
    if (window.HokmI18n) {
      window.HokmI18n.setLang(state.settings.lang || 'fa');
    }
    return state;
  }

  function get() {
    if (!state) init();
    return state;
  }

  function save(shouldNotify) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('[State] Failed to persist localStorage:', e);
    }
    if (shouldNotify !== false) {
      notify();
    }
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (e) {
        console.error('[State] Listener error:', e);
      }
    });
  }

  /* ==================== VIP & Economy ==================== */
  function isVip() {
    return (get().user.vipUntil || 0) > Date.now();
  }

  function getVipDaysLeft() {
    const diff = (get().user.vipUntil || 0) - Date.now();
    if (diff <= 0) return 0;
    return Math.ceil(diff / (24 * 3600 * 1000));
  }

  function addCoins(amount) {
    const n = Math.floor(Number(amount) || 0);
    if (n === 0) return;
    get().wallet.coins = Math.max(0, get().wallet.coins + n);
    save();
  }

  function spendCoins(amount) {
    const n = Math.floor(Number(amount) || 0);
    if (get().wallet.coins < n) return false;
    get().wallet.coins -= n;
    save();
    return true;
  }

  function addDiamonds(amount) {
    const n = Math.floor(Number(amount) || 0);
    if (n === 0) return;
    get().wallet.diamonds = Math.max(0, get().wallet.diamonds + n);
    save();
  }

  function spendDiamonds(amount) {
    const n = Math.floor(Number(amount) || 0);
    if (get().wallet.diamonds < n) return false;
    get().wallet.diamonds -= n;
    save();
    return true;
  }

  function addTickets(amount) {
    const n = Math.floor(Number(amount) || 0);
    if (n === 0) return;
    get().wallet.tickets = Math.max(0, get().wallet.tickets + n);
    save();
  }

  function spendTickets(amount) {
    const n = Math.floor(Number(amount) || 0);
    if (get().wallet.tickets < n) return false;
    get().wallet.tickets -= n;
    save();
    return true;
  }

  /* ==================== Level & XP ==================== */
  function addXp(amount) {
    const st = get();
    const gain = Math.max(0, Math.floor(amount));
    st.user.xp += gain;
    let leveledUp = false;
    while (st.user.xp >= window.HokmI18n.xpForLevel(st.user.level)) {
      st.user.xp -= window.HokmI18n.xpForLevel(st.user.level);
      st.user.level += 1;
      leveledUp = true;
      st.wallet.coins += 500;
      addNotification('system', 'ارتقای سطح به ' + window.HokmI18n.formatNumber(st.user.level) + '!', 'تبریک! ۵۰۰ سکه پاداش ارتقای سطح به حساب شما واریز شد.');
    }
    checkBadges();
    save();
    return leveledUp;
  }

  function checkBadges() {
    const st = get();
    const badges = new Set(st.user.badges || []);
    if (st.stats.wins >= 1) badges.add('first_win');
    if (st.stats.kotsMade >= 1) badges.add('kot_master');
    if (st.user.level >= 5) badges.add('level_5');
    if (isVip()) badges.add('vip_member');
    if (!st.user.isGuest) badges.add('verified_acc');
    if (st.stats.wins >= 10) badges.add('ten_wins');
    st.user.badges = Array.from(badges);
  }

  /* ==================== Market Ownership & Equip ==================== */
  function isOwned(category, id) {
    const list = get().owned[category] || [];
    return list.includes(id);
  }

  function buyItem(category, id) {
    const item = window.HokmCatalog.findById(category, id);
    if (!item) return { ok: false, msg: 'آیتم پیدا نشد.' };
    if (isOwned(category, id)) return { ok: false, msg: 'این آیتم را قبلاً خریداری کرده‌اید.' };
    if (item.vipOnly && !isVip()) {
      return { ok: false, msg: 'این آیتم ویژه اعضای VIP است.' };
    }
    if (item.price > 0) {
      if (item.currency === 'diamonds') {
        if (!spendDiamonds(item.price)) return { ok: false, msg: 'موجودی الماس کافی نیست!' };
      } else {
        if (!spendCoins(item.price)) return { ok: false, msg: 'موجودی سکه کافی نیست!' };
      }
    }
    if (!get().owned[category]) get().owned[category] = [];
    get().owned[category].push(id);
    if (['avatar', 'frame', 'cardBack', 'cardFace', 'table'].includes(category)) {
      get().equipped[category] = id;
    }
    addNotification('financial', 'خرید موفق از بازار', 'آیتم «' + (item.name || item.text) + '» به کلکسیون شما اضافه شد.');
    save();
    return { ok: true, msg: 'خرید با موفقیت انجام و فعال شد!' };
  }

  function equipItem(category, id) {
    if (!isOwned(category, id)) return false;
    if (['avatar', 'frame', 'cardBack', 'cardFace', 'table'].includes(category)) {
      get().equipped[category] = id;
      save();
      return true;
    }
    return false;
  }

  function buyVipPlan(planId) {
    const plan = window.HokmCatalog.VIP_PLANS.find((p) => p.id === planId);
    if (!plan) return { ok: false, msg: 'طرح VIP یافت نشد.' };
    if (plan.currency === 'diamonds') {
      if (!spendDiamonds(plan.price)) return { ok: false, msg: 'موجودی الماس کافی نیست!' };
    } else {
      if (!spendCoins(plan.price)) return { ok: false, msg: 'موجودی سکه کافی نیست!' };
    }
    const now = Date.now();
    const base = Math.max(now, get().user.vipUntil || 0);
    get().user.vipUntil = base + plan.days * 24 * 3600 * 1000;
    if (!get().owned.phrase.includes('ph_masters')) {
      get().owned.phrase.push('ph_masters');
    }
    checkBadges();
    addNotification('financial', 'اشتراک VIP فعال شد 👑', plan.title + ' به اعتبار VIP شما اضافه گردید.');
    save();
    return { ok: true, msg: 'اشتراک VIP با موفقیت فعال شد!' };
  }

  function buyTicketPack(itemId) {
    const item = window.HokmCatalog.TICKET_ITEMS.find((t) => t.id === itemId);
    if (!item) return { ok: false, msg: 'آیتم یافت نشد.' };
    if (!spendCoins(item.price)) return { ok: false, msg: 'موجودی سکه کافی نیست!' };
    get().wallet.tickets += item.gives.tickets;
    save();
    return { ok: true, msg: item.name + ' با موفقیت خریداری شد.' };
  }

  function buyBoosterPack(itemId) {
    const item = window.HokmCatalog.BOOSTER_ITEMS.find((b) => b.id === itemId);
    if (!item) return { ok: false, msg: 'تقویت‌کننده یافت نشد.' };
    if (item.currency === 'diamonds') {
      if (!spendDiamonds(item.price)) return { ok: false, msg: 'موجودی الماس کافی نیست!' };
    } else {
      if (!spendCoins(item.price)) return { ok: false, msg: 'موجودی سکه کافی نیست!' };
    }
    get().boosters[item.key] = (get().boosters[item.key] || 0) + item.qty;
    save();
    return { ok: true, msg: item.name + ' به موجودی اضافه شد.' };
  }

  function buyBundle(bundleId) {
    const bn = window.HokmCatalog.BUNDLES.find((b) => b.id === bundleId);
    if (!bn) return { ok: false, msg: 'بسته یافت نشد.' };
    if (bn.currency === 'diamonds') {
      if (!spendDiamonds(bn.price)) return { ok: false, msg: 'موجودی الماس کافی نیست!' };
    } else {
      if (!spendCoins(bn.price)) return { ok: false, msg: 'موجودی سکه کافی نیست!' };
    }
    const g = bn.gives;
    if (g.coins) get().wallet.coins += g.coins;
    if (g.diamonds) get().wallet.diamonds += g.diamonds;
    if (g.tickets) get().wallet.tickets += g.tickets;
    if (g.reshuffle) get().boosters.reshuffle += g.reshuffle;
    if (g.doubleXp) get().boosters.doubleXp += g.doubleXp;
    if (g.doubleCoins) get().boosters.doubleCoins += g.doubleCoins;
    addNotification('financial', 'بسته ویژه خریداری شد', bn.name + ' به حساب شما اضافه شد.');
    save();
    return { ok: true, msg: bn.name + ' با موفقیت دریافت شد!' };
  }

  function toggleActiveBooster(key) {
    const st = get();
    if (!st.boosters[key] || st.boosters[key] <= 0) return false;
    st.activeBoosters[key] = !st.activeBoosters[key];
    save();
    return true;
  }

  function consumeBooster(key) {
    const st = get();
    if ((st.boosters[key] || 0) <= 0) return false;
    st.boosters[key] -= 1;
    if (key in st.activeBoosters) st.activeBoosters[key] = false;
    save();
    return true;
  }

  /* ==================== Daily & Free Bonus ==================== */
  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function canClaimDaily() {
    return get().daily.lastClaimDate !== getTodayKey();
  }

  function claimDailyReward() {
    if (!canClaimDaily()) return { ok: false, msg: 'جایزه امروز را قبلاً دریافت کرده‌اید.' };
    const st = get();
    const idx = st.daily.streak % window.HokmCatalog.DAILY_REWARDS.length;
    const reward = window.HokmCatalog.DAILY_REWARDS[idx];
    if (reward.type === 'coins') st.wallet.coins += reward.amount;
    else if (reward.type === 'diamonds') st.wallet.diamonds += reward.amount;
    else if (reward.type === 'tickets') st.wallet.tickets += reward.amount;
    else if (reward.type === 'bundle') {
      st.wallet.coins += reward.coins;
      st.wallet.diamonds += reward.diamonds;
    }
    st.daily.lastClaimDate = getTodayKey();
    st.daily.streak += 1;
    addNotification('financial', 'جایزه روزانه دریافت شد 🎁', reward.label + ' به حساب شما واریز گردید.');
    save();
    return { ok: true, reward };
  }

  function getFreeBonusCooldownSec() {
    const COOLDOWN_MS = 3600 * 1000;
    const elapsed = Date.now() - (get().daily.lastFreeBonusAt || 0);
    if (elapsed >= COOLDOWN_MS) return 0;
    return Math.ceil((COOLDOWN_MS - elapsed) / 1000);
  }

  function claimFreeHourlyBonus() {
    const cd = getFreeBonusCooldownSec();
    if (cd > 0) return { ok: false, msg: 'پاداش بعدی تا ' + window.HokmI18n.formatClock(cd) + ' دیگر آماده می‌شود.' };
    const amount = isVip() ? 450 : 300;
    get().wallet.coins += amount;
    get().daily.lastFreeBonusAt = Date.now();
    save();
    return { ok: true, amount };
  }

  /* ==================== Missions ==================== */
  function getMissionProgress(mission) {
    const val = get().stats[mission.metric] || 0;
    const claimed = Boolean(get().missionsClaimed[mission.id]);
    return {
      current: Math.min(val, mission.target),
      target: mission.target,
      completed: val >= mission.target,
      claimed
    };
  }

  function claimMission(missionId) {
    const mission = window.HokmCatalog.MISSIONS.find((m) => m.id === missionId);
    if (!mission) return { ok: false, msg: 'ماموریت یافت نشد.' };
    const prog = getMissionProgress(mission);
    if (!prog.completed) return { ok: false, msg: 'این ماموریت هنوز کامل نشده است.' };
    if (prog.claimed) return { ok: false, msg: 'جایزه این ماموریت قبلاً دریافت شده است.' };
    const st = get();
    st.missionsClaimed[missionId] = true;
    if (mission.reward.coins) st.wallet.coins += mission.reward.coins;
    if (mission.reward.diamonds) st.wallet.diamonds += mission.reward.diamonds;
    if (mission.reward.tickets) st.wallet.tickets += mission.reward.tickets;
    if (mission.reward.xp) addXp(mission.reward.xp);
    addNotification('missions', 'جایزه ماموریت دریافت شد', 'ماموریت «' + mission.title + '» با موفقیت تکمیل شد.');
    save();
    return { ok: true, mission };
  }

  /* ==================== Match Result Recording ==================== */
  function recordMatchResult(summary) {
    const st = get();
    const won = Boolean(summary.won);
    const tier = summary.tier || window.HokmCatalog.QUICK_PLAY_TIERS[0];

    st.stats.games += 1;
    st.stats.gamesPlayedSession += 1;
    st.stats.handsWon += summary.handsWon || 0;
    st.stats.tricksWon += summary.tricksWon || 0;
    st.stats.hakemWins += summary.hakemWins || 0;
    st.stats.kotsMade += summary.kotsMade || 0;

    if (won) {
      st.stats.wins += 1;
      st.stats.skill = Math.max(1000, st.stats.skill + (tier.skillDeltaWin || 20));
    } else {
      st.stats.skill = Math.max(1000, st.stats.skill + (tier.skillDeltaLose || -10));
    }

    let coinMult = 1;
    let xpMult = tier.xpMult || 1;
    let usedDoubleCoins = false;
    let usedDoubleXp = false;

    if (st.activeBoosters.doubleCoins && st.boosters.doubleCoins > 0) {
      coinMult *= 2;
      st.boosters.doubleCoins -= 1;
      st.activeBoosters.doubleCoins = false;
      usedDoubleCoins = true;
    }
    if (st.activeBoosters.doubleXp && st.boosters.doubleXp > 0) {
      xpMult *= 2;
      st.boosters.doubleXp -= 1;
      st.activeBoosters.doubleXp = false;
      usedDoubleXp = true;
    }

    const vipMult = isVip() ? 1.25 : 1;
    const baseCoins = won ? (summary.customWinCoins || tier.winCoins || 1000) : 0;
    const finalCoins = Math.round(baseCoins * coinMult * vipMult);
    const baseXp = won ? (tier.baseXp || 70) : Math.round((tier.baseXp || 70) * 0.4);
    const finalXp = Math.round(baseXp * xpMult * vipMult);

    if (finalCoins > 0) st.wallet.coins += finalCoins;
    if (summary.isTournament && won) {
      st.stats.medals.gold += 1;
      st.wallet.diamonds += 30;
      addNotification('tournaments', 'قهرمانی در مسابقه تورنمنت 🏆', 'یک مدال طلا و ۳۰ الماس به کلکسیون شما اضافه شد!');
    }

    const leveledUp = addXp(finalXp);
    checkBadges();
    save();

    return {
      finalCoins,
      finalXp,
      usedDoubleCoins,
      usedDoubleXp,
      vipBonus: isVip(),
      leveledUp
    };
  }

  function incrementStat(key, delta) {
    const st = get();
    st.stats[key] = (st.stats[key] || 0) + (delta || 1);
    save();
  }

  /* ==================== Tournaments ==================== */
  function registerTournament(trId) {
    const tr = window.HokmWorld.TOURNAMENTS.find((t) => t.id === trId);
    if (!tr) return { ok: false, msg: 'تورنمنت یافت نشد.' };
    if (get().registeredTournaments.includes(trId)) return { ok: false, msg: 'قبلاً در این جام ثبت‌نام کرده‌اید.' };
    if (get().user.level < tr.minLevel) {
      return { ok: false, msg: 'حداقل سطح مورد نیاز برای این جام، سطح ' + window.HokmI18n.formatNumber(tr.minLevel) + ' است.' };
    }
    if (!spendTickets(tr.entryTickets)) {
      return { ok: false, msg: 'بلیت کافی ندارید! از تب بلیت در بازار تهیه کنید.' };
    }
    get().registeredTournaments.push(trId);
    addNotification('tournaments', 'ثبت‌نام در ' + tr.name, 'جایگاه شما در جدول ۶۴ نفره ثبت شد. هر زمان آماده بودید وارد مسابقه شوید.');
    save();
    return { ok: true, tournament: tr };
  }

  /* ==================== Social: Clans, Friends, Chat, Notifs ==================== */
  function joinClan(clanObj) {
    get().clan = Object.assign({}, clanObj, { role: 'عضو', members: Math.min(clanObj.maxMembers, clanObj.members + 1) });
    get().messages.clan = [
      { id: 'cm_welcome', sender: 'سیستم اتحاد', text: 'شما به اتحاد «' + clanObj.name + '» پیوستید. خوش آمدید!', time: 'هم‌اکنون', mine: false }
    ];
    addNotification('clan', 'عضویت در اتحاد ' + clanObj.name, 'اکنون می‌توانید در چت اتحاد با هم‌تیمی‌ها گفت‌وگو کنید.');
    save();
  }

  function createClan(data) {
    const cost = 2000;
    if (!spendCoins(cost)) return { ok: false, msg: 'ساخت اتحاد نیاز به ۲,۰۰۰ سکه دارد.' };
    const newClan = {
      id: 'cl_custom_' + Date.now(),
      name: data.name.trim(),
      emblem: data.emblem || '🛡️',
      privacy: data.privacy || 'public',
      level: 1,
      members: 1,
      maxMembers: 50,
      power: get().stats.skill,
      desc: data.desc.trim() || 'اتحاد تازه تاسیس حکم مستر',
      role: 'فرمانده'
    };
    get().clan = newClan;
    get().messages.clan = [
      { id: 'cm_init', sender: 'سیستم اتحاد', text: 'اتحاد «' + newClan.name + '» با موفقیت ساخته شد!', time: 'هم‌اکنون', mine: false }
    ];
    save();
    return { ok: true, clan: newClan };
  }

  function leaveClan() {
    get().clan = null;
    get().messages.clan = [];
    save();
  }

  function acceptFriend(botId) {
    const f = get().friends;
    f.requests = f.requests.filter((id) => id !== botId);
    if (!f.list.includes(botId)) f.list.push(botId);
    addNotification('social', 'دوست جدید اضافه شد', 'اکنون می‌توانید او را به اتاق خصوصی دعوت کنید.');
    save();
  }

  function rejectFriend(botId) {
    get().friends.requests = get().friends.requests.filter((id) => id !== botId);
    save();
  }

  function addFriend(botId) {
    const f = get().friends;
    if (!f.list.includes(botId)) f.list.push(botId);
    f.requests = f.requests.filter((id) => id !== botId);
    save();
  }

  function removeFriend(botId) {
    get().friends.list = get().friends.list.filter((id) => id !== botId);
    save();
  }

  function blockUser(botId) {
    const f = get().friends;
    f.list = f.list.filter((id) => id !== botId);
    f.requests = f.requests.filter((id) => id !== botId);
    if (!f.blocked.includes(botId)) f.blocked.push(botId);
    save();
  }

  function unblockUser(botId) {
    get().friends.blocked = get().friends.blocked.filter((id) => id !== botId);
    save();
  }

  function sendChatMessage(channel, text) {
    const clean = (text || '').trim();
    if (!clean) return false;
    const now = new Date();
    const timeStr = window.HokmI18n.toDigits(
      String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')
    );
    if (!get().messages[channel]) get().messages[channel] = [];
    get().messages[channel].push({
      id: 'm_' + Date.now(),
      sender: get().user.name,
      text: clean,
      time: timeStr,
      mine: true
    });
    save();
    return true;
  }

  function addNotification(category, title, body) {
    const st = get();
    if (!st.settings.notificationsEnabled) return;
    st.notifications.unshift({
      id: 'nt_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      category: category || 'system',
      title,
      body,
      time: 'هم‌اکنون',
      read: false
    });
    if (st.notifications.length > 40) st.notifications.length = 40;
    save(false);
  }

  function markNotificationRead(id) {
    const item = get().notifications.find((n) => n.id === id);
    if (item && !item.read) {
      item.read = true;
      save();
    }
  }

  function markAllNotificationsRead() {
    get().notifications.forEach((n) => { n.read = true; });
    save();
  }

  function getUnreadNotifCount() {
    return get().notifications.filter((n) => !n.read).length;
  }

  /* ==================== Account & Settings ==================== */
  function secureAccount(phone) {
    const st = get();
    const firstTime = st.user.isGuest;
    st.user.phone = phone;
    st.user.isGuest = false;
    if (firstTime) {
      st.wallet.coins += 1000;
      st.wallet.diamonds += 20;
      addNotification('system', 'حساب شما ایمن شد 🛡️', '۱,۰۰۰ سکه و ۲۰ الماس هدیه تایید شماره موبایل به حساب شما واریز شد.');
    }
    checkBadges();
    save();
  }

  function updateProfileName(newName) {
    const clean = (newName || '').trim();
    if (clean.length < 3 || clean.length > 18) return { ok: false, msg: 'نام کاربری باید بین ۳ تا ۱۸ کاراکتر باشد.' };
    get().user.name = clean;
    save();
    return { ok: true };
  }

  function setMusicTrack(trackId, customName) {
    get().music.trackId = trackId;
    if (customName !== undefined) get().music.customName = customName;
    save();
  }

  function setMusicVolume(vol) {
    get().music.volume = Math.max(0, Math.min(100, Number(vol) || 0));
    save();
  }

  function setSetting(key, val) {
    get().settings[key] = val;
    if (key === 'music') get().music.enabled = Boolean(val);
    if (key === 'lang' && window.HokmI18n) {
      window.HokmI18n.setLang(val);
    }
    save();
  }

  function setNotifPref(cat, val) {
    get().settings.notifPrefs[cat] = Boolean(val);
    save();
  }

  function setPrivacy(key, val) {
    get().settings.privacy[key] = val;
    save();
  }

  function resetAccount() {
    localStorage.removeItem(STORAGE_KEY);
    state = createDefaultState();
    save();
  }

  /* Future Online Backend Sync Hook */
  const syncAdapter = {
    mode: 'offline-localStorage',
    async pushSnapshot() {
      return { synced: false, mode: this.mode, timestamp: Date.now() };
    }
  };

  return {
    init,
    get,
    save,
    subscribe,
    isVip,
    getVipDaysLeft,
    addCoins,
    spendCoins,
    addDiamonds,
    spendDiamonds,
    addTickets,
    spendTickets,
    addXp,
    isOwned,
    buyItem,
    equipItem,
    buyVipPlan,
    buyTicketPack,
    buyBoosterPack,
    buyBundle,
    toggleActiveBooster,
    consumeBooster,
    canClaimDaily,
    claimDailyReward,
    getFreeBonusCooldownSec,
    claimFreeHourlyBonus,
    getMissionProgress,
    claimMission,
    recordMatchResult,
    incrementStat,
    registerTournament,
    joinClan,
    createClan,
    leaveClan,
    acceptFriend,
    rejectFriend,
    addFriend,
    removeFriend,
    blockUser,
    unblockUser,
    sendChatMessage,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    getUnreadNotifCount,
    secureAccount,
    updateProfileName,
    setMusicTrack,
    setMusicVolume,
    setSetting,
    setNotifPref,
    setPrivacy,
    resetAccount,
    syncAdapter
  };
})();
