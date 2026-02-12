<template>
    <div class="big-two">
      <h2>大老二 (Big Two)</h2>
  
      <section class="section">
        <p>
          大老二是華人地區常見的撲克牌遊戲，通常使用
          <strong>52 張牌，不含鬼牌</strong>。常見規則是
          <strong>2 最大，3 最小</strong>，花色大小常見為
          <strong>黑桃 &gt; 紅心 &gt; 方塊 &gt; 梅花</strong>。
        </p>
        <button @click="dealNewHand">發新牌（玩家 13 張）</button>
      </section>
  
      <section class="section">
        <h3>玩家手牌（點擊牌選取，按「出牌」）</h3>
        <div class="cards">
          <div
            v-for="card in playerHand"
            :key="card.id"
            class="card-wrapper"
            :class="{ selected: isSelected(card) }"
            @click="toggleSelect(card)"
          >
            <PlayingCard :card="card" />
          </div>
        </div>
        <div class="actions">
          <button @click="playSelected" :disabled="selectedCards.length === 0">
            出牌（示意，直接從手牌移除）
          </button>
        </div>
        <div class="played">
          <h4>本回合你出的牌：</h4>
          <div class="cards">
            <PlayingCard v-for="c in lastPlayed" :key="c.id" :card="c" />
          </div>
        </div>
      </section>
    </div>
  </template>
  
  <script>
  import { createStandardDeck, shuffle, drawCards } from '../utils/deck';
  import PlayingCard from '../components/PlayingCard.vue';
  
  export default {
    name: 'BigTwoView',
    components: { PlayingCard },
    data() {
      return {
        playerHand: [],
        selectedCards: [],
        lastPlayed: [],
      };
    },
    methods: {
      dealNewHand() {
        // 大老二只用 52 張，且通常不含 Joker
        let deck = shuffle(createStandardDeck(false));
        const { cards } = drawCards(deck, 13);
        // 依大老二習慣排序：先點數，再花色
        this.playerHand = cards.sort((a, b) => this.bigTwoCompare(a, b));
        this.selectedCards = [];
        this.lastPlayed = [];
      },
      bigTwoCompare(a, b) {
        // 大老二常見設定：3 最小 ... A ... 2 最大
        const order = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
        const suitOrder = ['C', 'D', 'H', 'S']; // 梅 < 方 < 紅 < 黑
  
        const rankDiff = order.indexOf(a.rank) - order.indexOf(b.rank);
        if (rankDiff !== 0) return rankDiff;
        return suitOrder.indexOf(a.suit) - suitOrder.indexOf(b.suit);
      },
      isSelected(card) {
        return this.selectedCards.some((c) => c.id === card.id);
      },
      toggleSelect(card) {
        if (this.isSelected(card)) {
          this.selectedCards = this.selectedCards.filter((c) => c.id !== card.id);
        } else {
          this.selectedCards.push(card);
        }
      },
      playSelected() {
        // 簡化：不檢查牌型，只做 UI 示範
        this.lastPlayed = [...this.selectedCards];
        const selectedIds = new Set(this.selectedCards.map((c) => c.id));
        this.playerHand = this.playerHand.filter((c) => !selectedIds.has(c.id));
        this.selectedCards = [];
      },
    },
    mounted() {
      this.dealNewHand();
    },
  };
  </script>
  
  <style scoped>
  .big-two {
    max-width: 960px;
    margin: 0 auto;
  }
  
  .section {
    background: rgba(0, 0, 0, 0.5);
    border-radius: 12px;
    padding: 12px 16px;
    margin-bottom: 14px;
  }
  
  .cards {
    display: flex;
    flex-wrap: wrap;
  }
  
  .card-wrapper {
    position: relative;
    transition: transform 0.15s, box-shadow 0.15s;
  }
  
  .card-wrapper.selected {
    transform: translateY(-10px);
    box-shadow: 0 6px 12px rgba(255, 255, 255, 0.4);
  }
  
  .actions {
    margin-top: 10px;
  }
  
  button {
    padding: 6px 12px;
    border-radius: 6px;
    border: none;
    cursor: pointer;
    background: #ffd166;
    color: #331400;
  }
  
  button:disabled {
    background: #555;
    cursor: not-allowed;
  }
  
  .played h4 {
    margin-bottom: 4px;
  }
  </style>