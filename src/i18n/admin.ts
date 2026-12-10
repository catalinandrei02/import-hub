// Texts of the admin panel (Dec 2026 rebuild): Requests · Clients · Settings. RO default, EN, FR.
import type { Lang } from "./content";

const ro = {
  sPrices: "Prețurile noastre", sCalc: "Calculatorul de cost", sContact: "Contact afișat pe site", sRates: "Cursuri de azi (BCE, automat): {cad} €/CAD · {usd} €/USD", sSave: "Salvează setările", sOnly: "Doar adminii pot schimba setările.", sEmpty: "gol = nu apare pe site",
  f: { feeEur: "Import complet (€, cu TVA)", inspectEur: "Doar inspecție (€)", shipUsd: "Container Montréal → Rotterdam (USD)", fuelUsd: "Suprataxă combustibil (USD)", insPct: "Asigurare maritimă (%)", dutyPct: "Taxă vamală (%)", vatPct: "TVA la import (%)", marlogEur: "Vămuire Marlog (€)", roadEur: "Transport Olanda → Cluj (€)", rarEur: "RAR / omologare (€)", phone: "Telefon", email: "Email", whatsapp: "WhatsApp" },
  requests: "Cereri", clients: "Clienți", settings: "Setări", site: "Vezi site-ul", out: "Ieși",
  reqLead: "Mesajele trimise de pe site. Cele cu link de mașină devin clienți singure.", reqNone: "Nicio cerere nouă.",
  toClient: "Fă client", done: "Rezolvat", del: "Șterge", sure: "Sigur?", car: "Mașina", noCar: "fără link de mașină", isClient: "e deja client",
  search: "Caută client, mașină, VIN…", all: "Toți", active: "În lucru", finished: "Încheiați", none: "Niciun client.", add: "Client nou",
  addLink: "Link AutoTrader (opțional)", addName: "Numele clientului", create: "Creează", reading: "Citesc anunțul…", readFail: "Anunțul n-a putut fi citit; am creat clientul fără date.",
  back: "Înapoi", pick: "Alege un client din listă.", client: "Client", name: "Nume", phone: "Telefon", email: "Email",
  status: "Stadiu", title: "Mașina", year: "An", price: "Preț (CAD)", km: "Km", vin: "VIN", url: "Link anunț", notes: "Note",
  open: "Deschide anunțul", steps: "Pași", docs: "Documente", carfax: "Carfax", landed: "Cost estimat în Cluj", gstOn: "cu GST (persoană fizică)", gstOff: "fără GST (firmă)",
  saved: "Salvat", delClient: "Șterge clientul", photos: "poze", progress: "{d} din {n}",
  rates: "Cursuri și costuri", team: "Echipa", access: "Cereri de acces", accessNone: "Nicio cerere de acces.", approve: "Aprobă", reject: "Respinge",
  admin: "Admin", member: "Membru", makeAdmin: "Fă admin", makeMember: "Fă membru", you: "tu", remove: "Scoate",
  st: { watching: "Urmărit", contacted: "Contactat", offer: "Ofertă", inspection: "Inspecție", bought: "Cumpărat", shipped: "Pe drum", arrived: "Ajuns", dropped: "Renunțat" },
};
type A = typeof ro;
const en: A = {
  sPrices: "Our prices", sCalc: "Cost calculator", sContact: "Contact shown on the site", sRates: "Today's rates (ECB, automatic): {cad} €/CAD · {usd} €/USD", sSave: "Save settings", sOnly: "Only admins can change the settings.", sEmpty: "empty = not shown on the site",
  f: { feeEur: "Full import (€, VAT incl.)", inspectEur: "Inspection only (€)", shipUsd: "Container Montréal → Rotterdam (USD)", fuelUsd: "Fuel surcharge (USD)", insPct: "Marine insurance (%)", dutyPct: "Customs duty (%)", vatPct: "Import VAT (%)", marlogEur: "Marlog clearance (€)", roadEur: "Transport Netherlands → Cluj (€)", rarEur: "RAR approval (€)", phone: "Phone", email: "Email", whatsapp: "WhatsApp" },
  requests: "Requests", clients: "Clients", settings: "Settings", site: "View site", out: "Sign out",
  reqLead: "Messages sent from the site. Those with a car link become clients by themselves.", reqNone: "No new requests.",
  toClient: "Make client", done: "Done", del: "Delete", sure: "Sure?", car: "Car", noCar: "no car link", isClient: "already a client",
  search: "Search client, car, VIN…", all: "All", active: "In progress", finished: "Finished", none: "No clients.", add: "New client",
  addLink: "AutoTrader link (optional)", addName: "Client's name", create: "Create", reading: "Reading the listing…", readFail: "The listing couldn't be read; the client was created without car data.",
  back: "Back", pick: "Pick a client from the list.", client: "Client", name: "Name", phone: "Phone", email: "Email",
  status: "Stage", title: "Car", year: "Year", price: "Price (CAD)", km: "Km", vin: "VIN", url: "Listing link", notes: "Notes",
  open: "Open the listing", steps: "Steps", docs: "Documents", carfax: "Carfax", landed: "Estimated cost in Cluj", gstOn: "with GST (individual)", gstOff: "without GST (company)",
  saved: "Saved", delClient: "Delete client", photos: "photos", progress: "{d} of {n}",
  rates: "Rates and costs", team: "Team", access: "Access requests", accessNone: "No access requests.", approve: "Approve", reject: "Reject",
  admin: "Admin", member: "Member", makeAdmin: "Make admin", makeMember: "Make member", you: "you", remove: "Remove",
  st: { watching: "Watching", contacted: "Contacted", offer: "Offer", inspection: "Inspection", bought: "Bought", shipped: "On the way", arrived: "Arrived", dropped: "Dropped" },
};
const fr: A = {
  sPrices: "Nos prix", sCalc: "Calculateur de coût", sContact: "Contact affiché sur le site", sRates: "Taux du jour (BCE, automatique) : {cad} €/$ CA · {usd} €/$ US", sSave: "Enregistrer les réglages", sOnly: "Seuls les admins peuvent modifier les réglages.", sEmpty: "vide = non affiché sur le site",
  f: { feeEur: "Importation complète (€, TVA incl.)", inspectEur: "Inspection seule (€)", shipUsd: "Conteneur Montréal → Rotterdam ($ US)", fuelUsd: "Surcharge carburant ($ US)", insPct: "Assurance maritime (%)", dutyPct: "Droits de douane (%)", vatPct: "TVA à l'importation (%)", marlogEur: "Dédouanement Marlog (€)", roadEur: "Transport Pays-Bas → Cluj (€)", rarEur: "Homologation RAR (€)", phone: "Téléphone", email: "Courriel", whatsapp: "WhatsApp" },
  requests: "Demandes", clients: "Clients", settings: "Réglages", site: "Voir le site", out: "Se déconnecter",
  reqLead: "Messages envoyés depuis le site. Ceux avec un lien de véhicule deviennent des clients d'eux-mêmes.", reqNone: "Aucune nouvelle demande.",
  toClient: "Créer le client", done: "Traité", del: "Supprimer", sure: "Sûr ?", car: "Véhicule", noCar: "sans lien de véhicule", isClient: "déjà client",
  search: "Chercher client, véhicule, NIV…", all: "Tous", active: "En cours", finished: "Terminés", none: "Aucun client.", add: "Nouveau client",
  addLink: "Lien AutoTrader (facultatif)", addName: "Nom du client", create: "Créer", reading: "Lecture de l'annonce…", readFail: "L'annonce n'a pas pu être lue ; le client a été créé sans données du véhicule.",
  back: "Retour", pick: "Choisissez un client dans la liste.", client: "Client", name: "Nom", phone: "Téléphone", email: "Courriel",
  status: "Étape", title: "Véhicule", year: "Année", price: "Prix (CAD)", km: "Km", vin: "NIV", url: "Lien de l'annonce", notes: "Notes",
  open: "Ouvrir l'annonce", steps: "Étapes", docs: "Documents", carfax: "Carfax", landed: "Coût estimé à Cluj", gstOn: "avec TPS (particulier)", gstOff: "sans TPS (entreprise)",
  saved: "Enregistré", delClient: "Supprimer le client", photos: "photos", progress: "{d} sur {n}",
  rates: "Taux et coûts", team: "Équipe", access: "Demandes d'accès", accessNone: "Aucune demande d'accès.", approve: "Approuver", reject: "Refuser",
  admin: "Admin", member: "Membre", makeAdmin: "Nommer admin", makeMember: "Nommer membre", you: "vous", remove: "Retirer",
  st: { watching: "Suivi", contacted: "Contacté", offer: "Offre", inspection: "Inspection", bought: "Acheté", shipped: "En route", arrived: "Arrivé", dropped: "Abandonné" },
};
export const ADM: Record<Lang, A> = { ro, en, fr };
