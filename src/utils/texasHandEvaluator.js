// src/utils/texasHandEvaluator.js

// 5 張牌牌型等級（數字越大越強）
const HAND_RANKS = {
  HIGH_CARD: 0,
  ONE_PAIR: 1,
  TWO_PAIR: 2,
  THREE_OF_KIND: 3,
  STRAIGHT: 4,
  FLUSH: 5,
  FULL_HOUSE: 6,
  FOUR_OF_KIND: 7,
  STRAIGHT_FLUSH: 8,
};

const HAND_NAMES = {
  [HAND_RANKS.HIGH_CARD]: "高牌",
  [HAND_RANKS.ONE_PAIR]: "一對",
  [HAND_RANKS.TWO_PAIR]: "兩對",
  [HAND_RANKS.THREE_OF_KIND]: "三條",
  [HAND_RANKS.STRAIGHT]: "順子",
  [HAND_RANKS.FLUSH]: "同花",
  [HAND_RANKS.FULL_HOUSE]: "葫蘆",
  [HAND_RANKS.FOUR_OF_KIND]: "鐵支",
  [HAND_RANKS.STRAIGHT_FLUSH]: "同花順",
};

// 取得 5 張組合（從 7 張裡面挑 5 張，總共 21 組）
function get5CardCombinations(cards) {
  const result = [];
  const n = cards.length;
  for (let a = 0; a < n - 4; a++) {
    for (let b = a + 1; b < n - 3; b++) {
      for (let c = b + 1; c < n - 2; c++) {
        for (let d = c + 1; d < n - 1; d++) {
          for (let e = d + 1; e < n; e++) {
            result.push([cards[a], cards[b], cards[c], cards[d], cards[e]]);
          }
        }
      }
    }
  }
  return result;
}

// 將 rankValue 陣列由大到小排序
function sortDesc(arr) {
  return [...arr].sort((a, b) => b - a);
}

// 偵測 5 張牌的牌型，回傳 { rank, name, scoreVector, cards }
function evaluate5Cards(cards) {
  // 依 rankValue 由大到小排序
  const sorted = [...cards].sort((a, b) => b.rankValue - a.rankValue);
  const ranks = sorted.map((c) => c.rankValue);
  const suits = sorted.map((c) => c.suit);

  const rankCount = {};
  for (const r of ranks) {
    rankCount[r] = (rankCount[r] || 0) + 1;
  }

  const suitCount = {};
  for (const s of suits) {
    suitCount[s] = (suitCount[s] || 0) + 1;
  }

  const counts = Object.entries(rankCount).map(([rank, cnt]) => ({
    rankValue: Number(rank),
    count: cnt,
  }));
  counts.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return b.rankValue - a.rankValue;
  });

  const isFlush = Object.values(suitCount).some((c) => c === 5);

  // 順子判定（含 A2345）
  const uniqueRanksDesc = [...new Set(ranks)].sort((a, b) => b - a);
  let isStraight = false;
  let straightHigh = uniqueRanksDesc[0];

  if (uniqueRanksDesc.length >= 5) {
    // 正常順子
    let streak = 1;
    for (let i = 1; i < uniqueRanksDesc.length; i++) {
      if (uniqueRanksDesc[i] === uniqueRanksDesc[i - 1] - 1) {
        streak++;
        if (streak >= 5) {
          isStraight = true;
          straightHigh = uniqueRanksDesc[i - 4];
          break;
        }
      } else {
        streak = 1;
      }
    }
  }

  // A2345 特例（A 當 1）
  if (!isStraight) {
    const wheel = [14, 5, 4, 3, 2];
    if (wheel.every((v) => ranks.includes(v))) {
      isStraight = true;
      straightHigh = 5; // A2345 視為 5 高順
    }
  }

  // 牌型判斷與 tiebreak vector
  let handRank;
  let scoreVector;

  const isStraightFlush = isFlush && isStraight;
  const four = counts.find((c) => c.count === 4);
  const three = counts.find((c) => c.count === 3);
  const pairs = counts.filter((c) => c.count === 2);

  if (isStraightFlush) {
    handRank = HAND_RANKS.STRAIGHT_FLUSH;
    scoreVector = [handRank, straightHigh];
  } else if (four) {
    handRank = HAND_RANKS.FOUR_OF_KIND;
    const kicker = sortDesc(ranks.filter((r) => r !== four.rankValue))[0];
    scoreVector = [handRank, four.rankValue, kicker];
  } else if (three && pairs.length >= 1) {
    handRank = HAND_RANKS.FULL_HOUSE;
    const pairRank = pairs[0].rankValue;
    scoreVector = [handRank, three.rankValue, pairRank];
  } else if (isFlush) {
    handRank = HAND_RANKS.FLUSH;
    scoreVector = [handRank, ...sortDesc(ranks)];
  } else if (isStraight) {
    handRank = HAND_RANKS.STRAIGHT;
    scoreVector = [handRank, straightHigh];
  } else if (three) {
    handRank = HAND_RANKS.THREE_OF_KIND;
    const kickers = sortDesc(ranks.filter((r) => r !== three.rankValue)).slice(
      0,
      2,
    );
    scoreVector = [handRank, three.rankValue, ...kickers];
  } else if (pairs.length >= 2) {
    handRank = HAND_RANKS.TWO_PAIR;
    const [p1, p2] = pairs.map((p) => p.rankValue).sort((a, b) => b - a);
    const kicker = sortDesc(ranks.filter((r) => r !== p1 && r !== p2))[0];
    scoreVector = [handRank, p1, p2, kicker];
  } else if (pairs.length === 1) {
    handRank = HAND_RANKS.ONE_PAIR;
    const pairRank = pairs[0].rankValue;
    const kickers = sortDesc(ranks.filter((r) => r !== pairRank)).slice(0, 3);
    scoreVector = [handRank, pairRank, ...kickers];
  } else {
    handRank = HAND_RANKS.HIGH_CARD;
    scoreVector = [handRank, ...sortDesc(ranks)];
  }

  return {
    rank: handRank,
    name: HAND_NAMES[handRank],
    scoreVector,
    cards: sorted,
  };
}

// 比較兩個牌型結果：>0 a 勝, <0 b 勝, 0 平手
export function compareHands(a, b) {
  const len = Math.max(a.scoreVector.length, b.scoreVector.length);
  for (let i = 0; i < len; i++) {
    const av = a.scoreVector[i] ?? 0;
    const bv = b.scoreVector[i] ?? 0;
    if (av !== bv) return av - bv;
  }
  return 0;
}

// 從 7 張牌中找到最佳 5 張組合
export function evaluateBestOfSeven(cards7) {
  if (!cards7 || cards7.length < 5) {
    throw new Error("需要至少 5 張牌才能判定牌型");
  }
  const combos = get5CardCombinations(cards7);
  let best = null;
  for (const combo of combos) {
    const info = evaluate5Cards(combo);
    if (!best || compareHands(info, best) > 0) {
      best = info;
    }
  }
  return best;
}

export { HAND_RANKS, HAND_NAMES };
