import { createRouter, createWebHashHistory } from "vue-router";

// Hash URLs (#/costs) so GitHub Pages never 404s on refresh or shared links.
export const SECTIONS = [
  { path: "/cars", key: "cars", component: () => import("./views/CarsView.vue") },
  { path: "/costs", key: "costs", component: () => import("./views/CostsView.vue") },
  { path: "/steps", key: "process", component: () => import("./views/StepsView.vue") },
  { path: "/documents", key: "docs", component: () => import("./views/DocsView.vue") },
  // Not in the main menu (owner's request); still reachable at #/contacts.
  { path: "/contacts", key: "contacts", component: () => import("./views/ContactsView.vue"), hidden: true },
  { path: "/search", key: "search", component: () => import("./views/FindView.vue") }, // search engine (AutoTrader + CarGurus, live)
  { path: "/search/settings", key: "searchSettings", component: () => import("./views/SearchView.vue"), hidden: true }, // daily auto-search settings
] as const;

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "home", component: () => import("./views/LandingView.vue"), meta: { public: true } }, // public Québec Auto page
    { path: "/masini", name: "market", component: () => import("./views/MarketView.vue"), meta: { public: true } }, // public live car search
    { path: "/masina", name: "marketCar", component: () => import("./views/MarketCarView.vue"), meta: { public: true } }, // public car page
    ...SECTIONS.map(s => ({ path: s.path, name: s.key, component: s.component })),
    { path: "/admin", name: "admin", component: () => import("./views/AdminView.vue") }, // from the avatar menu, admins only
    { path: "/:any(.*)*", redirect: "/" },
  ],
  scrollBehavior: () => ({ top: 0 }),
});
