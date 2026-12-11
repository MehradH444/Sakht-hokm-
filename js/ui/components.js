window.HokmUI = (function () {
  let selectedTierId = 'normal';
  let activeSubpageCleanup = null;
  let lastRenderedCoins = null;
  let lastRenderedDiamonds = null;
  let coinAnimFrame = null;
  let diamondAnimFrame = null;

  /* ==================== Smooth Number Counter ==================== */
  function animateCounter(el, fromVal, toVal, formatter, durationMs, frameSetter) {
    if (!el) return;
    const start = performance.now();
    const diff = toVal - fromVal;
    const duration = durationMs || 440;

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(fromVal + diff * eased);
      el.textContent = formatter(current);
      if (progress < 1) {
        const id = requestAnimationFrame(step);
        if (frameSetter) frameSetter(id);
      } else {
        el.textContent = formatter(toVal);
      }
    }

    const id = requestAnimationFrame(step);
    if (frameSetter) frameSetter(id);
  }

  /* ==================== Toast ==================== */
  function showToast(message, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    const typeClass =
      type === 'success'
        ? 'toast-success'
        : type === 'error'
        ? 'toast-error'
        : type === 'gold'
        ? 'toast-gold'
        : '';
    const iconStr =
      type === 'success' ? '✅' : type === 'error' ? '⚠️' : type === 'gold' ? '👑' : 'ℹ️';

    toast.className = 'toast ' + typeClass;
    toast.innerHTML = `<span>${iconStr}</span><span style="flex:1">${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 240);
    }, 2800);
  }

  /* ==================== Modal Core ==================== */
  function openModal(opts) {
    const layer = document.getElementById('modal-layer');
    if (!layer) return;

    layer.classList.remove('hidden');
    layer.classList.toggle('center-modal', Boolean(opts.center));
    layer.setAttribute('aria-hidden', 'false');

    layer.innerHTML = `
      <div class="modal-sheet ${opts.sheetClass || ''}" role="dialog" aria-modal="true">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">${opts.title || ''}</h3>
            ${opts.subtitle ? `<p class="modal-subtitle">${opts.subtitle}</p>` : ''}
          </div>
          <button class="modal-close" id="modal-close-x" aria-label="بستن">×</button>
        </div>
        <div class="modal-body" id="modal-body-slot">${opts.body || ''}</div>
        ${opts.footer ? `<div class="modal-footer" id="modal-footer-slot">${opts.footer}</div>` : ''}
      </div>`;

    const closeBtn = document.getElementById('modal-close-x');
    if (closeBtn) {
      closeBtn.onclick = () => {
        window.HokmAudio.playSfx('click');
        closeModal();
      };
    }

    layer.onclick = (e) => {
      if (e.target === layer && opts.dismissible !== false) {
        closeModal();
      }
    };

    if (typeof opts.onMount === 'function') {
      opts.onMount(layer);
    }
  }

  function closeModal() {
    const layer = document.getElementById('modal-layer');
    if (!layer) return;
    layer.classList.add('hidden');
    layer.classList.remove('center-modal');
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '';
  }

  function openConfirmModal(opts) {
    openModal({
      title: opts.title || 'تایید عملیات',
      center: true,
      body: `<p class="fs-13" style="margin:0;color:var(--text-secondary)">${opts.message || ''}</p>`,
      footer: `
        <button class="btn ${opts.danger ? 'btn-danger' : 'btn-gold'}" style="flex:1" id="btn-confirm-yes">${opts.confirmText || window.HokmI18n.t('confirm')}</button>
        <button class="btn btn-ghost" style="flex:1" id="btn-confirm-no">${opts.cancelText || window.HokmI18n.t('cancel')}</button>`,
      onMount: () => {
        document.getElementById('btn-confirm-yes').onclick = () => {
          window.HokmAudio.playSfx('click');
          closeModal();
          if (typeof opts.onConfirm === 'function') opts.onConfirm();
        };
        document.getElementById('btn-confirm-no').onclick = () => {
          window.HokmAudio.playSfx('click');
          closeModal();
        };
      }
    });
  }

  /* ==================== Subpage Layer ==================== */
  function openSubpage(title, bodyHtml, onMount, headerRightHtml) {
    if (typeof activeSubpageCleanup === 'function') {
      activeSubpageCleanup();
      activeSubpageCleanup = null;
    }

    const layer = document.getElementById('subpage-layer');
    if (!layer) return;
    layer.classList.remove('hidden');
    layer.setAttribute('aria-hidden', 'false');

    layer.innerHTML = `
      <div class="subpage-header">
        <div class="subpage-header-start">
          <button class="subpage-back-btn" id="btn-subpage-back" aria-label="بازگشت">
            ${window.HokmArt.icon('back')}
          </button>
          <h2 class="subpage-title">${title}</h2>
        </div>
        <div id="subpage-header-right">${headerRightHtml || ''}</div>
      </div>
      <div class="subpage-body" id="subpage-body">${bodyHtml}</div>`;

    const backBtn = document.getElementById('btn-subpage-back');
    if (backBtn) {
      backBtn.onclick = () => {
        window.HokmAudio.playSfx('click');
        closeSubpage();
      };
    }

    if (typeof onMount === 'function') {
      const cleanup = onMount(document.getElementById('subpage-body'), layer);
      if (typeof cleanup === 'function') activeSubpageCleanup = cleanup;
    }
  }

  function closeSubpage() {
    if (typeof activeSubpageCleanup === 'function') {
      activeSubpageCleanup();
      activeSubpageCleanup = null;
    }
    const layer = document.getElementById('subpage-layer');
    if (!layer) return;
    layer.classList.add('hidden');
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '';
    if (window.HokmApp) window.HokmApp.refreshAll();
  }

  /* ==================== AAA Top Header ==================== */
  function renderHeader() {
    const header = document.getElementById('top-header');
    if (!header) return;
    const st = window.HokmState.get();
    const rank = window.HokmI18n.getRankInfo(st.user.level);
    const unreadNotifs = window.HokmState.getUnreadNotifCount();
    const vipActive = window.HokmState.isVip();
    const musicLive = Boolean(st.settings.music && st.music.enabled);

    const nextXp = window.HokmI18n.xpForLevel(st.user.level);
    const xpPct = Math.min(100, Math.max(4, Math.round((st.user.xp / nextXp) * 100)));

    const coinsChanged = lastRenderedCoins !== null && lastRenderedCoins !== st.wallet.coins;
    const diamondsChanged = lastRenderedDiamonds !== null && lastRenderedDiamonds !== st.wallet.diamonds;
    const prevCoins = lastRenderedCoins !== null ? lastRenderedCoins : st.wallet.coins;
    const prevDiamonds = lastRenderedDiamonds !== null ? lastRenderedDiamonds : st.wallet.diamonds;

    header.innerHTML = `
      <div class="header-row-top">
        <button class="header-user" id="hdr-profile-btn">
          ${window.HokmArt.renderAvatarWithXpRing(
            st.equipped.avatar,
            st.equipped.frame,
            xpPct,
            st.user.level,
            { online: st.settings.privacy.showOnline }
          )}
          <div class="header-user-info">
            <div class="header-username-row">
              <span class="header-username">${st.user.name}</span>
              ${vipActive ? `<span class="tag-pill gold" style="padding:1px 5px;font-size:9px">VIP</span>` : ''}
            </div>
            <span class="header-level">
              <span class="header-rank-gem">✦</span>
              <span>${window.HokmI18n.t('level')} ${window.HokmI18n.toDigits(st.user.level)} • ${rank.title}</span>
            </span>
          </div>
        </button>

        <div class="header-brand-wrap">
          <span class="header-brand-title">${window.HokmI18n.t('appName')}</span>
          <span class="header-brand-sub">${window.HokmI18n.t('appSub')}</span>
        </div>

        <div class="header-quick-icons">
          <button class="icon-btn" id="hdr-notif-btn" aria-label="اعلان‌ها">
            ${window.HokmArt.icon('bell')}
            ${unreadNotifs > 0 ? `<span class="badge-count">${window.HokmI18n.toDigits(unreadNotifs)}</span>` : ''}
          </button>
          <button class="icon-btn" id="hdr-msg-btn" aria-label="پیام‌ها">
            ${window.HokmArt.icon('mail')}
          </button>
          <button class="icon-btn gold-tint ${musicLive ? 'music-live' : ''}" id="hdr-music-btn" aria-label="جعبه موسیقی">
            ${window.HokmArt.icon('music')}
          </button>
        </div>
      </div>

      <div class="header-row-bottom">
        <div class="header-currencies">
          <button class="currency-pill coins ${coinsChanged ? 'value-bump' : ''}" id="hdr-coins-btn">
            ${window.HokmArt.icon('coin')}
            <span id="hdr-coins-val">${window.HokmI18n.formatCompact(prevCoins)}</span>
            <span class="currency-plus">+</span>
          </button>
          <button class="currency-pill diamonds ${diamondsChanged ? 'value-bump' : ''}" id="hdr-diamonds-btn">
            ${window.HokmArt.icon('diamond')}
            <span id="hdr-diamonds-val">${window.HokmI18n.formatNumber(prevDiamonds)}</span>
            <span class="currency-plus">+</span>
          </button>
        </div>

        <div class="header-cta-pills">
          <button class="vip-pill-btn ${vipActive ? 'active-vip' : ''}" id="hdr-vip-btn">
            ${window.HokmArt.icon('crown')}
            <span>${vipActive ? 'VIP ' + window.HokmI18n.toDigits(window.HokmState.getVipDaysLeft()) + 'ر' : 'VIP'}</span>
          </button>
          <button class="market-pill-btn" id="hdr-market-btn">
            ${window.HokmArt.icon('shop')}
            <span>${window.HokmI18n.t('market')}</span>
          </button>
        </div>
      </div>`;

    if (coinsChanged) {
      if (coinAnimFrame) cancelAnimationFrame(coinAnimFrame);
      animateCounter(
        document.getElementById('hdr-coins-val'),
        prevCoins,
        st.wallet.coins,
        window.HokmI18n.formatCompact,
        460,
        (id) => {
          coinAnimFrame = id;
        }
      );
    }

    if (diamondsChanged) {
      if (diamondAnimFrame) cancelAnimationFrame(diamondAnimFrame);
      animateCounter(
        document.getElementById('hdr-diamonds-val'),
        prevDiamonds,
        st.wallet.diamonds,
        window.HokmI18n.formatNumber,
        460,
        (id) => {
          diamondAnimFrame = id;
        }
      );
    }

    lastRenderedCoins = st.wallet.coins;
    lastRenderedDiamonds = st.wallet.diamonds;

    document.getElementById('hdr-profile-btn').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmApp.switchTab('profile');
    };
    document.getElementById('hdr-notif-btn').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMore.openNotifications();
    };
    document.getElementById('hdr-msg-btn').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMore.openMessages();
    };
    document.getElementById('hdr-music-btn').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMore.openMusicBox();
    };
    document.getElementById('hdr-coins-btn').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMarket.open('bundles');
    };
    document.getElementById('hdr-diamonds-btn').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMarket.open('bundles');
    };
    document.getElementById('hdr-vip-btn').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMarket.open('vip');
    };
    document.getElementById('hdr-market-btn').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMarket.open('seasonal');
    };
  }

  /* ==================== AAA Duotone Bottom Navigation ==================== */
  function renderBottomNav(activeTab) {
    const nav = document.getElementById('bottom-nav');
    if (!nav) return;
    const unread = window.HokmState.getUnreadNotifCount();
    const reqs = window.HokmState.get().friends.requests.length;

    const tabs = [
      { id: 'home', label: window.HokmI18n.t('navHome'), icon: 'home', dot: false },
      { id: 'leaderboard', label: window.HokmI18n.t('navLeaderboard'), icon: 'trophy', dot: false },
      { id: 'profile', label: window.HokmI18n.t('navProfile'), icon: 'user', dot: false },
      { id: 'more', label: window.HokmI18n.t('navMore'), icon: 'more', dot: unread > 0 || reqs > 0 }
    ];

    nav.innerHTML = tabs
      .map((tb) => {
        const isActive = activeTab === tb.id;
        const iconSvg = window.HokmArt.icon(isActive ? tb.icon + '_active' : tb.icon);
        return `
        <button class="nav-item ${isActive ? 'active' : ''}" data-nav-tab="${tb.id}">
          <span class="nav-icon-wrap">${iconSvg}</span>
          <span class="nav-label">${tb.label}</span>
          ${tb.dot ? `<span class="nav-dot"></span>` : ''}
        </button>`;
      })
      .join('');

    nav.querySelectorAll('[data-nav-tab]').forEach((btn) => {
      btn.onclick = () => {
        window.HokmAudio.playSfx('click');
        window.HokmApp.switchTab(btn.getAttribute('data-nav-tab'));
      };
    });
  }

  /* ==================== AAA Quick Play Modal (Part 3) ==================== */
  function openQuickPlayModal() {
    function buildContent() {
      const st = window.HokmState.get();
      const tiers = window.HokmCatalog.QUICK_PLAY_TIERS;
      const xpOwned = st.boosters.doubleXp || 0;
      const coinOwned = st.boosters.doubleCoins || 0;
      const activeTier = tiers.find((t) => t.id === selectedTierId) || tiers[0];
      const activeTierName = window.HokmI18n.getLang() === 'fa' ? activeTier.nameFa : activeTier.nameEn;

      const body = `
        <div class="qp-wallet-strip">
          <span class="fs-11 text-muted">موجودی شما:</span>
          <div class="flex items-center gap-2">
            <span class="qp-wallet-chip coins">${window.HokmArt.icon('coin')}<span>${window.HokmI18n.formatNumber(st.wallet.coins)}</span></span>
            <span class="qp-wallet-chip diamonds">${window.HokmArt.icon('diamond')}<span>${window.HokmI18n.formatNumber(st.wallet.diamonds)}</span></span>
          </div>
        </div>

        <div class="tier-grid">
          ${tiers
            .map((t) => {
              const isSelected = selectedTierId === t.id;
              const name = window.HokmI18n.getLang() === 'fa' ? t.nameFa : t.nameEn;
              const canAfford = st.wallet.coins >= t.entryCoins;
              return `
                <button class="tier-card tier-style-${t.id} ${isSelected ? 'selected' : ''} ${canAfford ? '' : 'cant-afford'}" data-tier-id="${t.id}">
                  ${isSelected ? `<span class="tier-check-mark">${window.HokmArt.icon('check_circle')}</span>` : ''}
                  <div class="tier-card-top">
                    <div class="tier-crest-wrap">${window.HokmArt.icon('tier_' + t.id)}</div>
                    ${t.xpMult > 1 ? `<span class="tier-xp">${window.HokmI18n.toDigits(t.xpMult)}x XP</span>` : `<span class="tier-xp base-xp">۱x XP</span>`}
                  </div>
                  <div class="tier-name">${name}</div>
                  <div class="tier-specs-row">
                    <span>${window.HokmI18n.toDigits(t.hands)} ${window.HokmI18n.t('hands')}</span>
                    <span class="tier-prize-text">جایزه ${window.HokmI18n.formatCompact(t.winCoins)}</span>
                  </div>
                  <div class="tier-entry-bar ${canAfford ? '' : 'insufficient'}">
                    ${window.HokmArt.icon('coin')}
                    <span>ورودی ${window.HokmI18n.formatNumber(t.entryCoins)}</span>
                  </div>
                </button>`;
            })
            .join('')}
        </div>

        <div class="boosters-section">
          <div class="flex items-center justify-between mb-1">
            <span class="fw-800 fs-13 text-gold flex items-center gap-1">
              ${window.HokmArt.icon('bolt_gold')}
              <span>${window.HokmI18n.t('boosters')}</span>
            </span>
            <span class="fs-11 text-muted">اعمال خودکار در بازی بعدی</span>
          </div>

          <div class="booster-row ${st.activeBoosters.doubleXp ? 'active-boost' : ''}">
            <div class="booster-lead">
              <div class="booster-svg-box">${window.HokmArt.icon('booster_xp')}</div>
              <div class="booster-info">
                <h5>${window.HokmI18n.t('doubleXp')} <span class="booster-qty-pill">×${window.HokmI18n.toDigits(xpOwned)}</span></h5>
                <p>${window.HokmI18n.t('doubleXpDesc')}</p>
              </div>
            </div>
            ${
              xpOwned > 0
                ? `<button class="btn btn-xs ${st.activeBoosters.doubleXp ? 'btn-emerald' : 'btn-outline-gold'}" id="btn-toggle-dxp">
                     ${st.activeBoosters.doubleXp ? 'فعال ✓' : 'فعال‌سازی'}
                   </button>`
                : `<button class="btn btn-xs btn-gold" id="btn-buy-dxp">خرید ۱,۵۰۰</button>`
            }
          </div>

          <div class="booster-row ${st.activeBoosters.doubleCoins ? 'active-boost' : ''}">
            <div class="booster-lead">
              <div class="booster-svg-box">${window.HokmArt.icon('booster_coins')}</div>
              <div class="booster-info">
                <h5>${window.HokmI18n.t('doubleCoins')} <span class="booster-qty-pill">×${window.HokmI18n.toDigits(coinOwned)}</span></h5>
                <p>${window.HokmI18n.t('doubleCoinsDesc')}</p>
              </div>
            </div>
            ${
              coinOwned > 0
                ? `<button class="btn btn-xs ${st.activeBoosters.doubleCoins ? 'btn-emerald' : 'btn-outline-gold'}" id="btn-toggle-dcoins">
                     ${st.activeBoosters.doubleCoins ? 'فعال ✓' : 'فعال‌سازی'}
                   </button>`
                : `<button class="btn btn-xs btn-purple" id="btn-buy-dcoins">خرید ۴۰ 💎</button>`
            }
          </div>
        </div>`;

      const footer = `
        <button class="btn btn-gold btn-lg qp-find-btn" style="flex:1.5" id="btn-qp-find">
          ${window.HokmArt.icon('bolt_gold')}
          <span>${window.HokmI18n.t('findMatch')} (${activeTierName})</span>
        </button>
        <button class="btn btn-ghost btn-lg" style="flex:0.7" id="btn-qp-cancel">${window.HokmI18n.t('cancel')}</button>`;

      openModal({
        title: window.HokmI18n.t('quickPlayModalTitle'),
        subtitle: window.HokmI18n.t('quickPlayModalSub'),
        sheetClass: 'qp-modal-sheet',
        body,
        footer,
        onMount: () => {
          document.querySelectorAll('[data-tier-id]').forEach((btn) => {
            btn.onclick = () => {
              window.HokmAudio.playSfx('click');
              selectedTierId = btn.getAttribute('data-tier-id');
              buildContent();
            };
          });

          const toggleXp = document.getElementById('btn-toggle-dxp');
          if (toggleXp) {
            toggleXp.onclick = () => {
              window.HokmAudio.playSfx('click');
              window.HokmState.toggleActiveBooster('doubleXp');
              buildContent();
            };
          }

          const buyXp = document.getElementById('btn-buy-dxp');
          if (buyXp) {
            buyXp.onclick = () => {
              const r = window.HokmState.buyBoosterPack('bst_double_xp');
              showToast(r.msg, r.ok ? 'success' : 'error');
              if (r.ok) {
                window.HokmAudio.playSfx('coin');
                window.HokmState.toggleActiveBooster('doubleXp');
                buildContent();
              }
            };
          }

          const toggleCoins = document.getElementById('btn-toggle-dcoins');
          if (toggleCoins) {
            toggleCoins.onclick = () => {
              window.HokmAudio.playSfx('click');
              window.HokmState.toggleActiveBooster('doubleCoins');
              buildContent();
            };
          }

          const buyCoins = document.getElementById('btn-buy-dcoins');
          if (buyCoins) {
            buyCoins.onclick = () => {
              const r = window.HokmState.buyBoosterPack('bst_double_coins');
              showToast(r.msg, r.ok ? 'success' : 'error');
              if (r.ok) {
                window.HokmAudio.playSfx('coin');
                window.HokmState.toggleActiveBooster('doubleCoins');
                buildContent();
              }
            };
          }

          document.getElementById('btn-qp-cancel').onclick = () => {
            window.HokmAudio.playSfx('click');
            closeModal();
          };

          document.getElementById('btn-qp-find').onclick = () => {
            const tier =
              window.HokmCatalog.QUICK_PLAY_TIERS.find((t) => t.id === selectedTierId) ||
              window.HokmCatalog.QUICK_PLAY_TIERS[0];
            if (window.HokmState.get().wallet.coins < tier.entryCoins) {
              showToast('موجودی سکه کافی نیست! سطح پایین‌تری انتخاب کنید یا از بازار سکه بگیرید.', 'error');
              return;
            }
            window.HokmAudio.playSfx('hokm');
            closeModal();
            window.HokmTableUI.startMatchmaking({ tier });
          };
        }
      });
    }

    buildContent();
  }

  /* ==================== AAA Private Room Modal (Part 3) ==================== */
  function openPrivateRoomModal(invitedFriend) {
    const generatedCode = 'HK-' + Math.floor(1000 + Math.random() * 9000);
    let roomHands = 3;

    function renderPR() {
      const st = window.HokmState.get();
      const body = `
        <div class="pr-pass-card mb-3">
          <div class="pr-pass-head">
            <div class="flex items-center gap-2">
              <div class="pr-key-badge">${window.HokmArt.icon('mode_key')}</div>
              <div>
                <div class="fw-800 fs-14 text-gold">میز اختصاصی دوستانه</div>
                <div class="fs-11 text-muted">ورودی رایگان • جایزه ۵۰۰ سکه</div>
              </div>
            </div>
            <span class="tag-pill green">آماده ساخت</span>
          </div>

          <div class="pr-seats-strip">
            <div class="pr-seat-mini filled">
              ${window.HokmArt.renderAvatar(st.equipped.avatar, st.equipped.frame, 'avatar-xs')}
              <span>شما</span>
            </div>
            <div class="pr-seat-mini ${invitedFriend ? 'filled' : ''}">
              ${
                invitedFriend
                  ? window.HokmArt.renderAvatar(invitedFriend.avatar, invitedFriend.frame, 'avatar-xs')
                  : `<div class="pr-seat-empty">؟</div>`
              }
              <span>${invitedFriend ? invitedFriend.name : 'یار شما'}</span>
            </div>
            <div class="pr-seat-mini">
              <div class="pr-seat-empty">؟</div>
              <span>حریف ۱</span>
            </div>
            <div class="pr-seat-mini">
              <div class="pr-seat-empty">؟</div>
              <span>حریف ۲</span>
            </div>
          </div>

          <div class="invite-code-box pr-code-box">
            <div>
              <span class="fs-11 text-muted" style="display:block">کد اختصاصی اتاق</span>
              <span class="invite-code-text" id="pr-code-val">${generatedCode}</span>
            </div>
            <button class="btn btn-outline-gold btn-xs" id="btn-copy-room">
              ${window.HokmArt.icon('copy_icon')}
              <span>کپی کد</span>
            </button>
          </div>

          <div class="flex items-center justify-between mt-3">
            <span class="fs-12 fw-800">تعداد دست بازی:</span>
            <div class="flex gap-1">
              ${[2, 3, 5, 7]
                .map(
                  (h) => `
                <button class="btn btn-xs ${roomHands === h ? 'btn-gold' : 'btn-ghost'}" data-pr-hands="${h}">
                  ${window.HokmI18n.toDigits(h)} دست
                </button>`
                )
                .join('')}
            </div>
          </div>

          <button class="btn btn-emerald btn-block mt-3" id="btn-start-private">
            <span>شروع بازی در اتاق خصوصی</span>
            ${window.HokmArt.icon('play_tri')}
          </button>
        </div>

        <div class="card">
          <div class="fw-800 fs-13 mb-2 text-gold">پیوستن به اتاق دوستان با کد</div>
          <div class="flex gap-2">
            <input type="text" class="input" id="pr-join-input" placeholder="مثلاً HK-4582" style="text-transform:uppercase;text-align:center;letter-spacing:1.2px;font-weight:800" dir="ltr">
            <button class="btn btn-gold" id="btn-join-private">ورود</button>
          </div>
        </div>`;

      openModal({
        title: window.HokmI18n.t('privateRoom'),
        subtitle: 'دعوت‌نامه اختصاصی برای بازی با دوستان یا ربات‌های حرفه‌ای',
        body,
        onMount: () => {
          document.querySelectorAll('[data-pr-hands]').forEach((b) => {
            b.onclick = () => {
              window.HokmAudio.playSfx('click');
              roomHands = Number(b.getAttribute('data-pr-hands'));
              renderPR();
            };
          });

          document.getElementById('btn-copy-room').onclick = () => {
            window.HokmAudio.playSfx('click');
            if (navigator.clipboard) navigator.clipboard.writeText(generatedCode).catch(() => {});
            showToast('کد اتاق ' + generatedCode + ' کپی شد!', 'success');
          };

          document.getElementById('btn-start-private').onclick = () => {
            window.HokmAudio.playSfx('hokm');
            closeModal();
            const customBots = window.HokmWorld.pickMatchBots(3);
            if (invitedFriend) customBots[1] = invitedFriend;
            window.HokmTableUI.startMatchmaking({
              isPrivate: true,
              entryCoins: 0,
              targetHands: roomHands,
              customWinCoins: 500,
              customTitle: 'اتاق ' + generatedCode,
              customBots
            });
          };

          document.getElementById('btn-join-private').onclick = () => {
            const val = (document.getElementById('pr-join-input').value || '').trim();
            if (val.length < 3) {
              showToast('لطفاً کد معتبر اتاق را وارد کنید.', 'error');
              return;
            }
            window.HokmAudio.playSfx('hokm');
            closeModal();
            window.HokmTableUI.startMatchmaking({
              isPrivate: true,
              entryCoins: 0,
              targetHands: 3,
              customWinCoins: 500,
              customTitle: 'اتاق ' + val.toUpperCase()
            });
          };
        }
      });
    }

    renderPR();
  }

  /* ==================== Secure Account Modal ==================== */
  function openSecureAccountModal() {
    const st = window.HokmState.get();
    openModal({
      title: '🛡️ ایمن‌سازی حساب کاربری',
      subtitle: 'ثبت شماره موبایل + دریافت ۱,۰۰۰ سکه و ۲۰ الماس هدیه',
      center: true,
      body: `
        <div class="input-group">
          <label class="input-label">شماره موبایل (ایران)</label>
          <input type="tel" class="input" id="inp-secure-phone" placeholder="09123456789" value="${st.user.phone || ''}" dir="ltr">
        </div>
        <div class="input-group">
          <label class="input-label">نام نمایشی دلخواه</label>
          <input type="text" class="input" id="inp-secure-name" value="${st.user.name}" maxlength="18">
        </div>
        <p class="fs-11 text-muted" style="margin:0">اطلاعات حساب شما روی دستگاه ذخیره شده و آماده همگام‌سازی آنلاین خواهد بود.</p>`,
      footer: `
        <button class="btn btn-gold" style="flex:1" id="btn-save-secure">تایید و دریافت هدیه</button>
        <button class="btn btn-ghost" id="btn-cancel-secure">انصراف</button>`,
      onMount: () => {
        document.getElementById('btn-cancel-secure').onclick = () => closeModal();
        document.getElementById('btn-save-secure').onclick = () => {
          const phone = (document.getElementById('inp-secure-phone').value || '').trim();
          const name = (document.getElementById('inp-secure-name').value || '').trim();
          if (!/^09\d{9}$/.test(phone)) {
            showToast('شماره موبایل معتبر وارد کنید (مثلاً 09121234567).', 'error');
            return;
          }
          if (name.length >= 3) window.HokmState.updateProfileName(name);
          window.HokmState.secureAccount(phone);
          window.HokmAudio.playSfx('coin');
          closeModal();
          showToast('حساب شما ایمن شد و هدیه واریز گردید! 🛡️', 'gold');
          window.HokmApp.refreshAll();
        };
      }
    });
  }

  /* ==================== Daily Rewards Modal ==================== */
  function openDailyRewardsModal() {
    const st = window.HokmState.get();
    const canClaim = window.HokmState.canClaimDaily();
    const curIdx = st.daily.streak % window.HokmCatalog.DAILY_REWARDS.length;

    const body = `
      <div class="market-grid">
        ${window.HokmCatalog.DAILY_REWARDS.map((r, idx) => {
          const isDone = idx < curIdx;
          const isCurrent = idx === curIdx;
          return `
            <div class="card ${isCurrent ? 'card-gold' : ''}" style="text-align:center;padding:10px;opacity:${isDone ? '0.6' : '1'}">
              <div class="fs-11 text-muted">روز ${window.HokmI18n.toDigits(r.day)}</div>
              <div style="font-size:24px;margin:4px 0">${r.type === 'diamonds' ? '💎' : r.type === 'tickets' ? '🎟️' : r.type === 'bundle' ? '🎁' : '🪙'}</div>
              <div class="fw-800 fs-12 text-gold">${r.label}</div>
              ${isDone ? `<span class="tag-pill green mt-2">دریافت شد</span>` : isCurrent ? `<span class="tag-pill gold mt-2">امروز</span>` : ''}
            </div>`;
        }).join('')}
      </div>`;

    openModal({
      title: '🎁 چرخه جوایز روزانه',
      subtitle: 'هر روز سر بزنید تا جایزه روز هفتم را بگیرید',
      body,
      footer: canClaim
        ? `<button class="btn btn-gold btn-block" id="btn-claim-daily-modal">دریافت جایزه امروز 🎁</button>`
        : `<button class="btn btn-ghost btn-block" disabled>جایزه امروز دریافت شده است ✓</button>`,
      onMount: () => {
        const btn = document.getElementById('btn-claim-daily-modal');
        if (btn) {
          btn.onclick = () => {
            const res = window.HokmState.claimDailyReward();
            if (res.ok) {
              window.HokmAudio.playSfx('coin');
              showToast('جایزه روزانه (' + res.reward.label + ') واریز شد!', 'gold');
              closeModal();
              window.HokmApp.refreshAll();
            } else {
              showToast(res.msg, 'error');
            }
          };
        }
      }
    });
  }

  /* ==================== Edit Display Name Modal ==================== */
  function openEditNameModal() {
    const st = window.HokmState.get();
    openModal({
      title: '✏️ ویرایش نام نمایشی',
      center: true,
      body: `
        <div class="input-group">
          <label class="input-label">نام کاربری جدید</label>
          <input type="text" class="input" id="inp-edit-name" value="${st.user.name}" maxlength="18">
        </div>`,
      footer: `
        <button class="btn btn-gold" style="flex:1" id="btn-save-name">ذخیره تغییرات</button>
        <button class="btn btn-ghost" id="btn-cancel-name">انصراف</button>`,
      onMount: () => {
        document.getElementById('btn-cancel-name').onclick = () => closeModal();
        document.getElementById('btn-save-name').onclick = () => {
          const val = document.getElementById('inp-edit-name').value;
          const res = window.HokmState.updateProfileName(val);
          if (!res.ok) {
            showToast(res.msg, 'error');
            return;
          }
          window.HokmAudio.playSfx('click');
          closeModal();
          showToast('نام کاربری با موفقیت تغییر یافت.', 'success');
          window.HokmApp.refreshAll();
        };
      }
    });
  }

  /* ==================== My Items Modal (Quick Equip) ==================== */
  function openMyItemsModal() {
    let activeCat = 'avatar';
    const cats = [
      { id: 'avatar', label: 'آواتار' },
      { id: 'frame', label: 'قاب' },
      { id: 'cardBack', label: 'پشت کارت' },
      { id: 'cardFace', label: 'روی کارت' },
      { id: 'table', label: 'میز' },
      { id: 'phrase', label: 'عبارت' }
    ];

    function renderContent() {
      const st = window.HokmState.get();
      const ownedIds = st.owned[activeCat] || [];
      const catalogMap = {
        avatar: window.HokmCatalog.AVATARS,
        frame: window.HokmCatalog.FRAMES,
        cardBack: window.HokmCatalog.CARD_BACKS,
        cardFace: window.HokmCatalog.CARD_FACES,
        table: window.HokmCatalog.TABLES,
        phrase: window.HokmCatalog.PHRASES
      };
      const items = (catalogMap[activeCat] || []).filter((i) => ownedIds.includes(i.id));

      const body = `
        <div class="chips-scroll">
          ${cats
            .map(
              (c) => `<button class="chip ${activeCat === c.id ? 'active' : ''}" data-mycat="${c.id}">${c.label}</button>`
            )
            .join('')}
        </div>
        ${
          activeCat === 'phrase'
            ? `<div class="phrases-list">
                 ${items
                   .map(
                     (p) => `
                   <div class="phrase-card">
                     <span class="phrase-text">${p.text}</span>
                     <span class="tag-pill green">فعال در میز</span>
                   </div>`
                   )
                   .join('')}
               </div>`
            : `<div class="market-grid">
                 ${items
                   .map((item) => {
                     const isEq = st.equipped[activeCat] === item.id;
                     let thumb = '';
                     if (activeCat === 'avatar') thumb = window.HokmArt.renderAvatar(item.id, 'fr_none', 'avatar-md');
                     else if (activeCat === 'frame') thumb = window.HokmArt.renderAvatar(st.equipped.avatar, item.id, 'avatar-md');
                     else if (activeCat === 'cardBack') thumb = `<div style="width:48px;height:68px">${window.HokmArt.renderCardBack(item.id)}</div>`;
                     else if (activeCat === 'cardFace') thumb = `<div style="width:52px;height:74px">${window.HokmArt.renderPlayingCard({ suit: 'hearts', rank: 'A', value: 14 }, item.id, true)}</div>`;
                     else if (activeCat === 'table') thumb = window.HokmArt.renderTableThumb(item);

                     return `
                       <div class="market-item ${isEq ? 'equipped' : 'owned'}">
                         <div class="market-item-thumb">${thumb}</div>
                         <div class="market-item-name">${item.name}</div>
                         <button class="btn btn-xs btn-block ${isEq ? 'btn-emerald' : 'btn-gold'}" data-equip-cat="${activeCat}" data-equip-id="${item.id}">
                           ${isEq ? 'فعال ✓' : 'انتخاب'}
                         </button>
                       </div>`;
                   })
                   .join('')}
               </div>`
        }`;

      openModal({
        title: '🎒 آیتم‌های من',
        subtitle: 'تعویض سریع ظاهر پروفایل، کارت‌ها و میز بازی',
        body,
        footer: `<button class="btn btn-outline-gold btn-block" id="btn-go-market-from-items">ورود به بازار برای آیتم‌های بیشتر 🛍️</button>`,
        onMount: () => {
          document.querySelectorAll('[data-mycat]').forEach((b) => {
            b.onclick = () => {
              activeCat = b.getAttribute('data-mycat');
              renderContent();
            };
          });
          document.querySelectorAll('[data-equip-id]').forEach((b) => {
            b.onclick = () => {
              window.HokmAudio.playSfx('click');
              window.HokmState.equipItem(b.getAttribute('data-equip-cat'), b.getAttribute('data-equip-id'));
              showToast('آیتم با موفقیت فعال شد!', 'success');
              renderContent();
              window.HokmApp.refreshAll();
            };
          });
          document.getElementById('btn-go-market-from-items').onclick = () => {
            closeModal();
            window.HokmMarket.open('seasonal');
          };
        }
      });
    }

    renderContent();
  }

  /* ==================== Missions Full Subpage ==================== */
  function openMissionsSubpage() {
    function renderBody() {
      const missions = window.HokmCatalog.MISSIONS;
      const html = `
        <div class="card-gold mb-3">
          <div class="fw-800 fs-13 text-gold">🎯 ماموریت‌های حکم مستر</div>
          <p class="fs-11 text-secondary" style="margin:4px 0 0">با بازی کردن در میزهای عادی و تورنمنت‌ها ماموریت‌ها را کامل کنید و سکه، الماس و XP بگیرید.</p>
        </div>
        <div class="missions-list">
          ${missions
            .map((m) => {
              const p = window.HokmState.getMissionProgress(m);
              const pct = Math.min(100, Math.round((p.current / p.target) * 100));
              const claimable = p.completed && !p.claimed;
              const rewardText = [
                m.reward.coins ? window.HokmI18n.formatNumber(m.reward.coins) + ' 🪙' : '',
                m.reward.diamonds ? window.HokmI18n.formatNumber(m.reward.diamonds) + ' 💎' : '',
                m.reward.tickets ? window.HokmI18n.formatNumber(m.reward.tickets) + ' 🎟️' : '',
                m.reward.xp ? window.HokmI18n.formatNumber(m.reward.xp) + ' XP' : ''
              ]
                .filter(Boolean)
                .join(' • ');

              return `
                <div class="mission-item ${claimable ? 'claimable' : ''}">
                  <div class="mission-main">
                    <div class="mission-top">
                      <span class="mission-title">${m.title}</span>
                      <span class="mission-count">${window.HokmI18n.toDigits(p.current)}/${window.HokmI18n.toDigits(p.target)}</span>
                    </div>
                    <div class="mission-desc">${m.desc}</div>
                    <div class="progress-bar mb-2"><div class="progress-fill ${p.completed ? 'emerald' : ''}" style="width:${pct}%"></div></div>
                    <div class="fs-11 text-gold fw-800">جایزه: ${rewardText}</div>
                  </div>
                  <div>
                    ${
                      p.claimed
                        ? `<span class="tag-pill green">دریافت شد ✓</span>`
                        : claimable
                        ? `<button class="btn btn-gold btn-sm" data-claim-mission="${m.id}">دریافت</button>`
                        : `<span class="tag-pill">در جریان</span>`
                    }
                  </div>
                </div>`;
            })
            .join('')}
        </div>`;

      openSubpage('ماموریت‌ها', html, (bodyEl) => {
        bodyEl.querySelectorAll('[data-claim-mission]').forEach((btn) => {
          btn.onclick = () => {
            const res = window.HokmState.claimMission(btn.getAttribute('data-claim-mission'));
            if (res.ok) {
              window.HokmAudio.playSfx('coin');
              showToast('جایزه ماموریت دریافت شد! 🎉', 'gold');
              renderBody();
            } else {
              showToast(res.msg, 'error');
            }
          };
        });
      });
    }

    renderBody();
  }

  /* ==================== Featured Subpage ==================== */
  function openFeaturedSubpage() {
    const html = `
      <div class="seasonal-hero">
        <span class="tag-pill gold mb-2">ویژه فصل ۷</span>
        <h3>🍉 فصل جدید آغاز شد: فصل یلدا</h3>
        <p>۱۱ آیتم کلکسیونی دائمی شامل پلنگ یلدا، قاب فانوس، انارهای یلدا، ورق یلدا و میز انار اکنون در بازار در دسترس است.</p>
        <button class="btn btn-gold btn-sm mt-2" id="btn-feat-go-seasonal">مشاهده آیتم‌های فصل ۷</button>
      </div>

      <div class="card-gold mb-3">
        <div class="fw-800 fs-14 text-gold mb-1">🏆 جدول امتیازات فصل ۷</div>
        <p class="fs-12 text-secondary" style="margin:0 0 10px">تا ۴۱ روز دیگر برای رسیدن به سکوی اول فصل و کسب نشان وزیر و سلطان فرصت دارید.</p>
        <button class="btn btn-emerald btn-sm" id="btn-feat-go-lb">مشاهده جدول رده‌بندی</button>
      </div>

      <div class="card">
        <div class="fw-800 fs-14 text-gold mb-1">👑 مزایای عضویت VIP</div>
        <p class="fs-12 text-secondary" style="margin:0 0 10px">۲۵٪ جایزه بیشتر، پخش آهنگ دلخواه از حافظه گوشی، تغییر نام نامحدود و عبارت‌های کل‌کل اختصاصی.</p>
        <button class="btn btn-outline-gold btn-sm" id="btn-feat-go-vip">مشاهده طرح‌های VIP</button>
      </div>`;

    openSubpage('ویژه‌ها و رویدادها', html, (bodyEl) => {
      bodyEl.querySelector('#btn-feat-go-seasonal').onclick = () => window.HokmMarket.open('seasonal');
      bodyEl.querySelector('#btn-feat-go-lb').onclick = () => {
        closeSubpage();
        window.HokmApp.switchTab('leaderboard');
      };
      bodyEl.querySelector('#btn-feat-go-vip').onclick = () => window.HokmMarket.open('vip');
    });
  }

  return {
    showToast,
    openModal,
    closeModal,
    openConfirmModal,
    openSubpage,
    closeSubpage,
    renderHeader,
    renderBottomNav,
    openQuickPlayModal,
    openPrivateRoomModal,
    openSecureAccountModal,
    openDailyRewardsModal,
    openEditNameModal,
    openMyItemsModal,
    openMissionsSubpage,
    openFeaturedSubpage
  };
})();
