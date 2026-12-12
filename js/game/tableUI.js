window.HokmTableUI = (function () {
  let mmInterval = null;
  let mmTimeouts = [];
  let pingInterval = null;
  let currentPing = 32;
  let menuOpen = false;
  let chatDrawerOpen = false;
  let chatDrawerTab = 'phrases';
  let selectedCardId = null;
  let dragState = null;
  let activeBubbles = {};
  let lastLaunchConfig = null;

  /* Part 6B & Part 8: Post-match social + Multi-stage Tournament Bracket hook */
  let matchStartSkill = null;
  let postMatchReactions = {};
  let postMatchFriends = {};
  let partnerLikedBack = false;
  let activeTournamentMeta = null;
  let lastFxTrickCount = 0;
  let lastFxKotKey = null;

  const TIMER_RING_R = 26;
  const TIMER_RING_C = 2 * Math.PI * TIMER_RING_R;

  function clearMatchmakingTimers() {
    if (mmInterval) {
      clearInterval(mmInterval);
      mmInterval = null;
    }
    mmTimeouts.forEach((t) => clearTimeout(t));
    mmTimeouts = [];
  }

  function startPingLoop() {
    stopPingLoop();
    currentPing = 26 + Math.floor(Math.random() * 21);
    pingInterval = setInterval(() => {
      const delta = Math.floor(Math.random() * 9) - 4;
      currentPing = Math.max(25, Math.min(49, currentPing + delta));
      const el = document.getElementById('table-ping-val');
      if (el) el.textContent = currentPing + 'ms';
    }, 2400);
  }

  function stopPingLoop() {
    if (pingInterval) {
      clearInterval(pingInterval);
      pingInterval = null;
    }
  }

  function updateTurnTimerDom(left, max) {
    const circle = document.getElementById('human-turn-arc');
    const secBadge = document.getElementById('human-turn-sec');
    const wrap = document.getElementById('human-turn-timer-wrap');
    if (!circle || !secBadge) return;

    const safeMax = Math.max(1, max || 15);
    const ratio = Math.max(0, Math.min(1, left / safeMax));
    const offset = (TIMER_RING_C * (1 - ratio)).toFixed(2);
    circle.style.strokeDashoffset = offset;
    secBadge.textContent = window.HokmI18n.toDigits(left);

    const stateClass = left <= 5 ? 'urgent' : left <= 9 ? 'warn' : 'ok';
    circle.setAttribute('data-level', stateClass);
    secBadge.setAttribute('data-level', stateClass);
    if (wrap) wrap.setAttribute('data-level', stateClass);
  }

  function isAlreadyFriend(player) {
    if (!player) return false;
    const st = window.HokmState.get();
    const list = (st.friends && st.friends.list) || [];
    return list.some((f) => f.id === player.id || f.name === player.name);
  }

  function addPostMatchFriend(player) {
    if (!player) return { ok: false, msg: 'بازیکن نامعتبر است.' };
    if (isAlreadyFriend(player)) return { ok: false, msg: 'قبلاً در لیست دوستان شماست.' };

    if (typeof window.HokmState.addFriend === 'function') {
      return window.HokmState.addFriend(player);
    }
    if (typeof window.HokmState.sendFriendRequest === 'function') {
      return window.HokmState.sendFriendRequest(player);
    }

    const st = window.HokmState.get();
    if (st.friends && Array.isArray(st.friends.list)) {
      st.friends.list.unshift({
        id: player.id || 'fr_' + Date.now(),
        name: player.name,
        level: player.level || 5,
        avatar: player.avatar || 'av_classic',
        frame: player.frame || 'fr_none',
        skill: player.skill || 1450,
        online: true
      });
      if (typeof window.HokmState.save === 'function') {
        window.HokmState.save();
      } else if (typeof window.HokmState.incrementStat === 'function') {
        window.HokmState.incrementStat('friendsAdded', 0);
      }
      return { ok: true, msg: player.name + ' به لیست دوستان شما اضافه شد! 🤝' };
    }

    return { ok: true, msg: 'درخواست دوستی برای ' + player.name + ' ارسال شد!' };
  }

  /* ==========================================================
     AAA CINEMATIC MATCHMAKING SCREEN (PART 3 + PART 8 TOURNEY STAGE)
  ========================================================== */
  function startMatchmaking(config) {
    const st = window.HokmState.get();
    const tier = config.tier || window.HokmCatalog.QUICK_PLAY_TIERS[0];
    const entryCost = config.entryCoins !== undefined ? config.entryCoins : tier.entryCoins;

    if (!config.isSpectate && !config.isTournament && !config.isPrivate && st.wallet.coins < entryCost) {
      window.HokmUI.showToast('موجودی سکه برای ورود به این سطح کافی نیست!', 'error');
      return;
    }

    lastLaunchConfig = Object.assign({}, config, { tier, entryCoins: entryCost });
    activeTournamentMeta = config.tournamentMeta || null;
    clearMatchmakingTimers();

    const bots = config.customBots || window.HokmWorld.pickMatchBots(3);
    const mePlayer = {
      id: 'me',
      name: st.user.name,
      level: st.user.level,
      avatar: st.equipped.avatar,
      frame: st.equipped.frame,
      skill: st.stats.skill,
      isMe: true
    };
    const players = [mePlayer, bots[0], bots[1], bots[2]];
    const foundFlags = [true, false, false, false];
    let elapsedSec = 0;
    let matchLocked = false;

    const mmLayer = document.getElementById('matchmaking-layer');
    mmLayer.classList.remove('hidden');
    mmLayer.setAttribute('aria-hidden', 'false');

    function getStatusHint(foundCount) {
      if (activeTournamentMeta) {
        if (foundCount < 4) {
          return 'آماده‌سازی میز ' + activeTournamentMeta.stageLabel + ' در ' + activeTournamentMeta.tourneyName + '...';
        }
        return 'حریفان مرحله ' + activeTournamentMeta.stageLabel + ' آماده شدند! ورود به میز...';
      }
      if (foundCount === 1) {
        return 'هم‌سطح‌یابی هوشمند بر اساس مهارت ' + window.HokmI18n.formatNumber(st.stats.skill) + '...';
      }
      if (foundCount === 2) {
        return 'حریف اول وارد میز شد • در حال یافتن یار هماهنگ...';
      }
      if (foundCount === 3) {
        return 'یار شما پیدا شد! در حال تکمیل آخرین جایگاه میز...';
      }
      return 'میز تکمیل شد! در حال آماده‌سازی کارت‌ها و ورود به بازی...';
    }

    function renderSeatNode(seatIdx, posClass, teamClass, roleLabel) {
      const p = players[seatIdx];
      const found = foundFlags[seatIdx];
      if (!found) {
        return `
          <div class="mm-seat-node ${posClass} ${teamClass} searching">
            <div class="mm-seat-orb">
              <span class="mm-orb-q">؟</span>
            </div>
            <div class="mm-seat-label-box">
              <span class="mm-seat-name">در حال جست‌وجو</span>
              <span class="mm-seat-role">${roleLabel}</span>
            </div>
          </div>`;
      }

      return `
        <div class="mm-seat-node ${posClass} ${teamClass} found">
          <div class="mm-seat-orb found-orb">
            ${window.HokmArt.renderAvatar(p.avatar, p.frame, 'avatar-md', { level: p.level, online: true })}
          </div>
          <div class="mm-seat-label-box">
            <span class="mm-seat-name">${p.name}</span>
            <span class="mm-seat-role">${roleLabel}</span>
          </div>
        </div>`;
    }

    function renderMM() {
      const tierLabel =
        (activeTournamentMeta && activeTournamentMeta.tourneyName + ' • ' + activeTournamentMeta.stageLabel) ||
        config.customTitle ||
        (window.HokmI18n.getLang() === 'fa' ? tier.nameFa : tier.nameEn);
      const foundCount = foundFlags.filter(Boolean).length;
      const crestIcon = config.isTournament
        ? window.HokmArt.icon('mode_trophy')
        : config.isPrivate
        ? window.HokmArt.icon('mode_key')
        : window.HokmArt.icon('tier_' + tier.id);

      mmLayer.innerHTML = `
        <div class="matchmaking-screen ${matchLocked ? 'mm-locked' : ''}">
          <div class="mm-top-block">
            <div class="mm-tier-crest-pill">
              <span class="mm-crest-svg">${crestIcon}</span>
              <div class="mm-crest-text">
                <span class="mm-crest-title">${tierLabel}</span>
                <span class="mm-crest-sub">
                  ${window.HokmI18n.toDigits(config.targetHands || tier.hands)} ${window.HokmI18n.t('hands')}
                  ${
                    config.isTournament
                      ? ' • مسابقه حذفی جام'
                      : entryCost > 0
                      ? ' • ورودی ' + window.HokmI18n.formatNumber(entryCost) + ' سکه'
                      : ' • میز دوستانه'
                  }
                </span>
              </div>
            </div>
            <h2 class="mm-title">${matchLocked ? 'میز آماده شد!' : window.HokmI18n.t('findingTable')}</h2>
            <div class="mm-timer-pill">
              <span class="live-dot pulse-dot"></span>
              <span class="mm-timer" id="mm-timer-val">${window.HokmI18n.formatClock(elapsedSec)}</span>
            </div>
          </div>

          <div class="mm-radar-stage">
            <div class="mm-radar-ring r1"></div>
            <div class="mm-radar-ring r2"></div>
            <div class="mm-radar-ring r3"></div>
            <div class="mm-radar-sweep"></div>

            <div class="mm-center-hub">
              <div class="mm-hub-suits">♠ ♥ ♣ ♦</div>
              <div class="mm-hub-count">${window.HokmI18n.toDigits(foundCount)}/۴</div>
            </div>

            ${renderSeatNode(2, 'pos-top', 'team-us', 'یار شما • تیم ما')}
            ${renderSeatNode(3, 'pos-left', 'team-them', 'حریف چپ')}
            ${renderSeatNode(1, 'pos-right', 'team-them', 'حریف راست')}
            ${renderSeatNode(0, 'pos-bottom', 'team-us', 'شما • تیم ما')}
          </div>

          <div class="mm-bottom-block">
            <div class="mm-status-card">
              <div class="mm-progress-bar">
                <div class="mm-progress-fill" style="width:${foundCount * 25}%"></div>
              </div>
              <p class="mm-status-hint">${getStatusHint(foundCount)}</p>
            </div>
            <button class="btn btn-danger btn-block mm-cancel-btn" id="btn-cancel-mm" ${matchLocked ? 'disabled' : ''}>
              ${matchLocked ? 'در حال ورود به میز...' : window.HokmI18n.t('cancelSearch')}
            </button>
          </div>
        </div>`;

      const cancelBtn = document.getElementById('btn-cancel-mm');
      if (cancelBtn) {
        cancelBtn.onclick = () => {
          if (matchLocked) return;
          window.HokmAudio.playSfx('click');
          cancelMatchmaking();
        };
      }
    }

    renderMM();
    mmInterval = setInterval(() => {
      elapsedSec += 1;
      const tEl = document.getElementById('mm-timer-val');
      if (tEl) tEl.textContent = window.HokmI18n.formatClock(elapsedSec);
    }, 1000);

    const fillOrder = [1, 2, 3];
    fillOrder.forEach((slotIdx, i) => {
      const t = setTimeout(() => {
        foundFlags[slotIdx] = true;
        if (i === fillOrder.length - 1) {
          matchLocked = true;
          window.HokmAudio.playSfx('hokm');
        } else {
          window.HokmAudio.playSfx('notify');
        }
        renderMM();
      }, 750 + i * 740);
      mmTimeouts.push(t);
    });

    const launchTimer = setTimeout(() => {
      clearMatchmakingTimers();
      mmLayer.classList.add('hidden');
      mmLayer.setAttribute('aria-hidden', 'true');

      if (!config.isSpectate && !config.isTournament && !config.isPrivate && entryCost > 0) {
        window.HokmState.spendCoins(entryCost);
      }

      openTable({
        isSpectate: false,
        isTournament: Boolean(config.isTournament),
        isPrivate: Boolean(config.isPrivate),
        tournamentName: config.tournamentName || (activeTournamentMeta && activeTournamentMeta.tourneyName) || null,
        tournamentMeta: activeTournamentMeta,
        tier,
        targetHands: config.targetHands || tier.hands,
        customWinCoins: config.customWinCoins !== undefined ? config.customWinCoins : null,
        players
      });
    }, 3200);
    mmTimeouts.push(launchTimer);
  }

  function cancelMatchmaking() {
    clearMatchmakingTimers();
    activeTournamentMeta = null;
    const mmLayer = document.getElementById('matchmaking-layer');
    mmLayer.classList.add('hidden');
    mmLayer.setAttribute('aria-hidden', 'true');
  }

  /* ==========================================================
     LIVE SPECTATE LAUNCHER
  ========================================================== */
  function startSpectate(liveTable) {
    lastLaunchConfig = null;
    activeTournamentMeta = null;
    const tierObj =
      window.HokmCatalog.QUICK_PLAY_TIERS.find((t) => t.id === liveTable.tier) ||
      window.HokmCatalog.QUICK_PLAY_TIERS[0];

    openTable({
      isSpectate: true,
      tier: tierObj,
      targetHands: liveTable.targetHands || 3,
      initialUs: liveTable.scoreUs || 0,
      initialThem: liveTable.scoreThem || 0,
      tournamentName: liveTable.cupName || null,
      players: liveTable.players
    });
  }

  /* ==========================================================
     AAA GAMEPLAY TABLE SCREEN (PARTS 4, 5, 6 & 8)
  ========================================================== */
  function openTable(matchConfig) {
    menuOpen = false;
    chatDrawerOpen = false;
    selectedCardId = null;
    activeBubbles = {};
    postMatchReactions = {};
    postMatchFriends = {};
    partnerLikedBack = false;
    activeTournamentMeta = matchConfig.tournamentMeta || activeTournamentMeta || null;

    const st = window.HokmState.get();
    matchStartSkill = st && st.stats ? st.stats.skill : 1500;

    const tableLayer = document.getElementById('table-layer');
    tableLayer.classList.remove('hidden');
    tableLayer.setAttribute('aria-hidden', 'false');

    startPingLoop();

    window.HokmEngine.startMatch(matchConfig, {
      onUpdate: (m) => renderTable(m),
      onEvent: (type, payload) => {
        if (type === 'timer_tick' && payload) {
          updateTurnTimerDom(payload.left, payload.max);
        } else if (type === 'bot_chat' && payload) {
          showSeatBubble(payload.seat, payload.text, false);
        } else if (type === 'reshuffle') {
          window.HokmUI.showToast('کارت‌ها با موفقیت بازچینش شدند 🔀', 'gold');
        } else if (type === 'auto_timeout') {
          window.HokmUI.showToast('زمان نوبت تمام شد • حرکت خودکار انجام شد ⏱️', 'info');
        }
      }
    });
  }

  function closeTable() {
    stopPingLoop();
    window.HokmEngine.stopMatch();
    menuOpen = false;
    chatDrawerOpen = false;
    selectedCardId = null;
    activeBubbles = {};
    postMatchReactions = {};
    postMatchFriends = {};
    partnerLikedBack = false;
    activeTournamentMeta = null;

    const tableLayer = document.getElementById('table-layer');
    tableLayer.classList.add('hidden');
    tableLayer.setAttribute('aria-hidden', 'true');
    tableLayer.innerHTML = '';

    if (window.HokmApp) window.HokmApp.refreshAll();
  }

  function showSeatBubble(seat, content, isSticker) {
    if (activeBubbles[seat] && activeBubbles[seat].timer) {
      clearTimeout(activeBubbles[seat].timer);
    }
    if (window.HokmAudio) window.HokmAudio.playSfx('chat');
    activeBubbles[seat] = {
      content,
      isSticker: Boolean(isSticker),
      timer: setTimeout(() => {
        delete activeBubbles[seat];
        const m = window.HokmEngine.getState();
        if (m) renderTable(m);
      }, 2800)
    };
    const m = window.HokmEngine.getState();
    if (m) renderTable(m);
  }

  function renderOpponentFan(count, cardBackId, orientation) {
    const shown = Math.min(count, 10);
    if (shown <= 0) return '';
    const backSvg = window.HokmArt.renderCardBack(cardBackId);
    let html = '';
    for (let i = 0; i < shown; i++) {
      const ratio = shown === 1 ? 0 : i / (shown - 1) - 0.5;
      if (orientation === 'top') {
        const tx = Math.round(ratio * 74);
        const rot = Math.round(ratio * 22);
        html += `<div class="mini-card-back" style="transform:translateX(${tx}px) rotate(${rot}deg);z-index:${i + 1}">${backSvg}</div>`;
      } else {
        const ty = Math.round(ratio * 48);
        const rot = orientation === 'left' ? 90 + Math.round(ratio * 12) : -90 - Math.round(ratio * 12);
        html += `<div class="mini-card-back" style="transform:translateY(${ty}px) rotate(${rot}deg);z-index:${i + 1}">${backSvg}</div>`;
      }
    }
    return html;
  }

  function renderTrickPile(count, cardBackId) {
    const stacks = Math.min(count, 7);
    if (stacks <= 0) return '';
    const backSvg = window.HokmArt.renderCardBack(cardBackId);
    let html = '';
    for (let i = 0; i < stacks; i++) {
      html += `<div class="trick-stack-card">${backSvg}</div>`;
    }
    return html;
  }

  function renderHumanTurnSvg(match) {
    const isHumanActive =
      !match.isSpectate &&
      ((match.phase === 'playing' && match.turnSeat === 0) ||
        (match.phase === 'choosing_trump' && match.hakemSeat === 0));
    if (!isHumanActive || match.turnTimeLeft <= 0) return '';

    const left = match.turnTimeLeft;
    const max = Math.max(1, match.turnTimeMax || 15);
    const ratio = Math.max(0, Math.min(1, left / max));
    const offset = (TIMER_RING_C * (1 - ratio)).toFixed(2);
    const levelClass = left <= 5 ? 'urgent' : left <= 9 ? 'warn' : 'ok';

    return `
      <div class="turn-timer-overlay" id="human-turn-timer-wrap" data-level="${levelClass}">
        <svg class="turn-timer-svg" viewBox="0 0 58 58" aria-hidden="true">
          <circle class="turn-timer-track" cx="29" cy="29" r="${TIMER_RING_R}"/>
          <circle
            class="turn-timer-arc"
            id="human-turn-arc"
            data-level="${levelClass}"
            cx="29"
            cy="29"
            r="${TIMER_RING_R}"
            stroke-dasharray="${TIMER_RING_C.toFixed(2)}"
            stroke-dashoffset="${offset}"
          />
        </svg>
        <span class="turn-timer-sec" id="human-turn-sec" data-level="${levelClass}">${window.HokmI18n.toDigits(left)}</span>
      </div>`;
  }

  function renderSeat(match, seatIdx, posClass, cardBackId) {
    const p = match.players[seatIdx];
    const isTurn =
      (match.phase === 'playing' && match.turnSeat === seatIdx) ||
      (match.phase === 'choosing_trump' && match.hakemSeat === seatIdx);
    const isHakem = match.hakemSeat === seatIdx && match.phase !== 'finding_hakem';
    const bubble = activeBubbles[seatIdx];
    const bubbleHtml = bubble
      ? `<div class="seat-chat-bubble ${bubble.isSticker ? 'sticker-bubble' : ''}">${bubble.content}</div>`
      : '';

    const avatarHtml = window.HokmArt.renderAvatar(p.avatar, p.frame, 'avatar-sm', {
      online: true,
      level: p.level
    });

    const trickCount = match.seatTricks[seatIdx] || 0;

    if (posClass === 'seat-bottom') {
      return `
        <div class="seat seat-bottom ${isTurn ? 'active-turn' : ''}">
          ${bubbleHtml}
          <div class="bottom-player-dock">
            <div class="seat-profile bottom-avatar-holder">
              ${isHakem ? `<span class="seat-hakem-crown bottom-crown">👑</span>` : ''}
              <div class="seat-avatar-ring bottom-ring">
                ${renderHumanTurnSvg(match)}
                ${avatarHtml}
              </div>
            </div>
            <div class="bottom-player-meta">
              <div class="bottom-name-row">
                <span class="bottom-player-name">${p.name}</span>
                ${isHakem ? `<span class="hakem-mini-tag">حاکم</span>` : ''}
              </div>
              <div class="bottom-sub-row">
                <span class="bottom-rank-label">${window.HokmI18n.getRankInfo(p.level).title}</span>
                <span class="bottom-trick-pill">تریک: ${window.HokmI18n.toDigits(trickCount)}</span>
              </div>
            </div>
          </div>
        </div>`;
    }

    const fanOrientation = posClass === 'seat-top' ? 'top' : posClass === 'seat-left' ? 'left' : 'right';
    const fanClass = posClass === 'seat-top' ? 'opp-fan opp-fan-top' : 'opp-fan opp-fan-side';

    return `
      <div class="seat ${posClass} ${isTurn ? 'active-turn' : ''}">
        ${bubbleHtml}
        <div class="seat-profile">
          ${isHakem ? `<span class="seat-hakem-crown">👑</span>` : ''}
          <div class="seat-avatar-ring">
            ${avatarHtml}
            <span class="seat-trick-badge" title="تریک‌های برده">${window.HokmI18n.toDigits(trickCount)}</span>
          </div>
          <div class="seat-name-pill">${p.name}</div>
        </div>
        <div class="${fanClass}">
          ${renderOpponentFan(match.hands[seatIdx].length, cardBackId, fanOrientation)}
        </div>
      </div>`;
  }

  function renderHumanHand(match, cardFaceId) {
    const hand = match.hands[0] || [];
    if (hand.length === 0) return '';

    const isMyTurn = !match.isSpectate && match.phase === 'playing' && match.turnSeat === 0;
    const legalIds = new Set(
      isMyTurn ? window.HokmEngine.getLegalCardsForSeat(0).map((c) => c.id) : hand.map((c) => c.id)
    );

    const total = hand.length;
    const maxSpread = Math.min(302, Math.max(106, (total - 1) * 24.8));
    const maxAngle = Math.min(15, (total - 1) * 1.35);

    return hand
      .map((card, idx) => {
        const ratio = total === 1 ? 0 : idx / (total - 1) - 0.5;
        const tx = Math.round(ratio * maxSpread) - 33;
        const angle = (ratio * maxAngle * 2).toFixed(1);
        const arcDrop = Math.round(Math.pow(Math.abs(ratio) * 2, 2) * 6);
        const isSelected = selectedCardId === card.id;
        const liftY = isSelected ? -26 : 0;
        const isPlayable = !isMyTurn || legalIds.has(card.id);
        const stateClass = isMyTurn ? (isPlayable ? 'playable' : 'unplayable') : '';

        return `
          <div
            class="hand-card-wrap ${stateClass} ${isSelected ? 'selected' : ''}"
            data-card-id="${card.id}"
            data-playable="${isPlayable ? '1' : '0'}"
            style="transform:translate(${tx}px, ${arcDrop + liftY}px) rotate(${angle}deg);z-index:${idx + 5}"
          >
            ${window.HokmArt.renderPlayingCard(card, cardFaceId, match.trumpSuit === card.suit)}
          </div>`;
      })
      .join('');
  }

  function renderTrumpPicker() {
    const counts = window.HokmEngine.getFirstFiveSuitCounts();
    const suits = [
      { id: 'spades', sym: '♠', name: 'پیک', red: false },
      { id: 'hearts', sym: '♥', name: 'دل', red: true },
      { id: 'clubs', sym: '♣', name: 'خاج', red: false },
      { id: 'diamonds', sym: '♦', name: 'خشت', red: true }
    ];
    return `
      <div class="trump-select-panel">
        <div class="trump-panel-crown">👑</div>
        <h3>شما حاکم هستید!</h3>
        <p>خال حکم را بر اساس ۵ کارت اول خود انتخاب کنید:</p>
        <div class="trump-suits-grid">
          ${suits
            .map((s) => {
              const cnt = counts[s.id] || 0;
              return `
                <button class="trump-suit-btn ${cnt >= 2 ? 'recommended' : ''}" data-pick-trump="${s.id}">
                  <span class="trump-suit-symbol ${s.red ? 'red' : ''}">${s.sym}</span>
                  <div class="trump-suit-meta">
                    <span class="trump-suit-name">${s.name}</span>
                    <span class="trump-suit-cnt">${window.HokmI18n.toDigits(cnt)} کارت</span>
                  </div>
                </button>`;
            })
            .join('')}
        </div>
      </div>`;
  }

  function renderCenterBanner(banner) {
    if (!banner) return '';
    if (banner.type === 'hokm') {
      const sym = window.HokmArt.SUIT_SYMBOLS[banner.suit] || '♠';
      const isRed = banner.suit === 'hearts' || banner.suit === 'diamonds';
      return `
        <div class="center-event-banner hokm-banner">
          <div class="banner-suit-orb ${isRed ? 'red' : 'black'}">${sym}</div>
          <div class="banner-title">${banner.title}</div>
          <div class="banner-sub">${banner.sub}</div>
        </div>`;
    }
    return `
      <div class="center-event-banner hand-banner ${banner.won ? 'won' : 'lost'} ${banner.isKot ? 'is-kot' : ''}">
        <div class="banner-kicker">${banner.isKot ? '🔥 ضربه افسانه‌ای' : banner.won ? '🏆 پایان دست' : '🃏 پایان دست'}</div>
        <div class="banner-title">${banner.title}</div>
        <div class="banner-sub">${banner.sub}</div>
      </div>`;
  }

  function renderChatDrawer() {
    const st = window.HokmState.get();
    const ownedPhrases = window.HokmCatalog.PHRASES.filter((p) => st.owned.phrase.includes(p.id));
    const ownedStickers = window.HokmCatalog.STICKERS.filter((s) => st.owned.sticker.includes(s.id));

    return `
      <div class="table-chat-drawer">
        <div class="flex items-center justify-between mb-2">
          <div class="tabs-bar" style="margin:0;flex:1">
            <button class="tab-btn ${chatDrawerTab === 'phrases' ? 'active' : ''}" data-chat-tab="phrases">عبارت‌ها</button>
            <button class="tab-btn ${chatDrawerTab === 'stickers' ? 'active' : ''}" data-chat-tab="stickers">استیکرها</button>
          </div>
          <button class="modal-close" id="btn-close-chat-drawer" style="margin-inline-start:8px">×</button>
        </div>

        ${
          chatDrawerTab === 'phrases'
            ? `<div class="quick-phrases-grid">
                ${ownedPhrases
                  .map((p) => `<button class="quick-phrase-chip" data-send-phrase="${p.id}">${p.text}</button>`)
                  .join('')}
               </div>`
            : `<div class="quick-stickers-grid">
                ${ownedStickers
                  .map(
                    (s) => `
                  <button class="quick-sticker-btn" data-send-sticker="${s.id}">
                    <span style="font-size:26px">${s.emoji}</span>
                    <span>${s.name}</span>
                  </button>`
                  )
                  .join('')}
               </div>`
        }
      </div>`;
  }

  /* ==========================================================
     POST-MATCH CEREMONY OVERLAY (STANDARD + TOURNAMENT BRACKET)
  ========================================================== */
  function renderResultOverlay(match) {
    const res = match.resultSummary;
    if (!res) return '';
    const ro = res.rewardOutcome;
    const st = window.HokmState.get();
    const curSkill = st && st.stats ? st.stats.skill : 1500;
    const skillDelta = matchStartSkill !== null ? curSkill - matchStartSkill : (res.won ? 18 : -8);
    const skillSign = skillDelta >= 0 ? '+' : '−';
    const skillAbs = Math.abs(skillDelta);
    const tm = activeTournamentMeta;

    let headline = res.isSpectate
      ? res.won
        ? 'تیم پایین و بالا برنده شد!'
        : 'تیم چپ و راست برنده شد!'
      : res.won
      ? 'پیروزی باشکوه!'
      : 'این بازی را واگذار کردید';

    let tourneyBadgeHtml = '';
    if (tm && !res.isSpectate) {
      if (res.won) {
        if (tm.stageIndex === 0) {
          headline = 'صعود به نیمه‌نهایی!';
          tourneyBadgeHtml = `<div class="tag-pill gold mb-2">🏆 ${tm.tourneyName} • برد یک‌چهارم نهایی</div>`;
        } else if (tm.stageIndex === 1) {
          headline = 'صعود به فینال جام!';
          tourneyBadgeHtml = `<div class="tag-pill gold mb-2">🔥 ${tm.tourneyName} • فینالیست شدید!</div>`;
        } else {
          headline = 'قهرمان جام شدید! 🥇';
          tourneyBadgeHtml = `<div class="tag-pill gold mb-2">👑 ${tm.tourneyName} • مدال طلا و جایزه اول</div>`;
        }
      } else {
        if (tm.stageIndex === 2) {
          headline = 'نایب‌قهرمان جام! 🥈';
          tourneyBadgeHtml = `<div class="tag-pill blue mb-2">🥈 ${tm.tourneyName} • مدال نقره فینال</div>`;
        } else if (tm.stageIndex === 1) {
          headline = 'پایان در نیمه‌نهایی! 🥉';
          tourneyBadgeHtml = `<div class="tag-pill gold mb-2">🥉 ${tm.tourneyName} • مدال برنز جام</div>`;
        } else {
          headline = 'حذف در یک‌چهارم نهایی';
          tourneyBadgeHtml = `<div class="tag-pill red mb-2">${tm.tourneyName} • یک‌چهارم نهایی</div>`;
        }
      }
    }

    const otherSeats = [
      { seat: 2, role: 'یار شما', roleClass: 'partner' },
      { seat: 1, role: 'حریف راست', roleClass: 'enemy' },
      { seat: 3, role: 'حریف چپ', roleClass: 'enemy' }
    ];

    const playersListHtml = !res.isSpectate
      ? `
        <div class="result-social-section">
          <div class="result-social-head">
            <span>هم‌میزی‌های این بازی</span>
            <span class="fs-11 text-muted">امتیاز اخلاق و دوستی</span>
          </div>
          <div class="result-players-list">
            ${otherSeats
              .map(({ seat, role, roleClass }) => {
                const p = match.players[seat];
                if (!p) return '';
                const react = postMatchReactions[seat] || null;
                const alreadyFriend = isAlreadyFriend(p) || Boolean(postMatchFriends[seat]);

                return `
                  <div class="result-player-row ${roleClass}">
                    <div class="result-player-lead">
                      ${window.HokmArt.renderAvatar(p.avatar, p.frame, 'avatar-xs', { level: p.level })}
                      <div class="result-player-info">
                        <div class="result-player-name">${p.name}</div>
                        <span class="result-role-pill ${roleClass}">${role}</span>
                      </div>
                    </div>
                    <div class="result-player-actions">
                      <button
                        class="result-react-btn like ${react === 'like' ? 'active' : ''}"
                        data-pm-react="like"
                        data-pm-seat="${seat}"
                        title="پسندیدن"
                      >👍</button>
                      <button
                        class="result-react-btn dislike ${react === 'dislike' ? 'active' : ''}"
                        data-pm-react="dislike"
                        data-pm-seat="${seat}"
                        title="نپسندیدن"
                      >👎</button>
                      <button
                        class="result-friend-btn ${alreadyFriend ? 'is-friend' : ''}"
                        data-pm-friend="${seat}"
                        ${alreadyFriend ? 'disabled' : ''}
                      >${alreadyFriend ? 'دوست ✓' : '+ دوستی'}</button>
                    </div>
                  </div>`;
              })
              .join('')}
          </div>
        </div>`
      : '';

    const kotsCount = res.matchStats ? res.matchStats.kotsMade : 0;
    const tricksWon = res.matchStats ? res.matchStats.tricksWon : 0;

    return `
      <div class="table-result-overlay">
        <div class="result-card ${res.won ? 'is-victory' : 'is-defeat'}">
          <div class="result-crest-glow">
            ${res.won ? window.HokmArt.icon('mode_trophy') : `<span class="result-defeat-spade">♠</span>`}
          </div>
          ${tourneyBadgeHtml}
          <h2 class="result-title">${headline}</h2>

          <div class="result-score-pill">
            <span class="rsp-us">ما ${window.HokmI18n.toDigits(res.scoreUs)}</span>
            <span class="rsp-sep">—</span>
            <span class="rsp-them">حریف ${window.HokmI18n.toDigits(res.scoreThem)}</span>
            <span class="rsp-meta">• سقف ${window.HokmI18n.toDigits(res.targetHands)} دست</span>
          </div>

          ${
            !res.isSpectate
              ? `<div class="result-mini-highlights">
                   <span class="tag-pill blue">تریک برده: ${window.HokmI18n.toDigits(tricksWon)}</span>
                   ${kotsCount > 0 ? `<span class="tag-pill gold">🔥 کُت: ${window.HokmI18n.toDigits(kotsCount)}</span>` : ''}
                   ${ro && ro.vipBonus ? `<span class="tag-pill gold">👑 +۲۵٪ VIP</span>` : ''}
                   ${ro && ro.leveledUp ? `<span class="tag-pill green">🎉 ارتقای سطح!</span>` : ''}
                 </div>`
              : ''
          }

          ${
            !res.isSpectate && ro
              ? `
            <div class="result-rewards-grid cols-3">
              <div class="result-reward-box coins-box">
                <div class="rrb-label">سکه</div>
                <div class="rrb-val text-gold" dir="ltr">+${window.HokmI18n.formatCompact(ro.finalCoins)}</div>
                ${ro.usedDoubleCoins ? `<span class="rrb-boost">×۲</span>` : ''}
              </div>
              <div class="result-reward-box xp-box">
                <div class="rrb-label">تجربه</div>
                <div class="rrb-val text-emerald" dir="ltr">+${window.HokmI18n.formatNumber(ro.finalXp)}</div>
                ${ro.usedDoubleXp ? `<span class="rrb-boost purple">×۲</span>` : ''}
              </div>
              <div class="result-reward-box skill-box ${skillDelta >= 0 ? 'up' : 'down'}">
                <div class="rrb-label">مهارت</div>
                <div class="rrb-val ${skillDelta >= 0 ? 'text-emerald' : 'text-danger'}" dir="ltr">${skillSign}${window.HokmI18n.toDigits(skillAbs)}</div>
              </div>
            </div>`
              : ''
          }

          ${playersListHtml}

          <div class="flex gap-2 mt-3">
            ${
              tm && !res.isSpectate
                ? `<button class="btn btn-gold result-rematch-btn" style="flex:1" id="btn-tourney-continue">
                     <span>${res.won && tm.stageIndex < 2 ? 'ادامه به مرحله بعد در نمودار جام 🏆' : 'مشاهده نتیجه و مدال در نمودار جام 🏆'}</span>
                   </button>`
                : `
                  ${
                    !res.isSpectate && lastLaunchConfig
                      ? `<button class="btn btn-gold result-rematch-btn" style="flex:1.2" id="btn-rematch">
                           <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M13.2 2L4.5 13.4H11.5L10.3 22L19.5 10.6H12.5L13.2 2Z"/></svg>
                           <span>بازی مجدد</span>
                         </button>`
                      : ''
                  }
                  <button class="btn btn-ghost" style="flex:1" id="btn-back-home">بازگشت به خانه</button>`
            }
          </div>
        </div>
      </div>`;
  }

  
  function triggerTablePhaseFx(match) {
    if (!window.HokmFX || !match) return;
    const trickLen = (match.trick && match.trick.length) || 0;
    if (trickLen > lastFxTrickCount && trickLen > 0) {
      const latest = match.trick[trickLen - 1];
      if (match.phase === 'finding_hakem' && latest && latest.card && latest.card.rank === 'A') {
        window.HokmFX.burst('hokm_wave');
      } else if (
        match.phase === 'playing' &&
        trickLen > 1 &&
        latest &&
        latest.card &&
        latest.card.suit === match.trumpSuit &&
        match.trick[0].card.suit !== match.trumpSuit
      ) {
        window.HokmFX.burst('cut_impact');
        if (window.HokmAudio) window.HokmAudio.vibrate([18, 25, 22]);
      }
    }
    lastFxTrickCount = trickLen;

    if (match.banner && match.banner.isKot) {
      const kotKey = match.handNumber + '_kot';
      if (lastFxKotKey !== kotKey) {
        lastFxKotKey = kotKey;
        window.HokmFX.burst('kot_explosion');
      }
    }
  }

  function renderTable(match) {
    triggerTablePhaseFx(match);
    const tableLayer = document.getElementById('table-layer');
    if (!tableLayer || tableLayer.classList.contains('hidden')) return;

    const st = window.HokmState.get();
    const tableItem = window.HokmCatalog.findById('table', st.equipped.table) || window.HokmCatalog.TABLES[0];
    const themeClass = tableItem.themeClass || 'theme-emerald';
    const cardBackId = st.equipped.cardBack;
    const cardFaceId = st.equipped.cardFace;
    const musicOn = st.settings.music;

    const trumpSym = match.trumpSuit ? window.HokmArt.SUIT_SYMBOLS[match.trumpSuit] : '؟';
    const trumpIsRed = match.trumpSuit === 'hearts' || match.trumpSuit === 'diamonds';
    const isMyTurn = !match.isSpectate && match.phase === 'playing' && match.turnSeat === 0;
    const showTrumpPicker = !match.isSpectate && match.phase === 'choosing_trump' && match.hakemSeat === 0;
    const showReshuffle = window.HokmEngine.canReshuffle();

    const usTrickPct = Math.min(100, Math.round((match.tricksUs / 7) * 100));
    const themTrickPct = Math.min(100, Math.round((match.tricksThem / 7) * 100));

    const posClasses = ['pos-bottom', 'pos-right', 'pos-top', 'pos-left'];
    const trickCardsHtml = (match.trick || [])
      .map((entry) => {
        const winClass = match.winningTrickSeat === entry.seat ? 'winning-card' : '';
        return `
          <div class="played-card-slot ${posClasses[entry.seat]} ${winClass}">
            ${window.HokmArt.renderPlayingCard(entry.card, cardFaceId, match.trumpSuit === entry.card.suit)}
          </div>`;
      })
      .join('');

    tableLayer.innerHTML = `
      <div class="game-table-screen ${themeClass}" data-active-seat="${match.turnSeat}" data-phase="${match.phase}">
        <div class="table-outer-pattern"></div>
        <div class="table-ambient-vignette"></div>

        ${
          match.isSpectate
            ? `<div class="spectate-banner-bar">
                 <span class="live-dot pulse-dot"></span>
                 <span>تماشای زنده${match.tournamentName ? ' • ' + match.tournamentName : ''}</span>
                 <button class="btn btn-danger btn-xs" id="btn-exit-spectate">خروج</button>
               </div>`
            : activeTournamentMeta
            ? `<div class="spectate-banner-bar" style="border-color:rgba(255,217,120,0.65);color:var(--gold-pale)">
                 <span>🏆</span>
                 <span>${activeTournamentMeta.stageLabel}</span>
               </div>`
            : ''
        }

        <div class="table-hud-top">
          <div class="scoreboard-stack">
            <div class="scoreboard-card">
              <div class="scoreboard-target">
                <span class="sb-flag-dot"></span>
                <span>${window.HokmI18n.toDigits(match.targetHands)} ${window.HokmI18n.t('hands')}</span>
              </div>
              <div class="scoreboard-cols">
                <div class="score-col us">
                  <span class="score-col-label">${window.HokmI18n.t('us')}</span>
                  <div class="score-col-nums">
                    <span class="score-hands-big">${window.HokmI18n.toDigits(match.scoreUs)}</span>
                    <span class="score-tricks-small">(${window.HokmI18n.toDigits(match.tricksUs)})</span>
                  </div>
                  <div class="sb-trick-bar"><div class="sb-trick-fill us" style="width:${usTrickPct}%"></div></div>
                </div>
                <div class="scoreboard-divider"></div>
                <div class="score-col them">
                  <span class="score-col-label">${window.HokmI18n.t('them')}</span>
                  <div class="score-col-nums">
                    <span class="score-hands-big">${window.HokmI18n.toDigits(match.scoreThem)}</span>
                    <span class="score-tricks-small">(${window.HokmI18n.toDigits(match.tricksThem)})</span>
                  </div>
                  <div class="sb-trick-bar"><div class="sb-trick-fill them" style="width:${themTrickPct}%"></div></div>
                </div>
              </div>
            </div>

            <div class="trump-capsule ${match.trumpSuit ? 'revealed' : ''}">
              <span class="trump-capsule-label">${window.HokmI18n.t('hokm')}</span>
              <span class="trump-capsule-suit ${trumpIsRed ? 'suit-red' : 'suit-black'}">${trumpSym}</span>
            </div>
          </div>

          <div class="table-controls-right">
            <div class="ping-and-menu-row">
              <div class="ping-pill">
                ${window.HokmArt.icon('wifi')}
                <span id="table-ping-val">${currentPing}ms</span>
              </div>
              <button class="table-menu-btn ${menuOpen ? 'is-open' : ''}" id="btn-table-menu" aria-label="منوی میز">
                ${menuOpen ? '✕' : '≡'}
              </button>
            </div>

            ${
              menuOpen
                ? `<div class="table-menu-dropdown">
                     <button class="table-menu-item ${musicOn ? 'music-on' : 'muted'}" id="btn-menu-music" title="موسیقی">${musicOn ? '♪' : '🔇'}</button>
                     ${!match.isSpectate ? `<button class="table-menu-item" id="btn-menu-chat" title="عبارت‌ها">💬</button>` : ''}
                     <button class="table-menu-item exit" id="btn-menu-exit" title="خروج از میز">🚪</button>
                   </div>`
                : ''
            }
          </div>
        </div>

        <div class="table-arena">
          <div class="inner-table-felt">
            <span class="felt-corner tl"></span>
            <span class="felt-corner tr"></span>
            <span class="felt-corner bl"></span>
            <span class="felt-corner br"></span>

            <div class="velvet-grain-layer" aria-hidden="true">
              <svg viewBox="0 0 200 200" preserveAspectRatio="none">
                <filter id="velvetNoiseF">
                  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>
                  <feColorMatrix type="saturate" values="0"/>
                </filter>
                <rect width="100%" height="100%" filter="url(#velvetNoiseF)"/>
              </svg>
            </div>
            <div class="table-chandelier-glow" aria-hidden="true"></div>
            <div class="turn-beam-layer" aria-hidden="true"></div>
            <div class="table-spotlight"></div>
            <div class="table-watermark">${window.HokmArt.getTableWatermarkSvg()}</div>

            <div class="trick-pile trick-pile-us">${renderTrickPile(match.tricksUs, cardBackId)}</div>
            <div class="trick-pile trick-pile-them">${renderTrickPile(match.tricksThem, cardBackId)}</div>

            <div class="trick-center ${match.sweepDir ? 'sweep-' + match.sweepDir : ''}">
              ${trickCardsHtml}
            </div>

            ${renderCenterBanner(match.banner)}

            <div class="table-status-capsule ${isMyTurn ? 'your-turn' : ''}">
              ${isMyTurn && selectedCardId ? 'برای بازی دوباره لمس کنید یا به بالا بکشید ▲' : match.statusText}
            </div>
          </div>

          ${renderSeat(match, 2, 'seat-top', cardBackId)}
          ${renderSeat(match, 3, 'seat-left', cardBackId)}
          ${renderSeat(match, 1, 'seat-right', cardBackId)}
          ${renderSeat(match, 0, 'seat-bottom', cardBackId)}

          ${
            showReshuffle
              ? `<button class="reshuffle-fab" id="btn-reshuffle">🔀 بازچینش (${window.HokmI18n.toDigits(st.boosters.reshuffle)})</button>`
              : ''
          }

          <div class="player-hand-area">
            <div class="player-hand-fan" id="player-hand-fan">
              ${
                match.isSpectate
                  ? renderOpponentFan(match.hands[0].length, cardBackId, 'top')
                  : renderHumanHand(match, cardFaceId)
              }
            </div>
          </div>

          ${
            !match.isSpectate
              ? `<button class="table-chat-fab" id="btn-table-chat-fab" aria-label="گفت‌وگو">
                   <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M4 5.5A2.5 2.5 0 016.5 3h11A2.5 2.5 0 0120 5.5v8A2.5 2.5 0 0117.5 16H10l-4.5 4v-4H6.5A2.5 2.5 0 014 13.5v-8z"/></svg>
                 </button>`
              : ''
          }

          ${showTrumpPicker ? renderTrumpPicker() : ''}
          ${chatDrawerOpen && !match.isSpectate ? renderChatDrawer() : ''}
        </div>

        ${match.phase === 'match_over' ? renderResultOverlay(match) : ''}
      </div>`;

    bindTableEvents(match);
  }

  function bindTableEvents(match) {
    const menuBtn = document.getElementById('btn-table-menu');
    if (menuBtn) {
      menuBtn.onclick = () => {
        window.HokmAudio.playSfx('click');
        menuOpen = !menuOpen;
        renderTable(match);
      };
    }

    const musicBtn = document.getElementById('btn-menu-music');
    if (musicBtn) {
      musicBtn.onclick = () => {
        const on = window.HokmAudio.toggleMusic();
        window.HokmUI.showToast(on ? 'موسیقی وصل شد 🎵' : 'موسیقی قطع شد 🔇', 'info');
        renderTable(match);
      };
    }

    const menuChatBtn = document.getElementById('btn-menu-chat');
    if (menuChatBtn) {
      menuChatBtn.onclick = () => {
        menuOpen = false;
        chatDrawerOpen = true;
        renderTable(match);
      };
    }

    const exitBtn = document.getElementById('btn-menu-exit');
    if (exitBtn) {
      exitBtn.onclick = () => {
        window.HokmAudio.playSfx('click');
        if (match.isSpectate || match.phase === 'match_over') {
          closeTable();
        } else {
          window.HokmUI.openConfirmModal({
            title: 'خروج از میز بازی',
            message: activeTournamentMeta
              ? 'با خروج از میز، این مرحله تورنمنت را واگذار خواهید کرد. مطمئن هستید؟'
              : 'آیا مطمئن هستید می‌خواهید این بازی را ترک کنید؟ ورودی میز بازگردانده نمی‌شود.',
            confirmText: 'بله، خروج',
            danger: true,
            onConfirm: () => {
              const tm = activeTournamentMeta;
              closeTable();
              if (tm && typeof tm.onStageComplete === 'function') {
                tm.onStageComplete({ won: false, scoreUs: 0, scoreThem: match.targetHands || 2, forfeited: true });
              }
            }
          });
        }
      };
    }

    const exitSpectateBtn = document.getElementById('btn-exit-spectate');
    if (exitSpectateBtn) {
      exitSpectateBtn.onclick = () => closeTable();
    }

    const reshuffleBtn = document.getElementById('btn-reshuffle');
    if (reshuffleBtn) {
      reshuffleBtn.onclick = () => {
        window.HokmAudio.playSfx('hokm');
        window.HokmEngine.triggerReshuffle();
      };
    }

    document.querySelectorAll('[data-pick-trump]').forEach((btn) => {
      btn.onclick = () => {
        const suit = btn.getAttribute('data-pick-trump');
        window.HokmEngine.selectTrump(suit);
      };
    });

    const chatFab = document.getElementById('btn-table-chat-fab');
    if (chatFab) {
      chatFab.onclick = () => {
        window.HokmAudio.playSfx('click');
        chatDrawerOpen = !chatDrawerOpen;
        menuOpen = false;
        renderTable(match);
      };
    }

    const closeDrawer = document.getElementById('btn-close-chat-drawer');
    if (closeDrawer) {
      closeDrawer.onclick = () => {
        chatDrawerOpen = false;
        renderTable(match);
      };
    }

    document.querySelectorAll('[data-chat-tab]').forEach((btn) => {
      btn.onclick = () => {
        chatDrawerTab = btn.getAttribute('data-chat-tab');
        renderTable(match);
      };
    });

    document.querySelectorAll('[data-send-phrase]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-send-phrase');
        const phrase = window.HokmCatalog.PHRASES.find((p) => p.id === id);
        if (!phrase) return;
        chatDrawerOpen = false;
        window.HokmState.incrementStat('chatSent', 1);
        showSeatBubble(0, phrase.text, false);
      };
    });

    document.querySelectorAll('[data-send-sticker]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-send-sticker');
        const sticker = window.HokmCatalog.STICKERS.find((s) => s.id === id);
        if (!sticker) return;
        chatDrawerOpen = false;
        window.HokmState.incrementStat('chatSent', 1);
        showSeatBubble(0, sticker.emoji, true);
      };
    });

    document.querySelectorAll('[data-pm-react]').forEach((btn) => {
      btn.onclick = () => {
        const type = btn.getAttribute('data-pm-react');
        const seat = Number(btn.getAttribute('data-pm-seat'));
        const player = match.players[seat];
        if (!player) return;

        window.HokmAudio.playSfx(type === 'like' ? 'notify' : 'click');
        postMatchReactions[seat] = type;
        window.HokmUI.showToast(
          type === 'like'
            ? 'بازیکن «' + player.name + '» را پسندیدید 👍'
            : 'بازخورد شما برای «' + player.name + '» ثبت شد 👎',
          type === 'like' ? 'success' : 'info'
        );

        if (type === 'like' && seat === 2 && !partnerLikedBack) {
          partnerLikedBack = true;
          setTimeout(() => {
            if (window.HokmState && typeof window.HokmState.incrementStat === 'function') {
              window.HokmState.incrementStat('likes', 1);
            }
            if (window.HokmAudio) window.HokmAudio.playSfx('coin');
            window.HokmUI.showToast('یار شما «' + player.name + '» هم شما را پسندید! 👍', 'gold');
          }, 700);
        }

        renderTable(match);
      };
    });

    document.querySelectorAll('[data-pm-friend]').forEach((btn) => {
      btn.onclick = () => {
        const seat = Number(btn.getAttribute('data-pm-friend'));
        const player = match.players[seat];
        if (!player) return;

        const r = addPostMatchFriend(player);
        if (r && r.ok) {
          postMatchFriends[seat] = true;
          window.HokmAudio.playSfx('coin');
          window.HokmUI.showToast(r.msg, 'gold');
        } else if (r && r.msg) {
          window.HokmUI.showToast(r.msg, 'info');
        }
        renderTable(match);
      };
    });

    const tourneyContinueBtn = document.getElementById('btn-tourney-continue');
    if (tourneyContinueBtn) {
      tourneyContinueBtn.onclick = () => {
        window.HokmAudio.playSfx('hokm');
        const tm = activeTournamentMeta;
        const summary = match.resultSummary;
        closeTable();
        if (tm && typeof tm.onStageComplete === 'function') {
          tm.onStageComplete({
            won: Boolean(summary && summary.won),
            scoreUs: summary ? summary.scoreUs : 0,
            scoreThem: summary ? summary.scoreThem : 0
          });
        }
      };
    }

    const rematchBtn = document.getElementById('btn-rematch');
    if (rematchBtn) {
      rematchBtn.onclick = () => {
        window.HokmAudio.playSfx('click');
        const cfg = lastLaunchConfig;
        closeTable();
        if (cfg) startMatchmaking(cfg);
      };
    }

    const backHomeBtn = document.getElementById('btn-back-home');
    if (backHomeBtn) {
      backHomeBtn.onclick = () => {
        window.HokmAudio.playSfx('click');
        closeTable();
      };
    }

    if (!match.isSpectate) {
      document.querySelectorAll('.hand-card-wrap').forEach((cardEl) => {
        const cardId = cardEl.getAttribute('data-card-id');
        const playable = cardEl.getAttribute('data-playable') === '1';

        cardEl.addEventListener('pointerdown', (e) => {
          dragState = { cardId, startY: e.clientY, moved: false };
        });

        cardEl.addEventListener('pointermove', (e) => {
          if (!dragState || dragState.cardId !== cardId) return;
          if (dragState.startY - e.clientY > 40) {
            dragState.moved = true;
          }
        });

        cardEl.addEventListener('pointerup', (e) => {
          const pulledUp = dragState && dragState.cardId === cardId && dragState.startY - e.clientY > 40;
          dragState = null;

          if (match.phase !== 'playing' || match.turnSeat !== 0) {
            selectedCardId = selectedCardId === cardId ? null : cardId;
            renderTable(match);
            return;
          }

          if (!playable) {
            const res = window.HokmEngine.playCard(0, cardId);
            if (res && res.msg) window.HokmUI.showToast(res.msg, 'error');
            return;
          }

          if (pulledUp || selectedCardId === cardId) {
            selectedCardId = null;
            window.HokmEngine.playCard(0, cardId);
          } else {
            window.HokmAudio.playSfx('click');
            selectedCardId = cardId;
            renderTable(match);
          }
        });
      });
    }
  }

  return {
    startMatchmaking,
    cancelMatchmaking,
    startSpectate,
    closeTable
  };
})();
