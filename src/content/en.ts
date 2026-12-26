import type { Dictionary } from "./fr";

const en: Dictionary = {
  name: "English",
  currency: "MAD",
  meta: {
    title: "Gym",
    description: "Weights, cardio, group classes and coaching. Monthly, quarterly and yearly plans. Bring a friend on a yearly plan and get 1 month free.",
  },
  nav: { programs: "The gym", pricing: "Pricing", referral: "Referral", coaches: "Coaches", schedule: "Schedule", contact: "Contact", menu: "Menu", close: "Close", skip: "Skip to content", home: "Home", language: "Language", main: "Main navigation" },
  join: "Join now",
  hero: { title: "We lift here.", text: "Weights, cardio and group classes, with coaches to teach you proper form.", secondary: "See pricing", image: "Black and yellow dumbbell with a steel handle" },
  programs: {
    title: "What are you here for?", text: "If you are not sure, start with the beginner program.",
    facilitiesTitle: "On site", programsTitle: "Programs",
    facilities: [
      ["Weights", "Barbells, dumbbells, benches and guided machines."],
      ["Cardio", "Treadmills, bikes and rowers."],
      ["Group classes", "Led by a coach. Times are in the schedule."],
      ["Changing rooms", "To change before and after your session."],
    ],
    programs: [
      ["Getting started", "Learn the basic lifts with a coach."],
      ["Strength", "Build your squat, press and deadlift."],
      ["Muscle gain", "A volume program, with your weights logged every session."],
      ["Weight loss", "Strength work and cardio, several times a week."],
    ],
  },
  pricing: {
    title: "Pricing", text: "Each plate on the bar is one month of membership.",
    plans: { MONTHLY: "Monthly", QUARTERLY: "Quarterly", YEARLY: "Yearly" },
    period: { MONTHLY: "for 1 month", QUARTERLY: "for 3 months", YEARLY: "for 12 months" },
    best: "Best value", perMonth: "about {x} per month", save: "Saves {x} compared with 12 monthly payments",
    referralNote: "The only plan that earns 1 free month for the person who referred you.", choose: "Choose {x}",
  },
  referral: {
    title: "Bring a friend, get 1 month free",
    steps: [
      ["You invite a friend", "Invite someone who has never been a member."],
      ["They go yearly", "They give your name when they join and pay for a yearly subscription."],
      ["You get 1 month", "We add 1 month to the end of your subscription."],
    ],
    conditionTitle: "The condition", condition: "Your friend must take a yearly subscription. Monthly and quarterly plans do not earn the free month.",
    more: "Each friend counts once, but you can refer several.", yours: "Your subscription", extra: "+1 month",
  },
  coaches: {
    title: "The coaches", text: "Not sure about a lift? Ask.", placeholder: "Name and photo to come",
    list: [["Strength coach", "Technique and heavy loads"], ["Cardio coach", "Endurance and weight loss"], ["Beginners' coach", "First steps and mobility"]],
  },
  schedule: {
    title: "Class schedule", example: "Example schedule, to be replaced with the real times.",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    classes: { strength: "Strength", hiit: "HIIT", mobility: "Mobility", cardio: "Cardio" }, none: "No classes",
  },
  gallery: {
    title: "The gym", note: "The entrance is a real photo. The equipment is a 3D image until photos of the gym are added.",
    items: { facade: "The gym entrance: stone wall and black door", rack: "Plates, a kettlebell and a dumbbell in front of a stone wall" },
  },
  testimonials: { title: "Member reviews", badge: "Example, to be replaced", text: "The first review from a real member will appear here.", author: "First name, member since…" },
  faq: {
    title: "Common questions",
    items: [
      ["How do I join?", "Fill in the join form. We contact you to confirm, and your subscription starts once the payment is received."],
      ["If I renew early, do I lose days?", "No. The new period starts when the current one ends."],
      ["Who can refer me?", "Anyone who has already paid for a subscription here. Give their name or number in the form."],
      ["My friend moved from monthly to yearly. Does it count?", "Yes. Once their yearly subscription is paid, your free month can be added."],
      ["My subscription has expired. What about my free month?", "It starts on the day we add it."],
    ],
  },
  contact: {
    title: "Find us", text: "Look for the stone wall and the black door.", formTitle: "Write to us", address: "Address", phone: "Phone",
    map: "Map of the gym", message: "Message", send: "Send", sending: "Sending…", sent: "Message sent. We will reply by phone.", whatsapp: "Message us on WhatsApp", directions: "Directions",
  },
  form: {
    title: "Join the gym", text: "Fill in the form and we will call you back to confirm.", name: "Full name", phone: "Phone", phoneHint: "Example: 06 12 34 56 78",
    plan: "Plan", referredBy: "Who referred you?", referredHint: "A member's name or phone. The free month requires a yearly subscription.", optional: "optional",
    submit: "Send my request", sending: "Sending…", doneTitle: "Request received", doneText: "We will call you to confirm. Your subscription starts once the payment is received.", back: "Back to home",
    privacy: "Your details are only used to contact you about joining.",
  },
  errors: {
    name: "Enter your name (2 to 80 characters).", phone: "Enter a valid number, for example 06 12 34 56 78.", plan: "Choose a plan.",
    message: "Write your message (5 to 2000 characters).", tooLong: "This text is too long.", form: "Check the highlighted fields.",
    limited: "Too many attempts. Try again in a few minutes.", server: "Sending failed. Try again.",
  },
  notFound: { title: "Page not found", text: "This page does not exist or has moved." },
  failure: { title: "The page could not load", text: "Try again in a moment.", retry: "Try again" },
};
export default en;
