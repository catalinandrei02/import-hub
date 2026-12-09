// Fake market API for `vite --mode mock` and the e2e tests (never deployed).
const car = (i: number) => ({
  eng: i % 2 ? "45 TFSI" : "40 TDI",
  id: "m" + i, src: "autotrader", t: `${2020 + (i % 5)} Audi Q5 45 TFSI`, make: "Audi", model: "Q5", trim: i % 2 ? "Progressiv quattro" : "Komfort quattro",
  y: 2020 + (i % 5), p: 25000 + i * 1300, k: 90000 - i * 7000, tr: "Automatic", fu: i % 3 ? "Gasoline" : "Gas/Electric Hybrid", city: ["Laval", "Montréal", "Blainville", "Longueuil"][i % 4],
  d: 5 + i * 9, seller: i % 4 === 3 ? "" : "Sample Dealer " + i, st: i % 4 === 3 ? "private" : "dealer", img: [], u: `https://www.autotrader.ca/offers/audi-q5-sample-${i}-0000000000`, eval: i % 3,
});
export async function mockApi(path: string): Promise<any> {
  await new Promise(r => setTimeout(r, 120));
  const u = new URL("http://x" + path);
  if (u.pathname === "/search") {
    if (u.searchParams.get("make") !== "audi") return { hits: [], total: 0, next: null };
    const page = Number(u.searchParams.get("page")) || 1;
    return { hits: Array.from({ length: 8 }, (_, k) => car((page - 1) * 8 + k + 1)), total: 16, next: page < 2 ? 2 : null };
  }
  if (u.pathname === "/models") return { models: ["Q3", "Q5", "Q5 Sportback", "Q7"] };
  if (u.pathname === "/tr") return { text: "Un singur proprietar, fără accidente." };
  const i = Number((u.searchParams.get("u") || "").match(/sample-(\d+)/)?.[1] || 1);
  return { ...car(i), vin: "WA1BAAFY0M2000000", median: 27000, cat: 1, images: [], listed: "2026-11-20", carfax: true, desc: "Un seul propriétaire.\n\nOne owner, no accidents.",
    specs: { km: car(i).k, body: "SUV", color: "Black", seats: 5, doors: 4, trans: "Automatic", gears: 7, drive: "All Wheel Drive", fuel: "Gasoline", hp: 261, kw: 192, engine: "2.0 L", cyl: 4, upholstery: "Black" },
    eq: { comfortAndConvenience: ["Heated Seats", "Back-Up Camera", "Adaptive Cruise Control"], safetyAndSecurity: ["Blind spot monitor", "Lane departure warning system"], entertainmentAndMedia: ["Apple CarPlay"] } };
}
