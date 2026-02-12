<template>
  <div class="home">
    <section class="intro">
      <h2>撲克牌（Playing Cards）介紹</h2>
      <p>
        撲克牌源自法國，是一種全球通用的卡牌遊戲用具。標準牌組共有
        <strong>54 張</strong>（其中 <strong>52 張正牌 + 2 張鬼牌 Joker</strong>）。
      </p>
      <ul>
        <li><strong>花色與四季</strong>：黑桃♠、紅心♥、梅花♣、方塊♦ 象徵四季。</li>
        <li><strong>星期與人物</strong>：52 張代表一年 52 週，J/Q/K 則象徵騎士、王后、國王。</li>
        <li><strong>大小順序</strong>：通常以 2 最小、A 最大，花色常見排序為 黑桃 &gt; 紅心 &gt; 方塊 &gt; 梅花（實際依遊戲規則而定）。</li>
      </ul>
    </section>

    <section class="games">
      <h3>本網站提供的遊戲</h3>
      <div class="game-links">
        <router-link to="/texas-holdem" class="game-card">
          <h4>德州撲克 (Texas Hold'em)</h4>
          <p>經典公共牌撲克遊戲，每人 2 張底牌 + 公共牌，拼湊 5 張最佳牌型。</p>
        </router-link>
        <router-link to="/big-two" class="game-card">
          <h4>大老二 (Big Two)</h4>
          <p>華人地區常見牌戲，以出牌大小決定順位，先出完牌者獲勝。</p>
        </router-link>
        <router-link to="/blackjack" class="game-card">
          <h4>二十一點 (Blackjack)</h4>
          <p>玩家對莊家，點數盡量接近 21 點但不能爆牌。</p>
        </router-link>
      </div>
    </section>

    <section class="deck-demo">
      <h3>標準 54 張牌示意（部分展示）</h3>
      <div class="cards-row">
        <PlayingCard v-for="card in sampleCards" :key="card.id" :card="card" />
      </div>
    </section>
  </div>
</template>

<script>
import { createStandardDeck } from '../utils/deck';
import PlayingCard from '../components/PlayingCard.vue';

export default {
  name: 'HomeView',
  components: { PlayingCard },
  data() {
    const deck = createStandardDeck(true);
    return {
      sampleCards: deck.slice(0, 12),
    };
  },
};
</script>

<style scoped>
.home {
  max-width: 960px;
  margin: 0 auto;
}

.intro,
.games,
.deck-demo {
  background: rgba(0, 0, 0, 0.5);
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 20px;
}

.game-links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.game-card {
  display: block;
  border-radius: 10px;
  padding: 12px 14px;
  text-decoration: none;
  color: #f5f5f5;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.game-card:hover {
  border-color: #06d6a0;
  background: rgba(6, 214, 160, 0.08);
}

.cards-row {
  display: flex;
  flex-wrap: wrap;
}
</style>