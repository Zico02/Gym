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
  hero: { line1: "Push the door.", line2: "Lift the rest.", text: "Weights, cardio and coaching, from day one to your personal best.", secondary: "See pricing", image: "Black and yellow dumbbell with a steel handle" },
  programs: {
    title: "Room to work", text: "Solid equipment, and a plan for using it.",
    facilitiesTitle: "Facilities", programsTitle: "Programs",
    facilities: [
      ["Weights", "Barbells, dumbbells, benches and guided machines."],
      ["Cardio", "Treadmills, bikes and rowers."],
      ["Group classes", "Small groups, coached from start to finish."],
      ["Changing rooms", "To get from work to training, and back again."],
    ],
    programs: [
      ["Getting started", "Learn the basic lifts with a coach."],
      ["Strength", "Build your squat, press and deadlift."],
      ["Muscle gain", "Volume, consistency and tracked progress."],
      ["Weight loss", "Strength work and cardio at a pace you can keep."],
    ],
  },
  pricing: {
    title: "Pick your length", text: "Same access for everyone. The longer you commit, the less you pay per month.",
    plans: { MONTHLY: "Monthly", QUARTERLY: "Quarterly", YEARLY: "Yearly" },
    period: { MONTHLY: "for 1 month", QUARTERLY: "for 3 months", YEARLY: "for 12 months" },
    best: "Best value", perMonth: "About {x} per month", save: "Saves {x} compared with 12 monthly payments",
    referralNote: "The only plan that earns 1 free month for the person who referred you.", choose: "Choose {x}",
  },
  referral: {
    title: "Bring a friend, get 1 month free",
    steps: [
      ["Spread the word", "Invite someone who has never been a member."],
      ["They go yearly", "They give your name when they join and pay for a yearly subscription."],
      ["You get 1 month", "We add 1 month to the end of your subscription."],
    ],
    conditionTitle: "The condition", condition: "Your friend must take a yearly subscription. Monthly and quarterly plans do not earn the free month.",
    more: "Each friend counts once. Several yearly friends, several free months.",
  },
  coaches: {
    title: "The coaches", text: "Not sure about a lift? Ask.", placeholder: "Photo and name to be added",
    list: [["Strength coach", "Technique and heavy loads"], ["Cardio coach", "Endurance and weight loss"], ["Beginners' coach", "First steps and mobility"]],
  },
  schedule: {
    title: "Class schedule", example: "Example schedule, to be replaced with the real times.",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    classes: { strength: "Strength", hiit: "HIIT", mobility: "Mobility", cardio: "Cardio" }, none: "No classes",
  },
  gallery: {
    title: "Take a look", note: "The entrance is real. The other pictures are 3D renders until photos of the gym are added.",
    items: { facade: "The gym entrance: stone wall and black door", plates: "Stacked black and yellow weight plates", kettlebell: "Black kettlebell with a yellow band", barbell: "Loaded barbell on the floor" },
  },
  testimonials: { title: "They train here", badge: "Review to come", text: "This space is reserved for a real member's review.", author: "Member name" },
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
    title: "Come and see us", text: "Look for the stone wall and the black door.", formTitle: "Write to us", address: "Address", phone: "Phone",
    map: "Map of the gym", message: "Message", send: "Send", sending: "Sending…", sent: "Message sent. We will reply by phone.", whatsapp: "Message us on WhatsApp", directions: "Directions",
  },
  form: {
    title: "Join the gym", text: "It takes two minutes. We call you back to confirm.", name: "Full name", phone: "Phone", phoneHint: "Example: 06 12 34 56 78",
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
