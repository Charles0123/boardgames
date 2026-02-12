<template>
    <div class="card" :class="[card.color, { joker: isJoker }]">
      <div class="corner top">
        <span>{{ rankLabel }}</span>
        <span>{{ suitSymbol }}</span>
      </div>
      <div class="center">
        <span v-if="!isJoker">{{ suitSymbol }}</span>
        <span v-else>🃏</span>
      </div>
      <div class="corner bottom">
        <span>{{ rankLabel }}</span>
        <span>{{ suitSymbol }}</span>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: 'PlayingCard',
    props: {
      card: {
        type: Object,
        required: true,
      },
    },
    computed: {
      isJoker() {
        return this.card.suit === 'JOKER';
      },
      rankLabel() {
        return this.isJoker ? 'Joker' : this.card.rank;
      },
      suitSymbol() {
        return this.isJoker ? '🃏' : this.card.suitSymbol;
      },
    },
  };
  </script>
  
  <style scoped>
  .card {
    width: 70px;
    height: 100px;
    border-radius: 8px;
    background: #fff;
    color: #111;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
    position: relative;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 4px;
  }
  
  .card.red {
    color: #c1121f;
  }
  
  .card.joker {
    background: linear-gradient(135deg, #fff, #ffe66d);
  }
  
  .corner {
    position: absolute;
    display: flex;
    flex-direction: column;
    font-size: 12px;
  }
  
  .corner.top {
    top: 4px;
    left: 6px;
    align-items: flex-start;
  }
  
  .corner.bottom {
    bottom: 4px;
    right: 6px;
    align-items: flex-end;
    transform: rotate(180deg);
  }
  
  .center span {
    font-size: 24px;
  }
  </style>