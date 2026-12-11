window.HokmAI = (function () {
  const SUITS = ['spades', 'hearts', 'clubs', 'diamonds'];

  function sortCardsByValueAsc(cards) {
    return cards.slice().sort((a, b) => a.value - b.value);
  }

  function sortCardsByValueDesc(cards) {
    return cards.slice().sort((a, b) => b.value - a.value);
  }

  function getLegalCards(hand, leadSuit) {
    if (!leadSuit) return hand.slice();
    const sameSuit = hand.filter((c) => c.suit === leadSuit);
    return sameSuit.length > 0 ? sameSuit : hand.slice();
  }

  function cardBeats(challenger, incumbent, leadSuit, trumpSuit) {
    if (!incumbent) return true;
    const cTrump = challenger.suit === trumpSuit;
    const iTrump = incumbent.suit === trumpSuit;

    if (cTrump && !iTrump) return true;
    if (!cTrump && iTrump) return false;
    if (cTrump && iTrump) return challenger.value > incumbent.value;

    const cLead = challenger.suit === leadSuit;
    const iLead = incumbent.suit === leadSuit;
    if (cLead && !iLead) return true;
    if (!cLead && iLead) return false;
    if (cLead && iLead) return challenger.value > incumbent.value;

    return false;
  }

  function getCurrentTrickWinner(trick, trumpSuit) {
    if (!trick || trick.length === 0) return null;
    const leadSuit = trick[0].card.suit;
    let best = trick[0];
    for (let i = 1; i < trick.length; i++) {
      if (cardBeats(trick[i].card, best.card, leadSuit, trumpSuit)) {
        best = trick[i];
      }
    }
    return best;
  }

  function chooseTrump(fiveCards) {
    let bestSuit = SUITS[0];
    let bestScore = -1;

    SUITS.forEach((suit) => {
      const cards = fiveCards.filter((c) => c.suit === suit);
      let score = cards.length * 2.4;
      cards.forEach((c) => {
        if (c.value === 14) score += 4.6;
        else if (c.value === 13) score += 3.3;
        else if (c.value === 12) score += 2.2;
        else if (c.value === 11) score += 1.4;
        else if (c.value === 10) score += 0.9;
        else score += c.value * 0.05;
      });
      if (cards.length >= 3) score += 2.0;
      if (cards.length >= 4) score += 3.5;
      score += Math.random() * 0.15;

      if (score > bestScore) {
        bestScore = score;
        bestSuit = suit;
      }
    });

    return bestSuit;
  }

  function isHighestUnplayedInSuit(card, playedCards) {
    const higherPlayed = new Set(
      (playedCards || [])
        .filter((c) => c.suit === card.suit && c.value > card.value)
        .map((c) => c.value)
    );
    for (let v = card.value + 1; v <= 14; v++) {
      if (!higherPlayed.has(v)) return false;
    }
    return true;
  }

  function pickSmartDiscard(candidates, trumpSuit) {
    const nonTrumps = candidates.filter((c) => c.suit !== trumpSuit);
    const pool = nonTrumps.length > 0 ? nonTrumps : candidates;

    const suitBuckets = {};
    pool.forEach((c) => {
      if (!suitBuckets[c.suit]) suitBuckets[c.suit] = [];
      suitBuckets[c.suit].push(c);
    });

    let bestCard = null;
    let bestDiscardScore = -999;

    pool.forEach((c) => {
      const count = suitBuckets[c.suit].length;
      let score = 15 - c.value;
      if (c.value === 14) score -= 12;
      else if (c.value === 13 && count >= 2) score -= 8;
      else if (c.value === 12 && count >= 3) score -= 4;

      if (count === 1 && c.value <= 11) score += 3.2;
      else if (count === 2 && c.value <= 9) score += 1.5;

      if (score > bestDiscardScore) {
        bestDiscardScore = score;
        bestCard = c;
      }
    });

    return bestCard || sortCardsByValueAsc(pool)[0];
  }

  function chooseLeadCard(hand, trumpSuit, playedCards, isHakemTeam) {
    const nonTrumps = hand.filter((c) => c.suit !== trumpSuit);
    const trumps = hand.filter((c) => c.suit === trumpSuit);

    // 1. Cash sure non-trump winners (Aces or top remaining cards)
    const sureNonTrumps = nonTrumps.filter((c) => isHighestUnplayedInSuit(c, playedCards));
    if (sureNonTrumps.length > 0) {
      return sortCardsByValueDesc(sureNonTrumps)[0];
    }

    // 2. If Hakem team and holding strong trumps (4+ with top trump), draw enemy trumps
    if (isHakemTeam && trumps.length >= 4) {
      const topTrump = sortCardsByValueDesc(trumps)[0];
      if (isHighestUnplayedInSuit(topTrump, playedCards)) {
        return topTrump;
      }
    }

    // 3. Lead a singleton low non-trump to create a void for cutting later
    if (trumps.length >= 2 && nonTrumps.length > 0) {
      const counts = {};
      nonTrumps.forEach((c) => {
        counts[c.suit] = (counts[c.suit] || 0) + 1;
      });
      const singletons = nonTrumps.filter((c) => counts[c.suit] === 1 && c.value <= 10);
      if (singletons.length > 0) {
        return sortCardsByValueAsc(singletons)[0];
      }
    }

    // 4. Lead low from longest non-trump suit (protecting K/Q)
    if (nonTrumps.length > 0) {
      const safeLow = nonTrumps.filter((c) => c.value <= 11);
      if (safeLow.length > 0) {
        return sortCardsByValueAsc(safeLow)[0];
      }
      return sortCardsByValueAsc(nonTrumps)[0];
    }

    // 5. Only trumps left: play highest if sure winner, else lowest
    const topT = sortCardsByValueDesc(trumps)[0];
    if (isHighestUnplayedInSuit(topT, playedCards)) return topT;
    return sortCardsByValueAsc(trumps)[0];
  }

  function chooseCard(params) {
    const seat = params.seat;
    const hand = params.hand || [];
    const trick = params.trick || [];
    const trumpSuit = params.trumpSuit;
    const playedCards = params.playedCards || [];
    const hakemSeat = params.hakemSeat;

    if (hand.length <= 1) return hand[0] || null;

    const partnerSeat = (seat + 2) % 4;
    const isHakemTeam = seat === hakemSeat || partnerSeat === hakemSeat;

    // Leading the trick
    if (trick.length === 0) {
      return chooseLeadCard(hand, trumpSuit, playedCards, isHakemTeam);
    }

    const leadSuit = trick[0].card.suit;
    const legal = getLegalCards(hand, leadSuit);
    if (legal.length === 1) return legal[0];

    const curWinner = getCurrentTrickWinner(trick, trumpSuit);
    const partnerWinning = curWinner && curWinner.seat === partnerSeat;
    const isLastToPlay = trick.length === 3;
    const canFollowSuit = hand.some((c) => c.suit === leadSuit);

    // Case A: Must follow lead suit
    if (canFollowSuit) {
      const sortedAsc = sortCardsByValueAsc(legal);
      const sortedDesc = sortCardsByValueDesc(legal);

      if (partnerWinning) {
        if (isLastToPlay) {
          return sortedAsc[0];
        }
        const partnerCardStrong =
          curWinner.card.suit === trumpSuit ||
          curWinner.card.value >= 13 ||
          isHighestUnplayedInSuit(curWinner.card, playedCards);
        if (partnerCardStrong) {
          return sortedAsc[0];
        }
        const strongWin = sortedDesc.find(
          (c) =>
            cardBeats(c, curWinner.card, leadSuit, trumpSuit) &&
            isHighestUnplayedInSuit(c, playedCards)
        );
        return strongWin || sortedAsc[0];
      }

      // Opponent is currently winning
      const winners = sortedAsc.filter((c) => cardBeats(c, curWinner.card, leadSuit, trumpSuit));
      if (winners.length > 0) {
        if (isLastToPlay) {
          return winners[0];
        }
        const topWinner = winners[winners.length - 1];
        if (isHighestUnplayedInSuit(topWinner, playedCards) || topWinner.value >= 13) {
          return topWinner;
        }
        return winners[0];
      }

      return sortedAsc[0];
    }

    // Case B: Void in lead suit (can cut with trump or discard)
    const trumps = legal.filter((c) => c.suit === trumpSuit);

    if (partnerWinning) {
      // Never cut partner's winning hand; discard strategically to create voids
      return pickSmartDiscard(legal, trumpSuit);
    }

    // Opponent is winning: cut with cheapest winning trump if possible
    if (trumps.length > 0) {
      const winningTrumps = sortCardsByValueAsc(trumps).filter((c) =>
        cardBeats(c, curWinner.card, leadSuit, trumpSuit)
      );
      if (winningTrumps.length > 0) {
        return winningTrumps[0];
      }
    }

    // Cannot win this trick: discard low useless card
    return pickSmartDiscard(legal, trumpSuit);
  }

  return {
    SUITS,
    getLegalCards,
    cardBeats,
    getCurrentTrickWinner,
    chooseTrump,
    chooseCard
  };
})();
