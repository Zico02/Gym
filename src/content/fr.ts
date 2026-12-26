const fr = {
  name: "Français",
  currency: "MAD",
  meta: {
    title: "Salle de sport",
    description: "Musculation, cardio, cours collectifs et coaching. Abonnements au mois, au trimestre ou à l'année. Parrainez un ami en annuel et recevez 1 mois gratuit.",
  },
  nav: { programs: "La salle", pricing: "Tarifs", referral: "Parrainage", coaches: "Coachs", schedule: "Planning", contact: "Contact", menu: "Menu", close: "Fermer", skip: "Aller au contenu", home: "Accueil", language: "Langue", main: "Navigation principale" },
  join: "Je m'inscris",
  hero: { line1: "Pousse la porte.", line2: "Soulève le reste.", text: "Musculation, cardio et coaching, du premier jour au record personnel.", secondary: "Voir les tarifs", image: "Haltère noir et jaune avec poignée en acier" },
  programs: {
    title: "De la place pour travailler", text: "Du matériel solide, et un plan pour s'en servir.",
    facilitiesTitle: "Espaces", programsTitle: "Programmes",
    facilities: [
      ["Musculation", "Barres, haltères, bancs et machines guidées."],
      ["Cardio", "Tapis, vélos et rameurs."],
      ["Cours collectifs", "De petits groupes, encadrés du début à la fin."],
      ["Vestiaires", "Pour passer du travail à l'entraînement, et inversement."],
    ],
    programs: [
      ["Débuter", "Apprendre les mouvements de base avec un coach."],
      ["Force", "Progresser sur le squat, le développé et le soulevé de terre."],
      ["Prise de muscle", "Du volume, de la régularité, une progression suivie."],
      ["Perte de poids", "Renforcement et cardio, à un rythme tenable."],
    ],
  },
  pricing: {
    title: "Choisis ta durée", text: "Mêmes accès pour tous. Plus tu t'engages, moins tu paies par mois.",
    plans: { MONTHLY: "Mensuel", QUARTERLY: "Trimestriel", YEARLY: "Annuel" },
    period: { MONTHLY: "pour 1 mois", QUARTERLY: "pour 3 mois", YEARLY: "pour 12 mois" },
    best: "Meilleure offre", perMonth: "Soit environ {x} par mois", save: "{x} d'économie par rapport à 12 mois au tarif mensuel",
    referralNote: "Le seul abonnement qui donne 1 mois gratuit à la personne qui t'a parrainé.", choose: "Choisir {x}",
  },
  referral: {
    title: "Viens avec un ami, gagne 1 mois gratuit",
    steps: [
      ["Parle de la salle", "Invite une personne qui n'a jamais été membre."],
      ["Elle prend l'annuel", "Elle indique ton nom à l'inscription et règle son abonnement annuel."],
      ["Tu gagnes 1 mois", "Nous ajoutons 1 mois à la fin de ton abonnement."],
    ],
    conditionTitle: "La condition", condition: "Ton ami doit prendre un abonnement annuel. Les abonnements mensuel et trimestriel ne donnent pas droit au mois gratuit.",
    more: "Un ami compte une seule fois. Plusieurs amis en annuel, plusieurs mois gratuits.",
  },
  coaches: {
    title: "Les coachs", text: "Une question sur un mouvement ? Demande.", placeholder: "Photo et nom à ajouter",
    list: [["Coach force", "Technique et charges lourdes"], ["Coach cardio", "Endurance et perte de poids"], ["Coach débutants", "Premiers pas et mobilité"]],
  },
  schedule: {
    title: "Planning des cours", example: "Planning d'exemple, à remplacer par les vrais horaires.",
    days: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
    classes: { strength: "Force", hiit: "HIIT", mobility: "Mobilité", cardio: "Cardio" }, none: "Pas de cours",
  },
  gallery: {
    title: "En images", note: "La façade est réelle. Les autres visuels sont des rendus 3D, en attendant les photos de la salle.",
    items: { facade: "L'entrée de la salle : mur en pierre et porte noire", plates: "Disques noirs et jaunes empilés", kettlebell: "Kettlebell noir à bande jaune", barbell: "Barre chargée posée au sol" },
  },
  testimonials: { title: "Ils s'entraînent ici", badge: "Avis à venir", text: "Cet emplacement est réservé au témoignage d'un vrai membre.", author: "Nom du membre" },
  faq: {
    title: "Questions fréquentes",
    items: [
      ["Comment m'inscrire ?", "Remplis le formulaire d'inscription. Nous te contactons pour confirmer, et ton abonnement commence une fois le paiement reçu."],
      ["Je renouvelle avant la fin : est-ce que je perds des jours ?", "Non. La nouvelle période commence quand l'actuelle se termine."],
      ["Qui peut me parrainer ?", "Toute personne qui a déjà payé un abonnement ici. Indique son nom ou son numéro dans le formulaire."],
      ["Mon ami est passé du mensuel à l'annuel. Ça compte ?", "Oui. Dès que son abonnement annuel est payé, ton mois gratuit peut être ajouté."],
      ["Mon abonnement a expiré. Et mon mois gratuit ?", "Il commence le jour où nous l'ajoutons."],
    ],
  },
  contact: {
    title: "Passe nous voir", text: "Cherche le mur en pierre et la porte noire.", formTitle: "Écris-nous", address: "Adresse", phone: "Téléphone",
    map: "Carte de la salle", message: "Message", send: "Envoyer", sending: "Envoi…", sent: "Message envoyé. Nous te répondons par téléphone.", whatsapp: "Nous écrire sur WhatsApp", directions: "Itinéraire",
  },
  form: {
    title: "Inscription", text: "Deux minutes. Nous te rappelons pour confirmer.", name: "Nom complet", phone: "Téléphone", phoneHint: "Exemple : 06 12 34 56 78",
    plan: "Abonnement", referredBy: "Qui t'a parrainé ?", referredHint: "Nom ou téléphone d'un membre. Le mois gratuit demande un abonnement annuel.", optional: "facultatif",
    submit: "Envoyer ma demande", sending: "Envoi…", doneTitle: "Demande reçue", doneText: "Nous t'appelons pour confirmer. Ton abonnement commencera une fois le paiement reçu.", back: "Retour à l'accueil",
    privacy: "Tes coordonnées servent uniquement à te contacter au sujet de ton inscription.",
  },
  errors: {
    name: "Indique ton nom (2 à 80 caractères).", phone: "Indique un numéro valide, par exemple 06 12 34 56 78.", plan: "Choisis un abonnement.",
    message: "Écris ton message (5 à 2000 caractères).", tooLong: "Ce texte est trop long.", form: "Vérifie les champs signalés.",
    limited: "Trop d'envois. Réessaie dans quelques minutes.", server: "L'envoi a échoué. Réessaie.",
  } as Record<string, string>,
  notFound: { title: "Page introuvable", text: "Cette page n'existe pas ou a été déplacée." },
  failure: { title: "La page n'a pas pu se charger", text: "Réessaie dans un instant.", retry: "Réessayer" },
};

export type Dictionary = typeof fr;
export default fr;
