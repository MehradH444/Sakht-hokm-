window.HokmSocial = (function () {
  let lbPeriod = 'season';
  let tourneyTab = 'active';
  let spectateFilter = 'all';
  let activeBrackets = {};

  const STAGE_LABELS = ['یک‌چهارم نهایی', 'نیمه‌نهایی', 'فینال بزرگ'];

  /* ==========================================================
     SAFE PRIZE & MEDAL AWARD HELPER
  ========================================================== */
  function awardTournamentPrize(medalType, coins, diamonds, tourneyName) {
    const st = window.HokmState.get();
    if (coins > 0) {
      if (typeof window.HokmState.addCoins === 'function') {
        window.HokmState.addCoins(coins);
      } else {
        st.wallet.coins = (st.wallet.coins || 0) + coins;
      }
    }
    if (diamonds > 0) {
      if (typeof window.HokmState.addDiamonds === 'function') {
        window.HokmState.addDiamonds(diamonds);
      } else {
        st.wallet.diamonds = (st.wallet.diamonds || 0) + diamonds;
      }
    }
    if (medalType && st.medals && st.medals[medalType] !== undefined) {
      st.medals[medalType] += 1;
    }
    if (medalType === 'gold') {
      if (typeof window.HokmState.incrementStat === 'function') {
        window.HokmState.incrementStat('tournamentsWon', 1);
      }
      if (window.HokmWorld && Array.isArray(window.HokmWorld.CHAMPIONS)) {
        window.HokmWorld.CHAMPIONS.unshift({
          id: 'ch_me_' + Date.now(),
          tourneyName: tourneyName || 'جام حکم مستر',
          date: 'هم‌اکنون',
          winner: {
            name: st.user.name,
            level: st.user.level,
            avatar: st.equipped.avatar,
            frame: st.equipped.frame
          },
          prizeCoins: coins,
          prizeDiamonds: diamonds
        });
      }
    }
    if (typeof window.HokmState.save === 'function') {
      window.HokmState.save();
    } else if (typeof window.HokmState.incrementStat === 'function') {
      window.HokmState.incrementStat('matchesPlayed', 0);
    }
  }

  /* ==========================================================
     3-STAGE KNOCKOUT BRACKET ENGINE (QF -> SF -> FINAL)
  ========================================================== */
  function getOrCreateBracket(tr) {
    if (activeBrackets[tr.id]) return activeBrackets[tr.id];

    const st = window.HokmState.get();
    const botPool =
      window.HokmWorld && Array.isArray(window.HokmWorld.BOTS) && window.HokmWorld.BOTS.length >= 15
        ? window.HokmWorld.BOTS.slice().sort(() => Math.random() - 0.5)
        : window.HokmWorld.pickMatchBots(15);

    const safeBot = (idx) => {
      const b = botPool[idx % botPool.length];
      return b || { id: 'b_' + idx, name: 'بازیکن ' + (idx + 1), level: 12 + idx, avatar: 'av_classic', frame: 'fr_none', skill: 1550 };
    };

    const mePlayer = {
      id: 'me',
      name: st.user.name,
      level: st.user.level,
      avatar: st.equipped.avatar,
      frame: st.equipped.frame,
      skill: st.stats.skill,
      isMe: true
    };

    const myPartner = safeBot(0);
    const teams = [
      { id: 't0', name: st.user.name + ' و ' + myPartner.name, isMe: true, p1: mePlayer, p2: myPartner },
      { id: 't1', name: safeBot(1).name + ' و ' + safeBot(2).name, isMe: false, p1: safeBot(1), p2: safeBot(2) },
      { id: 't2', name: safeBot(3).name + ' و ' + safeBot(4).name, isMe: false, p1: safeBot(3), p2: safeBot(4) },
      { id: 't3', name: safeBot(5).name + ' و ' + safeBot(6).name, isMe: false, p1: safeBot(5), p2: safeBot(6) },
      { id: 't4', name: safeBot(7).name + ' و ' + safeBot(8).name, isMe: false, p1: safeBot(7), p2: safeBot(8) },
      { id: 't5', name: safeBot(9).name + ' و ' + safeBot(10).name, isMe: false, p1: safeBot(9), p2: safeBot(10) },
      { id: 't6', name: safeBot(11).name + ' و ' + safeBot(12).name, isMe: false, p1: safeBot(11), p2: safeBot(12) },
      { id: 't7', name: safeBot(13).name + ' و ' + safeBot(14).name, isMe: false, p1: safeBot(13), p2: safeBot(14) }
    ];

    const bracket = {
      tourneyId: tr.id,
      tourney: tr,
      stage: 0, // 0 = QF, 1 = SF, 2 = Final, 3 = Finished
      status: 'active', // 'active' | 'champion' | 'runner_up' | 'third_place' | 'eliminated'
      awardedMedal: null,
      awardedCoins: 0,
      awardedDiamonds: 0,
      qf: [
        { a: teams[0], b: teams[1], winner: null, score: null },
        { a: teams[2], b: teams[3], winner: null, score: null },
        { a: teams[4], b: teams[5], winner: null, score: null },
        { a: teams[6], b: teams[7], winner: null, score: null }
      ],
      sf: [
        { a: null, b: null, winner: null, score: null },
        { a: null, b: null, winner: null, score: null }
      ],
      final: { a: null, b: null, winner: null, score: null }
    };

    activeBrackets[tr.id] = bracket;
    return bracket;
  }

  function simBotMatch(m, maxHands) {
    if (!m || !m.a || !m.b || m.winner) return;
    const aWins = Math.random() < 0.52;
    const loserScore = Math.floor(Math.random() * maxHands);
    m.winner = aWins ? m.a : m.b;
    m.score = aWins
      ? window.HokmI18n.toDigits(maxHands) + ' - ' + window.HokmI18n.toDigits(loserScore)
      : window.HokmI18n.toDigits(loserScore) + ' - ' + window.HokmI18n.toDigits(maxHands);
  }

  function recordBracketStageOutcome(bracket, outcome) {
    const tr = bracket.tourney;
    const won = Boolean(outcome && outcome.won);
    const scoreStr =
      window.HokmI18n.toDigits(outcome ? outcome.scoreUs : 0) +
      ' - ' +
      window.HokmI18n.toDigits(outcome ? outcome.scoreThem : 2);

    if (bracket.stage === 0) {
      bracket.qf[0].winner = won ? bracket.qf[0].a : bracket.qf[0].b;
      bracket.qf[0].score = scoreStr;
      simBotMatch(bracket.qf[1], 2);
      simBotMatch(bracket.qf[2], 2);
      simBotMatch(bracket.qf[3], 2);

      bracket.sf[0].a = bracket.qf[0].winner;
      bracket.sf[0].b = bracket.qf[1].winner;
      bracket.sf[1].a = bracket.qf[2].winner;
      bracket.sf[1].b = bracket.qf[3].winner;

      if (won) {
        bracket.stage = 1;
        window.HokmUI.showToast('تبریک! به مرحله نیمه‌نهایی جام صعود کردید 🔥', 'gold');
      } else {
        bracket.stage = 3;
        bracket.status = 'eliminated';
        simBotMatch(bracket.sf[0], 2);
        simBotMatch(bracket.sf[1], 2);
        bracket.final.a = bracket.sf[0].winner;
        bracket.final.b = bracket.sf[1].winner;
        simBotMatch(bracket.final, tr.handsPerMatch || 3);
      }
    } else if (bracket.stage === 1) {
      bracket.sf[0].winner = won ? bracket.sf[0].a : bracket.sf[0].b;
      bracket.sf[0].score = scoreStr;
      simBotMatch(bracket.sf[1], 2);

      bracket.final.a = bracket.sf[0].winner;
      bracket.final.b = bracket.sf[1].winner;

      if (won) {
        bracket.stage = 2;
        window.HokmUI.showToast('شگفت‌انگیز! به فینال بزرگ جام رسیدید 🏆', 'gold');
      } else {
        bracket.stage = 3;
        bracket.status = 'third_place';
        simBotMatch(bracket.final, tr.handsPerMatch || 3);
        const bronzeCoins = Math.round((tr.prizeCoins || 20000) * 0.15);
        bracket.awardedMedal = 'bronze';
        bracket.awardedCoins = bronzeCoins;
        bracket.awardedDiamonds = 0;
        awardTournamentPrize('bronze', bronzeCoins, 0, tr.name);
        window.HokmUI.showToast('مدال برنز 🥉 و +' + window.HokmI18n.formatNumber(bronzeCoins) + ' سکه دریافت کردید!', 'gold');
      }
    } else if (bracket.stage === 2) {
      bracket.final.winner = won ? bracket.final.a : bracket.final.b;
      bracket.final.score = scoreStr;
      bracket.stage = 3;

      if (won) {
        bracket.status = 'champion';
        const prizeC = tr.prizeCoins || 50000;
        const prizeD = tr.prizeDiamonds || 50;
        bracket.awardedMedal = 'gold';
        bracket.awardedCoins = prizeC;
        bracket.awardedDiamonds = prizeD;
        awardTournamentPrize('gold', prizeC, prizeD, tr.name);
        window.HokmUI.showToast('قهرمان جام شدید! 🥇 جایزه بزرگ به حساب شما واریز شد!', 'gold');
      } else {
        bracket.status = 'runner_up';
        const silverC = Math.round((tr.prizeCoins || 50000) * 0.35);
        const silverD = Math.round((tr.prizeDiamonds || 50) * 0.4);
        bracket.awardedMedal = 'silver';
        bracket.awardedCoins = silverC;
        bracket.awardedDiamonds = silverD;
        awardTournamentPrize('silver', silverC, silverD, tr.name);
        window.HokmUI.showToast('نایب‌قهرمان جام! 🥈 مدال نقره و جایزه دوم دریافت شد!', 'gold');
      }
    }

    openTournamentBracket(tr);
  }

  function renderBracketMatchCard(m, label, isHighlight) {
    const teamA = m && m.a;
    const teamB = m && m.b;
    const winA = Boolean(m && m.winner && teamA && m.winner.id === teamA.id);
    const winB = Boolean(m && m.winner && teamB && m.winner.id === teamB.id);

    const rowHtml = (team, isWin, isLose) => {
      if (!team) {
        return `<div class="brk-team-row pending"><span class="brk-team-name">در انتظار مشخص شدن...</span></div>`;
      }
      return `
        <div class="brk-team-row ${team.isMe ? 'is-me' : ''} ${isWin ? 'won' : ''} ${isLose ? 'lost' : ''}">
          <div class="brk-team-avatars">
            ${window.HokmArt.renderAvatar(team.p1.avatar, team.p1.frame, 'avatar-xs')}
          </div>
          <span class="brk-team-name">${team.isMe ? '⭐ ' : ''}${team.name}</span>
          ${isWin ? `<span class="brk-win-check">✓</span>` : ''}
        </div>`;
    };

    return `
      <div class="brk-match-card ${isHighlight ? 'current-focus' : ''}">
        <div class="brk-match-head">
          <span>${label}</span>
          ${m && m.score ? `<span class="brk-score-tag">${m.score}</span>` : `<span class="brk-score-tag pending">${isHighlight ? 'نوبت شما' : 'در انتظار'}</span>`}
        </div>
        ${rowHtml(teamA, winA, winB)}
        ${rowHtml(teamB, winB, winA)}
      </div>`;
  }

  function openTournamentBracket(tr) {
    const bracket = getOrCreateBracket(tr);
    const currentMatch =
      bracket.stage === 0 ? bracket.qf[0] : bracket.stage === 1 ? bracket.sf[0] : bracket.stage === 2 ? bracket.final : null;
    const stageHands = bracket.stage === 2 ? tr.handsPerMatch || 3 : 2;

    let heroBlockHtml = '';
    if (bracket.status === 'active' && currentMatch && currentMatch.a && currentMatch.b) {
      const opp = currentMatch.b;
      const myTeam = currentMatch.a;
      heroBlockHtml = `
        <div class="brk-spotlight-card">
          <div class="flex items-center justify-between mb-2">
            <span class="tag-pill gold">🏆 ${STAGE_LABELS[bracket.stage]}</span>
            <span class="tag-pill blue">مسابقه ${window.HokmI18n.toDigits(stageHands)} دستی</span>
          </div>

          <div class="brk-vs-stage">
            <div class="brk-vs-side us">
              <div class="brk-duo-avatars">
                ${window.HokmArt.renderAvatar(myTeam.p1.avatar, myTeam.p1.frame, 'avatar-sm')}
                ${window.HokmArt.renderAvatar(myTeam.p2.avatar, myTeam.p2.frame, 'avatar-sm')}
              </div>
              <div class="brk-vs-label">تیم شما</div>
              <div class="brk-vs-names">${myTeam.p1.name} • ${myTeam.p2.name}</div>
            </div>

            <div class="brk-vs-badge">VS</div>

            <div class="brk-vs-side them">
              <div class="brk-duo-avatars">
                ${window.HokmArt.renderAvatar(opp.p1.avatar, opp.p1.frame, 'avatar-sm')}
                ${window.HokmArt.renderAvatar(opp.p2.avatar, opp.p2.frame, 'avatar-sm')}
              </div>
              <div class="brk-vs-label">حریف مرحله</div>
              <div class="brk-vs-names">${opp.p1.name} • ${opp.p2.name}</div>
            </div>
          </div>

          <button class="btn btn-gold btn-lg btn-block qp-find-btn mt-3" id="btn-brk-play-stage">
            ${window.HokmArt.icon('bolt_dark')}
            <span>شروع مسابقه ${STAGE_LABELS[bracket.stage]}</span>
          </button>
        </div>`;
    } else {
      const medalInfo = {
        champion: { emoji: '🥇', title: 'قهرمان بی‌رقیب جام!', desc: 'نام شما در تالار قهرمانان حکم مستر ثبت شد و جایزه بزرگ واریز گردید.', cls: 'gold' },
        runner_up: { emoji: '🥈', title: 'نایب‌قهرمان جام!', desc: 'عملکردی درخشان تا فینال بزرگ! مدال نقره و جایزه دوم دریافت شد.', cls: 'silver' },
        third_place: { emoji: '🥉', title: 'مقام سوم جام!', desc: 'صعود ارزشمند تا نیمه‌نهایی! مدال برنز و جایزه سوم به حسابتان نشست.', cls: 'bronze' },
        eliminated: { emoji: '🃏', title: 'پایان حضور در این جام', desc: 'در یک‌چهارم نهایی متوقف شدید؛ می‌توانید دوباره در نمودار جام رقابت کنید.', cls: 'out' }
      }[bracket.status] || { emoji: '🏆', title: 'پایان جام', desc: '', cls: 'out' };

      heroBlockHtml = `
        <div class="brk-finish-card ${medalInfo.cls}">
          <div class="brk-finish-medal">${medalInfo.emoji}</div>
          <h3>${medalInfo.title}</h3>
          <p>${medalInfo.desc}</p>
          ${
            bracket.awardedCoins > 0 || bracket.awardedDiamonds > 0
              ? `<div class="flex items-center justify-center gap-2 mt-2 mb-3">
                   ${bracket.awardedCoins > 0 ? `<span class="qp-wallet-chip coins">${window.HokmArt.icon('coin')}<span>+${window.HokmI18n.formatNumber(bracket.awardedCoins)}</span></span>` : ''}
                   ${bracket.awardedDiamonds > 0 ? `<span class="qp-wallet-chip diamonds">${window.HokmArt.icon('diamond')}<span>+${window.HokmI18n.formatNumber(bracket.awardedDiamonds)}</span></span>` : ''}
                 </div>`
              : ''
          }
          <div class="flex gap-2 mt-2">
            <button class="btn btn-gold btn-sm" style="flex:1" id="btn-brk-restart">رقابت مجدد در جام ↻</button>
            <button class="btn btn-ghost btn-sm" style="flex:1" id="btn-brk-back-list">لیست تورنمنت‌ها</button>
          </div>
        </div>`;
    }

    const bodyHtml = `
      <div class="brk-stepper">
        ${STAGE_LABELS.map((lbl, idx) => {
          const isDone = bracket.stage > idx || (bracket.status === 'champion' && idx === 2);
          const isCurr = bracket.status === 'active' && bracket.stage === idx;
          return `
            <div class="brk-step ${isDone ? 'done' : isCurr ? 'current' : ''}">
              <span class="brk-step-dot">${isDone ? '✓' : window.HokmI18n.toDigits(idx + 1)}</span>
              <span class="brk-step-lbl">${lbl}</span>
            </div>`;
        }).join('')}
      </div>

      ${heroBlockHtml}

      <div class="section-header">
        <h3 class="section-title">
          <span class="section-icon-wrap">${window.HokmArt.icon('mode_trophy')}</span>
          <span>نمودار کامل مسابقات حذفی</span>
        </h3>
        <span class="tag-pill gold">۸ تیم • ۳ مرحله</span>
      </div>

      <div class="brk-round-group">
        <div class="brk-round-title">مرحله ۱ • یک‌چهارم نهایی</div>
        <div class="brk-matches-grid">
          ${bracket.qf.map((m, i) => renderBracketMatchCard(m, 'میز ' + window.HokmI18n.toDigits(i + 1), bracket.status === 'active' && bracket.stage === 0 && i === 0)).join('')}
        </div>
      </div>

      <div class="brk-round-group">
        <div class="brk-round-title">مرحله ۲ • نیمه‌نهایی</div>
        <div class="brk-matches-grid">
          ${bracket.sf.map((m, i) => renderBracketMatchCard(m, 'نیمه‌نهایی ' + window.HokmI18n.toDigits(i + 1), bracket.status === 'active' && bracket.stage === 1 && i === 0)).join('')}
        </div>
      </div>

      <div class="brk-round-group">
        <div class="brk-round-title">مرحله ۳ • فینال بزرگ (مدال طلا 🥇)</div>
        ${renderBracketMatchCard(bracket.final, 'فینال ' + tr.name, bracket.status === 'active' && bracket.stage === 2)}
      </div>`;

    window.HokmUI.openSubpage(
      tr.name,
      bodyHtml,
      (bodyEl) => {
        const playBtn = bodyEl.querySelector('#btn-brk-play-stage');
        if (playBtn && currentMatch && currentMatch.a && currentMatch.b) {
          playBtn.onclick = () => {
            window.HokmAudio.playSfx('hokm');
            const opp = currentMatch.b;
            const myPartner = currentMatch.a.p2;
            const stageIdx = bracket.stage;
            const tierRef =
              window.HokmCatalog.QUICK_PLAY_TIERS[Math.min(stageIdx + 1, window.HokmCatalog.QUICK_PLAY_TIERS.length - 1)] ||
              window.HokmCatalog.QUICK_PLAY_TIERS[0];

            window.HokmTableUI.startMatchmaking({
              isTournament: true,
              tournamentName: tr.name,
              tier: tierRef,
              entryCoins: 0,
              targetHands: stageHands,
              customWinCoins: stageIdx === 0 ? 1500 : stageIdx === 1 ? 3000 : 5000,
              customBots: [opp.p1, myPartner, opp.p2],
              tournamentMeta: {
                tourneyId: tr.id,
                tourneyName: tr.name,
                stageIndex: stageIdx,
                stageLabel: STAGE_LABELS[stageIdx],
                onStageComplete: (outcome) => recordBracketStageOutcome(bracket, outcome)
              }
            });
          };
        }

        const restartBtn = bodyEl.querySelector('#btn-brk-restart');
        if (restartBtn) {
          restartBtn.onclick = () => {
            window.HokmAudio.playSfx('click');
            delete activeBrackets[tr.id];
            openTournamentBracket(tr);
          };
        }

        const backListBtn = bodyEl.querySelector('#btn-brk-back-list');
        if (backListBtn) {
          backListBtn.onclick = () => {
            window.HokmAudio.playSfx('click');
            openTournaments();
          };
        }
      },
      `<span class="mkt-bal-pill coins">${window.HokmArt.icon('coin')}<span>${window.HokmI18n.formatCompact(tr.prizeCoins || 0)}</span></span>`
    );
  }

  /* ==========================================================
     LIVE SPECTATE SUBPAGE (AAA UPGRADE)
  ========================================================== */
  function openSpectate() {
    function renderSpec() {
      const tables = (window.HokmWorld && window.HokmWorld.LIVE_TABLES) || [];
      const filtered = tables.filter((tb) => {
        if (spectateFilter === 'all') return true;
        if (spectateFilter === 'tourney') return Boolean(tb.cupName || tb.isTournament);
        return tb.tier === 'pro' || tb.tier === 'legendary';
      });

      const bodyHtml = `
        <div class="card-gold mb-3 spectate-hero-card">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <div class="mode-icon-box spectate-glow" style="width:42px;height:42px;margin:0">${window.HokmArt.icon('mode_spectate')}</div>
              <div>
                <div class="fw-800 fs-14 text-gold">پخش زنده میزهای حکم</div>
                <div class="fs-11 text-secondary">بازی اساتید برتر و میزهای تورنمنت را لحظه‌به‌لحظه تماشا کنید</div>
              </div>
            </div>
            <span class="tag-pill green" style="white-space:nowrap;flex-shrink:0"><span class="live-dot-mini"></span> ${window.HokmI18n.toDigits(tables.length)} میز</span>
          </div>
        </div>

        <div class="chips-scroll">
          <button class="chip ${spectateFilter === 'all' ? 'active' : ''}" data-spec-filter="all">همه میزها</button>
          <button class="chip ${spectateFilter === 'tourney' ? 'active' : ''}" data-spec-filter="tourney">میزهای جام</button>
          <button class="chip ${spectateFilter === 'high' ? 'active' : ''}" data-spec-filter="high">حرفه‌ای و افسانه‌ای</button>
        </div>

        <div class="spectate-list">
          ${
            filtered.length === 0
              ? `<div class="empty-state">
                   <div class="empty-state-icon">👁️</div>
                   <h4 class="empty-state-title">میزی در این فیلتر یافت نشد</h4>
                   <p class="empty-state-desc">فیلتر «همه میزها» را انتخاب کنید تا بازی‌های فعال نمایش داده شوند.</p>
                 </div>`
              : filtered
                  .map((tb) => {
                    const p = tb.players || [];
                    const tierObj =
                      window.HokmCatalog.QUICK_PLAY_TIERS.find((x) => x.id === tb.tier) ||
                      window.HokmCatalog.QUICK_PLAY_TIERS[0];
                    const viewers = tb.viewers || tb.spectators || 24;
                    return `
                      <div class="spectate-card aaa-spectate-card">
                        <div class="spectate-top">
                          <div class="flex items-center gap-2">
                            <span class="tag-pill red"><span class="live-dot-mini" style="background:#fb7185"></span> زنده</span>
                            <span class="fw-800 fs-13 text-gold">${tb.cupName || 'میز ' + tierObj.nameFa}</span>
                          </div>
                          <span class="tag-pill blue">👁️ ${window.HokmI18n.toDigits(viewers)} تماشاگر</span>
                        </div>

                        <div class="spectate-teams">
                          <div class="spectate-team">
                            ${
                              p[0]
                                ? `<div class="spectate-player-mini">
                                     ${window.HokmArt.renderAvatar(p[0].avatar, p[0].frame, 'avatar-xs')}
                                     <span>${p[0].name}</span>
                                   </div>`
                                : ''
                            }
                            ${
                              p[2]
                                ? `<div class="spectate-player-mini">
                                     ${window.HokmArt.renderAvatar(p[2].avatar, p[2].frame, 'avatar-xs')}
                                     <span>${p[2].name}</span>
                                   </div>`
                                : ''
                            }
                          </div>

                          <div class="spectate-vs">
                            <span class="spec-score-box">${window.HokmI18n.toDigits(tb.scoreUs || 0)} - ${window.HokmI18n.toDigits(tb.scoreThem || 0)}</span>
                            <span class="fs-11 text-muted">سقف ${window.HokmI18n.toDigits(tb.targetHands || 3)}</span>
                          </div>

                          <div class="spectate-team" style="align-items:flex-end">
                            ${
                              p[1]
                                ? `<div class="spectate-player-mini">
                                     <span>${p[1].name}</span>
                                     ${window.HokmArt.renderAvatar(p[1].avatar, p[1].frame, 'avatar-xs')}
                                   </div>`
                                : ''
                            }
                            ${
                              p[3]
                                ? `<div class="spectate-player-mini">
                                     <span>${p[3].name}</span>
                                     ${window.HokmArt.renderAvatar(p[3].avatar, p[3].frame, 'avatar-xs')}
                                   </div>`
                                : ''
                            }
                          </div>
                        </div>

                        <button class="btn btn-emerald btn-sm btn-block" data-watch-id="${tb.id}">
                          <span>تماشای زنده این میز</span>
                          ${window.HokmArt.icon('play_tri')}
                        </button>
                      </div>`;
                  })
                  .join('')
          }
        </div>`;

      window.HokmUI.openSubpage('تماشای زنده', bodyHtml, (bodyEl) => {
        bodyEl.querySelectorAll('[data-spec-filter]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('click');
            spectateFilter = b.getAttribute('data-spec-filter');
            renderSpec();
          };
        });

        bodyEl.querySelectorAll('[data-watch-id]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('hokm');
            const id = b.getAttribute('data-watch-id');
            const tbl = tables.find((x) => x.id === id);
            if (tbl) window.HokmTableUI.startSpectate(tbl);
          };
        });
      });
    }

    renderSpec();
  }

  /* ==========================================================
     LEADERBOARD TAB (AAA UPGRADE)
  ========================================================== */
  function renderLeaderboard(container) {
    if (!container) return;
    const st = window.HokmState.get();
    const list = window.HokmWorld.getLeaderboard(lbPeriod) || [];
    const top3 = list.slice(0, 3);
    const rest = list.slice(3);
    const myIdx = list.findIndex((x) => x.isMe);
    const myEntry = myIdx >= 0 ? list[myIdx] : null;
    const myRankNum = myIdx >= 0 ? myIdx + 1 : 16;

    const periods = [
      { id: 'season', label: 'فصل' },
      { id: 'weekly', label: 'هفتگی' },
      { id: 'daily', label: 'روزانه' },
      { id: 'all', label: 'کل' }
    ];

    const renderPodiumCard = (item, rankNum) => {
      if (!item) return '<div></div>';
      const rankInfo = window.HokmI18n.getRankInfo(item.level || 1);
      const crownHtml =
        rankNum === 1
          ? `<div class="podium-crown-svg">${window.HokmArt.icon('crown')}</div>`
          : `<div class="podium-medal-mini">${rankNum === 2 ? '🥈' : '🥉'}</div>`;

      return `
        <div class="podium-card rank-${rankNum}">
          ${crownHtml}
          ${window.HokmArt.renderAvatar(item.avatar, item.frame, rankNum === 1 ? 'avatar-md' : 'avatar-sm', { level: item.level })}
          <div class="podium-rank-num">${window.HokmI18n.toDigits(rankNum)}</div>
          <div class="podium-name">${item.name}</div>
          <div class="podium-title">${rankInfo.title}</div>
          <div class="podium-score">★ ${window.HokmI18n.formatNumber(item.score || 0)}</div>
        </div>`;
    };

    container.innerHTML = `
      <div class="season-banner aaa-lb-banner">
        <div class="flex items-center gap-2">
          <div class="tournament-emblem-box">${window.HokmArt.icon('mode_trophy')}</div>
          <div>
            <div class="fw-800 fs-15 text-gold">جدول رده‌بندی بزرگان</div>
            <div class="fs-11 text-secondary">فصل ۷ (شب یلدا) • ۴۱ روز تا پایان فصل</div>
          </div>
        </div>
        <div class="flex-col items-center">
          <span class="tag-pill gold">رتبه شما: #${window.HokmI18n.toDigits(myRankNum)}</span>
        </div>
      </div>

      <div class="tabs-bar">
        ${periods
          .map((p) => `<button class="tab-btn ${lbPeriod === p.id ? 'active' : ''}" data-lb-period="${p.id}">${p.label}</button>`)
          .join('')}
      </div>

      <div class="podium-wrap aaa-podium">
        ${renderPodiumCard(top3[1], 2)}
        ${renderPodiumCard(top3[0], 1)}
        ${renderPodiumCard(top3[2], 3)}
      </div>

      ${
        myEntry
          ? `<div class="lb-row is-me mb-3">
               <div class="lb-rank text-gold">#${window.HokmI18n.toDigits(myRankNum)}</div>
               ${window.HokmArt.renderAvatar(st.equipped.avatar, st.equipped.frame, 'avatar-sm', { level: st.user.level })}
               <div class="lb-user">
                 <div class="lb-user-name">${st.user.name} (شما)</div>
                 <div class="lb-user-meta">${window.HokmI18n.getRankInfo(st.user.level).title} • ${window.HokmI18n.toDigits(st.stats.matchesPlayed)} بازی • ${window.HokmI18n.toDigits(st.stats.wins)} برد</div>
               </div>
               <div class="lb-score">★ ${window.HokmI18n.formatNumber(myEntry.score || 0)}</div>
             </div>`
          : ''
      }

      <div class="lb-list">
        ${rest
          .map((item, idx) => {
            const rankNum = idx + 4;
            if (item.isMe) return '';
            const rInfo = window.HokmI18n.getRankInfo(item.level || 1);
            return `
              <div class="lb-row">
                <div class="lb-rank">#${window.HokmI18n.toDigits(rankNum)}</div>
                ${window.HokmArt.renderAvatar(item.avatar, item.frame, 'avatar-sm', { level: item.level })}
                <div class="lb-user">
                  <div class="lb-user-name">${item.name}</div>
                  <div class="lb-user-meta">${rInfo.title} • ${window.HokmI18n.toDigits(item.games || 120)} بازی • ${window.HokmI18n.toDigits(item.wins || 70)} برد</div>
                </div>
                <div class="lb-score">★ ${window.HokmI18n.formatNumber(item.score || 0)}</div>
              </div>`;
          })
          .join('')}
      </div>`;

    container.querySelectorAll('[data-lb-period]').forEach((btn) => {
      btn.onclick = () => {
        window.HokmAudio.playSfx('click');
        lbPeriod = btn.getAttribute('data-lb-period');
        renderLeaderboard(container);
      };
    });
  }

  /* ==========================================================
     TOURNAMENTS SUBPAGE (4 TABS + LIVE BRACKET LAUNCHER)
  ========================================================== */
  function openTournaments() {
    function renderTourney() {
      const st = window.HokmState.get();
      const allTourneys = (window.HokmWorld && window.HokmWorld.TOURNAMENTS) || [];
      const registeredIds = st.registeredTournaments || [];

      const renderTourneyCard = (tr) => {
        const isReg = registeredIds.includes(tr.id);
        const brk = activeBrackets[tr.id];
        const capPct = Math.min(100, Math.round(((tr.registered || 0) / Math.max(1, tr.capacity || 64)) * 100));
        const brkLabel =
          brk && brk.status === 'active'
            ? 'ادامه در ' + STAGE_LABELS[brk.stage] + ' 🏆'
            : brk && brk.status !== 'active'
            ? 'مشاهده نتیجه و نمودار جام 🏆'
            : 'ورود به نمودار جام 🏆';

        return `
          <div class="tourney-card aaa-tourney-card ${isReg ? 'is-registered' : ''}">
            <div class="tourney-head">
              <div class="flex items-center gap-2">
                <div class="tournament-emblem-box">${window.HokmArt.icon('mode_trophy')}</div>
                <div>
                  <h4 class="tourney-title">${tr.name}</h4>
                  <div class="flex items-center gap-2 mt-1">
                    <span class="tag-pill purple">${tr.format || 'تک‌حذفی'} • ۳ مرحله</span>
                    <span class="tag-pill blue">${tr.levelText || 'همه سطوح'}</span>
                  </div>
                </div>
              </div>
              <span class="tag-pill ${isReg ? 'green' : 'gold'}">${isReg ? 'ثبت‌نام شده ✓' : tr.status || 'در حال ثبت‌نام'}</span>
            </div>

            <div class="tourney-meta-grid">
              <div class="tourney-meta-box">
                <span class="tourney-meta-label">جایزه قهرمان</span>
                <span class="tourney-meta-val text-gold">${window.HokmI18n.formatCompact(tr.prizeCoins || 0)} 🪙</span>
              </div>
              <div class="tourney-meta-box">
                <span class="tourney-meta-label">الماس + مدال</span>
                <span class="tourney-meta-val text-emerald">${window.HokmI18n.toDigits(tr.prizeDiamonds || 0)} 💎 • 🥇</span>
              </div>
              <div class="tourney-meta-box">
                <span class="tourney-meta-label">شروع تا</span>
                <span class="tourney-meta-val">${window.HokmI18n.formatClock(tr.startsInSec || 1800)}</span>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between fs-11 mb-1">
                <span class="text-muted">ظرفیت ثبت‌نام جام</span>
                <span class="fw-800 text-gold">${window.HokmI18n.toDigits(tr.registered || 0)} از ${window.HokmI18n.toDigits(tr.capacity || 64)} نفر</span>
              </div>
              <div class="progress-bar"><div class="progress-fill emerald" style="width:${capPct}%"></div></div>
            </div>

            <div class="tourney-foot">
              <div class="flex items-center gap-1 fs-12 fw-800">
                ${window.HokmArt.icon('ticket')}
                <span>ورودی: ${window.HokmI18n.toDigits(tr.entryTickets || 1)} بلیط</span>
              </div>
              ${
                isReg
                  ? `<button class="btn btn-gold btn-sm" data-open-bracket="${tr.id}">${brkLabel}</button>`
                  : `<button class="btn btn-emerald btn-sm" data-reg-tr="${tr.id}">ثبت‌نام (${window.HokmI18n.toDigits(tr.entryTickets || 1)} 🎟️)</button>`
              }
            </div>
          </div>`;
      };

      let content = '';
      if (tourneyTab === 'active') {
        content = allTourneys.map(renderTourneyCard).join('');
      } else if (tourneyTab === 'registered') {
        const myTrs = allTourneys.filter((t) => registeredIds.includes(t.id));
        content =
          myTrs.length === 0
            ? `<div class="empty-state">
                 <div class="empty-state-icon">🏆</div>
                 <h4 class="empty-state-title">هنوز در تورنمنتی ثبت‌نام نکرده‌اید</h4>
                 <p class="empty-state-desc">در تب «فعال» یکی از جام‌ها را انتخاب کنید تا وارد نمودار حذفی ۳ مرحله‌ای شوید.</p>
               </div>`
            : myTrs.map(renderTourneyCard).join('');
      } else if (tourneyTab === 'champions') {
        const champs = (window.HokmWorld && window.HokmWorld.CHAMPIONS) || [];
        content = champs
          .map((c) => {
            const w = c.winner || {};
            return `
              <div class="champion-card">
                <div class="flex items-center justify-between">
                  <span class="fw-800 fs-14 text-gold">🏆 ${c.tourneyName || c.name || 'جام حکم مستر'}</span>
                  <span class="fs-11 text-muted">${c.date || 'فصل ۷'}</span>
                </div>
                <div class="champion-winner-row">
                  <div class="flex items-center gap-2">
                    ${window.HokmArt.renderAvatar(w.avatar || 'av_khorram_shah', w.frame || 'fr_persepolis', 'avatar-sm', { level: w.level || 25 })}
                    <div>
                      <div class="fw-800 fs-13">🥇 ${w.name || c.winnerName || 'قهرمان فصل'}</div>
                      <div class="fs-11 text-muted">قهرمان بلامنازع جام</div>
                    </div>
                  </div>
                  <div class="flex-col items-end">
                    <span class="fw-800 fs-12 text-gold">+${window.HokmI18n.formatCompact(c.prizeCoins || 80000)} 🪙</span>
                    ${c.prizeDiamonds ? `<span class="fs-11 text-emerald">+${window.HokmI18n.toDigits(c.prizeDiamonds)} 💎</span>` : ''}
                  </div>
                </div>
              </div>`;
          })
          .join('');
      } else if (tourneyTab === 'medals') {
        const leaders = (window.HokmWorld && window.HokmWorld.MEDAL_LEADERS) || [];
        const myMedals = st.medals || { gold: 0, silver: 0, bronze: 0 };
        content = `
          <div class="medals-table">
            <div class="medal-row header-row">
              <span>#</span>
              <span>بازیکن</span>
              <span class="medal-cell">🥇</span>
              <span class="medal-cell">🥈</span>
              <span class="medal-cell">🥉</span>
            </div>
            ${leaders
              .map(
                (m, idx) => `
              <div class="medal-row">
                <span class="fw-800 text-muted">${window.HokmI18n.toDigits(idx + 1)}</span>
                <div class="flex items-center gap-2" style="min-width:0">
                  ${window.HokmArt.renderAvatar(m.avatar || 'av_classic', m.frame || 'fr_none', 'avatar-xs')}
                  <span class="fw-800" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m.name}</span>
                </div>
                <span class="medal-cell text-gold">${window.HokmI18n.toDigits(m.gold || 0)}</span>
                <span class="medal-cell" style="color:#e2e8f0">${window.HokmI18n.toDigits(m.silver || 0)}</span>
                <span class="medal-cell" style="color:#fdba74">${window.HokmI18n.toDigits(m.bronze || 0)}</span>
              </div>`
              )
              .join('')}
          </div>

          <div class="medals-my-sticky">
            <div class="medal-row" style="background:transparent;border:none;padding:0">
              <span class="fw-800 text-gold">شما</span>
              <div class="flex items-center gap-2" style="min-width:0">
                ${window.HokmArt.renderAvatar(st.equipped.avatar, st.equipped.frame, 'avatar-xs')}
                <span class="fw-800 text-gold" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${st.user.name}</span>
              </div>
              <span class="medal-cell text-gold">${window.HokmI18n.toDigits(myMedals.gold || 0)}</span>
              <span class="medal-cell" style="color:#e2e8f0">${window.HokmI18n.toDigits(myMedals.silver || 0)}</span>
              <span class="medal-cell" style="color:#fdba74">${window.HokmI18n.toDigits(myMedals.bronze || 0)}</span>
            </div>
          </div>`;
      }

      const bodyHtml = `
        <div class="tabs-bar">
          <button class="tab-btn ${tourneyTab === 'active' ? 'active' : ''}" data-tr-tab="active">فعال</button>
          <button class="tab-btn ${tourneyTab === 'registered' ? 'active' : ''}" data-tr-tab="registered">جام‌های من</button>
          <button class="tab-btn ${tourneyTab === 'champions' ? 'active' : ''}" data-tr-tab="champions">قهرمانان</button>
          <button class="tab-btn ${tourneyTab === 'medals' ? 'active' : ''}" data-tr-tab="medals">مدال‌ها</button>
        </div>
        ${content}`;

      const headerRight = `
        <button class="mkt-bal-pill tickets" id="btn-tr-buy-tickets">
          ${window.HokmArt.icon('ticket')}
          <span>${window.HokmI18n.toDigits(st.wallet.tickets || 0)} +</span>
        </button>`;

      window.HokmUI.openSubpage(
        window.HokmI18n.t('tournaments') || 'تورنمنت‌ها',
        bodyHtml,
        (bodyEl, layerEl) => {
          const buyTkBtn = layerEl.querySelector('#btn-tr-buy-tickets');
          if (buyTkBtn) {
            buyTkBtn.onclick = () => {
              window.HokmAudio.playSfx('click');
              window.HokmMarket.open('tickets');
            };
          }

          bodyEl.querySelectorAll('[data-tr-tab]').forEach((b) => {
            b.onclick = () => {
              window.HokmAudio.playSfx('click');
              tourneyTab = b.getAttribute('data-tr-tab');
              renderTourney();
            };
          });

          bodyEl.querySelectorAll('[data-reg-tr]').forEach((b) => {
            b.onclick = () => {
              const id = b.getAttribute('data-reg-tr');
              const res = window.HokmState.registerTournament(id);
              if (res && res.ok) {
                window.HokmAudio.playSfx('hokm');
                window.HokmUI.showToast(res.msg || 'ثبت‌نام انجام شد! وارد نمودار جام شوید 🏆', 'gold');
                const tr = allTourneys.find((x) => x.id === id);
                if (tr) {
                  openTournamentBracket(tr);
                } else {
                  renderTourney();
                }
              } else {
                window.HokmAudio.playSfx('click');
                window.HokmUI.showToast((res && res.msg) || 'بلیط یا سطح کافی نیست!', 'error');
              }
            };
          });

          bodyEl.querySelectorAll('[data-open-bracket]').forEach((b) => {
            b.onclick = () => {
              window.HokmAudio.playSfx('click');
              const id = b.getAttribute('data-open-bracket');
              const tr = allTourneys.find((x) => x.id === id);
              if (tr) openTournamentBracket(tr);
            };
          });
        },
        headerRight
      );
    }

    renderTourney();
  }

  /* ==========================================================
     PROFILE TAB (WITH LIVE EARNED MEDALS SHOWCASE)
  ========================================================== */
  function renderProfile(container) {
    if (!container) return;
    const st = window.HokmState.get();
    const rank = window.HokmI18n.getRankInfo(st.user.level);
    const nextXp = window.HokmI18n.xpForLevel(st.user.level);
    const xpPct = Math.min(100, Math.round((st.user.xp / nextXp) * 100));
    const vipActive = window.HokmState.isVip();
    const winRate =
      st.stats.matchesPlayed > 0
        ? Math.round((st.stats.wins / st.stats.matchesPlayed) * 100)
        : 0;
    const medals = st.medals || { gold: 0, silver: 0, bronze: 0 };

    container.innerHTML = `
      <div class="profile-hero">
        ${window.HokmArt.renderAvatar(st.equipped.avatar, st.equipped.frame, 'avatar-xl', {
          online: st.settings.privacy.showOnline,
          level: st.user.level
        })}
        <h2 class="profile-name">${st.user.name}</h2>
        <div class="flex items-center gap-2">
          <span class="tag-pill gold">${rank.badge} ${rank.title}</span>
          ${vipActive ? `<span class="tag-pill green">👑 VIP فعال</span>` : ''}
          ${st.user.isGuest ? `<span class="tag-pill">حساب مهمان</span>` : `<span class="tag-pill green">تاییدشده ✓</span>`}
        </div>

        <div class="flex gap-2 mt-3" style="width:100%">
          <button class="btn btn-outline-gold btn-sm" style="flex:1" id="btn-prof-edit-name">✏️ ویرایش نام</button>
          <button class="btn btn-emerald btn-sm" style="flex:1" id="btn-prof-my-items">🎒 آیتم‌های من</button>
        </div>

        <div class="profile-xp-wrap">
          <div class="flex items-center justify-between fs-11 mb-1">
            <span class="fw-800 text-gold">سطح ${window.HokmI18n.toDigits(st.user.level)}</span>
            <span class="text-muted">${window.HokmI18n.formatNumber(st.user.xp)} / ${window.HokmI18n.formatNumber(nextXp)} XP</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${xpPct}%"></div></div>
        </div>
      </div>

      <div class="profile-vip-banner" id="btn-prof-vip">
        <div>
          <div class="fw-800 fs-14 text-gold">👑 ${vipActive ? 'اشتراک VIP فعال است (' + window.HokmI18n.toDigits(window.HokmState.getVipDaysLeft()) + ' روز)' : 'عضویت ویژه (VIP) حکم مستر'}</div>
          <div class="fs-11 text-secondary mt-1">+۲۵٪ سکه و XP بیشتر، آهنگ دلخواه و آیتم‌های اختصاصی</div>
        </div>
        <span class="btn btn-gold btn-xs">${vipActive ? 'تمدید' : 'مشاهده'}</span>
      </div>

      <div class="card-gold mb-3">
        <div class="flex items-center justify-between mb-2">
          <span class="fw-800 fs-13 text-gold">🏅 ویترین مدال‌های تورنمنت</span>
          <button class="section-link" id="btn-prof-go-tourney">تورنمنت‌ها ❮</button>
        </div>
        <div class="tourney-meta-grid">
          <div class="tourney-meta-box">
            <span style="font-size:20px">🥇</span>
            <span class="tourney-meta-label">طلا</span>
            <span class="tourney-meta-val text-gold">${window.HokmI18n.toDigits(medals.gold || 0)}</span>
          </div>
          <div class="tourney-meta-box">
            <span style="font-size:20px">🥈</span>
            <span class="tourney-meta-label">نقره</span>
            <span class="tourney-meta-val">${window.HokmI18n.toDigits(medals.silver || 0)}</span>
          </div>
          <div class="tourney-meta-box">
            <span style="font-size:20px">🥉</span>
            <span class="tourney-meta-label">برنز</span>
            <span class="tourney-meta-val" style="color:#fdba74">${window.HokmI18n.toDigits(medals.bronze || 0)}</span>
          </div>
        </div>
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
          <span class="stat-value">${window.HokmI18n.formatNumber(st.stats.matchesPlayed)}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">نرخ پیروزی</span>
          <span class="stat-value">${window.HokmI18n.toDigits(winRate)}%</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">دوستان</span>
          <span class="stat-value">${window.HokmI18n.toDigits((st.friends && st.friends.list ? st.friends.list.length : 0))}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">پسندیده 👍</span>
          <span class="stat-value text-emerald">${window.HokmI18n.formatNumber(st.stats.likes || 0)}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">نپسندیده 👎</span>
          <span class="stat-value text-danger">${window.HokmI18n.formatNumber(st.stats.dislikes || 0)}</span>
        </div>
      </div>

      <div class="card mb-3">
        <div class="fw-800 fs-14 text-gold mb-1">🎁 دعوت از دیگران</div>
        <p class="fs-11 text-secondary" style="margin:0">کد دعوت اختصاصی خود را برای دوستانتان بفرستید و برای هر دعوت موفق ۱,۰۰۰ سکه هدیه بگیرید.</p>
        <div class="invite-code-box">
          <span class="invite-code-text">${st.user.inviteCode || 'HKM-5455'}</span>
          <div class="flex gap-1">
            <button class="btn btn-outline-gold btn-xs" id="btn-prof-copy-code">کپی کد</button>
            <button class="btn btn-gold btn-xs" id="btn-prof-claim-invite">دریافت هدیه</button>
          </div>
        </div>
      </div>`;

    container.querySelector('#btn-prof-edit-name').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmUI.openEditNameModal();
    };
    container.querySelector('#btn-prof-my-items').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmUI.openMyItemsModal();
    };
    container.querySelector('#btn-prof-vip').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMarket.open('vip');
    };
    container.querySelector('#btn-prof-go-tourney').onclick = () => {
      window.HokmAudio.playSfx('click');
      openTournaments();
    };
    container.querySelector('#btn-prof-copy-code').onclick = () => {
      window.HokmAudio.playSfx('click');
      const code = st.user.inviteCode || 'HKM-5455';
      if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
      window.HokmUI.showToast('کد دعوت ' + code + ' کپی شد!', 'success');
    };
    container.querySelector('#btn-prof-claim-invite').onclick = () => {
      window.HokmState.addCoins(1000);
      window.HokmAudio.playSfx('coin');
      window.HokmUI.showToast('+۱,۰۰۰ سکه هدیه دعوت از دوستان واریز شد! 🎁', 'gold');
    };
  }

  return {
    openSpectate,
    renderLeaderboard,
    openTournaments,
    openTournamentBracket,
    renderProfile
  };
})();
