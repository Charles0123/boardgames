<template>
    <div class="big-two">
      <h2>大老二 (Big Two) 玩家 vs 電腦</h2>
  
      <section class="section">
        <p>
          規則簡化版：只支援 <strong>單張、對子、五張牌型（順子、同花、葫蘆、鐵支、同花順）</strong>。
          出牌必須與桌面上牌組「張數相同」，且牌型比較後更大。
          誰先出完牌誰獲勝。
        </p>
        <button @click="startNewGame">重新發牌</button>
      </section>
  
      <section class="section">
        <h3>目前輪到：{{ currentTurn === 'player' ? '你' : '電腦' }}</h3>
        <p v-if="lastHandInfo">
          桌面上最後一手牌：{{ lastHandInfo.typeName }}（由
          {{ lastPlayedBy === 'player' ? '你' : '電腦' }} 出）
        </p>
        <p v-else>目前桌面沒有牌，你可以自由出牌。</p>
  
        <p class="status">{{ statusMessage }}</p>
      </section>
  
      <section class="section">
        <h3>電腦手牌（只顯示張數）</h3>
        <p>電腦剩餘張數：{{ aiHand.length }}</p>
      </section>
  
      <section class="section">
        <h3>你的手牌（點擊選牌，按「出牌」）</h3>
        <div class="cards">
          <div
            v-for="card in playerHand"
            :key="card.id"
            class="card-wrapper"
            :class="{ selected: isSelected(card) }"
            @click="onSelectCard(card)"
          >
            <PlayingCard :card="card" />
          </div>
        </div>
        <div class="actions">
          <button @click="playerPlay" :disabled="!canPlayerPlay">
            出牌
          </button>
          <button @click="playerPass" :disabled="!canPlayerPass">
            不跟（讓出此輪）
          </button>
        </div>
  
        <div class="played">
          <h4>你選擇要出的牌：</h4>
          <div class="cards">
            <PlayingCard
              v-for="c in selectedCards"
              :key="c.id + '-selected'"
              :card="c"
            />
          </div>
        </div>
      </section>
  
      <section class="section">
        <h3>桌面上最後一手牌</h3>
        <div class="cards">
          <PlayingCard
            v-for="c in lastPlayedCards"
            :key="c.id + '-last'"
            :card="c"
          />
        </div>
      </section>
  
      <section v-if="winner" class="section result">
        <h3>遊戲結束：{{ winner === 'player' ? '你獲勝！' : '電腦獲勝！' }}</h3>
      </section>
    </div>
  </template>
  
  <script>
  import { createStandardDeck, shuffle, drawCards } from '../utils/deck';
  import PlayingCard from '../components/PlayingCard.vue';
  import {
    sortBigTwoCards,
    analyzeBigTwoHand,
    compareBigTwoHands,
    removeCardsFromHand,
    chooseAiMove,
  } from '../utils/bigTwo';
  
  export default {
    name: 'BigTwoView',
    components: { PlayingCard },
    data() {
      return {
        playerHand: [],
        aiHand: [],
        selectedCards: [],
        lastPlayedCards: [],
        lastHandInfo: null,
        lastPlayedBy: null, // 'player' | 'ai'
        currentTurn: 'player',
        statusMessage: '',
        winner: null,
      };
    },
    computed: {
      canPlayerPlay() {
        return this.currentTurn === 'player' && !this.winner;
      },
      canPlayerPass() {
        return (
          this.currentTurn === 'player' && !!this.lastHandInfo && !this.winner
        );
      },
    },
    methods: {
      startNewGame() {
        let deck = shuffle(createStandardDeck(false)); // 52 張，不含 Joker
  
        // 玩家 13 張
        let res = drawCards(deck, 13);
        let player = sortBigTwoCards(res.cards);
        deck = res.deck;
  
        // 電腦 13 張
        res = drawCards(deck, 13);
        let ai = sortBigTwoCards(res.cards);
        deck = res.deck;
  
        this.playerHand = player;
        this.aiHand = ai;
        this.selectedCards = [];
        this.lastPlayedCards = [];
        this.lastHandInfo = null;
        this.lastPlayedBy = null;
        this.currentTurn = 'player'; // 簡化：每局由玩家先出
        this.statusMessage = '新局開始，請你先出牌。';
        this.winner = null;
      },
      isSelected(card) {
        return this.selectedCards.some((c) => c.id === card.id);
      },
      onSelectCard(card) {
        if (this.winner || this.currentTurn !== 'player') return;
        if (this.isSelected(card)) {
          this.selectedCards = this.selectedCards.filter((c) => c.id !== card.id);
        } else {
          this.selectedCards.push(card);
        }
      },
      playerPlay() {
        if (!this.canPlayerPlay) return;
        if (this.selectedCards.length === 0) {
          this.statusMessage = '請先選擇要出的牌。';
          return;
        }
  
        const info = analyzeBigTwoHand(this.selectedCards);
        if (!info) {
          this.statusMessage =
            '這組牌不是合法的大老二牌型（只支援單張、對子、五張牌型）。';
          return;
        }
  
        // 檢查是否可以「領先出牌」或「跟牌」。
        const isNewTrick =
          !this.lastHandInfo || this.lastPlayedBy === 'player';
        if (!isNewTrick) {
          // 需要跟電腦的牌
          if (info.size !== this.lastHandInfo.size) {
            this.statusMessage = '必須出與桌面相同張數的牌。';
            return;
          }
          if (compareBigTwoHands(info, this.lastHandInfo) <= 0) {
            this.statusMessage = '這手牌沒有贏過桌面上的牌。';
            return;
          }
        }
  
        // 合法出牌
        this.playerHand = removeCardsFromHand(
          this.playerHand,
          this.selectedCards,
        );
        this.lastPlayedCards = sortBigTwoCards(this.selectedCards);
        this.lastHandInfo = info;
        this.lastPlayedBy = 'player';
        this.selectedCards = [];
        this.statusMessage = `你出了：${info.typeName}。`;
  
        if (this.playerHand.length === 0) {
          this.winner = 'player';
          this.statusMessage = '你出完所有牌，獲勝！';
          return;
        }
  
        // 換電腦
        this.currentTurn = 'ai';
        setTimeout(this.aiTurn, 600);
      },
      playerPass() {
        if (!this.canPlayerPass) return;
        // 玩家讓出此輪，清空桌面，換電腦自由出牌
        this.statusMessage = '你選擇不跟，這一輪讓給電腦重新出牌。';
        this.lastPlayedCards = [];
        this.lastHandInfo = null;
        this.lastPlayedBy = null;
        this.selectedCards = [];
        this.currentTurn = 'ai';
        setTimeout(this.aiTurn, 600);
      },
      aiTurn() {
        if (this.winner) return;
  
        const isNewTrick = !this.lastHandInfo || this.lastPlayedBy === 'ai';
        const info = chooseAiMove(this.aiHand, this.lastHandInfo, isNewTrick);
  
        if (!info) {
          // 電腦沒有可以贏的牌或無合法牌：Pass，讓你自由出牌
          this.statusMessage = isNewTrick
            ? '電腦暫時不出牌。'
            : '電腦無法跟牌，輪到你自由出牌。';
          this.lastPlayedCards = [];
          this.lastHandInfo = null;
          this.lastPlayedBy = null;
          this.currentTurn = 'player';
          return;
        }
  
        // 電腦出牌
        this.aiHand = removeCardsFromHand(this.aiHand, info.cards);
        this.lastPlayedCards = sortBigTwoCards(info.cards);
        this.lastHandInfo = info;
        this.lastPlayedBy = 'ai';
        this.statusMessage = `電腦出了：${info.typeName}。`;
  
        if (this.aiHand.length === 0) {
          this.winner = 'ai';
          this.statusMessage = '電腦出完所有牌，你輸了。';
          return;
        }
  
        // 換你
        this.currentTurn = 'player';
      },
    },
    mounted() {
      this.startNewGame();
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
    display: flex;
    gap: 8px;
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
  
  .status {
    margin-top: 6px;
    font-size: 14px;
  }
  
  .played h4 {
    margin-bottom: 4px;
  }
  
  .result h3 {
    color: #ffd166;
  }
  </style>