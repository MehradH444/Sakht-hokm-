window.HokmEngine = (function () {
  const SUITS = ['spades', 'hearts', 'clubs', 'diamonds'];
  const RANKS = [
    { rank: '2', value: 2 },
    { rank: '3', value: 3 },
    { rank: '4', value: 4 },
    { rank: '5', value: 5 },
    { rank: '6', value: 6 },
    { rank: '7', value: 7 },
    { rank: '8', value: 8 },
    { rank: '9', value: 9 },
    { rank: '10', value: 10 },
    { rank: 'J', value: 11 },
    { rank: 'Q', value: 12 },
    { rank: 'K', value: 13 },
    { rank: 'A', value: 14 }
  ];

  const SUIT_SORT_ORDER = { spades: 0, hearts: 1, clubs: 2, diamonds: 3 };
  const TURN_DURATION_SEC = 15;
  const TRUMP_DURATION_SEC = 15;

  let sessionToken = 0;
  let timers = [];
  let turnInterval = null;
  let onUpdateCb = null;
  let onEventCb = null;
  let match = null;

  function clearTurnTimer() {
    if (turnInterval) {
      clearInterval(turnInterval);
      turnInterval = null;
    }
    if (match) {
      match.turnTimeLeft = 0;
      match.turnTimeMax = TURN_DURATION_SEC;
    }
  }

  function clearAllTimers() {
    clearTurnTimer();
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function schedule(fn, ms) {
    const myToken = sessionToken;
    const id = setTimeout(() => {
      if (myToken !== sessionToken || !match) return;
      fn();
    }, ms);
    timers.push(id);
    return id;
  }

  function startHumanTimer(durationSec, onTimeout) {
    clearTurnTimer();
    if (!match || match.isSpectate) return;
    const myToken = sessionToken;
    match.turnTimeMax = durationSec;
    match.turnTimeLeft = durationSec;
    emitEvent('timer_tick', { left: match.turnTimeLeft, max: match.turnTimeMax });

    turnInterval = setInterval(() => {
      if (myToken !== sessionToken || !match) {
        clearTurnTimer();
        return;
      }
      match.turnTimeLeft = Math.max(0, match.turnTimeLeft - 1);
      if (match.turnTimeLeft > 0 && match.turnTimeLeft <= 5 && window.HokmAudio) {
        window.HokmAudio.playSfx('click');
      }
      emitEvent('timer_tick', { left: match.turnTimeLeft, max: match.turnTimeMax });

      if (match.turnTimeLeft <= 0) {
        clearTurnTimer();
        if (typeof onTimeout === 'function') onTimeout();
      }
    }, 1000);
  }

  function createShuffledDeck() {
    const deck = [];
    SUITS.forEach((suit) => {
      RANKS.forEach((r) => {
        deck.push({
          id: suit + '_' + r.rank,
          suit,
          rank: r.rank,
          value: r.value
        });
      });
    });
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
    }
    return deck;
  }

  function sortHand(cards, trumpSuit) {
    return cards.slice().sort((a, b) => {
      const aTrump = trumpSuit && a.suit === trumpSuit ? -1 : SUIT_SORT_ORDER[a.suit];
      const bTrump = trumpSuit && b.suit === trumpSuit ? -1 : SUIT_SORT_ORDER[b.suit];
      if (aTrump !== bTrump) return aTrump - bTrump;
      return a.value - b.value;
    });
  }

  function getTeam(seat) {
    return seat % 2 === 0 ? 0 : 1;
  }

  function emitUpdate() {
    if (onUpdateCb && match) {
      onUpdateCb(match);
    }
  }

  function emitEvent(type, payload) {
    if (onEventCb && match) {
      onEventCb(type, payload, match);
    }
  }

  function startMatch(config, callbacks) {
    stopMatch();
    sessionToken += 1;
    onUpdateCb = (callbacks && callbacks.onUpdate) || null;
    onEventCb = (callbacks && callbacks.onEvent) || null;

    const isSpectate = Boolean(config.isSpectate);
    const tier = config.tier || window.HokmCatalog.QUICK_PLAY_TIERS[0];
    const targetHands = config.targetHands || tier.hands || 2;
    const initialUs = config.initialUs || 0;
    const initialThem = config.initialThem || 0;

    match = {
      id: 'match_' + Date.now(),
      isSpectate,
      isTournament: Boolean(config.isTournament),
      isPrivate: Boolean(config.isPrivate),
      tournamentName: config.tournamentName || null,
      tier,
      targetHands,
      customWinCoins: config.customWinCoins || null,
      players: config.players,
      hands: [[], [], [], []],
      voidSuits: [new Set(), new Set(), new Set(), new Set()],
      deck: [],
      hakemSeat: 0,
      turnSeat: 0,
      turnTimeLeft: 0,
      turnTimeMax: TURN_DURATION_SEC,
      trumpSuit: null,
      phase: 'finding_hakem',
      statusText: window.HokmI18n.t('findingHakem'),
      banner: null,
      trick: [],
      sweepDir: null,
      playedCards: [],
      tricksUs: 0,
      tricksThem: 0,
      seatTricks: [0, 0, 0, 0],
      scoreUs: initialUs,
      scoreThem: initialThem,
      handNumber: 1,
      reshuffleUsedThisHand: false,
      matchStats: {
        handsWon: 0,
        tricksWon: 0,
        hakemWins: 0,
        kotsMade: 0
      },
      lastHandSummary: null,
      resultSummary: null
    };

    if (window.HokmAudio) window.HokmAudio.setInTable(true);
    emitUpdate();
    runFirstAceHakemSelection();
  }

  function stopMatch() {
    sessionToken += 1;
    clearAllTimers();
    match = null;
    if (window.HokmAudio) window.HokmAudio.setInTable(false);
  }

  function runFirstAceHakemSelection() {
    const aceDeck = createShuffledDeck();
    let idx = 0;
    let chosenSeat = 0;
    for (let i = 0; i < aceDeck.length; i++) {
      if (aceDeck[i].rank === 'A') {
        chosenSeat = i % 4;
        idx = i;
        break;
      }
    }

    const previewSteps = Math.min(idx + 1, 8);
    let step = 0;

    function tick() {
      const seat = step % 4;
      const isFinal = step === previewSteps - 1;
      const shownCard = isFinal
        ? { id: 'ace_hakem', suit: aceDeck[idx].suit, rank: 'A', value: 14 }
        : aceDeck[step];

      match.trick = [{ seat: isFinal ? chosenSeat : seat, card: shownCard }];
      match.statusText = isFinal
        ? 'آس آمد! حاکم: ' + match.players[chosenSeat].name
        : window.HokmI18n.t('findingHakem');
      if (window.HokmAudio) window.HokmAudio.playSfx('deal');
      emitUpdate();

      step += 1;
      if (step < previewSteps) {
        schedule(tick, 220);
      } else {
        match.hakemSeat = chosenSeat;
        schedule(() => {
          match.trick = [];
          beginNewHand();
        }, 950);
      }
    }

    schedule(tick, 320);
  }

  function beginNewHand() {
    clearTurnTimer();
    match.deck = createShuffledDeck();
    match.hands = [[], [], [], []];
    match.voidSuits = [new Set(), new Set(), new Set(), new Set()];
    match.trumpSuit = null;
    match.trick = [];
    match.sweepDir = null;
    match.banner = null;
    match.playedCards = [];
    match.tricksUs = 0;
    match.tricksThem = 0;
    match.seatTricks = [0, 0, 0, 0];
    match.reshuffleUsedThisHand = false;
    match.phase = 'dealing_5';
    match.statusText = window.HokmI18n.t('dealing');
    emitUpdate();

    let dealRound = 0;
    function dealFirstFive() {
      for (let offset = 0; offset < 4; offset++) {
        const seat = (match.hakemSeat + offset) % 4;
        const card = match.deck.pop();
        if (card) match.hands[seat].push(card);
      }
      match.hands[0] = sortHand(match.hands[0], null);
      if (window.HokmAudio) window.HokmAudio.playSfx('deal');
      emitUpdate();

      dealRound += 1;
      if (dealRound < 5) {
        schedule(dealFirstFive, 135);
      } else {
        enterChooseTrumpPhase();
      }
    }

    schedule(dealFirstFive, 260);
  }

  function enterChooseTrumpPhase() {
    match.phase = 'choosing_trump';
    match.turnSeat = match.hakemSeat;

    const hakemIsHuman = !match.isSpectate && match.hakemSeat === 0;
    if (hakemIsHuman) {
      match.statusText = 'شما حاکم هستید • خال حکم را انتخاب کنید';
      emitUpdate();
      startHumanTimer(TRUMP_DURATION_SEC, () => {
        if (!match || match.phase !== 'choosing_trump') return;
        const autoSuit = window.HokmAI.chooseTrump(match.hands[0]);
        emitEvent('auto_timeout', { action: 'trump', suit: autoSuit });
        selectTrump(autoSuit);
      });
    } else {
      match.statusText = match.players[match.hakemSeat].name + ' در حال انتخاب حکم...';
      emitUpdate();
      schedule(() => {
        const chosen = window.HokmAI.chooseTrump(match.hands[match.hakemSeat]);
        selectTrump(chosen);
      }, 950);
    }
  }

  function selectTrump(suit) {
    if (!match || match.phase !== 'choosing_trump') return false;
    if (!SUITS.includes(suit)) return false;

    clearTurnTimer();
    match.trumpSuit = suit;
    match.phase = 'dealing_rest';
    const suitName = window.HokmI18n.t('suit_' + suit);
    const suitSym = window.HokmArt.SUIT_SYMBOLS[suit];
    match.statusText = 'حکم: ' + suitName + ' ' + suitSym;
    match.banner = {
      type: 'hokm',
      suit,
      title: 'حکم: ' + suitName,
      sub: 'حاکم: ' + match.players[match.hakemSeat].name
    };
    if (window.HokmAudio) window.HokmAudio.playSfx('hokm');
    emitEvent('trump_selected', { seat: match.hakemSeat, suit });
    emitUpdate();

    schedule(() => {
      if (match && match.banner && match.banner.type === 'hokm') {
        match.banner = null;
        emitUpdate();
      }
    }, 1250);

    schedule(() => {
      for (let i = 0; i < 4; i++) {
        for (let offset = 0; offset < 4; offset++) {
          const seat = (match.hakemSeat + offset) % 4;
          const card = match.deck.pop();
          if (card) match.hands[seat].push(card);
        }
      }
      match.hands[0] = sortHand(match.hands[0], match.trumpSuit);
      if (window.HokmAudio) window.HokmAudio.playSfx('deal');
      emitUpdate();

      schedule(() => {
        for (let i = 0; i < 4; i++) {
          for (let offset = 0; offset < 4; offset++) {
            const seat = (match.hakemSeat + offset) % 4;
            const card = match.deck.pop();
            if (card) match.hands[seat].push(card);
          }
        }
        for (let s = 0; s < 4; s++) {
          match.hands[s] = sortHand(match.hands[s], match.trumpSuit);
        }
        if (window.HokmAudio) window.HokmAudio.playSfx('deal');
        startPlayingPhase();
      }, 360);
    }, 460);

    return true;
  }

  function getFirstFiveSuitCounts() {
    const counts = { spades: 0, hearts: 0, clubs: 0, diamonds: 0 };
    if (!match || !match.hands[0]) return counts;
    match.hands[0].forEach((c) => {
      if (counts[c.suit] !== undefined) counts[c.suit] += 1;
    });
    return counts;
  }

  function canReshuffle() {
    if (!match || match.isSpectate) return false;
    if (match.reshuffleUsedThisHand) return false;
    if (match.phase !== 'playing') return false;
    if (match.playedCards.length > 0 || match.trick.length > 0) return false;
    return (window.HokmState.get().boosters.reshuffle || 0) > 0;
  }

  function triggerReshuffle() {
    if (!canReshuffle()) return false;
    if (!window.HokmState.consumeBooster('reshuffle')) return false;
    clearAllTimers();
    match.reshuffleUsedThisHand = true;
    emitEvent('reshuffle', {});
    beginNewHand();
    return true;
  }

  function startPlayingPhase() {
    match.phase = 'playing';
    match.turnSeat = match.hakemSeat;
    advanceTurn();
  }

  function getLegalCardsForSeat(seat) {
    if (!match || match.phase !== 'playing') return [];
    const leadSuit = match.trick.length > 0 ? match.trick[0].card.suit : null;
    return window.HokmAI.getLegalCards(match.hands[seat], leadSuit);
  }

  function advanceTurn() {
    if (!match || match.phase !== 'playing') return;

    const isHumanTurn = !match.isSpectate && match.turnSeat === 0;
    if (isHumanTurn) {
      match.statusText = window.HokmI18n.t('yourTurn');
      emitUpdate();
      startHumanTimer(TURN_DURATION_SEC, () => {
        if (!match || match.phase !== 'playing' || match.turnSeat !== 0) return;
        const autoCard = window.HokmAI.chooseCard({
          seat: 0,
          hand: match.hands[0],
          trick: match.trick,
          trumpSuit: match.trumpSuit,
          playedCards: match.playedCards,
          hakemSeat: match.hakemSeat,
          voidSuits: match.voidSuits,
          tricksUs: match.tricksUs,
          tricksThem: match.tricksThem
        });
        if (autoCard) {
          emitEvent('auto_timeout', { action: 'card', card: autoCard });
          playCard(0, autoCard.id);
        }
      });
    } else {
      clearTurnTimer();
      match.statusText = 'نوبت ' + match.players[match.turnSeat].name;
      emitUpdate();
      const delay = match.isSpectate ? 680 : 620 + Math.floor(Math.random() * 280);
      schedule(() => {
        const seat = match.turnSeat;
        const card = window.HokmAI.chooseCard({
          seat,
          hand: match.hands[seat],
          trick: match.trick,
          trumpSuit: match.trumpSuit,
          playedCards: match.playedCards,
          hakemSeat: match.hakemSeat,
          voidSuits: match.voidSuits,
          tricksUs: match.tricksUs,
          tricksThem: match.tricksThem
        });
        if (card) {
          playCard(seat, card.id);
        }
      }, delay);
    }
  }

  function playCard(seat, cardId) {
    if (!match || match.phase !== 'playing') return { ok: false };
    if (seat !== match.turnSeat) return { ok: false, msg: 'هنوز نوبت شما نیست.' };

    const hand = match.hands[seat];
    const cardIdx = hand.findIndex((c) => c.id === cardId);
    if (cardIdx === -1) return { ok: false, msg: 'کارت پیدا نشد.' };

    const legal = getLegalCardsForSeat(seat);
    const chosenCard = hand[cardIdx];
    if (!legal.some((c) => c.id === chosenCard.id)) {
      return { ok: false, msg: 'باید خال زمینه (' + window.HokmI18n.t('suit_' + match.trick[0].card.suit) + ') را بیایید!' };
    }

    // Record void suit for Grandmaster AI card counting
    if (match.trick.length > 0) {
      const leadSuit = match.trick[0].card.suit;
      if (chosenCard.suit !== leadSuit && match.voidSuits[seat]) {
        match.voidSuits[seat].add(leadSuit);
      }
    }

    if (seat === 0) clearTurnTimer();

    hand.splice(cardIdx, 1);
    match.trick.push({ seat, card: chosenCard });
    match.playedCards.push(chosenCard);
    if (window.HokmAudio) window.HokmAudio.playSfx('card');

    if (match.trick.length < 4) {
      match.turnSeat = (seat + 1) % 4;
      emitUpdate();
      advanceTurn();
    } else {
      resolveTrick();
    }

    return { ok: true };
  }

  function resolveTrick() {
    clearTurnTimer();
    match.phase = 'trick_resolve';
    const winnerEntry = window.HokmAI.getCurrentTrickWinner(match.trick, match.trumpSuit);
    const winnerSeat = winnerEntry.seat;
    const winnerTeam = getTeam(winnerSeat);

    match.winningTrickSeat = winnerSeat;
    match.statusText = match.players[winnerSeat].name + ' دست را جمع کرد';
    emitUpdate();

    schedule(() => {
      const dirMap = ['bottom', 'right', 'top', 'left'];
      match.sweepDir = dirMap[winnerSeat];
      if (window.HokmAudio) window.HokmAudio.playSfx('trick');
      emitUpdate();

      schedule(() => {
        match.trick = [];
        match.sweepDir = null;
        match.winningTrickSeat = null;
        match.seatTricks[winnerSeat] += 1;

        if (winnerTeam === 0) {
          match.tricksUs += 1;
          match.matchStats.tricksWon += 1;
        } else {
          match.tricksThem += 1;
        }

        if (Math.random() < 0.22) {
          const botSeat = winnerSeat === 0 ? 2 : winnerSeat;
          const cheers = ['عالی بود! 👏', 'ببین چه دستی زدم 😎', 'بزن بریم بعدی 🔥', 'ایول یار!'];
          emitEvent('bot_chat', {
            seat: botSeat,
            text: cheers[Math.floor(Math.random() * cheers.length)]
          });
        }

        if (match.tricksUs >= 7 || match.tricksThem >= 7) {
          finishHand(winnerTeam);
        } else {
          match.phase = 'playing';
          match.turnSeat = winnerSeat;
          emitUpdate();
          advanceTurn();
        }
      }, 380);
    }, 680);
  }

  function finishHand(winnerTeam) {
    clearTurnTimer();
    match.phase = 'hand_over';
    const hakemTeam = getTeam(match.hakemSeat);
    const loserTricks = winnerTeam === 0 ? match.tricksThem : match.tricksUs;

    let points = 1;
    let kotType = null;
    if (loserTricks === 0) {
      if (winnerTeam !== hakemTeam) {
        points = 3;
        kotType = 'حاکم‌کُت! (۳ دست)';
      } else {
        points = 2;
        kotType = 'کُت! (۲ دست)';
      }
    }

    if (winnerTeam === 0) {
      match.scoreUs += points;
      match.matchStats.handsWon += 1;
      if (match.hakemSeat === 0) match.matchStats.hakemWins += 1;
      if (loserTricks === 0) match.matchStats.kotsMade += 1;
    } else {
      match.scoreThem += points;
    }

    const wonLabel = winnerTeam === 0 ? 'تیم ما برنده دست شد!' : 'تیم حریف برنده دست شد!';
    match.statusText = kotType ? wonLabel + ' • ' + kotType : wonLabel;
    match.banner = {
      type: 'hand',
      won: winnerTeam === 0,
      isKot: Boolean(kotType),
      title: kotType || wonLabel,
      sub:
        'تریک‌ها: ما ' +
        window.HokmI18n.toDigits(match.tricksUs) +
        ' - ' +
        window.HokmI18n.toDigits(match.tricksThem) +
        ' حریف • امتیاز دست +' +
        window.HokmI18n.toDigits(points)
    };

    match.lastHandSummary = {
      winnerTeam,
      points,
      kotType,
      tricksUs: match.tricksUs,
      tricksThem: match.tricksThem
    };

    if (window.HokmAudio) {
      window.HokmAudio.playSfx(winnerTeam === 0 ? 'win' : 'lose');
    }
    emitEvent('hand_over', match.lastHandSummary);
    emitUpdate();

    if (match.scoreUs >= match.targetHands || match.scoreThem >= match.targetHands) {
      schedule(() => finishMatch(), 1550);
      return;
    }

    if (winnerTeam !== hakemTeam) {
      match.hakemSeat = (match.hakemSeat + 1) % 4;
    }
    match.handNumber += 1;

    schedule(() => {
      beginNewHand();
    }, 2000);
  }

  function finishMatch() {
    clearTurnTimer();
    match.phase = 'match_over';
    match.banner = null;
    const usWon = match.scoreUs >= match.targetHands;

    let rewardOutcome = null;
    if (!match.isSpectate) {
      rewardOutcome = window.HokmState.recordMatchResult({
        won: usWon,
        tier: match.tier,
        customWinCoins: match.customWinCoins,
        isTournament: match.isTournament,
        handsWon: match.matchStats.handsWon,
        tricksWon: match.matchStats.tricksWon,
        hakemWins: match.matchStats.hakemWins,
        kotsMade: match.matchStats.kotsMade
      });
    }

    match.resultSummary = {
      won: usWon,
      scoreUs: match.scoreUs,
      scoreThem: match.scoreThem,
      targetHands: match.targetHands,
      isSpectate: match.isSpectate,
      isTournament: match.isTournament,
      matchStats: Object.assign({}, match.matchStats),
      rewardOutcome
    };

    if (window.HokmAudio) {
      window.HokmAudio.playSfx(usWon ? 'win' : 'lose');
    }
    emitEvent('match_over', match.resultSummary);
    emitUpdate();
  }

  function getState() {
    return match;
  }

  return {
    startMatch,
    stopMatch,
    selectTrump,
    playCard,
    getLegalCardsForSeat,
    getFirstFiveSuitCounts,
    canReshuffle,
    triggerReshuffle,
    getState
  };
})();
