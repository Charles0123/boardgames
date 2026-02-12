// src/utils/bigTwo.js

// 大老二常見設定：3 最小，2 最大
const BIG_TWO_RANK_ORDER = [
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
  "A",
  "2",
];
// 梅花 < 方塊 < 紅心 < 黑桃
const SUIT_ORDER = ["C", "D", "H", "S"];

export const BIG_TWO_HAND_TYPES = {
  INVALID: 0,
  SINGLE: 1,
  PAIR: 2,
  STRAIGHT: 3,
  FLUSH: 4,
  FULL_HOUSE: 5,
  FOUR_OF_KIND: 6,
  STRAIGHT_FLUSH: 7,
};

export const BIG_TWO_HAND_NAMES = {
  [BIG_TWO_HAND_TYPES.SINGLE]: "單張",
  [BIG_TWO_HAND_TYPES.PAIR]: "對子",
  [BIG_TWO_HAND_TYPES.STRAIGHT]: "順子",
  [BIG_TWO_HAND_TYPES.FLUSH]: "同花",
  [BIG_TWO_HAND_TYPES.FULL_HOUSE]: "葫蘆",
  [BIG_TWO_HAND_TYPES.FOUR_OF_KIND]: "鐵支",
  [BIG_TWO_HAND_TYPES.STRAIGHT_FLUSH]: "同花順",
};

export function bigTwoRankValue(card) {
  return BIG_TWO_RANK_ORDER.indexOf(card.rank);
}

export function bigTwoSuitValue(card) {
  return SUIT_ORDER.indexOf(card.suit);
}

// 排序用：先點數，再花色
export function sortBigTwoCards(cards) {
  return [...cards].sort((a, b) => {
    const rDiff = bigTwoRankValue(a) - bigTwoRankValue(b);
    if (rDiff !== 0) return rDiff;
    return bigTwoSuitValue(a) - bigTwoSuitValue(b);
  });
}

// 取得 5 張組合（from n 張）
function get5CardCombos(cards) {
  const res = [];
  const n = cards.length;
  for (let a = 0; a < n - 4; a++) {
    for (let b = a + 1; b < n - 3; b++) {
      for (let c = b + 1; c < n - 2; c++) {
        for (let d = c + 1; d < n - 1; d++) {
          for (let e = d + 1; e < n; e++) {
            res.push([cards[a], cards[b], cards[c], cards[d], cards[e]]);
          }
        }
      }
    }
  }
  return res;
}

// 判斷 5 張是不是順子（大老二版：不能有 2，A 最大，無 A2345 特例）
function isBigTwoStraight(cardsSorted) {
  const ranks = cardsSorted.map((c) => c.rank);
  // 不允許出包含 2 的順子
  if (ranks.includes("2")) return false;

  const idxs = ranks.map((r) => BIG_TWO_RANK_ORDER.indexOf(r));
  for (let i = 1; i < idxs.length; i++) {
    if (idxs[i] !== idxs[i - 1] + 1) return false;
  }
  return true;
}

// 分析任意手牌：回傳 handInfo 或 null (非法)
export function analyzeBigTwoHand(cards) {
  const n = cards.length;
  if (n === 0) return null;

  const sorted = sortBigTwoCards(cards);
  if (n === 1) {
    const c = sorted[0];
    return {
      type: BIG_TWO_HAND_TYPES.SINGLE,
      typeName: BIG_TWO_HAND_NAMES[BIG_TWO_HAND_TYPES.SINGLE],
      size: 1,
      keyRank: bigTwoRankValue(c),
      keySuit: bigTwoSuitValue(c),
      cards: sorted,
    };
  }

  if (n === 2) {
    const [c1, c2] = sorted;
    if (c1.rank !== c2.rank) return null; // 不是對子
    const keyRank = bigTwoRankValue(c1);
    const keySuit = Math.max(bigTwoSuitValue(c1), bigTwoSuitValue(c2));
    return {
      type: BIG_TWO_HAND_TYPES.PAIR,
      typeName: BIG_TWO_HAND_NAMES[BIG_TWO_HAND_TYPES.PAIR],
      size: 2,
      keyRank,
      keySuit,
      cards: sorted,
    };
  }

  if (n === 5) {
    const ranks = sorted.map((c) => c.rank);
    const suits = sorted.map((c) => c.suit);

    const rankCount = {};
    for (const r of ranks) rankCount[r] = (rankCount[r] || 0) + 1;
    const counts = Object.values(rankCount).sort((a, b) => b - a);

    const isFlush = suits.every((s) => s === suits[0]);
    const straight = isBigTwoStraight(sorted);

    let type = BIG_TWO_HAND_TYPES.INVALID;
    let keyRank = 0;
    let keySuit = 0;

    if (straight && isFlush) {
      type = BIG_TWO_HAND_TYPES.STRAIGHT_FLUSH;
      const top = sorted[4];
      keyRank = bigTwoRankValue(top);
      keySuit = bigTwoSuitValue(top);
    } else if (counts[0] === 4) {
      type = BIG_TWO_HAND_TYPES.FOUR_OF_KIND;
      // 找四條的 rank，keyRank = 那個點數
      const fourRank = Object.entries(rankCount).find(([, c]) => c === 4)[0];
      keyRank = BIG_TWO_RANK_ORDER.indexOf(fourRank);
      // 花色以那四張中最大的 suit 為基準
      const fourCards = sorted.filter((c) => c.rank === fourRank);
      keySuit = Math.max(...fourCards.map((c) => bigTwoSuitValue(c)));
    } else if (counts[0] === 3 && counts[1] === 2) {
      type = BIG_TWO_HAND_TYPES.FULL_HOUSE;
      const threeRank = Object.entries(rankCount).find(([, c]) => c === 3)[0];
      keyRank = BIG_TWO_RANK_ORDER.indexOf(threeRank);
      const triple = sorted.filter((c) => c.rank === threeRank);
      keySuit = Math.max(...triple.map((c) => bigTwoSuitValue(c)));
    } else if (isFlush) {
      type = BIG_TWO_HAND_TYPES.FLUSH;
      const top = sorted[4];
      keyRank = bigTwoRankValue(top);
      keySuit = bigTwoSuitValue(top);
    } else if (straight) {
      type = BIG_TWO_HAND_TYPES.STRAIGHT;
      const top = sorted[4];
      keyRank = bigTwoRankValue(top);
      keySuit = bigTwoSuitValue(top);
    } else {
      return null; // 五張但不是合法五牌型
    }

    return {
      type,
      typeName: BIG_TWO_HAND_NAMES[type],
      size: 5,
      keyRank,
      keySuit,
      cards: sorted,
    };
  }

  // 其他張數一律不合法（為了簡化）
  return null;
}

