// Public Québec Auto page (LandingView.vue), RO / EN / FR. Brand and fee in one place.
export const BRAND = "Québec Auto";
export const FEE_EUR = 1500; // VAT included
export const ROAD_CLUJ_EUR = 1000; // car transporter Netherlands → Cluj (we only operate in Cluj), indicative
type L = {
  nav: [string, string][]; cars: string; cta: string; login: string; hubOpen: string;
  h1: string; sub: string; ctaCalc: string; proof: string[];
  whyH: string; why: [string, string][];
  howH: string; how: [string, string][];
  calcH: string; calcLead: string; price: string; seller: string; dealer: string; priv: string;
  rows: string[]; total: string; calcNote: string;
  priceH: string; packs: [string, string, string][]; priceNote: string;
  faqH: string; faq: [string, string][];
  formH: string; formLead: string; f: { name: string; phone: string; email: string; want: string; budget: string; msg: string; consent: string; send: string };
  sent: string; err: string; need: string;
  foot: string; ext: string; sMake: string; sModel: string; sArea: string; sAreaNote: string; sGo: string;
};
const ro: L = {
  cars: "Mașini de vânzare",
  nav: [["#cum", "Cum funcționează"], ["#calculator", "Calculator"], ["#preturi", "Preț"], ["#intrebari", "Întrebări"]],
  cta: "Cere o ofertă", login: "Intră", hubOpen: "Deschide hub-ul",
  h1: "Mașina ta din Québec",
  sub: "Cumpărăm de la dealeri și particulari din Québec, nu de la licitații cu mașini avariate. Taxă fixă de 1.500 € cu TVA pentru verificare și intermediere; transportul, taxele de import și RAR-ul se plătesc separat.",
  ctaCalc: "Calculează costul", proof: ["Inspecție pe loc înainte de cumpărare", "Plătești direct vânzătorului", "Costul total, pe fiecare mașină"],
  whyH: "De ce altfel decât importurile din SUA",
  why: [
    ["Dealeri, nu licitații", "Mașini din stocul dealerilor și de la particulari din Québec, cu istoric. Nu cumpărăm din Copart sau IAAI mașini avariate după poze."],
    ["Cineva al nostru, la fața locului", "Partenerul nostru din Montréal vede mașina, o scanează cu VCDS/OBDeleven, face poze și îți trimite raportul înainte să plătești."],
    ["Taxă fixă, costuri la vedere", "1.500 € cu TVA pentru verificare și intermediere, indiferent de prețul mașinii. Transportul, taxele de import și RAR-ul le vezi separat, pe fiecare mașină, cu istoricul prețului din anunț."],
    ["Banii tăi nu trec prin noi", "Mașina se cumpără pe numele tău și o plătești direct vânzătorului, prin bancă. Noi încasăm doar taxa noastră."],
    ["Urmărești totul online", "Ai cont în portalul nostru: anunțurile găsite, raportul de inspecție, Carfax, actele și fiecare pas, pe mașina ta."],
    ["Mașini pentru iarnă", "Mașinile din Québec sunt făcute pentru ierni grele, des cu încălzire, tracțiune integrală și dotări bune. Kilometrii sunt în km."],
  ],
  howH: "Cum funcționează",
  how: [
    ["Ne spui ce cauți", "Model, buget, ani, km și ce dotări sunt obligatorii. Semnăm un contract de intermediere."],
    ["Îți trimitem variante", "3–5 mașini din Québec, cu costul total, istoricul de preț și verificarea VIN, Carfax și RDPRM."],
    ["Inspecție la Montréal", "Mașina aleasă e văzută pe loc, scanată și fotografiată. Primești raportul în română."],
    ["Cumperi pe numele tău", "Negociem noi; tu plătești vânzătorul direct. Mașina pleacă din Canada fără taxele din Québec."],
    ["Transport și vamă", "Container Montréal → Rotterdam, vămuire la Roosendaal. Transportul până în România îl oferim prin parteneri."],
    ["Înmatriculare", "Te ajutăm cu dosarul RAR și cu actele pentru înmatriculare."],
  ],
  calcH: "Cât te costă, adusă în Cluj", calcLead: "Prețul mașinii din anunț, în dolari canadieni:",
  price: "Prețul din anunț (CAD)", seller: "Vânzător", dealer: "Dealer", priv: "Particular",
  rows: ["Mașina", "GST 5 % (dealer)", "Transport maritim (orientativ)", "Asigurare maritimă 1,5 %", "Taxă vamală 10 % (orientativ)", "TVA 21 %", "Vamă și port (NL)", "Transport Olanda → Cluj (orientativ)", "RAR (omologare)", "Taxa Québec Auto (TVA inclus)"],
  total: "Total estimat, în Cluj",
  calcNote: "Estimare cu cursul de 0,64 €/CAD. Taxa noastră de 1.500 € acoperă doar verificarea și intermedierea; celelalte rânduri sunt costuri separate, plătite la costul real. Transportul (maritim și Olanda → Cluj) și vama sunt orientative; asigurarea maritimă e 1,5 % din prețul mașinii. Oferta finală are cursul și prețurile zilei.",
  priceH: "Un singur preț",
  packs: [["Căutare", "300 €", "Variante din Québec cu cost total și până la 2 inspecții. Se scade din taxă dacă cumperi prin noi."], ["Intermediere completă", "1.500 €", "Căutare, inspecție, negocierea și intermedierea vânzării, organizarea exportului și a importului. TVA inclus. Nu include containerul, taxele de import, transportul în România și RAR-ul."], ["Doar inspecție", "150 €", "Ai găsit singur o mașină în zona Montréal? O verificăm pe loc."]],
  priceNote: "Prețurile includ TVA. Containerul (transportul maritim), taxa vamală și TVA-ul de import, transportul în România și RAR-ul nu sunt incluse; le plătești separat, la costul real, iar transportul și RAR-ul le putem organiza prin parteneri.",
  faqH: "Întrebări",
  faq: [
    ["Ce include taxa de 1.500 €?", "Verificarea mașinii (VIN, Carfax, RDPRM și inspecția la Montréal), negocierea și intermedierea vânzării, plus organizarea exportului și a importului. Nu include prețul containerului, taxa vamală și TVA-ul de import, transportul în România și RAR-ul: acestea se plătesc separat, la costul real."],
    ["Doar din Québec?", "Da: Montréal și zona metropolitană, unde partenerul nostru poate vedea mașina. Așa putem garanta inspecția."],
    ["Cât durează?", "De obicei 6–10 săptămâni de la plată până la mașina vămuită în Olanda; transportul în România mai adaugă câteva zile."],
    ["Pot importa orice mașină?", "Mașini pe benzină și diesel, fără credit sau leasing pe ele. Electricele și plug-in-urile au reguli speciale la transport; întreabă-ne."],
    ["Ce se întâmplă dacă mașina are probleme?", "De aceea o vedem înainte să plătești. Dacă inspecția găsește probleme, nu cumperi și căutăm alta."],
    ["De ce Canada și nu SUA?", "Pentru că lucrăm cu mașini întregi de la dealeri, nu cu mașini avariate de la licitații, și avem pe cineva al nostru la fața locului."],
  ],
  formH: "Cere o ofertă", formLead: "Spune-ne ce mașină cauți. Îți răspundem în 24 de ore.",
  f: { name: "Nume", phone: "Telefon", email: "Email", want: "Ce mașină cauți", budget: "Buget (€)", msg: "Altceva de știut", consent: "Sunt de acord să fiu contactat pentru această cerere.", send: "Trimite cererea" },
  sent: "Mulțumim! Am primit cererea și te contactăm în 24 de ore.", err: "N-am putut trimite cererea. Încearcă din nou.", need: "Completează numele, un telefon sau un email și bifează acordul.",
  foot: "Québec Auto · Import de mașini din Québec în România · Costuri orientative; oferta finală are prețurile zilei.", ext: "Pentru echipă: descarcă extensia Chrome", sMake: "Marcă", sModel: "Model", sArea: "Montréal + 100 km", sAreaNote: "Căutăm la dealeri și particulari din Québec, în jurul Montréalului", sGo: "Caută mașina",
};
const en: L = {
  cars: "Cars for sale",
  nav: [["#cum", "How it works"], ["#calculator", "Calculator"], ["#preturi", "Price"], ["#intrebari", "Questions"]],
  cta: "Ask for an offer", login: "Sign in", hubOpen: "Open the hub",
  h1: "Your car from Québec",
  sub: "We buy from dealers and private sellers in Québec, not from auctions of damaged cars. A fixed fee of 1,500 € with VAT for checking and brokering; shipping, import taxes and RAR are paid separately.",
  ctaCalc: "Work out the cost", proof: ["Inspected in person before you buy", "You pay the seller directly", "The full cost, for every car"],
  whyH: "Not like the US imports",
  why: [
    ["Dealers, not auctions", "Cars from dealer stock and private sellers in Québec, with history. We don't buy damaged cars off photos from Copart or IAAI."],
    ["Someone of ours, on the spot", "Our partner in Montréal sees the car, scans it with VCDS/OBDeleven, takes photos and sends you the report before you pay."],
    ["Fixed fee, costs in view", "1,500 € with VAT for checking and brokering, whatever the car costs. Shipping, import taxes and RAR are shown separately for each car, with the listing's price history."],
    ["Your money doesn't go through us", "The car is bought in your name and you pay the seller directly, by bank. We only take our fee."],
    ["Follow everything online", "You get an account in our portal: the cars found, the inspection report, Carfax, the papers and every step, for your car."],
    ["Cars built for winter", "Québec cars are made for hard winters, often with heating, all-wheel drive and good equipment. Mileage is in km."],
  ],
  howH: "How it works",
  how: [
    ["Tell us what you want", "Model, budget, years, km and must-have equipment. We sign a brokerage contract."],
    ["We send you options", "3–5 cars from Québec, with the full cost, price history and VIN, Carfax and RDPRM checks."],
    ["Inspection in Montréal", "The car you pick is seen in person, scanned and photographed. You get the report."],
    ["You buy in your name", "We negotiate; you pay the seller directly. The car leaves Canada without Québec taxes."],
    ["Shipping and customs", "Container Montréal → Rotterdam, clearance in Roosendaal. Transport to Romania through our partners."],
    ["Registration", "We help with the RAR file and the registration papers."],
  ],
  calcH: "What it costs, delivered to Cluj", calcLead: "The car's listed price, in Canadian dollars:",
  price: "Listed price (CAD)", seller: "Seller", dealer: "Dealer", priv: "Private",
  rows: ["The car", "GST 5 % (dealer)", "Ocean freight (indicative)", "Marine insurance 1.5 %", "Customs duty 10 % (indicative)", "VAT 21 %", "Customs and port (NL)", "Transport Netherlands → Cluj (indicative)", "RAR (registration approval)", "Québec Auto fee (VAT incl.)"],
  total: "Estimated total, in Cluj",
  calcNote: "Estimate at 0.64 €/CAD. Our 1,500 € fee covers only checking and brokering; the other lines are separate costs, paid at cost. Transport (sea and Netherlands → Cluj) and customs are indicative; marine insurance is 1.5 % of the car price. The final offer uses the day's rates and prices.",
  priceH: "One price",
  packs: [["Search", "300 €", "Options from Québec with the full cost and up to 2 inspections. Deducted from the fee if you buy through us."], ["Full brokerage", "1,500 €", "Search, inspection, negotiating and brokering the sale, arranging the export and the import. VAT included. Doesn't include the container, import taxes, transport to Romania or RAR."], ["Inspection only", "150 €", "Found a car around Montréal yourself? We check it in person."]],
  priceNote: "Prices include VAT. The container (ocean freight), import duty and VAT, transport to Romania and RAR aren't included; you pay them separately at cost, and we can arrange transport and RAR through partners.",
  faqH: "Questions",
  faq: [
    ["What does the 1,500 € fee include?", "Checking the car (VIN, Carfax, RDPRM and the inspection in Montréal), negotiating and brokering the sale, and arranging the export and import. It doesn't include the container, import duty and VAT, transport to Romania or RAR: those are paid separately, at cost."],
    ["Only Québec?", "Yes: Montréal and the metropolitan area, where our partner can see the car. That's how we can promise the inspection."],
    ["How long does it take?", "Usually 6–10 weeks from payment to the car cleared in the Netherlands; transport to Romania adds a few days."],
    ["Can I import any car?", "Petrol and diesel cars with no loan or lease on them. Electric and plug-in cars have special shipping rules; ask us."],
    ["What if the car has problems?", "That's why we see it before you pay. If the inspection finds problems, you don't buy and we look for another."],
    ["Why Canada and not the US?", "Because we work with whole cars from dealers, not damaged cars from auctions, and we have someone of ours on the spot."],
  ],
  formH: "Ask for an offer", formLead: "Tell us which car you're looking for. We answer within 24 hours.",
  f: { name: "Name", phone: "Phone", email: "Email", want: "Which car you want", budget: "Budget (€)", msg: "Anything else", consent: "I agree to be contacted about this request.", send: "Send the request" },
  sent: "Thank you! We got your request and will contact you within 24 hours.", err: "Couldn't send the request. Please try again.", need: "Fill in your name, a phone or an email, and tick the consent box.",
  foot: "Québec Auto · Car imports from Québec to Romania · Costs are estimates; the final offer uses the day's prices.", ext: "For the team: download the Chrome extension", sMake: "Make", sModel: "Model", sArea: "Montréal + 100 km", sAreaNote: "We search Québec dealers and private sellers around Montréal", sGo: "Find my car",
};
const fr: L = {
  cars: "Véhicules à vendre",
  nav: [["#cum", "Comment ça marche"], ["#calculator", "Calculateur"], ["#preturi", "Prix"], ["#intrebari", "Questions"]],
  cta: "Demander une offre", login: "Se connecter", hubOpen: "Ouvrir le hub",
  h1: "Votre auto du Québec",
  sub: "Nous achetons chez des concessionnaires et des particuliers du Québec, pas aux enchères de véhicules accidentés. Frais fixes de 1 500 € TVA incluse pour la vérification et le courtage ; le transport, les taxes d'importation et la RAR se paient à part.",
  ctaCalc: "Calculer le coût", proof: ["Inspection sur place avant l'achat", "Vous payez le vendeur directement", "Le coût total, pour chaque véhicule"],
  whyH: "Pas comme les importations des États-Unis",
  why: [
    ["Concessionnaires, pas enchères", "Des véhicules en stock chez des concessionnaires et chez des particuliers du Québec, avec historique. Pas de véhicules accidentés achetés sur photo chez Copart ou IAAI."],
    ["Quelqu'un à nous, sur place", "Notre partenaire à Montréal voit le véhicule, le diagnostique avec VCDS/OBDeleven, le photographie et vous envoie le rapport avant que vous payiez."],
    ["Frais fixes, coûts visibles", "1 500 € TVA incluse pour la vérification et le courtage, quel que soit le prix du véhicule. Le transport, les taxes d'importation et la RAR sont indiqués à part pour chaque véhicule, avec l'historique de prix."],
    ["Votre argent ne passe pas par nous", "Le véhicule est acheté à votre nom et vous payez le vendeur directement, par virement. Nous ne touchons que nos frais."],
    ["Suivez tout en ligne", "Vous avez un compte sur notre portail : les véhicules trouvés, le rapport d'inspection, Carfax, les documents et chaque étape."],
    ["Faits pour l'hiver", "Les véhicules du Québec sont faits pour des hivers rudes, souvent bien équipés et à traction intégrale. Le kilométrage est en km."],
  ],
  howH: "Comment ça marche",
  how: [
    ["Dites-nous ce que vous cherchez", "Modèle, budget, années, km et équipements obligatoires. Nous signons un contrat de courtage."],
    ["Nous vous envoyons des options", "3 à 5 véhicules du Québec, avec le coût total, l'historique de prix et les vérifications NIV, Carfax et RDPRM."],
    ["Inspection à Montréal", "Le véhicule choisi est vu sur place, diagnostiqué et photographié. Vous recevez le rapport."],
    ["Vous achetez à votre nom", "Nous négocions ; vous payez le vendeur directement. Le véhicule quitte le Canada sans les taxes du Québec."],
    ["Transport et douane", "Conteneur Montréal → Rotterdam, dédouanement à Roosendaal. Transport vers la Roumanie par nos partenaires."],
    ["Immatriculation", "Nous vous aidons avec le dossier RAR et les documents d'immatriculation."],
  ],
  calcH: "Ce que ça coûte, livré à Cluj", calcLead: "Le prix de l'annonce, en dollars canadiens :",
  price: "Prix de l'annonce ($ CA)", seller: "Vendeur", dealer: "Concessionnaire", priv: "Particulier",
  rows: ["Le véhicule", "TPS 5 % (concessionnaire)", "Fret maritime (indicatif)", "Assurance maritime 1,5 %", "Droits de douane 10 % (indicatif)", "TVA 21 %", "Douane et port (NL)", "Transport Pays-Bas → Cluj (indicatif)", "RAR (homologation)", "Frais Québec Auto (TVA incl.)"],
  total: "Total estimé, à Cluj",
  calcNote: "Estimation à 0,64 €/$ CA. Nos frais de 1 500 € couvrent seulement la vérification et le courtage ; les autres lignes sont des coûts séparés, payés au prix coûtant. Le transport (maritime et Pays-Bas → Cluj) et la douane sont indicatifs ; l'assurance maritime est de 1,5 % du prix. L'offre finale utilise les taux du jour.",
  priceH: "Un seul prix",
  packs: [["Recherche", "300 €", "Des options au Québec avec le coût total et jusqu'à 2 inspections. Déduit des frais si vous achetez par nous."], ["Courtage complet", "1 500 €", "Recherche, inspection, négociation et courtage de la vente, organisation de l'export et de l'import. TVA incluse. Ne comprend pas le conteneur, les taxes d'importation, le transport vers la Roumanie ni la RAR."], ["Inspection seule", "150 €", "Vous avez trouvé un véhicule dans la région de Montréal ? Nous le vérifions sur place."]],
  priceNote: "Les prix incluent la TVA. Le conteneur (fret maritime), les droits et la TVA d'importation, le transport vers la Roumanie et la RAR ne sont pas inclus ; vous les payez à part, au prix coûtant, et nous pouvons organiser le transport et la RAR par des partenaires.",
  faqH: "Questions",
  faq: [
    ["Que comprennent les frais de 1 500 € ?", "La vérification du véhicule (NIV, Carfax, RDPRM et l'inspection à Montréal), la négociation et le courtage de la vente, et l'organisation de l'export et de l'import. Ils ne comprennent pas le conteneur, les droits et la TVA d'importation, le transport vers la Roumanie ni la RAR : ceux-ci se paient à part, au prix coûtant."],
    ["Seulement le Québec ?", "Oui : Montréal et la région métropolitaine, où notre partenaire peut voir le véhicule. C'est ce qui nous permet de garantir l'inspection."],
    ["Combien de temps ?", "En général 6 à 10 semaines du paiement au véhicule dédouané aux Pays-Bas ; le transport vers la Roumanie ajoute quelques jours."],
    ["Puis-je importer n'importe quel véhicule ?", "Essence et diesel, sans prêt ni location. Les électriques et hybrides rechargeables ont des règles de transport particulières ; demandez-nous."],
    ["Et si le véhicule a des problèmes ?", "C'est pour ça que nous le voyons avant que vous payiez. Si l'inspection trouve des problèmes, vous n'achetez pas et nous en cherchons un autre."],
    ["Pourquoi le Canada et pas les États-Unis ?", "Parce que nous travaillons avec des véhicules intacts de concessionnaires, pas avec des véhicules accidentés d'enchères, et nous avons quelqu'un sur place."],
  ],
  formH: "Demander une offre", formLead: "Dites-nous quel véhicule vous cherchez. Réponse sous 24 heures.",
  f: { name: "Nom", phone: "Téléphone", email: "Courriel", want: "Quel véhicule vous cherchez", budget: "Budget (€)", msg: "Autre chose à savoir", consent: "J'accepte d'être contacté au sujet de cette demande.", send: "Envoyer la demande" },
  sent: "Merci ! Nous avons reçu votre demande et vous contactons sous 24 heures.", err: "Impossible d'envoyer la demande. Réessayez.", need: "Indiquez votre nom, un téléphone ou un courriel, et cochez l'accord.",
  foot: "Québec Auto · Importation de véhicules du Québec vers la Roumanie · Coûts indicatifs ; l'offre finale utilise les prix du jour.", ext: "Pour l'équipe : télécharger l'extension Chrome", sMake: "Marque", sModel: "Modèle", sArea: "Montréal + 100 km", sAreaNote: "Nous cherchons chez les concessionnaires et particuliers du Québec, autour de Montréal", sGo: "Trouver mon auto",
};
export const LANDING: Record<"ro" | "en" | "fr", L> = { ro, en, fr };
