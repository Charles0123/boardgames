<template>
    <div class="texas">
      <h2>德州撲克 (Texas Hold'em)</h2>
  
      <div class="controls">
        <button @click="startNewGame">新局洗牌發牌</button>
        <button @click="revealNext" :disabled="!canRevealNext">
          {{ revealButtonText }}
        </button>
      </div>
  
      <section class="section">
        <h3>玩家手牌</h3>
        <div class="players">
          <div class="player" v-for="(p, i) in players" :key="i">
            <h4>{{ p.name }}</h4>
            <div class="cards">
              <PlayingCard v-for="c in p.cards" :key="c.id" :card="c" />
            </div>
            <div v-if="p.bestHand && stage === 3" class="hand-info">
              <p>
                最佳牌型：<strong>{{ p.bestHand.name }}</strong>
              </p>
            </div>
          </div>
        </div>
      </section>
  
      <section class="section">
        <h3>公共牌</h3>
        <div class="cards">
          <PlayingCard v-for="c in communityCards" :key="c.id" :card="c" />
        </div>
        <p class="hint">
          提示：翻完 River（5 張公共牌）後，會自動計算每位玩家最佳牌型與勝者。
        </p>
      </section>
  
      <section v-if="stage === 3" class="section result">
        <h3>勝負結果</h3>
        <p>{{ resultText }}</p>
        <div class="best-hands">
          <div v-for="(p, i) in players" :key="'best-' + i" class="best-hand">
            <h4>{{ p.name }}：{{ p.bestHand?.name }}</h4>
            <div class="cards">
              <PlayingCard
                v-for="card in p.bestHand.cards"
                :key="card.id + '-best'"
                :card="card"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  </template>
  
  <script>
  import { createStandardDeck, shuffle, drawCards } from '../utils/deck';
  import PlayingCard from '../components/PlayingCard.vue';
  import {
    evaluateBestOfSeven,
    compareHands,
  } from '../utils/texasHandEvaluator';
  
  export default {
    name: 'TexasHoldemView',
    components: { PlayingCard },
    data() {
      return {
        deck: [],
        players: [
          { name: '玩家 1', cards: [], bestHand: null },
          { name: '玩家 2', cards: [], bestHand: null },
        ],
        communityCards: [],
        stage: 0, // 0: 未開始, 1: Flop, 2: Turn, 3: River
        _flop: [],
        _turn: null,
        _river: null,
        resultText: '',
      };
    },
    computed: {
      canRevealNext() {
        return this.stage > 0 && this.stage < 3;
      },
      revealButtonText() {
        if (this.stage === 1) return '翻出 Turn（第 4 張公共牌）';
        if (this.stage === 2) return '翻出 River（第 5 張公共牌）';
        return '請先新局洗牌';
      },
    },
    methods: {
      startNewGame() {
        let deck = shuffle(createStandardDeck(false)); // 德州不使用鬼牌
  
        // 發玩家牌
        let res = drawCards(deck, 2);
        const p1 = res.cards;
        deck = res.deck;
  
        res = drawCards(deck, 2);
        const p2 = res.cards;
        deck = res.deck;
  
        // Flop
        res = drawCards(deck, 3);
        const flop = res.cards;
        deck = res.deck;
  
        // Turn
        res = drawCards(deck, 1);
        const turn = res.cards[0];
        deck = res.deck;
  
        // River
        res = drawCards(deck, 1);
        const river = res.cards[0];
        deck = res.deck;
  
        this.deck = deck;
        this.players[0].cards = p1;
        this.players[1].cards = p2;
        this.players[0].bestHand = null;
        this.players[1].bestHand = null;
        this._flop = flop;
        this._turn = turn;
        this._river = river;
        this.communityCards = [];
        this.stage = 1;
        this.communityCards = [...this._flop];
        this.resultText = '';
      },
      revealNext() {
        if (this.stage === 1) {
          this.communityCards = [...this._flop, this._turn];
          this.stage = 2;
        } else if (this.stage === 2) {
          this.communityCards = [...this._flop, this._turn, this._river];
          this.stage = 3;
          this.evaluateAllPlayers();
        }
      },
      evaluateAllPlayers() {
        // 對每位玩家：手牌 2 張 + 公共牌 5 張 → 7 張中挑最佳 5 張
        this.players = this.players.map((p) => {
          const seven = [...p.cards, ...this.communityCards];
          const bestHand = evaluateBestOfSeven(seven);
          return { ...p, bestHand };
        });
  
        // 比較玩家間牌型高低
        const [p1, p2] = this.players;
        const cmp = compareHands(p1.bestHand, p2.bestHand);
        if (cmp > 0) {
          this.resultText = '玩家 1 以「' + p1.bestHand.name + '」獲勝！';
        } else if (cmp < 0) {
          this.resultText = '玩家 2 以「' + p2.bestHand.name + '」獲勝！';
        } else {
          this.resultText = '雙方同樣牌型，平手（Split Pot）。';
        }
      },
    },
  };
  </script>
  
  <style scoped>
  .texas {
    max-width: 960px;
    margin: 0 auto;
  }
  
  .controls {
    display: flex;
    gap: 10px;
    margin-bottom: 16px;
  }
  
  button {
    padding: 6px 12px;
    border-radius: 6px;
    border: none;
    cursor: pointer;
    background: #06d6a0;
    color: #012622;
  }
  
  button:disabled {
    background: #555;
    cursor: not-allowed;
  }
  
  .section {
    background: rgba(0, 0, 0, 0.5);
    border-radius: 12px;
    padding: 12px 16px;
    margin-bottom: 14px;
  }
  
  .players {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }
  
  .player .cards {
    display: flex;
    flex-wrap: wrap;
  }
  
  .cards {
    display: flex;
    flex-wrap: wrap;
  }
  
  .hint {
    margin-top: 8px;
    font-size: 13px;
    color: #ddd;
  }
  
  .hand-info {
    margin-top: 6px;
    font-size: 14px;
  }
  
  .result {
    margin-top: 16px;
  }
  
  .best-hands {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 8px;
  }
  
  .best-hand .cards {
    margin-top: 4px;
  }
  </style>