// 比較兩個大老二手牌：>0 a 大、<0 b 大、0 同等
export function compareBigTwoHands(a, b) {
  if (!a || !b) return 0;
  if (a.size !== b.size) return 0; // 嚴格規則：不同張數不能比
  if (a.type !== b.type) {
    // 五張時，type 有順子 < 同花 < 葫蘆 < 鐵支 < 同花順
    return a.type - b.type;
  }
  if (a.keyRank !== b.keyRank) return a.keyRank - b.keyRank;
  if (a.keySuit !== b.keySuit) return a.keySuit - b.keySuit;
  return 0;
}

// 工具：從手牌中移除指定卡片陣列
export function removeCardsFromHand(hand, cardsToRemove) {
  const ids = new Set(cardsToRemove.map((c) => c.id));
  return hand.filter((c) => !ids.has(c.id));
}

// 產生 AI 所有合法「單張」候選
function generateSingleCandidates(hand) {
  return hand.map((c) => analyzeBigTwoHand([c])).filter(Boolean);
}

// 產生 AI 所有合法「對子」候選
function generatePairCandidates(hand) {
  const byRank = {};
  for (const c of hand) {
    (byRank[c.rank] = byRank[c.rank] || []).push(c);
  }
  const res = [];
  for (const cards of Object.values(byRank)) {
    if (cards.length >= 2) {
      // 同點數裡取所有兩張組合
      for (let i = 0; i < cards.length - 1; i++) {
        for (let j = i + 1; j < cards.length; j++) {
          const info = analyzeBigTwoHand([cards[i], cards[j]]);
          if (info) res.push(info);
        }
      }
    }
  }
  return res;
}

// 產生 AI 所有合法「五張」候選
function generateFiveCardCandidates(hand) {
  const combos = get5CardCombos(hand);
  return combos
    .map((cs) => analyzeBigTwoHand(cs))
    .filter((info) => info && info.type !== BIG_TWO_HAND_TYPES.INVALID);
}

// AI：找「最小但可以贏的牌型」（若無法贏且 allowAnyForNewTrick 則找最小牌）
export function chooseAiMove(hand, lastHandInfo, isNewTrick) {
  if (hand.length === 0) return null;

  const sortedHand = sortBigTwoCards(hand);

  let candidates = [];
  if (!lastHandInfo || isNewTrick) {
    // 新的一輪，AI 可以自己決定要出幾張：先找最小單張
    const singles = generateSingleCandidates(sortedHand);
    if (singles.length === 0) return null;
    singles.sort((a, b) => compareBigTwoHands(a, b));
    return singles[0];
  }

  // 必須跟牌：張數要一樣
  if (lastHandInfo.size === 1) {
    candidates = generateSingleCandidates(sortedHand);
  } else if (lastHandInfo.size === 2) {
    candidates = generatePairCandidates(sortedHand);
  } else if (lastHandInfo.size === 5) {
    candidates = generateFiveCardCandidates(sortedHand);
  } else {
    return null;
  }

  // 找出所有「可以贏的牌」，再選最小的那個
  const beating = candidates.filter(
    (c) => compareBigTwoHands(c, lastHandInfo) > 0,
  );
  if (beating.length === 0) return null;

  beating.sort((a, b) => compareBigTwoHands(a, b));
  return beating[0];
}
