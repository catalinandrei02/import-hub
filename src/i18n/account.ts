// Texts for customer accounts on the public pages (sign in, saved cars, saved searches, my account). RO default, EN, FR.
import type { Lang } from "./content";

const ro = {
  login: "Intră", my: "Contul meu", title: "Contul tău", lead: "Salvează mașinile care îți plac și căutările tale. Vezi pe loc când scade prețul.",
  google: "Continuă cu Google", or: "sau cu email", email: "Email", pass: "Parolă", name: "Prenume", in: "Intră", up: "Creează cont",
  toUp: "N-ai cont? Creează unul", toIn: "Ai deja cont? Intră", forgot: "Ai uitat parola?", resetSent: "Ți-am trimis un email pentru parola nouă.",
  needName: "Scrie-ți prenumele.", hi: "Bună, {n}", out: "Ieși din cont",
  cars: "Mașini salvate", noCars: "Încă nicio mașină salvată. Apasă ♡ pe o mașină din căutare.", search: "Caută mașini",
  searches: "Căutări salvate", noSearches: "Încă nicio căutare salvată. În căutare, apasă „Salvează căutarea”.",
  saveSearch: "Salvează căutarea", savedSearch: "Căutare salvată", open: "Deschide", remove: "Șterge",
  save: "Salvează", saved: "Salvată", savedAt: "salvată la {p}", now: "acum", downBy: "▼ {v} mai ieftină", upBy: "▲ {v} mai scumpă", gone: "Anunțul nu mai e disponibil",
  any: "Orice", allMakes: "Toate mărcile", years: "Ani", price: "Preț", engine: "Motor",
  reqSent: "Hub-ul e doar pentru echipă. Am trimis o cerere de acces; pagina se deschide singură după aprobare.", reqFail: "Hub-ul e doar pentru echipă. Cererea de acces n-a putut fi trimisă; încearcă din nou mai târziu.",
  needIn: "Intră în cont ca să salvezi mașini și căutări.", alerts: "Curând: email când scade prețul sau apar mașini noi pentru căutările tale.",
};
type A = typeof ro;
const en: A = {
  login: "Sign in", my: "My account", title: "Your account", lead: "Save the cars you like and your searches. See right away when a price drops.",
  google: "Continue with Google", or: "or with email", email: "Email", pass: "Password", name: "First name", in: "Sign in", up: "Create account",
  toUp: "No account? Create one", toIn: "Already have one? Sign in", forgot: "Forgot your password?", resetSent: "We've emailed you a link for a new password.",
  needName: "Type your first name.", hi: "Hi, {n}", out: "Sign out",
  cars: "Saved cars", noCars: "No saved cars yet. Tap ♡ on a car in the search.", search: "Search cars",
  searches: "Saved searches", noSearches: "No saved searches yet. In the search, tap \"Save search\".",
  saveSearch: "Save search", savedSearch: "Search saved", open: "Open", remove: "Remove",
  save: "Save", saved: "Saved", savedAt: "saved at {p}", now: "now", downBy: "▼ {v} cheaper", upBy: "▲ {v} more", gone: "The listing is no longer available",
  any: "Any", allMakes: "All makes", years: "Years", price: "Price", engine: "Engine",
  reqSent: "The hub is for the team only. We've sent an access request; this page opens by itself once it's approved.", reqFail: "The hub is for the team only. The access request couldn't be sent; try again later.",
  needIn: "Sign in to save cars and searches.", alerts: "Coming soon: an email when a price drops or new cars match your searches.",
};
const fr: A = {
  login: "Se connecter", my: "Mon compte", title: "Votre compte", lead: "Enregistrez les véhicules qui vous plaisent et vos recherches. Voyez tout de suite quand un prix baisse.",
  google: "Continuer avec Google", or: "ou par courriel", email: "Courriel", pass: "Mot de passe", name: "Prénom", in: "Se connecter", up: "Créer un compte",
  toUp: "Pas de compte ? Créez-en un", toIn: "Déjà un compte ? Connectez-vous", forgot: "Mot de passe oublié ?", resetSent: "Nous vous avons envoyé un courriel pour un nouveau mot de passe.",
  needName: "Écrivez votre prénom.", hi: "Bonjour, {n}", out: "Se déconnecter",
  cars: "Véhicules enregistrés", noCars: "Aucun véhicule enregistré. Touchez ♡ sur un véhicule de la recherche.", search: "Chercher des véhicules",
  searches: "Recherches enregistrées", noSearches: "Aucune recherche enregistrée. Dans la recherche, touchez « Enregistrer la recherche ».",
  saveSearch: "Enregistrer la recherche", savedSearch: "Recherche enregistrée", open: "Ouvrir", remove: "Supprimer",
  save: "Enregistrer", saved: "Enregistré", savedAt: "enregistré à {p}", now: "maintenant", downBy: "▼ {v} moins cher", upBy: "▲ {v} plus cher", gone: "L'annonce n'est plus disponible",
  any: "Tous", allMakes: "Toutes les marques", years: "Années", price: "Prix", engine: "Moteur",
  reqSent: "Le hub est réservé à l'équipe. Une demande d'accès a été envoyée ; la page s'ouvre d'elle-même après approbation.", reqFail: "Le hub est réservé à l'équipe. La demande d'accès n'a pas pu être envoyée ; réessayez plus tard.",
  needIn: "Connectez-vous pour enregistrer des véhicules et des recherches.", alerts: "Bientôt : un courriel quand un prix baisse ou que de nouveaux véhicules correspondent à vos recherches.",
};
export const ACCT: Record<Lang, A> = { ro, en, fr };
