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

  let sessionToken = 0;
  let timers = [];
  let onUpdateCb = null;
  let onEventCb = null;
  let match = null;

  function clearAllTimers() {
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
      deck: [],
      hakemSeat: 0,
      turnSeat: 0,
      trumpSuit: null,
      phase: 'finding_hakem',
      statusText: window.HokmI18n.t('findingHakem'),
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
    match.deck = createShuffledDeck();
    match.hands = [[], [], [], []];
    match.trumpSuit = null;
    match.trick = [];
    match.sweepDir = null;
    match.playedCards = [];
    match.tricksUs = 0;
    match.tricksThem = 0;
    match.seatTricks = [0, 0, 0, 0];
    match.reshuffleUsedThisHand = false;
    match.phase = 'dealing_5';
    match.statusText = window.HokmI18n.t('dealing');
    emitUpdate();

    // Stage 1: Deal 5 cards to each player starting from Hakem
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
        schedule(dealFirstFive, 140);
      } else {
        enterChooseTrumpPhase();
      }
    }

    schedule(dealFirstFive, 280);
  }

  function enterChooseTrumpPhase() {
    match.phase = 'choosing_trump';
    match.turnSeat = match.hakemSeat;

    const hakemIsHuman = !match.isSpectate && match.hakemSeat === 0;
    if (hakemIsHuman) {
      match.statusText = 'شما حاکم هستید • خال حکم را انتخاب کنید';
      emitUpdate();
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

    match.trumpSuit = suit;
    match.phase = 'dealing_rest';
    match.statusText =
      'حکم: ' + window.HokmI18n.t('suit_' + suit) + ' ' + window.HokmArt.SUIT_SYMBOLS[suit];
    if (window.HokmAudio) window.HokmAudio.playSfx('hokm');
    emitEvent('trump_selected', { seat: match.hakemSeat, suit });
    emitUpdate();

    // Stage 2 & 3: Deal two batches of 4 cards (total 13 cards each)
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
    } else {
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
          hakemSeat: match.hakemSeat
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

        // Occasional realistic bot chatter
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

    // Check if match target reached
    if (match.scoreUs >= match.targetHands || match.scoreThem >= match.targetHands) {
      schedule(() => finishMatch(), 1500);
      return;
    }

    // Rotate Hakem if Hakem's team lost the hand
    if (winnerTeam !== hakemTeam) {
      match.hakemSeat = (match.hakemSeat + 1) % 4;
    }
    match.handNumber += 1;

    schedule(() => {
      beginNewHand();
    }, 1900);
  }

  function finishMatch() {
    match.phase = 'match_over';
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
    canReshuffle,
    triggerReshuffle,
    getState
  };
})();
