window.HokmAI = (function () {
  const SUITS = ['spades', 'hearts', 'clubs', 'diamonds'];

  function getLegalCards(hand, leadSuit) {
    if (!leadSuit) return hand.slice();
    const matching = hand.filter((c) => c.suit === leadSuit);
    return matching.length > 0 ? matching : hand.slice();
  }

  function compareCards(a, b, leadSuit, trumpSuit) {
    const aTrump = a.suit === trumpSuit;
    const bTrump = b.suit === trumpSuit;
    if (aTrump && !bTrump) return 1;
    if (!aTrump && bTrump) return -1;
    if (aTrump && bTrump) return a.value - b.value;

    const aLead = a.suit === leadSuit;
    const bLead = b.suit === leadSuit;
    if (aLead && !bLead) return 1;
    if (!aLead && bLead) return -1;
    if (aLead && bLead) return a.value - b.value;

    return 0;
  }

  function getCurrentTrickWinner(trick, trumpSuit) {
    if (!trick || trick.length === 0) return null;
    const leadSuit = trick[0].card.suit;
    let best = trick[0];
    for (let i = 1; i < trick.length; i++) {
      if (compareCards(trick[i].card, best.card, leadSuit, trumpSuit) > 0) {
        best = trick[i];
      }
    }
    return best;
  }

  /* ==========================================================
     CARD COUNTING & MASTER CARD HELPERS
  ========================================================== */
  function isBossCard(card, playedCards, hand) {
    const knownHigher = new Set();
    (playedCards || []).forEach((c) => {
      if (c.suit === card.suit && c.value > card.value) knownHigher.add(c.value);
    });
    (hand || []).forEach((c) => {
      if (c.suit === card.suit && c.value > card.value) knownHigher.add(c.value);
    });
    const higherCount = 14 - card.value;
    return knownHigher.size >= higherCount;
  }

  function countOutsideInSuit(suit, playedCards, hand) {
    let seen = 0;
    (playedCards || []).forEach((c) => {
      if (c.suit === suit) seen += 1;
    });
    (hand || []).forEach((c) => {
      if (c.suit === suit) seen += 1;
    });
    return Math.max(0, 13 - seen);
  }

  function isSeatVoid(voidSuits, seat, suit) {
    if (!voidSuits || !voidSuits[seat]) return false;
    return Boolean(voidSuits[seat].has(suit));
  }

  function groupBySuit(cards) {
    const groups = { spades: [], hearts: [], clubs: [], diamonds: [] };
    cards.forEach((c) => {
      if (groups[c.suit]) groups[c.suit].push(c);
    });
    SUITS.forEach((s) => groups[s].sort((a, b) => a.value - b.value));
    return groups;
  }

  /* ==========================================================
     GRANDMASTER TRUMP SELECTION (FIRST 5 CARDS)
  ========================================================== */
  function chooseTrump(fiveCards) {
    let bestSuit = SUITS[0];
    let bestScore = -999;

    SUITS.forEach((suit) => {
      const suited = fiveCards.filter((c) => c.suit === suit);
      if (suited.length === 0) return;

      let score = suited.length * 14;
      if (suited.length >= 3) score += 16;
      if (suited.length >= 4) score += 22;

      const values = suited.map((c) => c.value);
      if (values.includes(14)) score += 17; // Ace
      if (values.includes(13)) score += 12; // King
      if (values.includes(12)) score += 8;  // Queen
      if (values.includes(11)) score += 5;  // Jack
      if (values.includes(10)) score += 3;

      // Connected honors (e.g. A+K or K+Q) add huge trump control
      if (values.includes(14) && values.includes(13)) score += 10;
      if (values.includes(13) && values.includes(12)) score += 6;

      // Small bonus for side Aces outside trump
      const sideAces = fiveCards.filter((c) => c.suit !== suit && c.value === 14).length;
      score += sideAces * 2;

      // Slight tiebreaker jitter so bots aren't robotic
      score += Math.random() * 1.2;

      if (score > bestScore) {
        bestScore = score;
        bestSuit = suit;
      }
    });

    return bestSuit;
  }

  /* ==========================================================
     SMART DISCARD (SHEDDING WEAK CARDS / CREATING CUT VOIDS)
  ========================================================== */
  function chooseSmartDiscard(cards, trumpSuit, playedCards, fullHand) {
    const nonTrumps = cards.filter((c) => c.suit !== trumpSuit);
    const pool = nonTrumps.length > 0 ? nonTrumps : cards;
    const groups = groupBySuit(fullHand);

    let bestCard = pool[0];
    let bestDiscardScore = -9999;

    pool.forEach((c) => {
      let score = 0;
      const suitLen = groups[c.suit].length;
      const boss = isBossCard(c, playedCards, fullHand);

      // Strongly avoid throwing away boss cards or Aces/Kings
      if (boss) score -= 90;
      else if (c.value === 14) score -= 85;
      else if (c.value === 13 && suitLen >= 2) score -= 45;
      else if (c.value === 12 && suitLen >= 3) score -= 22;

      // Lower rank is much cheaper to discard
      score += (15 - c.value) * 3.5;

      // Prefer clearing a weak singleton/doubleton to create a cut void!
      if (c.suit !== trumpSuit && !boss && c.value <= 10) {
        if (suitLen === 1) score += 26;
        else if (suitLen === 2) score += 14;
      }

      // Penalty for discarding trump if forced
      if (c.suit === trumpSuit) score -= 50;

      if (score > bestDiscardScore) {
        bestDiscardScore = score;
        bestCard = c;
      }
    });

    return bestCard;
  }

  /* ==========================================================
     SMART LEADING (FIRST CARD OF TRICK)
  ========================================================== */
  function chooseLeadCard(ctx) {
    const { seat, hand, trumpSuit, playedCards, hakemSeat, voidSuits } = ctx;
    const partnerSeat = (seat + 2) % 4;
    const opp1 = (seat + 1) % 4;
    const opp2 = (seat + 3) % 4;

    const groups = groupBySuit(hand);
    const myTrumps = groups[trumpSuit] || [];
    const outsideTrumps = countOutsideInSuit(trumpSuit, playedCards, hand);
    const enemiesOutOfTrump =
      outsideTrumps === 0 ||
      (isSeatVoid(voidSuits, opp1, trumpSuit) && isSeatVoid(voidSuits, opp2, trumpSuit));
    const partnerVoidInTrump = isSeatVoid(voidSuits, partnerSeat, trumpSuit);

    // 1. Pull enemy trumps (حکم‌کشی) if we have strong trumps and enemies still have trumps
    if (myTrumps.length >= 3 && !enemiesOutOfTrump) {
      const highTrump = myTrumps[myTrumps.length - 1];
      const hasBossTrump = isBossCard(highTrump, playedCards, hand);
      const isHakemTeam = seat === hakemSeat || partnerSeat === hakemSeat;
      if (hasBossTrump && (myTrumps.length >= 4 || isHakemTeam)) {
        return highTrump;
      }
    }

    // 2. Cash safe side-suit boss cards (Aces or promoted Kings) when opponents aren't void
    const safeBosses = [];
    const riskyBosses = [];
    hand.forEach((c) => {
      if (c.suit === trumpSuit) return;
      if (!isBossCard(c, playedCards, hand)) return;

      const oppVoid = isSeatVoid(voidSuits, opp1, c.suit) || isSeatVoid(voidSuits, opp2, c.suit);
      if (!oppVoid || enemiesOutOfTrump) {
        safeBosses.push(c);
      } else {
        riskyBosses.push(c);
      }
    });

    if (safeBosses.length > 0) {
      // Cash shorter suit boss first so we also build a void
      safeBosses.sort((a, b) => groups[a.suit].length - groups[b.suit].length);
      return safeBosses[0];
    }

    // 3. Feed partner a suit they are known void in (so partner can cut!)
    if (!partnerVoidInTrump && outsideTrumps > 0) {
      for (let i = 0; i < SUITS.length; i++) {
        const s = SUITS[i];
        if (s === trumpSuit) continue;
        if (groups[s].length === 0) continue;
        if (isSeatVoid(voidSuits, partnerSeat, s) && !isSeatVoid(voidSuits, opp1, s)) {
          return groups[s][0]; // Lead low to partner's void
        }
      }
    }

    // 4. Lead low from a non-trump suit, avoiding giving away unprotected K/Q and avoiding enemy voids
    const nonTrumps = hand.filter((c) => c.suit !== trumpSuit);
    if (nonTrumps.length > 0) {
      let bestLead = nonTrumps[0];
      let bestScore = -9999;

      nonTrumps.forEach((c) => {
        let score = 0;
        const suitCards = groups[c.suit];
        const oppVoid = isSeatVoid(voidSuits, opp1, c.suit) || isSeatVoid(voidSuits, opp2, c.suit);

        // Prefer low cards so we don't donate honors
        score += (15 - c.value) * 3;
        if (c.value === 13 || c.value === 12) score -= 24;

        // Avoid leading into an opponent's void when enemies have trumps
        if (oppVoid && !enemiesOutOfTrump) score -= 35;

        // Slight preference for leading from a suit where we hold length (keeps control) or clean low singleton
        if (suitCards.length === 1 && c.value <= 9) score += 12;
        if (suitCards.length >= 4 && c.value <= 8) score += 10;

        if (score > bestScore) {
          bestScore = score;
          bestLead = c;
        }
      });

      return bestLead;
    }

    // 5. Only trumps left: play boss trump or lowest trump
    if (myTrumps.length > 0) {
      const top = myTrumps[myTrumps.length - 1];
      return isBossCard(top, playedCards, hand) ? top : myTrumps[0];
    }

    return riskyBosses[0] || hand[0];
  }

  /* ==========================================================
     GRANDMASTER CARD SELECTION
  ========================================================== */
  function chooseCard(ctx) {
    const { seat, hand, trick, trumpSuit, playedCards, voidSuits } = ctx;
    if (!hand || hand.length === 0) return null;
    if (hand.length === 1) return hand[0];

    const leadSuit = trick.length > 0 ? trick[0].card.suit : null;
    const legal = getLegalCards(hand, leadSuit);
    if (legal.length === 1) return legal[0];

    // Leading the trick
    if (!leadSuit) {
      return chooseLeadCard(ctx);
    }

    const myTeam = seat % 2;
    const winner = getCurrentTrickWinner(trick, trumpSuit);
    const partnerWinning = winner && winner.seat % 2 === myTeam;
    const isLastToPlay = trick.length === 3;
    const hasLeadSuit = legal[0].suit === leadSuit;

    // Next player after us (if not last)
    const nextSeat = (seat + 1) % 4;
    const nextOppVoidLead = !isLastToPlay && isSeatVoid(voidSuits, nextSeat, leadSuit);
    const nextOppVoidTrump = !isLastToPlay && isSeatVoid(voidSuits, nextSeat, trumpSuit);

    /* ---------- CASE A: FOLLOWING LEAD SUIT ---------- */
    if (hasLeadSuit) {
      const sorted = legal.slice().sort((a, b) => a.value - b.value);

      // If partner is winning the trick
      if (partnerWinning) {
        if (isLastToPlay) {
          return sorted[0]; // Trick is already ours — play lowest
        }
        // 3rd player: check if partner's winning card is likely safe from 4th seat
        const partnerTrumped = winner.card.suit === trumpSuit && leadSuit !== trumpSuit;
        const partnerBoss = isBossCard(winner.card, playedCards, hand);
        if (partnerTrumped || partnerBoss || winner.card.value >= 12) {
          return sorted[0];
        }
        // Partner led low/medium; try to secure trick with boss or high honor
        const bossInHand = sorted.find((c) => isBossCard(c, playedCards, hand));
        if (bossInHand && bossInHand.value > winner.card.value && (!nextOppVoidLead || nextOppVoidTrump)) {
          return bossInHand;
        }
        const highWinner = sorted[sorted.length - 1];
        if (highWinner.value >= 12 && highWinner.value > winner.card.value) {
          return highWinner;
        }
        return sorted[0];
      }

      // Enemy is currently winning
      const winningIsOtherTrump = winner.card.suit === trumpSuit && leadSuit !== trumpSuit;
      if (winningIsOtherTrump) {
        // Cannot beat a trump by following a non-trump lead suit
        return sorted[0];
      }

      const beating = sorted.filter((c) => c.value > winner.card.value);
      if (beating.length === 0) {
        return sorted[0];
      }

      if (isLastToPlay) {
        // Last seat: win as cheaply as possible!
        return beating[0];
      }

      if (trick.length === 1) {
        // 2nd seat: take with boss card or cover high honor; otherwise "second hand low"
        const boss = beating.find((c) => isBossCard(c, playedCards, hand));
        if (boss) return boss;
        if (winner.card.value >= 11) {
          return beating[0]; // Cover J/Q/K cheaply
        }
        // Only jump in if we have a solid honor; otherwise stay low
        return sorted[0];
      }

      // 3rd seat trying to beat 2nd seat enemy
      const boss = beating.find((c) => isBossCard(c, playedCards, hand));
      if (boss) return boss;
      // Play highest beating card to force out 4th seat's Ace/King
      return beating[beating.length - 1];
    }

    /* ---------- CASE B: VOID IN LEAD SUIT (TRUMP OR DISCARD) ---------- */
    const myTrumps = legal.filter((c) => c.suit === trumpSuit).sort((a, b) => a.value - b.value);
    const nonTrumps = legal.filter((c) => c.suit !== trumpSuit);

    // Determine if partner is safely winning
    if (partnerWinning) {
      const partnerBoss = isBossCard(winner.card, playedCards, hand);
      const partnerTrumped = winner.card.suit === trumpSuit;
      const partnerSafe =
        isLastToPlay ||
        partnerTrumped ||
        (partnerBoss && (!nextOppVoidLead || nextOppVoidTrump)) ||
        winner.card.value >= 13;

      if (partnerSafe) {
        // Never waste a trump on partner's winning trick!
        return chooseSmartDiscard(legal, trumpSuit, playedCards, hand);
      }
    }

    // Enemy is winning (or partner's lead is very vulnerable): check if we can cut cleanly
    if (myTrumps.length > 0) {
      let winningTrumps = myTrumps;
      if (winner && winner.card.suit === trumpSuit) {
        winningTrumps = myTrumps.filter((c) => c.value > winner.card.value);
      }

      if (winningTrumps.length > 0) {
        // If 4th opponent is also known void in lead suit and might over-trump, cut slightly stronger if we have spare trumps
        if (!isLastToPlay && nextOppVoidLead && !nextOppVoidTrump && winningTrumps.length >= 2 && winningTrumps[0].value <= 5) {
          return winningTrumps[1];
        }
        return winningTrumps[0]; // Cheapest winning trump
      }
    }

    // Cannot win this trick: discard smartest junk card
    if (nonTrumps.length > 0) {
      return chooseSmartDiscard(nonTrumps, trumpSuit, playedCards, hand);
    }
    return myTrumps[0];
  }

  return {
    getLegalCards,
    getCurrentTrickWinner,
    chooseTrump,
    chooseCard
  };
})();
