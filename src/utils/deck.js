// src/utils/deck.js

const SUITS = [
  { code: "S", symbol: "♠", name: "黑桃", color: "black" },
  { code: "H", symbol: "♥", name: "紅心", color: "red" },
  { code: "C", symbol: "♣", name: "梅花", color: "black" },
  { code: "D", symbol: "♦", name: "方塊", color: "red" },
];

const RANKS = [
  { code: "A", value: 14, name: "A" },
  { code: "K", value: 13, name: "K" },
  { code: "Q", value: 12, name: "Q" },
  { code: "J", value: 11, name: "J" },
  { code: "10", value: 10, name: "10" },
  { code: "9", value: 9, name: "9" },
  { code: "8", value: 8, name: "8" },
  { code: "7", value: 7, name: "7" },
  { code: "6", value: 6, name: "6" },
  { code: "5", value: 5, name: "5" },
  { code: "4", value: 4, name: "4" },
  { code: "3", value: 3, name: "3" },
  { code: "2", value: 2, name: "2" },
];

export function createStandardDeck(includeJokers = true) {
  const deck = [];

  // 52 張
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${rank.code}${suit.code}`,
        suit: suit.code,
        suitSymbol: suit.symbol,
        suitName: suit.name,
        color: suit.color,
        rank: rank.code,
        rankValue: rank.value, // 撲克大小比較用（2~A）
      });
    }
  }

  if (includeJokers) {
    deck.push({
      id: "JOKER-BLACK",
      suit: "JOKER",
      suitSymbol: "🃏",
      suitName: "鬼牌",
      color: "black",
      rank: "Joker",
      rankValue: 15,
    });
    deck.push({
      id: "JOKER-RED",
      suit: "JOKER",
      suitSymbol: "🃏",
      suitName: "鬼牌",
      color: "red",
      rank: "Joker",
      rankValue: 15,
    });
  }

  return deck;
}

export function shuffle(deck) {
  const arr = [...deck];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function drawCards(deck, count) {
  const newDeck = [...deck];
  const cards = newDeck.splice(0, count);
  return { cards, deck: newDeck };
}
