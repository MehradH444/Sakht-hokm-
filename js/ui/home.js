window.HokmHome = (function () {
  let tourneyCountdownSec = 43 * 60 + 32;

  function render(container) {
    if (!container) return;
    const st = window.HokmState.get();
    const canDaily = window.HokmState.canClaimDaily();
    const curDailyIdx = st.daily.streak % window.HokmCatalog.DAILY_REWARDS.length;
    const todayReward = window.HokmCatalog.DAILY_REWARDS[curDailyIdx];
    const freeCd = window.HokmState.getFreeBonusCooldownSec();
    const previewMissions = window.HokmCatalog.MISSIONS.slice(0, 2);

    container.innerHTML = `
      ${
        st.user.isGuest
          ? `
        <div class="security-banner">
          <div class="security-banner-text">
            <h4>🛡️ ${window.HokmI18n.t('secureTitle')}</h4>
            <p>${window.HokmI18n.t('secureDesc')}</p>
          </div>
          <button class="btn btn-gold btn-sm" id="btn-home-secure">${window.HokmI18n.t('secureBtn')}</button>
        </div>`
          : ''
      }

      <div class="rewards-row">
        <div class="reward-card">
          <div>
            <div class="reward-card-head">
              <h4 class="reward-card-title">🎁 ${window.HokmI18n.t('dailyRewards')}</h4>
              <span class="fs-11 text-muted">روز ${window.HokmI18n.toDigits(todayReward.day)}</span>
            </div>
            <div class="reward-card-amount mt-2">${todayReward.label}</div>
          </div>
          <div class="reward-streak-dots">
            ${window.HokmCatalog.DAILY_REWARDS.map(
              (_, i) => `<span class="streak-dot ${i < curDailyIdx ? 'done' : i === curDailyIdx ? 'current' : ''}"></span>`
            ).join('')}
          </div>
          <button class="btn btn-xs btn-block ${canDaily ? 'btn-gold' : 'btn-ghost'}" id="btn-home-daily">
            ${canDaily ? window.HokmI18n.t('claim') : 'مشاهده چرخه'}
          </button>
        </div>

        <div class="reward-card emerald-card">
          <div>
            <div class="reward-card-head">
              <h4 class="reward-card-title">🪙 ${window.HokmI18n.t('freeCoins')}</h4>
              <span class="tag-pill green">رایگان</span>
            </div>
            <div class="reward-card-amount mt-2" id="home-free-bonus-label">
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
        <div class="quick-play-info">
          <h2>⚡ ${window.HokmI18n.t('quickPlay')}</h2>
          <p>${window.HokmI18n.t('quickPlayDesc')}</p>
          <div class="flex gap-2 mt-2">
            <span class="tag-pill gold">۴ نفره استاندارد</span>
            <span class="tag-pill green">آنلاین زنده</span>
          </div>
        </div>
        <div class="quick-play-cta">
          <button class="btn btn-gold btn-lg">${window.HokmI18n.t('start')} ▶</button>
        </div>
      </div>

      <div class="section-header">
        <h3 class="section-title">🎮 ${window.HokmI18n.t('otherModes')}</h3>
      </div>

      <div class="modes-grid">
        <button class="mode-card mode-tourney" id="btn-mode-tourney">
          <div class="mode-icon-box">🏆</div>
          <span class="mode-card-title">${window.HokmI18n.t('tournaments')}</span>
          <span class="mode-card-sub">${window.HokmI18n.t('tournamentsSub')}</span>
        </button>

        <button class="mode-card mode-private" id="btn-mode-private">
          <div class="mode-icon-box">🔑</div>
          <span class="mode-card-title">${window.HokmI18n.t('privateRoom')}</span>
          <span class="mode-card-sub">${window.HokmI18n.t('privateRoomSub')}</span>
        </button>

        <button class="mode-card mode-spectate" id="btn-mode-spectate">
          <div class="mode-icon-box">👁️</div>
          <span class="mode-card-title">${window.HokmI18n.t('spectate')}</span>
          <span class="mode-card-sub">${window.HokmI18n.t('spectateSub')}</span>
        </button>
      </div>

      <div class="tournament-live-banner" id="banner-active-tourney">
        <div class="tournament-live-info">
          <div class="tournament-live-kicker">
            <span class="live-dot"></span>
            <span>تورنمنت • در حال ثبت‌نام</span>
          </div>
          <div class="tournament-live-title">🏆 جام بلده (۱۴) • جایزه ۱۲۰,۰۰۰ سکه</div>
          <div class="tournament-live-timer">
            پایان ثبت‌نام تا <span id="home-tourney-timer" class="text-gold">${window.HokmI18n.formatClock(tourneyCountdownSec)}</span> دیگر
          </div>
        </div>
        <span class="btn btn-gold btn-xs">ورود</span>
      </div>

      <div class="section-header">
        <h3 class="section-title">🎯 ${window.HokmI18n.t('missions')}</h3>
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
                <div>
                  ${
                    p.claimed
                      ? `<span class="tag-pill green">✓</span>`
                      : claimable
                      ? `<button class="btn btn-gold btn-xs" data-home-claim-mission="${m.id}">دریافت</button>`
                      : `<span class="tag-pill gold">${window.HokmI18n.formatNumber(m.reward.coins)} 🪙</span>`
                  }
                </div>
              </div>`;
          })
          .join('')}
      </div>

      <div class="section-header">
        <h3 class="section-title">✨ ${window.HokmI18n.t('featured')}</h3>
        <button class="section-link" id="btn-home-all-featured">${window.HokmI18n.t('all')} ❮</button>
      </div>

      <div class="featured-grid">
        <div class="featured-card yalda" id="card-feat-yalda">
          <span class="tag-pill gold" style="align-self:flex-start">فصل ۷</span>
          <div>
            <h4>فصل جدید آغاز شد: فصل یلدا</h4>
            <p>۱۱ آیتم ویژه و کلکسیونی</p>
          </div>
        </div>

        <div class="featured-card lb-card" id="card-feat-lb">
          <span class="tag-pill blue" style="align-self:flex-start">رقابت فصل</span>
          <div>
            <h4>جدول امتیازات</h4>
            <p>رتبه خودت را بین بزرگان ببین</p>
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
        window.HokmUI.showToast('+' + window.HokmI18n.formatNumber(res.amount) + ' سکه رایگان واریز شد! 🪙', 'gold');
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
          window.HokmUI.showToast('جایزه ماموریت دریافت شد! 🎉', 'gold');
          window.HokmApp.refreshAll();
        }
      };
    });
  }

  function tickTimers() {
    if (tourneyCountdownSec > 0) {
      tourneyCountdownSec -= 1;
    } else {
      tourneyCountdownSec = 43 * 60 + 32;
    }
    const timerEl = document.getElementById('home-tourney-timer');
    if (timerEl) {
      timerEl.textContent = window.HokmI18n.formatClock(tourneyCountdownSec);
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
