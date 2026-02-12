import { createRouter, createWebHashHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import TexasHoldemView from "../views/TexasHoldemView.vue";
import BigTwoView from "../views/BigTwoView.vue";
import BlackjackView from "../views/BlackjackView.vue";

const routes = [
  { path: "/", name: "home", component: HomeView },
  { path: "/texas-holdem", name: "texas-holdem", component: TexasHoldemView },
  { path: "/big-two", name: "big-two", component: BigTwoView },
  { path: "/blackjack", name: "blackjack", component: BlackjackView },
];

const router = createRouter({
  history: createWebHashHistory(), // 或 createWebHistory()
  routes,
});

export default router;
