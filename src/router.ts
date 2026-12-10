import { createRouter, createWebHashHistory } from "vue-router";

// Hash URLs (#/clients) so GitHub Pages never 404s on refresh or shared links.
// Admin panel (Dec 2026 rebuild from scratch, owner's direction): Requests · Clients (list + file) · Settings, in src/admin/.
const shell = () => import("./admin/AdminShell.vue");

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "home", component: () => import("./views/LandingView.vue"), meta: { public: true } }, // public Québec Auto page
    { path: "/masini", name: "market", component: () => import("./views/MarketView.vue"), meta: { public: true } }, // public live car search
    { path: "/cont", redirect: "/" }, // the account is a dropdown in the header now
    { path: "/masina", name: "marketCar", component: () => import("./views/MarketCarView.vue"), meta: { public: true } }, // public car page
    { path: "/", component: shell, children: [
      { path: "cereri", name: "requests", component: () => import("./admin/RequestsPage.vue") },
      { path: "clients/:id?", name: "clients", component: () => import("./admin/ClientsPage.vue") },
      { path: "admin", name: "settings", component: () => import("./admin/SettingsPage.vue") },
    ] },
    { path: "/steps", redirect: "/clients" }, { path: "/documents", redirect: "/clients" },
    // Old hub addresses: the bookmark and the extension still open #/cars?add=…
    { path: "/cars", redirect: to => ({ path: "/clients", query: to.query }) },
    { path: "/hub", redirect: "/clients" }, { path: "/costs", redirect: "/admin" }, { path: "/contacts", redirect: "/clients" },
    { path: "/search/:rest(.*)*", redirect: "/masini" },
    { path: "/:any(.*)*", redirect: "/" },
  ],
  scrollBehavior: (_to, _from, saved) => saved || { top: 0 }, // Back returns to where you were (the search page restores its own list first)
});
