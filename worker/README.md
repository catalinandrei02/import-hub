# Québec Auto market API (Cloudflare Worker)

Live AutoTrader.ca search for the public page, around the owner's postal code (a secret, never in the repo).

Deploy once (in a terminal on your machine, signed in to *your* Cloudflare account):

    cd worker
    npx wrangler login              # opens the browser; sign in to Cloudflare
    npx wrangler secret put CENTER  # type the postal code when asked (e.g. A1A1A1)
    npx wrangler deploy             # prints https://quebecauto-market.<your-subdomain>.workers.dev

Deployed at https://quebecauto-market.quebecauto.workers.dev (the default in `src/lib/market.ts`; the
Actions variable `VITE_MARKET_API` overrides it).

Free plan: 100,000 requests a day; answers are cached 15 minutes.
