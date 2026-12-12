window.HokmMarket = (function () {
  let activeTab = 'seasonal';
  let seasonalFilter = 'all';
  let cosmeticRarityFilter = 'all';
  let seasonalCountdownSec = 41 * 86400 + 14 * 3600 + 28 * 60 + 45;
  let lastTabsScrollLeft = 0;

  const RARITY_LABELS = {
    common: 'معمولی',
    rare: 'کمیاب',
    special: 'خاص',
    epic: 'حماسی',
    legendary: 'افسانه‌ای'
  };

  const TABS = [
    { id: 'seasonal', label: 'فصل یلدا', icon: 'sparkle_gold', special: true },
    { id: 'vip', label: 'VIP', icon: 'crown', gold: true },
    { id: 'bundles', label: 'بسته‌ها', icon: 'gift_gold' },
    { id: 'tickets', label: 'بلیط و بوستر', icon: 'ticket' },
    { id: 'avatar', label: 'آواتار', icon: 'user' },
    { id: 'frame', label: 'قاب', icon: 'shield_gold' },
    { id: 'cardBack', label: 'پشت کارت', icon: 'modes_grid_gold' },
    { id: 'cardFace', label: 'روی کارت', icon: 'bolt_gold' },
    { id: 'table', label: 'میزها', icon: 'mode_trophy' },
    { id: 'phrases', label: 'عبارت‌ها', icon: 'mail' },
    { id: 'stickers', label: 'استیکرها', icon: 'sparkle_gold' }
  ];

  function inferCategory(item) {
    if (!item) return 'avatar';
    if (item.category) return item.category;
    if (item.cat) return item.cat;
    const id = String(item.id || '');
    if (id.startsWith('av_')) return 'avatar';
    if (id.startsWith('fr_')) return 'frame';
    if (id.startsWith('cb_')) return 'cardBack';
    if (id.startsWith('cf_')) return 'cardFace';
    if (id.startsWith('tb_')) return 'table';
    if (id.startsWith('ph_')) return 'phrase';
    if (id.startsWith('st_')) return 'sticker';
    return 'avatar';
  }

  function formatSeasonTimer(sec) {
    const safe = Math.max(0, sec);
    const days = Math.floor(safe / 86400);
    const hrs = Math.floor((safe % 86400) / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    const pad = (n) => window.HokmI18n.toDigits(String(n).padStart(2, '0'));
    return `${window.HokmI18n.toDigits(days)} روز و ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }

  function renderCurrencyStrip() {
    const st = window.HokmState.get();
    return `
      <div class="market-currencies-strip">
        <span class="mkt-bal-pill coins">${window.HokmArt.icon('coin')}<span>${window.HokmI18n.formatCompact(st.wallet.coins)}</span></span>
        <span class="mkt-bal-pill diamonds">${window.HokmArt.icon('diamond')}<span>${window.HokmI18n.formatNumber(st.wallet.diamonds)}</span></span>
        <span class="mkt-bal-pill tickets">${window.HokmArt.icon('ticket')}<span>${window.HokmI18n.toDigits(st.wallet.tickets || 0)}</span></span>
      </div>`;
  }

  function renderItemThumb(category, item, sizeMode) {
    const st = window.HokmState.get();
    const isLarge = sizeMode === 'large';

    if (category === 'avatar') {
      return `
        <div class="mkt-avatar-pedestal ${isLarge ? 'lg' : ''}">
          ${window.HokmArt.renderAvatar(item.id, isLarge ? st.equipped.frame : 'fr_none', isLarge ? 'avatar-xl' : 'avatar-md')}
        </div>`;
    }

    if (category === 'frame') {
      return `
        <div class="mkt-avatar-pedestal frame-showcase ${isLarge ? 'lg' : ''}">
          ${window.HokmArt.renderAvatar(st.equipped.avatar, item.id, isLarge ? 'avatar-xl' : 'avatar-md')}
        </div>`;
    }

    if (category === 'cardBack') {
      return `
        <div class="mkt-card-float ${isLarge ? 'lg' : ''}">
          ${window.HokmArt.renderCardBack(item.id)}
        </div>`;
    }

    if (category === 'cardFace') {
      const sampleCard = isLarge
        ? { suit: 'hearts', rank: 'K', value: 13 }
        : { suit: 'hearts', rank: 'K', value: 13 };
      return `
        <div class="mkt-card-float face-float ${isLarge ? 'lg' : ''}">
          ${window.HokmArt.renderPlayingCard(sampleCard, item.id, true)}
        </div>`;
    }

    if (category === 'table') {
      return `
        <div class="mkt-table-stage ${isLarge ? 'lg' : ''}">
          ${window.HokmArt.renderTableThumb(item)}
        </div>`;
    }

    if (category === 'sticker') {
      return `<div class="mkt-sticker-showcase ${isLarge ? 'lg' : ''}">${item.emoji || '🎭'}</div>`;
    }

    return '';
  }

  function renderPriceButton(category, item) {
    const st = window.HokmState.get();
    const owned = window.HokmState.isOwned(category, item.id);
    const equippable = ['avatar', 'frame', 'cardBack', 'cardFace', 'table'].includes(category);
    const equipped = equippable && st.equipped[category] === item.id;

    if (equipped) {
      return `<button class="btn btn-xs btn-block btn-emerald mkt-act-btn" disabled>فعال روی پروفایل ✓</button>`;
    }

    if (owned) {
      if (equippable) {
        return `<button class="btn btn-xs btn-block btn-outline-gold mkt-act-btn" data-equip-cat="${category}" data-equip-id="${item.id}">انتخاب و فعال‌سازی</button>`;
      }
      return `<button class="btn btn-xs btn-block btn-emerald mkt-act-btn" disabled>در کلکسیون شما ✓</button>`;
    }

    if (item.vipOnly && !window.HokmState.isVip()) {
      return `<button class="btn btn-xs btn-block btn-gold mkt-act-btn" data-go-vip="1">👑 ویژه VIP</button>`;
    }

    const price = Number(item.price || 0);
    const currency = item.currency || 'coins';
    if (price <= 0 || currency === 'free') {
      return `<button class="btn btn-xs btn-block btn-emerald mkt-act-btn" data-buy-cat="${category}" data-buy-id="${item.id}">دریافت رایگان</button>`;
    }

    const isDiamond = currency === 'diamonds';
    const iconHtml = isDiamond ? window.HokmArt.icon('diamond') : window.HokmArt.icon('coin');
    const btnCls = isDiamond ? 'btn-purple' : 'btn-gold';

    return `
      <button class="btn btn-xs btn-block ${btnCls} mkt-act-btn" data-buy-cat="${category}" data-buy-id="${item.id}">
        ${iconHtml}
        <span>${window.HokmI18n.formatNumber(price)}</span>
      </button>`;
  }

  function renderCosmeticCard(category, item) {
    const st = window.HokmState.get();
    const owned = window.HokmState.isOwned(category, item.id);
    const equippable = ['avatar', 'frame', 'cardBack', 'cardFace', 'table'].includes(category);
    const equipped = equippable && st.equipped[category] === item.id;
    const rarity = item.rarity || 'common';
    const rarityLabel = RARITY_LABELS[rarity] || 'معمولی';
    const isSeasonal = Boolean(item.seasonal || item.season);

    return `
      <div class="market-item mkt-rarity-${rarity} ${equipped ? 'equipped' : owned ? 'owned' : ''}">
        <div class="market-item-top">
          <span class="rarity-tag rarity-${rarity}">${rarityLabel}</span>
          <button class="market-info-btn" data-inspect-cat="${category}" data-inspect-id="${item.id}" aria-label="جزئیات">i</button>
        </div>

        <div class="market-item-thumb mkt-clickable-thumb" data-inspect-cat="${category}" data-inspect-id="${item.id}">
          <div class="mkt-thumb-glow glow-${rarity}"></div>
          ${renderItemThumb(category, item, 'card')}
          ${
            !owned
              ? `<span class="market-lock-badge">${isSeasonal ? '🔒 ۴۱ر' : item.vipOnly ? '👑 VIP' : '🔒'}</span>`
              : equipped
              ? `<span class="market-owned-badge active">✓ فعال</span>`
              : `<span class="market-owned-badge">کلکسیون</span>`
          }
        </div>

        <div class="market-item-name">${item.name || item.title || ''}</div>
        ${renderPriceButton(category, item)}
      </div>`;
  }

  function renderEquippedShowcase(category, label) {
    const st = window.HokmState.get();
    const curItem = window.HokmCatalog.findById(category, st.equipped[category]);
    if (!curItem) return '';
    const rarity = curItem.rarity || 'common';

    return `
      <div class="equipped-preview-box mkt-showcase-strip">
        <div class="mkt-showcase-thumb">
          ${renderItemThumb(category, curItem, 'card')}
        </div>
        <div class="mkt-showcase-info">
          <div class="flex items-center gap-2 mb-1">
            <span class="tag-pill green">${label} فعال شما</span>
            <span class="rarity-tag rarity-${rarity}">${RARITY_LABELS[rarity] || 'معمولی'}</span>
          </div>
          <div class="fw-800 fs-14 text-gold">${curItem.name}</div>
          <div class="fs-11 text-secondary mt-1">${curItem.desc || 'طراحی اختصاصی حکم مستر'}</div>
        </div>
      </div>`;
  }

  /* ==================== TAB: SEASONAL (فصل یلدا) ==================== */
  function renderSeasonalTab() {
    const allItems = window.HokmCatalog.getSeasonalItems() || [];
    let ownedCount = 0;
    allItems.forEach((it) => {
      if (window.HokmState.isOwned(inferCategory(it), it.id)) ownedCount += 1;
    });
    const totalCount = Math.max(1, allItems.length);
    const pct = Math.round((ownedCount / totalCount) * 100);

    const filters = [
      { id: 'all', label: 'همه (' + window.HokmI18n.toDigits(allItems.length) + ')' },
      { id: 'avatar', label: 'آواتار' },
      { id: 'frame', label: 'قاب' },
      { id: 'card', label: 'کارت‌ها' },
      { id: 'table', label: 'میزها' }
    ];

    const filtered = allItems.filter((it) => {
      if (seasonalFilter === 'all') return true;
      const cat = inferCategory(it);
      if (seasonalFilter === 'card') return cat === 'cardBack' || cat === 'cardFace';
      return cat === seasonalFilter;
    });

    return `
      <div class="seasonal-hero mkt-yalda-hero">
        ${window.HokmArt.homeArt('poster_yalda')}
        <div class="mkt-yalda-hero-inner">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="tag-pill gold">فصل ۷ • کلکسیون دائمی</span>
            <span class="seasonal-timer-pill">
              <span class="live-dot pulse-dot"></span>
              <span id="mkt-season-timer">${formatSeasonTimer(seasonalCountdownSec)}</span>
            </span>
          </div>
          <h3>کلکسیون شب یلدا</h3>
          <p>آیتم‌های انحصاری فصل هفتم با طراحی اصیل ایرانی؛ با خرید هر آیتم برای همیشه در پروفایل شما می‌ماند.</p>

          <div class="mkt-collection-bar">
            <div class="flex items-center justify-between fs-11 mb-1">
              <span class="fw-800 text-gold">پیشرفت کلکسیون شما</span>
              <span class="fw-800">${window.HokmI18n.toDigits(ownedCount)} از ${window.HokmI18n.toDigits(allItems.length)}</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="chips-scroll">
        ${filters
          .map(
            (f) => `<button class="chip ${seasonalFilter === f.id ? 'active' : ''}" data-sfilter="${f.id}">${f.label}</button>`
          )
          .join('')}
      </div>

      <div class="market-grid">
        ${filtered.map((item) => renderCosmeticCard(inferCategory(item), item)).join('')}
      </div>`;
  }

  /* ==================== TAB: VIP (عضویت سلطنتی) ==================== */
  function renderVipTab() {
    const vipActive = window.HokmState.isVip();
    const daysLeft = window.HokmState.getVipDaysLeft();
    const plans = window.HokmCatalog.VIP_PLANS || [];
    const benefits = window.HokmCatalog.VIP_BENEFITS || [];

    return `
      <div class="vip-royal-card ${vipActive ? 'is-member' : ''}">
        <div class="vip-royal-card-top">
          <div class="vip-royal-crest">${window.HokmArt.icon('crown')}</div>
          <span class="tag-pill ${vipActive ? 'green' : 'gold'}">
            ${vipActive ? 'عضویت فعال • ' + window.HokmI18n.toDigits(daysLeft) + ' روز باقی‌مانده' : 'باشگاه سلطنتی حکم مستر'}
          </span>
        </div>
        <h3>${vipActive ? 'شما عضو VIP حکم مستر هستید!' : 'عضویت VIP سلطنتی'}</h3>
        <p>${
          vipActive
            ? 'تمام مزایای ویژه شامل +۲۵٪ پاداش بیشتر، پخش موسیقی شخصی و عبارت‌های کل‌کل برای شما فعال است.'
            : 'با فعال‌سازی عضویت VIP در تمام میزها، تورنمنت‌ها و جوایز ساعتی امتیاز ویژه و امکانات انحصاری دریافت کنید.'
        }</p>
      </div>

      <div class="vip-plans-grid">
        ${plans
          .map((plan, idx) => {
            const name = plan.name || plan.title || 'طرح VIP';
            const days = plan.days || plan.durationDays || plan.duration || 30;
            const price = Number(plan.price || 0);
            const isDiamond = (plan.currency || 'diamonds') === 'diamonds';
            const isBest = idx === plans.length - 1 || Boolean(plan.popular || plan.bestValue);
            return `
              <div class="vip-plan-card ${isBest ? 'best-plan' : ''}">
                ${isBest ? `<span class="vip-best-ribbon">به‌صرفه‌ترین</span>` : ''}
                <div class="vip-medal">${window.HokmI18n.toDigits(days)}<small>روز</small></div>
                <div class="fw-800 fs-14 text-gold">${name}</div>
                ${plan.desc ? `<div class="fs-11 text-muted">${plan.desc}</div>` : ''}
                <button class="btn btn-sm btn-block ${isDiamond ? 'btn-purple' : 'btn-gold'} mt-1" data-buy-vip="${plan.id}">
                  ${isDiamond ? window.HokmArt.icon('diamond') : window.HokmArt.icon('coin')}
                  <span>${window.HokmI18n.formatNumber(price)}</span>
                </button>
              </div>`;
          })
          .join('')}
      </div>

      <div class="card-gold mt-2">
        <div class="fw-800 fs-13 text-gold mb-2 flex items-center gap-2">
          ${window.HokmArt.icon('shield_gold')}
          <span>مزایای انحصاری عضویت VIP</span>
        </div>
        <div class="vip-benefits-list">
          ${benefits
            .map((b) => {
              const text = typeof b === 'string' ? b : (b.title || b.text || '') + (b.desc ? ' — ' + b.desc : '');
              return `
                <div class="vip-benefit-item">
                  <span class="vip-check-badge">✓</span>
                  <span>${text}</span>
                </div>`;
            })
            .join('')}
        </div>
      </div>`;
  }

  /* ==================== TAB: BUNDLES (بسته‌های گنج) ==================== */
  function renderBundlesTab() {
    const bundles = window.HokmCatalog.BUNDLES || [];

    return `
      <div class="card-gold mb-3 mkt-bundles-banner">
        <div class="flex items-center gap-2">
          <div class="mkt-banner-icon">${window.HokmArt.icon('gift_gold')}</div>
          <div>
            <div class="fw-800 fs-14 text-gold">خزانه سکه و الماس</div>
            <div class="fs-11 text-secondary">بسته‌های ویژه برای ورود سریع‌تر به میزهای حرفه‌ای و خرید آیتم‌های کلکسیونی</div>
          </div>
        </div>
      </div>

      <div class="bundles-list">
        ${bundles
          .map((b, idx) => {
            const name = b.name || b.title || 'بسته ویژه';
            const desc = b.desc || b.subtitle || '';
            const coins = b.coins || (b.reward && b.reward.coins) || 0;
            const diamonds = b.diamonds || (b.reward && b.reward.diamonds) || 0;
            const tickets = b.tickets || (b.reward && b.reward.tickets) || 0;
            const tag = b.badge || b.tag || (idx === 1 ? 'محبوب‌ترین' : idx === bundles.length - 1 ? 'ارزش افسانه‌ای' : '');
            const priceLabel =
              b.priceLabel ||
              (b.currency === 'free' || Number(b.price) === 0
                ? 'رایگان'
                : b.currency === 'diamonds'
                ? window.HokmI18n.formatNumber(b.price) + ' 💎'
                : b.currency === 'coins'
                ? window.HokmI18n.formatNumber(b.price) + ' 🪙'
                : b.priceText || (b.price ? window.HokmI18n.formatNumber(b.price) + ' تومان' : 'دریافت'));

            return `
              <div class="mkt-bundle-card ${idx === bundles.length - 1 ? 'legendary-bundle' : ''}">
                ${tag ? `<span class="mkt-bundle-tag">${tag}</span>` : ''}
                <div class="mkt-bundle-main">
                  <div class="mkt-bundle-chest">${idx % 2 === 0 ? window.HokmArt.icon('coin_chest') : window.HokmArt.icon('gift_gold')}</div>
                  <div class="mkt-bundle-info">
                    <div class="fw-800 fs-14 text-gold">${name}</div>
                    ${desc ? `<div class="fs-11 text-muted mt-1">${desc}</div>` : ''}
                    <div class="mkt-bundle-rewards mt-2">
                      ${coins > 0 ? `<span class="qp-wallet-chip coins">${window.HokmArt.icon('coin')}<span>+${window.HokmI18n.formatNumber(coins)}</span></span>` : ''}
                      ${diamonds > 0 ? `<span class="qp-wallet-chip diamonds">${window.HokmArt.icon('diamond')}<span>+${window.HokmI18n.formatNumber(diamonds)}</span></span>` : ''}
                      ${tickets > 0 ? `<span class="tag-pill purple">+${window.HokmI18n.toDigits(tickets)} بلیط</span>` : ''}
                    </div>
                  </div>
                </div>
                <button class="btn btn-gold btn-sm mkt-bundle-buy-btn" data-buy-bundle="${b.id}">${priceLabel}</button>
              </div>`;
          })
          .join('')}
      </div>`;
  }

  /* ==================== TAB: TICKETS & BOOSTERS ==================== */
  function renderTicketsTab() {
    const st = window.HokmState.get();
    const tickets = window.HokmCatalog.TICKET_ITEMS || [];
    const boosters = window.HokmCatalog.BOOSTER_ITEMS || [];

    return `
      <div class="tickets-inventory-grid">
        <div class="ticket-inv-box">
          <div class="tinv-icon">${window.HokmArt.icon('ticket')}</div>
          <div class="ticket-inv-num">${window.HokmI18n.toDigits(st.wallet.tickets || 0)}</div>
          <div class="ticket-inv-label">بلیط جام</div>
        </div>
        <div class="ticket-inv-box">
          <div class="tinv-icon">${window.HokmArt.icon('booster_xp')}</div>
          <div class="ticket-inv-num">${window.HokmI18n.toDigits(st.boosters.doubleXp || 0)}</div>
          <div class="ticket-inv-label">XP دوبل</div>
        </div>
        <div class="ticket-inv-box">
          <div class="tinv-icon">${window.HokmArt.icon('booster_coins')}</div>
          <div class="ticket-inv-num">${window.HokmI18n.toDigits(st.boosters.doubleCoins || 0)}</div>
          <div class="ticket-inv-label">سکه دوبل</div>
        </div>
        <div class="ticket-inv-box">
          <div class="tinv-icon">${window.HokmArt.icon('bolt_gold')}</div>
          <div class="ticket-inv-num">${window.HokmI18n.toDigits(st.boosters.reshuffle || 0)}</div>
          <div class="ticket-inv-label">بازچینش</div>
        </div>
      </div>

      <div class="section-header" style="margin-top:6px">
        <h3 class="section-title">
          <span class="section-icon-wrap">${window.HokmArt.icon('ticket')}</span>
          <span>بسته‌های بلیط تورنمنت</span>
        </h3>
      </div>

      <div class="market-grid mb-3">
        ${tickets
          .map((tk) => {
            const isDia = (tk.currency || 'coins') === 'diamonds';
            const tkCount =
              tk.tickets ||
              tk.quantity ||
              tk.qty ||
              tk.amount ||
              tk.count ||
              (String(tk.id || '').includes('10') || String(tk.name || '').includes('۱۰') ? 10 : String(tk.id || '').includes('5') ? 5 : 1);
            return `
              <div class="market-item mkt-rarity-epic">
                <div class="market-item-thumb">
                  <div class="mkt-thumb-glow glow-epic"></div>
                  <div class="mkt-ticket-visual">
                    ${window.HokmArt.icon('ticket')}
                    <span class="mkt-ticket-qty" dir="ltr">×${window.HokmI18n.toDigits(tkCount)}</span>
                  </div>
                </div>
                <div class="market-item-name">${tk.name || tk.title || 'بلیط تورنمنت'}</div>
                ${tk.desc ? `<div class="fs-11 text-muted text-center">${tk.desc}</div>` : ''}
                <button class="btn btn-xs btn-block ${isDia ? 'btn-purple' : 'btn-gold'}" data-buy-ticket="${tk.id}">
                  ${isDia ? window.HokmArt.icon('diamond') : window.HokmArt.icon('coin')}
                  <span>${window.HokmI18n.formatNumber(tk.price || 0)}</span>
                </button>
              </div>`;
          })
          .join('')}
      </div>

      <div class="section-header">
        <h3 class="section-title">
          <span class="section-icon-wrap">${window.HokmArt.icon('bolt_gold')}</span>
          <span>تقویت‌کننده‌های بازی</span>
        </h3>
      </div>

      <div class="phrases-list">
        ${boosters
          .map((bs) => {
            const isDia = (bs.currency || 'coins') === 'diamonds';
            const iconKey =
              String(bs.id || '').includes('xp')
                ? 'booster_xp'
                : String(bs.id || '').includes('coin')
                ? 'booster_coins'
                : 'bolt_gold';
            return `
              <div class="booster-row">
                <div class="booster-lead">
                  <div class="booster-svg-box">${window.HokmArt.icon(iconKey)}</div>
                  <div class="booster-info">
                    <h5>${bs.name || bs.title}</h5>
                    <p>${bs.desc || ''}</p>
                  </div>
                </div>
                <button class="btn btn-xs ${isDia ? 'btn-purple' : 'btn-gold'}" data-buy-booster="${bs.id}">
                  ${isDia ? window.HokmArt.icon('diamond') : window.HokmArt.icon('coin')}
                  <span>${window.HokmI18n.formatNumber(bs.price || 0)}</span>
                </button>
              </div>`;
          })
          .join('')}
      </div>`;
  }

  /* ==================== TAB: COSMETIC LISTS ==================== */
  function renderCosmeticTab(category) {
    const configMap = {
      avatar: { list: window.HokmCatalog.AVATARS || [], label: 'آواتار' },
      frame: { list: window.HokmCatalog.FRAMES || [], label: 'قاب پروفایل' },
      cardBack: { list: window.HokmCatalog.CARD_BACKS || [], label: 'پشت کارت' },
      cardFace: { list: window.HokmCatalog.CARD_FACES || [], label: 'روی کارت' },
      table: { list: window.HokmCatalog.TABLES || [], label: 'میز بازی' }
    };
    const cfg = configMap[category];
    if (!cfg) return '';

    const totalCnt = cfg.list.length;
    const ownedCnt = cfg.list.filter((it) => window.HokmState.isOwned(category, it.id)).length;
    const pct = Math.round((ownedCnt / Math.max(1, totalCnt)) * 100);
    const showFilter = totalCnt > 6;
    const filteredList = showFilter && cosmeticRarityFilter !== 'all'
      ? cfg.list.filter((it) => (it.rarity || 'common') === cosmeticRarityFilter)
      : cfg.list;

    const rFilters = [
      { id: 'all', label: 'همه (' + window.HokmI18n.toDigits(totalCnt) + ')' },
      { id: 'legendary', label: 'افسانه‌ای' },
      { id: 'epic', label: 'حماسی' },
      { id: 'special', label: 'خاص' },
      { id: 'rare', label: 'کمیاب' },
      { id: 'common', label: 'معمولی' }
    ];

    const filterBlock = showFilter
      ? `
        <div class="mkt-collection-bar mb-2">
          <div class="flex items-center justify-between fs-11 mb-1">
            <span class="fw-800 text-gold">کلکسیون ${cfg.label} شما</span>
            <span class="fw-800">${window.HokmI18n.toDigits(ownedCnt)} از ${window.HokmI18n.toDigits(totalCnt)}</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="chips-scroll">
          ${rFilters.map((rf) => `<button class="chip ${cosmeticRarityFilter === rf.id ? 'active' : ''}" data-cfilter="${rf.id}">${rf.label}</button>`).join('')}
        </div>`
      : '';

    return `
      ${renderEquippedShowcase(category, cfg.label)}
      ${filterBlock}
      <div class="market-grid">
        ${filteredList.map((item) => renderCosmeticCard(category, item)).join('')}
      </div>`;
  }

  /* ==================== TAB: PHRASES (عبارت‌های کل‌کل) ==================== */
  function renderPhrasesTab() {
    const st = window.HokmState.get();
    const list = window.HokmCatalog.PHRASES || [];
    const ownedCount = (st.owned.phrase || []).length;
    const totalCount = list.length;

    return `
      <div class="card-gold mb-3">
        <div class="flex items-center justify-between">
          <div>
            <div class="fw-800 fs-14 text-gold">عبارت‌های گفت‌وگوی میز بازی</div>
            <div class="fs-11 text-secondary mt-1">هر عبارتی که باز کنید به‌صورت خودکار در کشوی چت سریع میز فعال می‌شود.</div>
          </div>
          <span class="tag-pill gold">${window.HokmI18n.toDigits(ownedCount)}/${window.HokmI18n.toDigits(totalCount)}</span>
        </div>
      </div>

      <div class="phrases-list">
        ${list
          .map((ph) => {
            const owned = window.HokmState.isOwned('phrase', ph.id);
            const isDia = (ph.currency || 'coins') === 'diamonds';
            let actionHtml = '';
            if (owned) {
              actionHtml = `<span class="tag-pill green">فعال در میز ✓</span>`;
            } else if (ph.vipOnly && !window.HokmState.isVip()) {
              actionHtml = `<button class="btn btn-xs btn-gold" data-go-vip="1">👑 VIP</button>`;
            } else {
              actionHtml = `
                <button class="btn btn-xs ${isDia ? 'btn-purple' : 'btn-gold'}" data-buy-cat="phrase" data-buy-id="${ph.id}">
                  ${isDia ? window.HokmArt.icon('diamond') : window.HokmArt.icon('coin')}
                  <span>${window.HokmI18n.formatNumber(ph.price || 0)}</span>
                </button>`;
            }
            return `
              <div class="phrase-card ${owned ? 'owned-phrase' : ''}">
                <div class="flex-col gap-1" style="min-width:0;flex:1">
                  <span class="phrase-text">«${ph.text}»</span>
                  ${ph.vipOnly ? `<span class="fs-11 text-gold">اختصاصی اعضای VIP</span>` : ''}
                </div>
                <div>${actionHtml}</div>
              </div>`;
          })
          .join('')}
      </div>`;
  }

  /* ==================== TAB: STICKERS (استیکرها) ==================== */
  function renderStickersTab() {
    const list = window.HokmCatalog.STICKERS || [];
    return `
      <div class="card-gold mb-3">
        <div class="fw-800 fs-14 text-gold">کلکسیون استیکرهای میز بازی</div>
        <div class="fs-11 text-secondary mt-1">در لحظات هیجان‌انگیز بازی با استیکرهای اختصاصی واکنش نشان دهید.</div>
      </div>
      <div class="market-grid">
        ${list.map((s) => renderCosmeticCard('sticker', s)).join('')}
      </div>`;
  }

  /* ==================== AAA 3D ITEM INSPECTOR MODAL ==================== */
  function openItemInspector(category, id) {
    const item = window.HokmCatalog.findById(category, id);
    if (!item) return;

    const st = window.HokmState.get();
    const rarity = item.rarity || 'common';
    const rarityLabel = RARITY_LABELS[rarity] || 'معمولی';
    const isCardInspect = category === 'cardBack' || category === 'cardFace';

    let stageHtml = '';
    if (isCardInspect) {
      const faceId = category === 'cardFace' ? item.id : st.equipped.cardFace;
      const backId = category === 'cardBack' ? item.id : st.equipped.cardBack;
      const startFlipped = category === 'cardBack';
      stageHtml = `
        <div class="inspector-3d-scene" id="inspector-flip-btn" title="برای چرخش لمس کنید">
          <div class="inspector-3d-card ${startFlipped ? 'is-flipped' : ''}" id="inspector-3d-card">
            <div class="inspector-card-side front">
              ${window.HokmArt.renderPlayingCard({ suit: 'hearts', rank: 'K', value: 13 }, faceId, true)}
            </div>
            <div class="inspector-card-side back">
              ${window.HokmArt.renderCardBack(backId)}
            </div>
          </div>
          <span class="inspector-flip-hint">↻ برای چرخش سه‌بعدی ورق لمس کنید</span>
        </div>`;
    } else {
      stageHtml = `
        <div class="inspector-pedestal mkt-rarity-${rarity}">
          <div class="mkt-thumb-glow glow-${rarity}"></div>
          ${renderItemThumb(category, item, 'large')}
        </div>`;
    }

    const body = `
      <div class="inspector-wrap">
        <div class="flex items-center justify-center gap-2 mb-3">
          <span class="rarity-tag rarity-${rarity}">${rarityLabel}</span>
          ${item.seasonal || item.season ? `<span class="tag-pill gold">ویژه فصل ۷ (یلدا)</span>` : ''}
          ${item.vipOnly ? `<span class="tag-pill gold">👑 ویژه VIP</span>` : ''}
        </div>

        ${stageHtml}

        <p class="inspector-desc">${item.desc || 'آیتم کلکسیونی و اختصاصی حکم مستر با طراحی باکیفیت ایرانی.'}</p>

        ${
          category === 'cardFace'
            ? `<div class="inspector-mini-row">
                 <div class="inspector-mini-card">${window.HokmArt.renderPlayingCard({ suit: 'spades', rank: 'A', value: 14 }, item.id, true)}</div>
                 <div class="inspector-mini-card">${window.HokmArt.renderPlayingCard({ suit: 'hearts', rank: 'Q', value: 12 }, item.id, false)}</div>
                 <div class="inspector-mini-card">${window.HokmArt.renderPlayingCard({ suit: 'clubs', rank: 'J', value: 11 }, item.id, false)}</div>
               </div>`
            : ''
        }
      </div>`;

    const footer = `
      <div style="flex:1.4" id="inspector-cta-wrap">${renderPriceButton(category, item)}</div>
      <button class="btn btn-ghost btn-sm" style="flex:0.6" id="inspector-close-btn">بستن</button>`;

    window.HokmUI.openModal({
      title: item.name || item.title || 'جزئیات آیتم',
      subtitle: 'پیش‌نمایش زنده کلکسیونی',
      center: true,
      body,
      footer,
      onMount: (layer) => {
        const flipBtn = layer.querySelector('#inspector-flip-btn');
        const card3d = layer.querySelector('#inspector-3d-card');
        if (flipBtn && card3d) {
          flipBtn.onclick = () => {
            window.HokmAudio.playSfx('card');
            card3d.classList.toggle('is-flipped');
          };
        }

        const closeBtn = layer.querySelector('#inspector-close-btn');
        if (closeBtn) {
          closeBtn.onclick = () => {
            window.HokmAudio.playSfx('click');
            window.HokmUI.closeModal();
          };
        }

        const ctaWrap = layer.querySelector('#inspector-cta-wrap');
        if (ctaWrap) {
          bindActionButtons(ctaWrap, () => {
            window.HokmUI.closeModal();
            open(activeTab);
          });
        }
      }
    });
  }

  function bindActionButtons(root, onDone) {
    root.querySelectorAll('[data-buy-cat]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const cat = btn.getAttribute('data-buy-cat');
        const id = btn.getAttribute('data-buy-id');
        const res = window.HokmState.buyItem(cat, id);
        if (res && res.ok) {
          window.HokmAudio.playSfx('coin');
          window.HokmUI.showToast(res.msg || 'آیتم با موفقیت خریداری شد! 🎉', 'gold');
          if (['avatar', 'frame', 'cardBack', 'cardFace', 'table'].includes(cat)) {
            window.HokmState.equipItem(cat, id);
          }
          onDone();
        } else {
          window.HokmAudio.playSfx('click');
          window.HokmUI.showToast((res && res.msg) || 'موجودی کافی نیست!', 'error');
        }
      };
    });

    root.querySelectorAll('[data-equip-cat]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const cat = btn.getAttribute('data-equip-cat');
        const id = btn.getAttribute('data-equip-id');
        window.HokmAudio.playSfx('click');
        window.HokmState.equipItem(cat, id);
        window.HokmUI.showToast('آیتم روی پروفایل شما فعال شد ✓', 'success');
        onDone();
      };
    });

    root.querySelectorAll('[data-go-vip]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        window.HokmAudio.playSfx('click');
        activeTab = 'vip';
        onDone();
      };
    });
  }

  /* ==================== MAIN MARKET RENDERER ==================== */
  function open(tabId) {
    if (tabId && TABS.some((t) => t.id === tabId)) {
      if (activeTab !== tabId) cosmeticRarityFilter = 'all';
      activeTab = tabId;
    }

    let contentHtml = '';
    if (activeTab === 'seasonal') contentHtml = renderSeasonalTab();
    else if (activeTab === 'vip') contentHtml = renderVipTab();
    else if (activeTab === 'bundles') contentHtml = renderBundlesTab();
    else if (activeTab === 'tickets') contentHtml = renderTicketsTab();
    else if (activeTab === 'phrases') contentHtml = renderPhrasesTab();
    else if (activeTab === 'stickers') contentHtml = renderStickersTab();
    else contentHtml = renderCosmeticTab(activeTab);

    const bodyHtml = `
      <div class="mkt-tabs-ribbon" id="mkt-tabs-ribbon">
        ${TABS.map(
          (tb) => `
          <button
            class="mkt-tab-pill ${activeTab === tb.id ? 'active' : ''} ${tb.gold ? 'tab-vip' : ''} ${tb.special ? 'tab-seasonal' : ''}"
            data-mkt-tab="${tb.id}"
          >
            <span class="mkt-tab-ic">${window.HokmArt.icon(tb.icon)}</span>
            <span>${tb.label}</span>
          </button>`
        ).join('')}
      </div>
      <div class="mkt-tab-stage">${contentHtml}</div>`;

    window.HokmUI.openSubpage(
      window.HokmI18n.t('market') || 'بازار',
      bodyHtml,
      (bodyEl) => {
        const ribbon = bodyEl.querySelector('#mkt-tabs-ribbon');
        if (ribbon) {
          ribbon.scrollLeft = lastTabsScrollLeft;
          const activeBtn = ribbon.querySelector('.mkt-tab-pill.active');
          if (activeBtn && activeBtn.scrollIntoView) {
            activeBtn.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'center' });
          }
          ribbon.addEventListener('scroll', () => {
            lastTabsScrollLeft = ribbon.scrollLeft;
          });
        }

        bodyEl.querySelectorAll('[data-mkt-tab]').forEach((btn) => {
          btn.onclick = () => {
            window.HokmAudio.playSfx('click');
            if (ribbon) lastTabsScrollLeft = ribbon.scrollLeft;
            open(btn.getAttribute('data-mkt-tab'));
          };
        });

        bodyEl.querySelectorAll('[data-cfilter]').forEach((btn) => {
          btn.onclick = () => {
            window.HokmAudio.playSfx('click');
            cosmeticRarityFilter = btn.getAttribute('data-cfilter');
            open(activeTab);
          };
        });

        bodyEl.querySelectorAll('[data-sfilter]').forEach((btn) => {
          btn.onclick = () => {
            window.HokmAudio.playSfx('click');
            seasonalFilter = btn.getAttribute('data-sfilter');
            open('seasonal');
          };
        });

        bodyEl.querySelectorAll('[data-inspect-cat]').forEach((el) => {
          el.onclick = (e) => {
            e.stopPropagation();
            window.HokmAudio.playSfx('click');
            openItemInspector(el.getAttribute('data-inspect-cat'), el.getAttribute('data-inspect-id'));
          };
        });

        bindActionButtons(bodyEl, () => open(activeTab));

        bodyEl.querySelectorAll('[data-buy-vip]').forEach((btn) => {
          btn.onclick = () => {
            const res = window.HokmState.buyVipPlan(btn.getAttribute('data-buy-vip'));
            if (res && res.ok) {
              window.HokmAudio.playSfx('win');
              window.HokmUI.showToast(res.msg || 'عضویت VIP شما فعال شد! 👑', 'gold');
              open('vip');
            } else {
              window.HokmUI.showToast((res && res.msg) || 'موجودی کافی نیست!', 'error');
            }
          };
        });

        bodyEl.querySelectorAll('[data-buy-ticket]').forEach((btn) => {
          btn.onclick = () => {
            const res = window.HokmState.buyTicketPack(btn.getAttribute('data-buy-ticket'));
            if (res && res.ok) {
              window.HokmAudio.playSfx('coin');
              window.HokmUI.showToast(res.msg || 'بلیط تورنمنت اضافه شد! 🎟️', 'gold');
              open('tickets');
            } else {
              window.HokmUI.showToast((res && res.msg) || 'موجودی کافی نیست!', 'error');
            }
          };
        });

        bodyEl.querySelectorAll('[data-buy-booster]').forEach((btn) => {
          btn.onclick = () => {
            const res = window.HokmState.buyBoosterPack(btn.getAttribute('data-buy-booster'));
            if (res && res.ok) {
              window.HokmAudio.playSfx('coin');
              window.HokmUI.showToast(res.msg || 'تقویت‌کننده اضافه شد! ⚡', 'gold');
              open('tickets');
            } else {
              window.HokmUI.showToast((res && res.msg) || 'موجودی کافی نیست!', 'error');
            }
          };
        });

        bodyEl.querySelectorAll('[data-buy-bundle]').forEach((btn) => {
          btn.onclick = () => {
            const res = window.HokmState.buyBundle(btn.getAttribute('data-buy-bundle'));
            if (res && res.ok) {
              window.HokmAudio.playSfx('win');
              window.HokmUI.showToast(res.msg || 'بسته گنج با موفقیت دریافت شد! 🎁', 'gold');
              open('bundles');
            } else {
              window.HokmUI.showToast((res && res.msg) || 'عملیات انجام نشد.', 'error');
            }
          };
        });
      },
      renderCurrencyStrip()
    );
  }

  function tickTimers() {
    if (seasonalCountdownSec > 0) seasonalCountdownSec -= 1;
    const el = document.getElementById('mkt-season-timer');
    if (el) el.textContent = formatSeasonTimer(seasonalCountdownSec);
  }

  return {
    open,
    tickTimers
  };
})();
