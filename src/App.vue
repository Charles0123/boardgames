<template>
  <div id="app" class="app">
    <header class="app-header">
      <h1>撲克牌棋盤遊戲館</h1>
      <nav class="nav">
        <router-link to="/">撲克牌介紹</router-link>
        <router-link to="/texas-holdem">德州撲克</router-link>
        <router-link to="/big-two">大老二</router-link>
        <router-link to="/blackjack">二十一點</router-link>
      </nav>
    </header>

    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.app {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: radial-gradient(circle at top, #144 0, #021 60%, #000 100%);
  color: #f5f5f5;
  min-height: 100vh;
}

.app-header {
  padding: 16px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.app-header h1 {
  margin: 0;
  font-size: 24px;
}

.nav {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.nav a {
  color: #eee;
  text-decoration: none;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: rgba(255, 255, 255, 0.04);
  font-size: 14px;
}

.nav a.router-link-active {
  border-color: #ffd166;
  background: rgba(255, 209, 102, 0.1);
  color: #ffd166;
}

.app-main {
  padding: 20px;
}
</style>