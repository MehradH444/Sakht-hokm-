window.HokmHome = (function () {
  let tourneyCountdownSec = 43 * 60 + 32;
  let onlinePlayersCount = 1482;
  let tickStep = 0;

  function render(container) {
    if (!container) return;
    const st = window.HokmState.get();
    const canDaily = window.HokmState.canClaimDaily();
    const curDailyIdx = st.daily.streak % window.HokmCatalog.DAILY_REWARDS.length;
    const todayReward = window.HokmCatalog.DAILY_REWARDS[curDailyIdx];
    const freeCd = window.HokmState.getFreeBonusCooldownSec();
    const previewMissions = window.HokmCatalog.MISSIONS.slice(0, 2);
    const activeTourneysCount = (window.HokmWorld && window.HokmWorld.TOURNAMENTS.length) || 4;
    const liveTablesCount = (window.HokmWorld && window.HokmWorld.LIVE_TABLES.length) || 6;

    container.innerHTML = `
      ${
        st.user.isGuest
          ? `
        <div class="security-banner">
          <div class="security-banner-lead">
            <div class="security-shield-emblem">${window.HokmArt.icon('shield_gold')}</div>
            <div class="security-banner-text">
              <h4>${window.HokmI18n.t('secureTitle')}</h4>
              <p>${window.HokmI18n.t('secureDesc')}</p>
            </div>
          </div>
          <button class="btn btn-gold btn-sm security-cta" id="btn-home-secure">${window.HokmI18n.t('secureBtn')}</button>
        </div>`
          : ''
      }

      <div class="rewards-row">
        <div class="reward-card ${canDaily ? 'reward-ready' : ''}">
          <div>
            <div class="reward-card-head">
              <div class="reward-title-group">
                <span class="reward-icon-badge gold">${window.HokmArt.icon('gift_gold')}</span>
                <h4 class="reward-card-title">${window.HokmI18n.t('dailyRewards')}</h4>
              </div>
              <span class="reward-day-pill">روز ${window.HokmI18n.toDigits(todayReward.day)}</span>
            </div>
            <div class="reward-card-amount mt-2">${todayReward.label}</div>
          </div>
          <div class="reward-streak-dots">
            ${window.HokmCatalog.DAILY_REWARDS.map(
              (_, i) => `<span class="streak-dot ${i < curDailyIdx ? 'done' : i === curDailyIdx ? 'current' : ''}"></span>`
            ).join('')}
          </div>
          <button class="btn btn-xs btn-block ${canDaily ? 'btn-gold reward-btn-glow' : 'btn-ghost'}" id="btn-home-daily">
            ${canDaily ? window.HokmI18n.t('claim') : 'مشاهده چرخه'}
          </button>
        </div>

        <div class="reward-card emerald-card ${freeCd === 0 ? 'reward-ready-emerald' : ''}">
          <div>
            <div class="reward-card-head">
              <div class="reward-title-group">
                <span class="reward-icon-badge emerald">${window.HokmArt.icon('coin_chest')}</span>
                <h4 class="reward-card-title">${window.HokmI18n.t('freeCoins')}</h4>
              </div>
              <span class="tag-pill green">رایگان</span>
            </div>
            <div class="reward-card-amount emerald-amount mt-2" id="home-free-bonus-label">
              ${freeCd > 0 ? 'آماده تا ' + window.HokmI18n.formatClock(freeCd) : '+' + window.HokmI18n.formatNumber(window.HokmState.isVip() ? 450 : 300) + ' سکه'}
            </div>
          </div>
          <div class="fs-11 text-muted">${window.HokmI18n.t('freeCoinsSub')}</div>
          <button class="btn btn-xs btn-block ${freeCd === 0 ? 'btn-emerald' : 'btn-ghost'}" id="btn-home-free-coins">
            ${freeCd === 0 ? window.HokmI18n.t('claim') : 'در انتظار'}
          </button>
        </div>
      </div>

      <div class="quick-play-hero" id="card-quick-play">
        <div class="quick-play-art">${window.HokmArt.homeArt('hero_cards')}</div>
        <div class="quick-play-body">
          <div class="quick-play-info">
            <div class="hero-live-pill">
              <span class="live-dot pulse-dot"></span>
              <span id="home-online-count">${window.HokmI18n.formatNumber(onlinePlayersCount)} بازیکن آنلاین</span>
            </div>
            <h2>
              <span class="hero-bolt-wrap">${window.HokmArt.icon('bolt_gold')}</span>
              <span>${window.HokmI18n.t('quickPlay')}</span>
            </h2>
            <p>${window.HokmI18n.t('quickPlayDesc')}</p>
            <div class="flex gap-2 mt-2">
              <span class="tag-pill gold">۴ نفره استاندارد</span>
              <span class="tag-pill green">هم‌سطح‌یابی هوشمند</span>
            </div>
          </div>
          <div class="quick-play-cta">
            <button class="btn btn-gold btn-lg hero-play-btn">
              <span>${window.HokmI18n.t('start')}</span>
              ${window.HokmArt.icon('play_tri')}
            </button>
          </div>
        </div>
      </div>

      <div class="section-header">
        <h3 class="section-title">
          <span class="section-icon-wrap">${window.HokmArt.icon('modes_grid_gold')}</span>
          <span>${window.HokmI18n.t('otherModes')}</span>
        </h3>
      </div>

      <div class="modes-grid">
        <button class="mode-card mode-tourney" id="btn-mode-tourney">
          <span class="mode-live-tag gold">${window.HokmI18n.toDigits(activeTourneysCount)} جام</span>
          <div class="mode-icon-box tourney-glow">${window.HokmArt.icon('mode_trophy')}</div>
          <span class="mode-card-title">${window.HokmI18n.t('tournaments')}</span>
          <span class="mode-card-sub">${window.HokmI18n.t('tournamentsSub')}</span>
        </button>

        <button class="mode-card mode-private" id="btn-mode-private">
          <span class="mode-live-tag purple">کد ورود</span>
          <div class="mode-icon-box private-glow">${window.HokmArt.icon('mode_key')}</div>
          <span class="mode-card-title">${window.HokmI18n.t('privateRoom')}</span>
          <span class="mode-card-sub">${window.HokmI18n.t('privateRoomSub')}</span>
        </button>

        <button class="mode-card mode-spectate" id="btn-mode-spectate">
          <span class="mode-live-tag blue"><span class="live-dot-mini"></span> ${window.HokmI18n.toDigits(liveTablesCount)} زنده</span>
          <div class="mode-icon-box spectate-glow">${window.HokmArt.icon('mode_spectate')}</div>
          <span class="mode-card-title">${window.HokmI18n.t('spectate')}</span>
          <span class="mode-card-sub">${window.HokmI18n.t('spectateSub')}</span>
        </button>
      </div>

      <div class="tournament-live-banner" id="banner-active-tourney">
        <div class="tournament-banner-lead">
          <div class="tournament-emblem-box">${window.HokmArt.icon('mode_trophy')}</div>
          <div class="tournament-live-info">
            <div class="tournament-live-kicker">
              <span class="live-dot pulse-dot"></span>
              <span>تورنمنت • در حال ثبت‌نام</span>
            </div>
            <div class="tournament-live-title">جام بلده (۱۴) • جایزه ۱۲۰,۰۰۰ سکه</div>
            <div class="tournament-live-timer">
              <span>پایان ثبت‌نام تا</span>
              <span id="home-tourney-timer" class="tourney-clock-pill">${window.HokmI18n.formatClock(tourneyCountdownSec)}</span>
              <span>دیگر</span>
            </div>
          </div>
        </div>
        <span class="btn btn-gold btn-xs tourney-enter-btn">ورود</span>
      </div>

      <div class="section-header">
        <h3 class="section-title">
          <span class="section-icon-wrap">${window.HokmArt.icon('target_gold')}</span>
          <span>${window.HokmI18n.t('missions')}</span>
        </h3>
        <button class="section-link" id="btn-home-all-missions">${window.HokmI18n.t('all')} ❮</button>
      </div>

      <div class="missions-list">
        ${previewMissions
          .map((m) => {
            const p = window.HokmState.getMissionProgress(m);
            const pct = Math.min(100, Math.round((p.current / p.target) * 100));
            const claimable = p.completed && !p.claimed;
            return `
              <div class="mission-item ${claimable ? 'claimable' : ''}">
                <div class="mission-main">
                  <div class="mission-top">
                    <span class="mission-title">${m.title}</span>
                    <span class="mission-count">${window.HokmI18n.toDigits(p.current)}/${window.HokmI18n.toDigits(p.target)}</span>
                  </div>
                  <div class="mission-desc">${m.desc}</div>
                  <div class="progress-bar"><div class="progress-fill ${p.completed ? 'emerald' : ''}" style="width:${pct}%"></div></div>
                </div>
                <div class="mission-action-col">
                  ${
                    p.claimed
                      ? `<span class="tag-pill green">دریافت شد ✓</span>`
                      : claimable
                      ? `<button class="btn btn-gold btn-xs mission-claim-btn" data-home-claim-mission="${m.id}">دریافت</button>`
                      : `<span class="mission-reward-pill">${window.HokmArt.icon('coin')}<span>${window.HokmI18n.formatNumber(m.reward.coins)}</span></span>`
                  }
                </div>
              </div>`;
          })
          .join('')}
      </div>

      <div class="section-header">
        <h3 class="section-title">
          <span class="section-icon-wrap">${window.HokmArt.icon('sparkle_gold')}</span>
          <span>${window.HokmI18n.t('featured')}</span>
        </h3>
        <button class="section-link" id="btn-home-all-featured">${window.HokmI18n.t('all')} ❮</button>
      </div>

      <div class="featured-grid">
        <div class="featured-card yalda" id="card-feat-yalda">
          ${window.HokmArt.homeArt('poster_yalda')}
          <div class="featured-card-content">
            <span class="tag-pill gold" style="align-self:flex-start">فصل ۷ • ویژه</span>
            <div>
              <h4>فصل جدید آغاز شد: فصل یلدا</h4>
              <p>۱۱ آیتم ویژه و کلکسیونی</p>
            </div>
          </div>
        </div>

        <div class="featured-card lb-card" id="card-feat-lb">
          ${window.HokmArt.homeArt('poster_leaderboard')}
          <div class="featured-card-content">
            <span class="tag-pill blue" style="align-self:flex-start">رقابت فصل</span>
            <div>
              <h4>جدول امتیازات</h4>
              <p>رتبه خودت را بین بزرگان ببین</p>
            </div>
          </div>
        </div>
      </div>`;

    bindHomeEvents(container);
  }

  function bindHomeEvents(container) {
    const secureBtn = container.querySelector('#btn-home-secure');
    if (secureBtn) {
      secureBtn.onclick = () => {
        window.HokmAudio.playSfx('click');
        window.HokmUI.openSecureAccountModal();
      };
    }

    container.querySelector('#btn-home-daily').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmUI.openDailyRewardsModal();
    };

    container.querySelector('#btn-home-free-coins').onclick = () => {
      const res = window.HokmState.claimFreeHourlyBonus();
      if (res.ok) {
        window.HokmAudio.playSfx('coin');
        window.HokmUI.showToast('+' + window.HokmI18n.formatNumber(res.amount) + ' سکه رایگان واریز شد!', 'gold');
        window.HokmApp.refreshAll();
      } else {
        window.HokmUI.showToast(res.msg, 'info');
      }
    };

    container.querySelector('#card-quick-play').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmUI.openQuickPlayModal();
    };

    container.querySelector('#btn-mode-tourney').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmSocial.openTournaments();
    };

    container.querySelector('#btn-mode-private').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmUI.openPrivateRoomModal();
    };

    container.querySelector('#btn-mode-spectate').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmSocial.openSpectate();
    };

    container.querySelector('#banner-active-tourney').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmSocial.openTournaments();
    };

    container.querySelector('#btn-home-all-missions').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmUI.openMissionsSubpage();
    };

    container.querySelector('#btn-home-all-featured').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmUI.openFeaturedSubpage();
    };

    container.querySelector('#card-feat-yalda').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMarket.open('seasonal');
    };

    container.querySelector('#card-feat-lb').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmApp.switchTab('leaderboard');
    };

    container.querySelectorAll('[data-home-claim-mission]').forEach((btn) => {
      btn.onclick = () => {
        const res = window.HokmState.claimMission(btn.getAttribute('data-home-claim-mission'));
        if (res.ok) {
          window.HokmAudio.playSfx('coin');
          window.HokmUI.showToast('جایزه ماموریت دریافت شد!', 'gold');
          window.HokmApp.refreshAll();
        }
      };
    });
  }

  function tickTimers() {
    tickStep += 1;
    if (tourneyCountdownSec > 0) {
      tourneyCountdownSec -= 1;
    } else {
      tourneyCountdownSec = 43 * 60 + 32;
    }

    const timerEl = document.getElementById('home-tourney-timer');
    if (timerEl) {
      timerEl.textContent = window.HokmI18n.formatClock(tourneyCountdownSec);
    }

    if (tickStep % 4 === 0) {
      const delta = Math.floor(Math.random() * 9) - 4;
      onlinePlayersCount = Math.max(1240, Math.min(1890, onlinePlayersCount + delta));
      const onlineEl = document.getElementById('home-online-count');
      if (onlineEl) {
        onlineEl.textContent = window.HokmI18n.formatNumber(onlinePlayersCount) + ' بازیکن آنلاین';
      }
    }

    const freeEl = document.getElementById('home-free-bonus-label');
    if (freeEl && window.HokmState) {
      const cd = window.HokmState.getFreeBonusCooldownSec();
      if (cd > 0) {
        freeEl.textContent = 'آماده تا ' + window.HokmI18n.formatClock(cd);
      }
    }
  }

  return {
    render,
    tickTimers
  };
})();
