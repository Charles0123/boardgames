<template>
    <div class="blackjack">
      <h2>二十一點 (Blackjack)</h2>
  
      <section class="section">
        <p>
          玩家目標是讓自己的點數盡量接近 21 點但不能超過。J/Q/K 都算 10 點，
          A 可以算 1 或 11 點。
        </p>
        <button @click="startNewRound">新局</button>
      </section>
  
      <section class="section">
        <h3>莊家</h3>
        <div class="cards">
          <PlayingCard
            v-for="(card, index) in dealerCardsToShow"
            :key="card.id + index"
            :card="card"
          />
          <div v-if="hideDealerHole" class="card-back"></div>
        </div>
        <p v-if="!hideDealerHole">點數：{{ dealerScore }}</p>
      </section>
  
      <section class="section">
        <h3>玩家</h3>
        <div class="cards">
          <PlayingCard v-for="card in playerCards" :key="card.id" :card="card" />
        </div>
        <p>點數：{{ playerScore }}</p>
  
        <div class="actions">
          <button @click="hit" :disabled="!canHit">要牌 (Hit)</button>
          <button @click="stand" :disabled="!canStand">停牌 (Stand)</button>
        </div>
      </section>
  
      <section v-if="status !== 'idle'" class="section result">
        <h3>結果：{{ statusText }}</h3>
      </section>
    </div>
  </template>
  
  <script>
  import { createStandardDeck, shuffle, drawCards } from '../utils/deck';
  import PlayingCard from '../components/PlayingCard.vue';
  
  export default {
    name: 'BlackjackView',
    components: { PlayingCard },
    data() {
      return {
        deck: [],
        dealerCards: [],
        playerCards: [],
        status: 'idle', // idle, playing, player-bust, dealer-bust, player-win, dealer-win, push
        hideDealerHole: true,
      };
    },
    computed: {
      dealerScore() {
        return this.calculateBestScore(this.dealerCards);
      },
      playerScore() {
        return this.calculateBestScore(this.playerCards);
      },
      canHit() {
        return this.status === 'playing';
      },
      canStand() {
        return this.status === 'playing';
      },
      dealerCardsToShow() {
        // 如果還沒攤牌，就只顯示第一張（明牌）
        if (this.hideDealerHole && this.dealerCards.length > 0) {
          return [this.dealerCards[0]];
        }
        return this.dealerCards;
      },
      statusText() {
        switch (this.status) {
          case 'player-bust':
            return '玩家爆牌，莊家獲勝';
          case 'dealer-bust':
            return '莊家爆牌，玩家獲勝';
          case 'player-win':
            return '玩家獲勝';
          case 'dealer-win':
            return '莊家獲勝';
          case 'push':
            return '平手 (Push)';
          default:
            return '遊戲進行中';
        }
      },
    },
    methods: {
      startNewRound() {
        let deck = shuffle(createStandardDeck(false)); // 不用 Joker
        // 玩家兩張
        let res = drawCards(deck, 2);
        const player = res.cards;
        deck = res.deck;
        // 莊家兩張
        res = drawCards(deck, 2);
        const dealer = res.cards;
        deck = res.deck;
  
        this.deck = deck;
        this.playerCards = player;
        this.dealerCards = dealer;
        this.status = 'playing';
        this.hideDealerHole = true;
  
        // 如果一開始就 Blackjack，可依需求補充規則
      },
      calculateBestScore(cards) {
        // J/Q/K 都算 10，A 可 1 或 11
        let total = 0;
        let aceCount = 0;
  
        for (const card of cards) {
          if (card.rank === 'A') {
            aceCount += 1;
            total += 11;
          } else if (['K', 'Q', 'J'].includes(card.rank) || card.rank === '10') {
            total += 10;
          } else {
            total += Number(card.rank);
          }
        }
  
        // 如果爆牌，將 A 從 11 改成 1（每次 -10）
        while (total > 21 && aceCount > 0) {
          total -= 10;
          aceCount -= 1;
        }
  
        return total;
      },
      hit() {
        if (!this.canHit) return;
        const res = drawCards(this.deck, 1);
        const card = res.cards[0];
        this.deck = res.deck;
        this.playerCards.push(card);
  
        if (this.playerScore > 21) {
          this.status = 'player-bust';
          this.hideDealerHole = false;
        }
      },
      stand() {
        if (!this.canStand) return;
        this.hideDealerHole = false;
        // 莊家規則：小於 17 必須要牌
        while (this.dealerScore < 17) {
          const res = drawCards(this.deck, 1);
          const card = res.cards[0];
          this.deck = res.deck;
          this.dealerCards.push(card);
        }
  
        if (this.dealerScore > 21) {
          this.status = 'dealer-bust';
        } else if (this.dealerScore > this.playerScore) {
          this.status = 'dealer-win';
        } else if (this.dealerScore < this.playerScore) {
          this.status = 'player-win';
        } else {
          this.status = 'push';
        }
      },
    },
    mounted() {
      this.startNewRound();
    },
  };
  </script>
  
  <style scoped>
  .blackjack {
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
    align-items: center;
  }
  
  .card-back {
    width: 70px;
    height: 100px;
    border-radius: 8px;
    margin: 4px;
    background: repeating-linear-gradient(
        45deg,
        #1b4965,
        #1b4965 5px,
        #62b6cb 5px,
        #62b6cb 10px
      );
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.6);
  }
  
  .actions {
    margin-top: 10px;
    display: flex;
    gap: 10px;
  }
  
  button {
    padding: 6px 12px;
    border-radius: 6px;
    border: none;
    cursor: pointer;
    background: #118ab2;
    color: #f1faee;
  }
  
  button:disabled {
    background: #555;
    cursor: not-allowed;
  }
  
  .result h3 {
    color: #ffd166;
  }
  </style>