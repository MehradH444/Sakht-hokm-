window.HokmSocial = (function () {
  let lbPeriod = 'season';
  let spectateTab = 'casual';
  let spectateSearch = '';
  let spectateOnlyFriends = false;
  let spectateTier = 'all';
  let spectateNewest = true;
  let tourneyTab = 'list';

  const BADGE_META = {
    first_win: { icon: '🏆', title: 'اولین پیروزی' },
    kot_master: { icon: '🔥', title: 'استاد کُت' },
    level_5: { icon: '⭐', title: 'سطح ۵+' },
    vip_member: { icon: '👑', title: 'عضو VIP' },
    verified_acc: { icon: '🛡️', title: 'حساب ایمن' },
    ten_wins: { icon: '💎', title: '۱۰ پیروزی' }
  };

  /* ==========================================================
     LIVE SPECTATE SUBPAGE
  ========================================================== */
  function openSpectate() {
    function renderSpec() {
      const st = window.HokmState.get();
      const friendIds = new Set(st.friends.list || []);

      let tables = window.HokmWorld.LIVE_TABLES.filter((t) => t.mode === spectateTab);
      if (spectateTier !== 'all') {
        tables = tables.filter((t) => t.tier === spectateTier);
      }
      if (spectateOnlyFriends) {
        tables = tables.filter((t) => t.hasFriend || t.players.some((p) => friendIds.has(p.id)));
      }
      if (spectateSearch.trim()) {
        const q = spectateSearch.trim().toLowerCase();
        tables = tables.filter((t) => t.players.some((p) => p.name.toLowerCase().includes(q)));
      }
      if (spectateNewest) {
        tables = tables.slice().sort((a, b) => a.createdAgo - b.createdAgo);
      }

      const tierLabels = {
        all: 'همه سطوح',
        normal: 'عادی',
        advanced: 'پیشرفته',
        pro: 'حرفه‌ای',
        legendary: 'افسانه‌ای'
      };

      const html = `
        <div class="search-bar">
          <span class="search-bar-icon">${window.HokmArt.icon('search')}</span>
          <input type="text" class="input" id="inp-spec-search" placeholder="جست‌وجوی نام بازیکن روی میز..." value="${spectateSearch}">
        </div>

        <div class="tabs-bar">
          <button class="tab-btn ${spectateTab === 'casual' ? 'active' : ''}" data-spec-tab="casual">بازی‌های عادی</button>
          <button class="tab-btn ${spectateTab === 'tournament' ? 'active' : ''}" data-spec-tab="tournament">مسابقات</button>
        </div>

        <div class="chips-scroll">
          <button class="chip ${spectateNewest ? 'active' : ''}" id="chip-spec-newest">🕒 جدیدترین</button>
          <button class="chip ${spectateOnlyFriends ? 'active' : ''}" id="chip-spec-friends">👥 فقط دوستان</button>
          ${['all', 'normal', 'advanced', 'pro', 'legendary']
            .map(
              (t) => `<button class="chip ${spectateTier === t ? 'active' : ''}" data-spec-tier="${t}">${tierLabels[t]}</button>`
            )
            .join('')}
        </div>

        <div class="spectate-list">
          ${
            tables.length === 0
              ? `<div class="empty-state">
                   <div class="empty-state-icon">👁️</div>
                   <h4 class="empty-state-title">میزی با این فیلتر پیدا نشد</h4>
                   <p class="empty-state-desc">فیلترها را تغییر دهید یا لیست میزهای زنده را بروزرسانی کنید.</p>
                 </div>`
              : tables
                  .map(
                    (tb) => `
                <div class="spectate-card">
                  <div class="spectate-top">
                    <div class="flex items-center gap-2">
                      <span class="tag-pill gold">🪙 ${window.HokmI18n.formatNumber(tb.entry)}</span>
                      <span class="tag-pill blue">دست ${window.HokmI18n.toDigits(tb.handNum)} از ${window.HokmI18n.toDigits(tb.targetHands)}</span>
                    </div>
                    <span class="fs-11 text-muted">👁️ ${window.HokmI18n.toDigits(tb.viewers)} تماشاگر</span>
                  </div>
                  ${tb.cupName ? `<div class="fs-12 fw-800 text-gold">🏆 ${tb.cupName}</div>` : ''}
                  <div class="spectate-teams">
                    <div class="spectate-team">
                      <div class="spectate-player-mini">
                        ${window.HokmArt.renderAvatar(tb.players[0].avatar, tb.players[0].frame, 'avatar-xs')}
                        <span>${tb.players[0].name}</span>
                      </div>
                      <div class="spectate-player-mini">
                        ${window.HokmArt.renderAvatar(tb.players[2].avatar, tb.players[2].frame, 'avatar-xs')}
                        <span>${tb.players[2].name}</span>
                      </div>
                    </div>

                    <div class="spectate-vs">
                      <span>${window.HokmI18n.toDigits(tb.scoreUs)} - ${window.HokmI18n.toDigits(tb.scoreThem)}</span>
                      <span class="fs-11 text-muted">VS</span>
                    </div>

                    <div class="spectate-team">
                      <div class="spectate-player-mini">
                        ${window.HokmArt.renderAvatar(tb.players[1].avatar, tb.players[1].frame, 'avatar-xs')}
                        <span>${tb.players[1].name}</span>
                      </div>
                      <div class="spectate-player-mini">
                        ${window.HokmArt.renderAvatar(tb.players[3].avatar, tb.players[3].frame, 'avatar-xs')}
                        <span>${tb.players[3].name}</span>
                      </div>
                    </div>
                  </div>
                  <button class="btn btn-emerald btn-sm btn-block" data-watch-table="${tb.id}">👁️ تماشای زنده میز</button>
                </div>`
                  )
                  .join('')
          }
        </div>`;

      window.HokmUI.openSubpage(
        window.HokmI18n.t('liveSpectate'),
        html,
        (bodyEl, layer) => {
          const refBtn = layer.querySelector('#btn-spec-refresh');
          if (refBtn) {
            refBtn.onclick = () => {
              window.HokmAudio.playSfx('click');
              window.HokmWorld.LIVE_TABLES.forEach((t) => {
                t.viewers = Math.max(5, t.viewers + Math.floor(Math.random() * 9) - 4);
              });
              window.HokmUI.showToast('لیست میزهای زنده بروزرسانی شد.', 'info');
              renderSpec();
            };
          }

          const searchInp = bodyEl.querySelector('#inp-spec-search');
          searchInp.oninput = (e) => {
            spectateSearch = e.target.value;
            renderSpec();
          };

          bodyEl.querySelectorAll('[data-spec-tab]').forEach((b) => {
            b.onclick = () => {
              spectateTab = b.getAttribute('data-spec-tab');
              renderSpec();
            };
          });

          bodyEl.querySelector('#chip-spec-newest').onclick = () => {
            spectateNewest = !spectateNewest;
            renderSpec();
          };

          bodyEl.querySelector('#chip-spec-friends').onclick = () => {
            spectateOnlyFriends = !spectateOnlyFriends;
            renderSpec();
          };

          bodyEl.querySelectorAll('[data-spec-tier]').forEach((b) => {
            b.onclick = () => {
              spectateTier = b.getAttribute('data-spec-tier');
              renderSpec();
            };
          });

          bodyEl.querySelectorAll('[data-watch-table]').forEach((b) => {
            b.onclick = () => {
              const id = b.getAttribute('data-watch-table');
              const tb = window.HokmWorld.LIVE_TABLES.find((x) => x.id === id);
              if (!tb) return;
              window.HokmAudio.playSfx('hokm');
              window.HokmUI.closeSubpage();
              window.HokmTableUI.startSpectate(tb);
            };
          });
        },
        `<button class="btn btn-outline-gold btn-xs" id="btn-spec-refresh">🔄 بروزرسانی</button>`
      );
    }

    renderSpec();
  }

  /* ==========================================================
     LEADERBOARD TAB
  ========================================================== */
  function renderLeaderboard(container) {
    if (!container) return;
    const st = window.HokmState.get();
    const list = window.HokmWorld.getLeaderboard(lbPeriod, st);
    const top3 = list.slice(0, 3);
    const rest = list.slice(3);
    const myRow = list.find((r) => r.isMe);

    const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);

    container.innerHTML = `
      <div class="season-banner">
        <div>
          <div class="fw-800 fs-15 text-gold">🏆 ${window.HokmI18n.t('leaderboard')}</div>
          <div class="fs-11 text-secondary mt-1">فصل ۷ • فصل تا ۴۱ روز دیگر به پایان می‌رسد</div>
        </div>
        <span class="tag-pill gold">فصل یلدا</span>
      </div>

      <div class="tabs-bar">
        <button class="tab-btn ${lbPeriod === 'season' ? 'active' : ''}" data-lb-period="season">فصل</button>
        <button class="tab-btn ${lbPeriod === 'weekly' ? 'active' : ''}" data-lb-period="weekly">هفتگی</button>
        <button class="tab-btn ${lbPeriod === 'daily' ? 'active' : ''}" data-lb-period="daily">روزانه</button>
        <button class="tab-btn ${lbPeriod === 'all' ? 'active' : ''}" data-lb-period="all">کل</button>
      </div>

      <div class="podium-wrap">
        ${podiumOrder
          .map((p) => {
            const rankInfo = window.HokmI18n.getRankInfo(p.level);
            const crown = p.rank === 1 ? '👑' : p.rank === 2 ? '🥈' : '🥉';
            return `
              <div class="podium-card rank-${p.rank}">
                <span class="podium-crown">${crown}</span>
                ${window.HokmArt.renderAvatar(p.avatar, p.frame, p.rank === 1 ? 'avatar-md' : 'avatar-sm', { level: p.level })}
                <span class="podium-rank-num">${window.HokmI18n.toDigits(p.rank)}</span>
                <div class="podium-name">${p.name}</div>
                <div class="podium-title">${rankInfo.title}</div>
                <div class="podium-score">⭐ ${window.HokmI18n.formatNumber(p.score)}</div>
              </div>`;
          })
          .join('')}
      </div>

      ${
        myRow
          ? `
        <div class="lb-row is-me mb-3">
          <div class="lb-rank text-gold">#${window.HokmI18n.toDigits(myRow.rank)}</div>
          ${window.HokmArt.renderAvatar(myRow.avatar, myRow.frame, 'avatar-sm', { level: myRow.level })}
          <div class="lb-user">
            <div class="lb-user-name">${myRow.name} (شما)</div>
            <div class="lb-user-meta">${window.HokmI18n.getRankInfo(myRow.level).title} • ${window.HokmI18n.toDigits(myRow.games)} بازی • ${window.HokmI18n.toDigits(myRow.wins)} برد</div>
          </div>
          <div class="lb-score">⭐ ${window.HokmI18n.formatNumber(myRow.score)}</div>
        </div>`
          : ''
      }

      <div class="lb-list">
        ${rest
          .map((r) => {
            const rInfo = window.HokmI18n.getRankInfo(r.level);
            return `
              <div class="lb-row ${r.isMe ? 'is-me' : ''}">
                <div class="lb-rank">#${window.HokmI18n.toDigits(r.rank)}</div>
                ${window.HokmArt.renderAvatar(r.avatar, r.frame, 'avatar-sm', { level: r.level })}
                <div class="lb-user">
                  <div class="lb-user-name">${r.name}</div>
                  <div class="lb-user-meta">${rInfo.title} • ${window.HokmI18n.toDigits(r.games)} بازی • ${window.HokmI18n.toDigits(r.wins)} برد</div>
                </div>
                <div class="lb-score">⭐ ${window.HokmI18n.formatNumber(r.score)}</div>
              </div>`;
          })
          .join('')}
      </div>`;

    container.querySelectorAll('[data-lb-period]').forEach((b) => {
      b.onclick = () => {
        window.HokmAudio.playSfx('click');
        lbPeriod = b.getAttribute('data-lb-period');
        renderLeaderboard(container);
      };
    });
  }

  /* ==========================================================
     TOURNAMENTS SUBPAGE (4 SUB-TABS)
  ========================================================== */
  function openTournaments() {
    function renderTourney() {
      const st = window.HokmState.get();
      let content = '';

      if (tourneyTab === 'list') {
        content = window.HokmWorld.TOURNAMENTS.map((tr) => {
          const isReg = st.registeredTournaments.includes(tr.id);
          return `
            <div class="tourney-card">
              <div class="tourney-head">
                <div>
                  <h4 class="tourney-title">🏆 ${tr.name}</h4>
                  <div class="fs-11 text-muted mt-1">${tr.levelText} • ${tr.format}</div>
                </div>
                <span class="tag-pill ${isReg ? 'green' : 'gold'}">${isReg ? 'ثبت‌نام شده ✓' : tr.status}</span>
              </div>

              <div class="tourney-meta-grid">
                <div class="tourney-meta-box">
                  <span class="tourney-meta-label">ظرفیت</span>
                  <span class="tourney-meta-val">${window.HokmI18n.toDigits(tr.registered + (isReg ? 1 : 0))}/${window.HokmI18n.toDigits(tr.capacity)}</span>
                </div>
                <div class="tourney-meta-box">
                  <span class="tourney-meta-label">شروع تا</span>
                  <span class="tourney-meta-val text-gold">${window.HokmI18n.formatClock(tr.startsInSec)}</span>
                </div>
                <div class="tourney-meta-box">
                  <span class="tourney-meta-label">جایزه کل</span>
                  <span class="tourney-meta-val text-emerald">${window.HokmI18n.formatCompact(tr.prizeCoins)} 🪙</span>
                </div>
              </div>

              <div class="tourney-foot">
                <div class="fs-12 fw-800 text-gold">ورودی: ${window.HokmI18n.toDigits(tr.entryTickets)} بلیت 🎟️</div>
                ${
                  isReg
                    ? `<button class="btn btn-emerald btn-sm" data-play-tr="${tr.id}">شروع مسابقه ▶</button>`
                    : `<button class="btn btn-gold btn-sm" data-reg-tr="${tr.id}">ثبت‌نام در جام</button>`
                }
              </div>
            </div>`;
        }).join('');
      } else if (tourneyTab === 'champions') {
        content = window.HokmWorld.CHAMPIONS.map(
          (ch) => `
          <div class="champion-card">
            <div class="flex items-center justify-between">
              <span class="fw-800 fs-14 text-gold">🏆 ${ch.cup}</span>
              <span class="fs-11 text-muted">${ch.date}</span>
            </div>
            <div class="flex items-center justify-between fs-11 text-secondary">
              <span>جایزه: <strong class="text-gold">${ch.prize}</strong></span>
              <span>شرکت‌کنندگان: ${window.HokmI18n.toDigits(ch.playersCount)} نفر</span>
            </div>
            <div class="champion-winner-row">
              <div class="flex items-center gap-2">
                ${window.HokmArt.renderAvatar(ch.winner.avatar, ch.winner.frame, 'avatar-sm', { level: ch.winner.level })}
                <div>
                  <div class="fw-800 fs-13">🥇 ${ch.winner.name}</div>
                  <div class="fs-11 text-muted">قهرمان جام</div>
                </div>
              </div>
              <div class="fs-11 text-secondary">🥈 ${ch.runnerUp.name}</div>
            </div>
          </div>`
        ).join('');
      } else if (tourneyTab === 'medals') {
        const myMedals = st.stats.medals || { gold: 0, silver: 0, bronze: 0 };
        content = `
          <div class="card mb-3 fs-12 text-secondary">
            🏅 معیار رتبه‌بندی: اول طلا، بعد نقره، بعد برنز؛ مساوی‌ها هم‌رتبه‌اند.
          </div>
          <div class="medals-table">
            <div class="medal-row header-row">
              <span class="text-center">#</span>
              <span>بازیکن</span>
              <span class="medal-cell">🥇</span>
              <span class="medal-cell">🥈</span>
              <span class="medal-cell">🥉</span>
            </div>
            ${window.HokmWorld.MEDAL_LEADERS.map(
              (m, idx) => `
              <div class="medal-row">
                <span class="fw-800 text-center text-gold">${window.HokmI18n.toDigits(idx + 1)}</span>
                <div class="flex items-center gap-2" style="min-width:0">
                  ${window.HokmArt.renderAvatar(m.bot.avatar, m.bot.frame, 'avatar-xs')}
                  <span class="fw-800" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m.bot.name}</span>
                </div>
                <span class="medal-cell text-gold">${window.HokmI18n.toDigits(m.gold)}</span>
                <span class="medal-cell">${window.HokmI18n.toDigits(m.silver)}</span>
                <span class="medal-cell" style="color:#fdba74">${window.HokmI18n.toDigits(m.bronze)}</span>
              </div>`
            ).join('')}
          </div>
          <div class="medals-my-sticky">
            <div class="medal-row" style="background:transparent;border:none;padding:0">
              <span class="fw-800 text-center text-gold">شما</span>
              <div class="flex items-center gap-2">
                ${window.HokmArt.renderAvatar(st.equipped.avatar, st.equipped.frame, 'avatar-xs')}
                <span class="fw-800">${st.user.name}</span>
              </div>
              <span class="medal-cell text-gold">${window.HokmI18n.toDigits(myMedals.gold)}</span>
              <span class="medal-cell">${window.HokmI18n.toDigits(myMedals.silver)}</span>
              <span class="medal-cell" style="color:#fdba74">${window.HokmI18n.toDigits(myMedals.bronze)}</span>
            </div>
          </div>`;
      } else {
        content = `
          <div class="card-gold mb-3">
            <h4 style="margin:0 0 8px" class="text-gold">📘 راهنمای شرکت در تورنمنت‌ها</h4>
            <p class="fs-12 text-secondary" style="margin:0 0 8px">
              ۱. برای ثبت‌نام در هر جام، نیاز به «بلیت تورنمنت» و حداقل سطح مجاز آن جام دارید.
            </p>
            <p class="fs-12 text-secondary" style="margin:0 0 8px">
              ۲. مسابقات به صورت «تک‌حذفی» در جدول‌های ۶۴ و ۱۲۸ نفره برگزار می‌شوند. هر برد شما را به مرحله بعدی می‌برد.
            </p>
            <p class="fs-12 text-secondary" style="margin:0 0 8px">
              ۳. نفرات اول تا سوم هر جام علاوه بر جایزه بزرگ سکه و الماس، مدال‌های 🥇 طلا، 🥈 نقره و 🥉 برنز دریافت می‌کنند.
            </p>
            <p class="fs-12 text-secondary" style="margin:0">
              ۴. می‌توانید از تب «بلیت» در بازار، بلیت تورنمنت تکی یا پک ۱۰ تایی تهیه کنید.
            </p>
          </div>
          <button class="btn btn-gold btn-block" id="btn-tr-buy-tickets">خرید بلیت تورنمنت از بازار 🎟️</button>`;
      }

      const html = `
        <div class="tabs-bar">
          <button class="tab-btn ${tourneyTab === 'list' ? 'active' : ''}" data-tr-tab="list">تورنمنت‌ها</button>
          <button class="tab-btn ${tourneyTab === 'champions' ? 'active' : ''}" data-tr-tab="champions">قهرمانان</button>
          <button class="tab-btn ${tourneyTab === 'medals' ? 'active' : ''}" data-tr-tab="medals">جدول</button>
          <button class="tab-btn ${tourneyTab === 'guide' ? 'active' : ''}" data-tr-tab="guide">راهنما</button>
        </div>
        <div>${content}</div>`;

      window.HokmUI.openSubpage(
        window.HokmI18n.t('tournaments'),
        html,
        (bodyEl) => {
          bodyEl.querySelectorAll('[data-tr-tab]').forEach((b) => {
            b.onclick = () => {
              window.HokmAudio.playSfx('click');
              tourneyTab = b.getAttribute('data-tr-tab');
              renderTourney();
            };
          });

          bodyEl.querySelectorAll('[data-reg-tr]').forEach((b) => {
            b.onclick = () => {
              const res = window.HokmState.registerTournament(b.getAttribute('data-reg-tr'));
              if (res.ok) {
                window.HokmAudio.playSfx('hokm');
                window.HokmUI.showToast('ثبت‌نام در ' + res.tournament.name + ' با موفقیت انجام شد! 🏆', 'gold');
                renderTourney();
              } else {
                window.HokmUI.showToast(res.msg, 'error');
              }
            };
          });

          bodyEl.querySelectorAll('[data-play-tr]').forEach((b) => {
            b.onclick = () => {
              const id = b.getAttribute('data-play-tr');
              const tr = window.HokmWorld.TOURNAMENTS.find((x) => x.id === id);
              if (!tr) return;
              window.HokmAudio.playSfx('hokm');
              window.HokmUI.closeSubpage();
              window.HokmTableUI.startMatchmaking({
                isTournament: true,
                tournamentName: tr.name,
                customTitle: tr.name,
                entryCoins: 0,
                targetHands: tr.handsPerMatch || 3,
                customWinCoins: Math.round(tr.prizeCoins / 4)
              });
            };
          });

          const buyTkBtn = bodyEl.querySelector('#btn-tr-buy-tickets');
          if (buyTkBtn) {
            buyTkBtn.onclick = () => window.HokmMarket.open('tickets');
          }
        },
        `<span class="currency-pill tickets" style="padding:3px 9px;font-size:11.5px">${window.HokmArt.icon('ticket')} ${window.HokmI18n.toDigits(st.wallet.tickets)}</span>`
      );
    }

    renderTourney();
  }

  /* ==========================================================
     PROFILE TAB
  ========================================================== */
  function renderProfile(container) {
    if (!container) return;
    const st = window.HokmState.get();
    const rank = window.HokmI18n.getRankInfo(st.user.level);
    const nextXp = window.HokmI18n.xpForLevel(st.user.level);
    const xpPct = Math.min(100, Math.round((st.user.xp / nextXp) * 100));
    const winRate = st.stats.games > 0 ? Math.round((st.stats.wins / st.stats.games) * 100) : 0;
    const vipActive = window.HokmState.isVip();

    container.innerHTML = `
      <div class="profile-hero">
        ${window.HokmArt.renderAvatar(st.equipped.avatar, st.equipped.frame, 'avatar-xl', { online: st.settings.privacy.showOnline, level: st.user.level })}
        <h2 class="profile-name">${st.user.name}</h2>
        <div class="flex items-center justify-center gap-2">
          <span class="tag-pill ${st.user.isGuest ? '' : 'green'}">${st.user.isGuest ? window.HokmI18n.t('guest') : '🛡️ ' + window.HokmI18n.t('verified')}</span>
          <span class="tag-pill gold">${rank.badge} سطح ${window.HokmI18n.toDigits(st.user.level)} • ${rank.title}</span>
        </div>

        <div class="profile-xp-wrap">
          <div class="flex items-center justify-between fs-11 text-muted mb-1">
            <span>پیشرفت سطح بعدی</span>
            <span>${window.HokmI18n.formatNumber(st.user.xp)} / ${window.HokmI18n.formatNumber(nextXp)} XP</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${xpPct}%"></div></div>
        </div>

        <div class="flex gap-2 mt-3" style="width:100%">
          <button class="btn btn-gold btn-sm" style="flex:1" id="btn-prof-my-items">🎒 آیتم‌های من</button>
          <button class="btn btn-ghost btn-sm" style="flex:1" id="btn-prof-edit-name">✏️ تغییر نام</button>
        </div>
      </div>

      <div class="profile-vip-banner" id="banner-prof-vip">
        <div>
          <div class="fw-800 fs-13 text-gold">
            ${vipActive ? '👑 اشتراک ویژه VIP فعال است (' + window.HokmI18n.toDigits(window.HokmState.getVipDaysLeft()) + ' روز)' : '👑 ویژه (VIP) • عضو VIP شو'}
          </div>
          <div class="fs-11 text-secondary mt-1">گفت‌وگو در اتاق • جایزه بیشتر • آهنگ دلخواه</div>
        </div>
        <span class="btn btn-gold btn-xs">${vipActive ? 'تمدید' : 'مشاهده'}</span>
      </div>

      <div class="card mb-3">
        <div class="fw-800 fs-14 mb-2">🎖️ نشان‌ها</div>
        ${
          st.user.badges && st.user.badges.length > 0
            ? `<div class="badges-grid">
                 ${st.user.badges
                   .map((bKey) => {
                     const bm = BADGE_META[bKey] || { icon: '🏅', title: bKey };
                     return `<div class="badge-item"><div style="font-size:22px">${bm.icon}</div><div class="mt-1">${bm.title}</div></div>`;
                   })
                   .join('')}
               </div>`
            : `<div class="fs-12 text-muted text-center" style="padding:12px 0">
                 هنوز نشانی کسب نکرده‌اید. با اولین برد، کُت کردن حریف یا ایمن‌سازی حساب نشان بگیرید!
               </div>`
        }
      </div>

      <div class="section-header">
        <h3 class="section-title">📊 آمار — اعداد دوران بازی شما</h3>
      </div>

      <div class="stats-grid mb-3">
        <div class="stat-card span-2">
          <span class="stat-label">امتیاز مهارت (Skill)</span>
          <span class="stat-value text-emerald">${window.HokmI18n.formatNumber(st.stats.skill)}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">بردها</span>
          <span class="stat-value text-gold">${window.HokmI18n.formatNumber(st.stats.wins)}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">تعداد بازی‌ها</span>
          <span class="stat-value">${window.HokmI18n.formatNumber(st.stats.games)}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">نرخ پیروزی</span>
          <span class="stat-value">${window.HokmI18n.toDigits(winRate)}٪</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">دوستان</span>
          <span class="stat-value">${window.HokmI18n.toDigits(st.friends.list.length)}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">پسندیده 👍</span>
          <span class="stat-value text-emerald">${window.HokmI18n.toDigits(st.stats.likes)}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">نپسندیده 👎</span>
          <span class="stat-value text-danger">${window.HokmI18n.toDigits(st.stats.dislikes)}</span>
        </div>
      </div>

      <div class="card-gold">
        <div class="fw-800 fs-14 text-gold">🎁 دعوت از دیگران</div>
        <p class="fs-11 text-secondary mt-1" style="margin-bottom:0">
          کد دعوت اختصاصی خود را برای دوستانتان بفرستید و برای هر دعوت موفق ۱,۰۰۰ سکه هدیه بگیرید.
        </p>
        <div class="invite-code-box">
          <span class="invite-code-text">${st.user.inviteCode}</span>
          <div class="flex gap-1">
            <button class="btn btn-outline-gold btn-xs" id="btn-copy-invite">کپی کد</button>
            <button class="btn btn-gold btn-xs" id="btn-claim-invite-gift">دریافت هدیه</button>
          </div>
        </div>
      </div>`;

    container.querySelector('#btn-prof-my-items').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmUI.openMyItemsModal();
    };

    container.querySelector('#btn-prof-edit-name').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmUI.openEditNameModal();
    };

    container.querySelector('#banner-prof-vip').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMarket.open('vip');
    };

    container.querySelector('#btn-copy-invite').onclick = () => {
      if (navigator.clipboard) navigator.clipboard.writeText(st.user.inviteCode).catch(() => {});
      window.HokmAudio.playSfx('click');
      window.HokmUI.showToast('کد دعوت ' + st.user.inviteCode + ' کپی شد!', 'success');
    };

    container.querySelector('#btn-claim-invite-gift').onclick = () => {
      if (st.user.invitedCount >= 5) {
        window.HokmUI.showToast('سقف دریافت هدیه دعوت امروز تکمیل شده است.', 'info');
        return;
      }
      st.user.invitedCount += 1;
      window.HokmState.addCoins(1000);
      window.HokmAudio.playSfx('coin');
      window.HokmUI.showToast('۱,۰۰۰ سکه هدیه دعوت از دوستان واریز شد! 🎁', 'gold');
      window.HokmApp.refreshAll();
    };
  }

  return {
    openSpectate,
    renderLeaderboard,
    openTournaments,
    renderProfile
  };
})();
