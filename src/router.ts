import { createRouter, createWebHashHistory } from "vue-router";

// Hash URLs (#/clients) so GitHub Pages never 404s on refresh or shared links.
// Hub (Dec 2026 rebuild, owner's direction): Clients · Steps · Documents. Settings (team, rates, extension) sit in the avatar menu.
export const SECTIONS = [
  { path: "/clients", key: "clients", component: () => import("./views/CarsView.vue") },
  { path: "/steps", key: "process", component: () => import("./views/StepsView.vue") },
  { path: "/documents", key: "docs", component: () => import("./views/DocsView.vue") },
] as const;

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "home", component: () => import("./views/LandingView.vue"), meta: { public: true } }, // public Québec Auto page
    { path: "/masini", name: "market", component: () => import("./views/MarketView.vue"), meta: { public: true } }, // public live car search
    { path: "/cont", name: "account", component: () => import("./views/AccountView.vue"), meta: { public: true } }, // customer accounts
    { path: "/masina", name: "marketCar", component: () => import("./views/MarketCarView.vue"), meta: { public: true } }, // public car page
    ...SECTIONS.map(s => ({ path: s.path, name: s.key, component: s.component })),
    { path: "/admin", name: "admin", component: () => import("./views/AdminView.vue") }, // Settings, from the avatar menu
    // Old hub addresses: the bookmark and the extension still open #/cars?add=…
    { path: "/cars", redirect: to => ({ path: "/clients", query: to.query }) },
    { path: "/hub", redirect: "/clients" }, { path: "/costs", redirect: "/admin" }, { path: "/contacts", redirect: "/clients" },
    { path: "/search/:rest(.*)*", redirect: "/masini" },
    { path: "/:any(.*)*", redirect: "/" },
  ],
  scrollBehavior: (_to, _from, saved) => saved || { top: 0 }, // Back returns to where you were (the search page restores its own list first)
});
