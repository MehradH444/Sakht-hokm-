window.HokmMarket = (function () {
  const MARKET_TABS = [
    { id: 'seasonal', label: 'فصلی', icon: '🍉' },
    { id: 'vip', label: 'VIP', icon: '👑' },
    { id: 'avatar', label: 'آواتار', icon: '🎭' },
    { id: 'frame', label: 'قاب', icon: '🖼️' },
    { id: 'cardBack', label: 'پشت کارت', icon: '🎴' },
    { id: 'cardFace', label: 'روی کارت', icon: '🃏' },
    { id: 'table', label: 'میز', icon: '🟢' },
    { id: 'tickets', label: 'بلیت', icon: '🎟️' },
    { id: 'phrase', label: 'عبارت', icon: '💬' },
    { id: 'bundles', label: 'استیکر و بسته', icon: '🎁' }
  ];

  let activeTab = 'seasonal';
  let ticketsSubTab = 'tickets';
  let seasonalRemainingSec = 41 * 86400 + 14 * 3600 + 27 * 60 + 48;
  let isOpen = false;

  function formatSeasonTimer(totalSec) {
    const days = Math.floor(totalSec / 86400);
    const rem = totalSec % 86400;
    return window.HokmI18n.toDigits(days) + ' روز و ' + window.HokmI18n.formatClock(rem);
  }

  function renderHeaderCurrencies() {
    const st = window.HokmState.get();
    return `
      <div class="market-currencies-strip">
        <span class="currency-pill coins" style="padding:3px 7px;font-size:11px">
          ${window.HokmArt.icon('coin')}
          <span>${window.HokmI18n.formatCompact(st.wallet.coins)}</span>
        </span>
        <span class="currency-pill diamonds" style="padding:3px 7px;font-size:11px">
          ${window.HokmArt.icon('diamond')}
          <span>${window.HokmI18n.formatNumber(st.wallet.diamonds)}</span>
        </span>
        <span class="currency-pill tickets" style="padding:3px 7px;font-size:11px">
          ${window.HokmArt.icon('ticket')}
          <span>${window.HokmI18n.formatNumber(st.wallet.tickets)}</span>
        </span>
      </div>`;
  }

  function renderPriceLabel(price, currency) {
    if (!price || price <= 0) return 'رایگان';
    const iconStr = currency === 'diamonds' ? '💎' : '🪙';
    return window.HokmI18n.formatNumber(price) + ' ' + iconStr;
  }

  function renderThumb(category, item) {
    const st = window.HokmState.get();
    if (category === 'avatar') {
      return window.HokmArt.renderAvatar(item.id, 'fr_none', 'avatar-lg');
    }
    if (category === 'frame') {
      return window.HokmArt.renderAvatar(st.equipped.avatar, item.id, 'avatar-lg');
    }
    if (category === 'cardBack') {
      return `<div style="width:56px;height:80px">${window.HokmArt.renderCardBack(item.id)}</div>`;
    }
    if (category === 'cardFace') {
      return `<div style="width:58px;height:82px">${window.HokmArt.renderPlayingCard({ suit: 'hearts', rank: 'A', value: 14 }, item.id, true)}</div>`;
    }
    if (category === 'table') {
      return window.HokmArt.renderTableThumb(item);
    }
    if (category === 'sticker') {
      return `<span style="font-size:44px;line-height:1">${item.emoji}</span>`;
    }
    return '';
  }

  function renderCosmeticCard(category, item) {
    const st = window.HokmState.get();
    const owned = window.HokmState.isOwned(category, item.id);
    const equipped = ['avatar', 'frame', 'cardBack', 'cardFace', 'table'].includes(category) && st.equipped[category] === item.id;
    const rarityKey = 'rarity_' + (item.rarity || 'common');
    const rarityLabel = window.HokmI18n.t(rarityKey);

    let actionBtn = '';
    if (equipped) {
      actionBtn = `<button class="btn btn-emerald btn-xs btn-block" disabled>فعال ✓</button>`;
    } else if (owned) {
      if (category === 'sticker') {
        actionBtn = `<button class="btn btn-ghost btn-xs btn-block" disabled>دارید ✓</button>`;
      } else {
        actionBtn = `<button class="btn btn-outline-gold btn-xs btn-block" data-mk-equip="${category}:${item.id}">انتخاب</button>`;
      }
    } else if (item.vipOnly && !window.HokmState.isVip()) {
      actionBtn = `<button class="btn btn-gold btn-xs btn-block" data-mk-goto-vip="1">👑 ویژه VIP</button>`;
    } else {
      const btnCls = item.currency === 'diamonds' ? 'btn-purple' : 'btn-gold';
      actionBtn = `<button class="btn ${btnCls} btn-xs btn-block" data-mk-buy="${category}:${item.id}">${renderPriceLabel(item.price, item.currency)}</button>`;
    }

    return `
      <div class="market-item ${equipped ? 'equipped' : owned ? 'owned' : ''}">
        <div class="market-item-top">
          <span class="rarity-tag rarity-${item.rarity || 'common'}">${rarityLabel}</span>
          <button class="market-info-btn" data-mk-info="${category}:${item.id}" aria-label="اطلاعات">i</button>
        </div>
        <div class="market-item-thumb">
          ${renderThumb(category, item)}
          ${!owned ? `<span class="market-lock-badge">🔒${item.daysLeft ? ' ' + window.HokmI18n.toDigits(item.daysLeft) + 'ر' : ''}</span>` : ''}
        </div>
        <div class="market-item-name">${item.name}</div>
        ${actionBtn}
      </div>`;
  }

  function renderEquippedBox(category, label) {
    const st = window.HokmState.get();
    const curItem = window.HokmCatalog.findById(category, st.equipped[category]);
    if (!curItem) return '';
    return `
      <div class="equipped-preview-box">
        <div>
          <span class="tag-pill green mb-1">انتخاب فعلی (${label})</span>
          <div class="fw-800 fs-14">${curItem.name}</div>
          <div class="fs-11 text-muted mt-1">${curItem.desc || ''}</div>
        </div>
        <div style="flex-shrink:0">${renderThumb(category, curItem)}</div>
      </div>`;
  }

  function renderTabContent() {
    const st = window.HokmState.get();

    if (activeTab === 'seasonal') {
      const items = window.HokmCatalog.getSeasonalItems();
      return `
        <div class="seasonal-hero">
          <div class="flex items-center justify-between mb-2">
            <span class="tag-pill gold">ویژه‌های فصل ۷</span>
            <span class="tag-pill purple">${window.HokmI18n.toDigits(items.length)} آیتم ویژه</span>
          </div>
          <h3>🍉 کلکسیون انحصاری فصل یلدا</h3>
          <p>تمام آیتم‌هایی که در این فصل دریافت می‌کنید برای همیشه در حساب شما باقی می‌مانند و در میز بازی نمایش داده می‌شوند.</p>
          <div class="seasonal-timer-pill">
            <span>⏳</span>
            <span id="market-seasonal-timer">${formatSeasonTimer(seasonalRemainingSec)}</span>
          </div>
        </div>
        <div class="market-grid">
          ${items.map((item) => renderCosmeticCard(item.category, item)).join('')}
        </div>`;
    }

    if (activeTab === 'vip') {
      const vipActive = window.HokmState.isVip();
      const daysLeft = window.HokmState.getVipDaysLeft();
      return `
        <div class="card-gold mb-3">
          <div class="flex items-center justify-between">
            <div>
              <div class="fs-11 text-muted">وضعیت فعلی اشتراک</div>
              <div class="fw-800 fs-15 text-gold mt-1">
                ${vipActive ? '👑 عضو ویژه VIP • ' + window.HokmI18n.toDigits(daysLeft) + ' روز باقی‌مانده' : 'بدون VIP'}
              </div>
            </div>
            <div class="vip-medal">VIP</div>
          </div>
          <p class="fs-11 text-secondary mt-2" style="margin-bottom:0">
            هر طرح جدیدی که خریداری کنید، دقیقاً روی تاریخ انقضای فعلی شما اضافه می‌شود.
          </p>
        </div>

        <div class="vip-plans-grid">
          ${window.HokmCatalog.VIP_PLANS.map(
            (plan) => `
            <div class="vip-plan-card">
              <span class="tag-pill gold">${plan.tag}</span>
              <div class="vip-medal">👑</div>
              <div class="fw-800 fs-13">${plan.title}</div>
              <button class="btn ${plan.currency === 'diamonds' ? 'btn-purple' : 'btn-gold'} btn-sm btn-block" data-buy-vip="${plan.id}">
                ${renderPriceLabel(plan.price, plan.currency)}
              </button>
            </div>`
          ).join('')}
        </div>

        <div class="card">
          <div class="fw-800 fs-14 text-gold mb-2">✨ مزایای عضویت VIP</div>
          <div class="vip-benefits-list">
            ${window.HokmCatalog.VIP_BENEFITS.map(
              (b) => `
              <div class="vip-benefit-item">
                <span style="font-size:18px">${b.icon}</span>
                <span>${b.text}</span>
              </div>`
            ).join('')}
          </div>
        </div>`;
    }

    if (['avatar', 'frame', 'cardBack', 'cardFace', 'table'].includes(activeTab)) {
      const metaMap = {
        avatar: { list: window.HokmCatalog.AVATARS, label: 'آواتار' },
        frame: { list: window.HokmCatalog.FRAMES, label: 'قاب پروفایل' },
        cardBack: { list: window.HokmCatalog.CARD_BACKS, label: 'پشت کارت' },
        cardFace: { list: window.HokmCatalog.CARD_FACES, label: 'روی کارت' },
        table: { list: window.HokmCatalog.TABLES, label: 'میز بازی' }
      };
      const meta = metaMap[activeTab];
      return `
        ${renderEquippedBox(activeTab, meta.label)}
        <div class="market-grid">
          ${meta.list.map((item) => renderCosmeticCard(activeTab, item)).join('')}
        </div>`;
    }

    if (activeTab === 'tickets') {
      return `
        <div class="tickets-inventory-grid">
          <div class="ticket-inv-box">
            <div class="ticket-inv-num">${window.HokmI18n.toDigits(st.wallet.tickets)}</div>
            <div class="ticket-inv-label">🎟️ تورنمنت</div>
          </div>
          <div class="ticket-inv-box">
            <div class="ticket-inv-num">${window.HokmI18n.toDigits(st.boosters.reshuffle)}</div>
            <div class="ticket-inv-label">🔀 بازچینش</div>
          </div>
          <div class="ticket-inv-box">
            <div class="ticket-inv-num">${window.HokmI18n.toDigits(st.boosters.doubleCoins)}</div>
            <div class="ticket-inv-label">🪙 جایزه دوبل</div>
          </div>
          <div class="ticket-inv-box">
            <div class="ticket-inv-num">${window.HokmI18n.toDigits(st.boosters.doubleXp)}</div>
            <div class="ticket-inv-label">⚡ XP دوبل</div>
          </div>
        </div>

        <div class="tabs-bar">
          <button class="tab-btn ${ticketsSubTab === 'tickets' ? 'active' : ''}" data-tk-sub="tickets">بلیت</button>
          <button class="tab-btn ${ticketsSubTab === 'boosters' ? 'active' : ''}" data-tk-sub="boosters">تقویت‌کننده</button>
        </div>

        ${
          ticketsSubTab === 'tickets'
            ? `<div class="phrases-list">
                 ${window.HokmCatalog.TICKET_ITEMS.map(
                   (tk) => `
                   <div class="phrase-card">
                     <div class="flex items-center gap-3">
                       <span style="font-size:28px">${tk.icon}</span>
                       <div>
                         <div class="fw-800 fs-13">${tk.name}</div>
                         <div class="fs-11 text-muted">${tk.desc}</div>
                       </div>
                     </div>
                     <button class="btn btn-gold btn-sm" data-buy-ticket="${tk.id}">${renderPriceLabel(tk.price, tk.currency)}</button>
                   </div>`
                 ).join('')}
               </div>`
            : `<div class="phrases-list">
                 ${window.HokmCatalog.BOOSTER_ITEMS.map(
                   (b) => `
                   <div class="phrase-card">
                     <div class="flex items-center gap-3">
                       <span style="font-size:26px">${b.icon}</span>
                       <div>
                         <div class="fw-800 fs-13">${b.name}</div>
                         <div class="fs-11 text-muted">${b.desc}</div>
                       </div>
                     </div>
                     <button class="btn ${b.currency === 'diamonds' ? 'btn-purple' : 'btn-gold'} btn-sm" data-buy-booster="${b.id}">
                       ${renderPriceLabel(b.price, b.currency)}
                     </button>
                   </div>`
                 ).join('')}
               </div>`
        }`;
    }

    if (activeTab === 'phrase') {
      const ownedCount = st.owned.phrase.length;
      const totalCount = window.HokmCatalog.PHRASES.length;
      return `
        <div class="card-gold mb-3 flex items-center justify-between">
          <div>
            <div class="fw-800 fs-13 text-gold">💬 عبارت‌های کل‌کل و گفت‌وگو</div>
            <div class="fs-11 text-muted mt-1">در میز بازی از طریق دکمه گفت‌وگو قابل ارسال روی سر آواتار هستند.</div>
          </div>
          <span class="tag-pill gold">${window.HokmI18n.toDigits(ownedCount)}/${window.HokmI18n.toDigits(totalCount)}</span>
        </div>

        <div class="phrases-list">
          ${window.HokmCatalog.PHRASES.map((ph) => {
            const owned = window.HokmState.isOwned('phrase', ph.id);
            let btnHtml = '';
            if (owned) {
              btnHtml = `<span class="tag-pill green">دارید ✓</span>`;
            } else if (ph.vipOnly && !window.HokmState.isVip()) {
              btnHtml = `<button class="btn btn-gold btn-xs" data-mk-goto-vip="1">👑 VIP</button>`;
            } else {
              btnHtml = `<button class="btn ${ph.currency === 'diamonds' ? 'btn-purple' : 'btn-gold'} btn-xs" data-mk-buy="phrase:${ph.id}">${renderPriceLabel(ph.price, ph.currency)}</button>`;
            }
            return `
              <div class="phrase-card">
                <div class="phrase-text">${ph.text}</div>
                ${btnHtml}
              </div>`;
          }).join('')}
        </div>`;
    }

    // bundles & stickers tab
    return `
      <div class="section-header" style="margin-top:4px">
        <h3 class="section-title">🎁 بسته‌های اقتصادی و ویژه</h3>
      </div>
      <div class="phrases-list mb-3">
        ${window.HokmCatalog.BUNDLES.map(
          (bn) => `
          <div class="card-gold">
            <div class="flex items-center justify-between mb-1">
              <span class="fw-800 fs-14 text-gold">${bn.name}</span>
              <span class="rarity-tag rarity-${bn.rarity}">${bn.tag}</span>
            </div>
            <p class="fs-12 text-secondary" style="margin:0 0 10px">${bn.desc}</p>
            <button class="btn btn-purple btn-sm btn-block" data-buy-bundle="${bn.id}">
              دریافت بسته • ${renderPriceLabel(bn.price, bn.currency)}
            </button>
          </div>`
        ).join('')}
      </div>

      <div class="section-header">
        <h3 class="section-title">😎 استیکرهای میز بازی</h3>
      </div>
      <div class="market-grid">
        ${window.HokmCatalog.STICKERS.map((s) => renderCosmeticCard('sticker', s)).join('')}
      </div>`;
  }

  function openItemInfoModal(category, id) {
    const item = window.HokmCatalog.findById(category, id);
    if (!item) return;
    window.HokmUI.openModal({
      title: item.name,
      subtitle: 'رده کمیابی: ' + window.HokmI18n.t('rarity_' + (item.rarity || 'common')),
      center: true,
      body: `
        <div class="flex-col items-center gap-3 text-center">
          <div style="padding:12px;border-radius:16px;background:rgba(5,14,24,0.75)">
            ${renderThumb(category, item)}
          </div>
          <p class="fs-13 text-secondary" style="margin:0">${item.desc || 'آیتم اختصاصی بازار حکم مستر.'}</p>
          ${item.seasonal ? `<span class="tag-pill gold">آیتم دائمی فصل ۷ (فصل یلدا)</span>` : ''}
          ${item.vipOnly ? `<span class="tag-pill purple">ویژه اعضای VIP</span>` : ''}
        </div>`,
      footer: `<button class="btn btn-gold btn-block" id="btn-info-ok">متوجه شدم</button>`,
      onMount: () => {
        document.getElementById('btn-info-ok').onclick = () => window.HokmUI.closeModal();
      }
    });
  }

  function render() {
    isOpen = true;
    const html = `
      <div class="tabs-scroll" id="market-tabs-strip">
        ${MARKET_TABS.map(
          (tb) => `
          <button class="chip ${activeTab === tb.id ? 'active' : ''}" data-mk-tab="${tb.id}">
            <span>${tb.icon}</span>
            <span>${tb.label}</span>
          </button>`
        ).join('')}
      </div>
      <div id="market-tab-body">${renderTabContent()}</div>`;

    window.HokmUI.openSubpage(
      'بازار',
      html,
      (bodyEl) => {
        bindEvents(bodyEl);
        return () => {
          isOpen = false;
        };
      },
      renderHeaderCurrencies()
    );
  }

  function bindEvents(bodyEl) {
    bodyEl.querySelectorAll('[data-mk-tab]').forEach((btn) => {
      btn.onclick = () => {
        window.HokmAudio.playSfx('click');
        activeTab = btn.getAttribute('data-mk-tab');
        render();
      };
    });

    bodyEl.querySelectorAll('[data-tk-sub]').forEach((btn) => {
      btn.onclick = () => {
        window.HokmAudio.playSfx('click');
        ticketsSubTab = btn.getAttribute('data-tk-sub');
        render();
      };
    });

    bodyEl.querySelectorAll('[data-mk-info]').forEach((btn) => {
      btn.onclick = () => {
        window.HokmAudio.playSfx('click');
        const [cat, id] = btn.getAttribute('data-mk-info').split(':');
        openItemInfoModal(cat, id);
      };
    });

    bodyEl.querySelectorAll('[data-mk-buy]').forEach((btn) => {
      btn.onclick = () => {
        const [cat, id] = btn.getAttribute('data-mk-buy').split(':');
        const res = window.HokmState.buyItem(cat, id);
        if (res.ok) {
          window.HokmAudio.playSfx('coin');
          window.HokmUI.showToast(res.msg, 'gold');
          render();
        } else {
          window.HokmUI.showToast(res.msg, 'error');
        }
      };
    });

    bodyEl.querySelectorAll('[data-mk-equip]').forEach((btn) => {
      btn.onclick = () => {
        const [cat, id] = btn.getAttribute('data-mk-equip').split(':');
        window.HokmAudio.playSfx('click');
        window.HokmState.equipItem(cat, id);
        window.HokmUI.showToast('آیتم انتخاب و روی کل بازی اعمال شد ✓', 'success');
        render();
      };
    });

    bodyEl.querySelectorAll('[data-mk-goto-vip]').forEach((btn) => {
      btn.onclick = () => {
        window.HokmAudio.playSfx('click');
        activeTab = 'vip';
        render();
      };
    });

    bodyEl.querySelectorAll('[data-buy-vip]').forEach((btn) => {
      btn.onclick = () => {
        const res = window.HokmState.buyVipPlan(btn.getAttribute('data-buy-vip'));
        if (res.ok) {
          window.HokmAudio.playSfx('win');
          window.HokmUI.showToast(res.msg, 'gold');
          render();
        } else {
          window.HokmUI.showToast(res.msg, 'error');
        }
      };
    });

    bodyEl.querySelectorAll('[data-buy-ticket]').forEach((btn) => {
      btn.onclick = () => {
        const res = window.HokmState.buyTicketPack(btn.getAttribute('data-buy-ticket'));
        if (res.ok) {
          window.HokmAudio.playSfx('coin');
          window.HokmUI.showToast(res.msg, 'success');
          render();
        } else {
          window.HokmUI.showToast(res.msg, 'error');
        }
      };
    });

    bodyEl.querySelectorAll('[data-buy-booster]').forEach((btn) => {
      btn.onclick = () => {
        const res = window.HokmState.buyBoosterPack(btn.getAttribute('data-buy-booster'));
        if (res.ok) {
          window.HokmAudio.playSfx('coin');
          window.HokmUI.showToast(res.msg, 'success');
          render();
        } else {
          window.HokmUI.showToast(res.msg, 'error');
        }
      };
    });

    bodyEl.querySelectorAll('[data-buy-bundle]').forEach((btn) => {
      btn.onclick = () => {
        const res = window.HokmState.buyBundle(btn.getAttribute('data-buy-bundle'));
        if (res.ok) {
          window.HokmAudio.playSfx('win');
          window.HokmUI.showToast(res.msg, 'gold');
          render();
        } else {
          window.HokmUI.showToast(res.msg, 'error');
        }
      };
    });
  }

  function open(tabId) {
    if (tabId && MARKET_TABS.some((t) => t.id === tabId)) {
      activeTab = tabId;
    }
    render();
  }

  function tickTimers() {
    if (seasonalRemainingSec > 0) seasonalRemainingSec -= 1;
    if (isOpen && activeTab === 'seasonal') {
      const el = document.getElementById('market-seasonal-timer');
      if (el) el.textContent = formatSeasonTimer(seasonalRemainingSec);
    }
  }

  return {
    open,
    tickTimers
  };
})();
