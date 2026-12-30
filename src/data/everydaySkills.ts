/**
 * Everyday living skills. Drafts, not clinically reviewed: the screen must say so.
 * Only teen wording and pictures exist so far (public/steps/teen/{id}-{n}.webp).
 * `pictures` is how many of the three step pictures exist; add the rest later.
 */
export type TeenSkill = {
  id: string;
  title: string;
  helpfulToHave: string;
  steps: [string, string, string];
  successToday: string;
  stopIf: string;
  pictures: 1 | 3;
  /** Optional skills sit in a closed group under the main list. */
  optional?: boolean;
  /** Extra support for parents, closed by default. */
  parentNote?: string;
};

export const TEEN_SKILLS: TeenSkill[] = [
  {
    id: "wash-hands",
    title: "Wash hands",
    helpfulToHave: "A sink, soap and a towel.",
    steps: [
      "Check the water is warm, not hot, and wet your hands.",
      "Soap palms, backs and between fingers.",
      "Rinse, dry and hang up the towel.",
    ],
    successToday: "Any one part is done, such as drying.",
    stopIf: "The water, smell or noise upsets them. Change one thing and try another day.",
    pictures: 1,
  },
  {
    id: "brush-teeth",
    title: "Tooth-care routine",
    helpfulToHave: "A toothbrush (electric if they like it), toothpaste, a timer and a simple checklist.",
    steps: [
      "Check your list and set out brush and paste.",
      "Set your timer, then brush top and bottom.",
      "Spit, rinse the brush, put it away and tick your list.",
    ],
    successToday: "The brush touches lips or teeth, even briefly.",
    stopIf: "Gagging, clamping or panic. Never force. See a dentist for bleeding, pain or ongoing refusal.",
    pictures: 3,
  },
  {
    id: "get-dressed",
    title: "Get dressed",
    helpfulToHave: "Two easy outfits and a picture list. Give privacy.",
    steps: [
      "Choose one of two outfits and check it is the right way round.",
      "Close the door and follow your picture list at your own pace.",
      "Check your clothes, then tick your list.",
    ],
    successToday: "They finish one item on their own.",
    stopIf: "A fabric or label bothers them, or time pressure is building. Practise on a day with no rush.",
    pictures: 1,
  },
  {
    id: "shoes-on",
    title: "Shoes on",
    helpfulToHave: "Shoes with easy fasteners and a low seat.",
    steps: [
      "Check your list, sit down and line your shoes up with your feet.",
      "Loosen the shoe and slide your foot in.",
      "Fasten, check both feel comfortable, then tick your list.",
    ],
    successToday: "They close one strap.",
    stopIf: "The shoes pinch or leave marks. Check the fit.",
    pictures: 1,
  },
  {
    id: "tidy-one-box",
    title: "Tidy one area",
    helpfulToHave: "One box or tray and five things to put away.",
    steps: [
      "Pick one small area and one box or tray.",
      "Move five things, one at a time.",
      "Done. Take the tray where it belongs, then your own time.",
    ],
    successToday: "One thing goes in the tray.",
    stopIf: "Putting a favourite thing away causes distress. Leave that item out.",
    pictures: 1,
  },
  {
    id: "toilet-routine",
    title: "Toilet routine",
    helpfulToHave: "A private checklist, a timer and a foot support. Give privacy.",
    steps: [
      "Check your list at your set time, then go to the bathroom.",
      "Shut the door, sit with your feet supported and set your timer.",
      "Flush, wash your hands, then tick your list.",
    ],
    successToday: "They go into the bathroom or sit for a moment.",
    stopIf: "They are frightened. Never hold them on the seat. See a doctor for pain, constipation, blood, new wetting or soiling, or a sudden change.",
    pictures: 1,
  },
  {
    id: "meet-new-food",
    title: "Meet a new food",
    helpfulToHave: "One small piece of a new food, safe for their chewing and allergies, beside a food they like.",
    steps: [
      "Plate the new food on the side yourself.",
      "Watch, or look and smell if you want to.",
      "Leave it or try it; carry on with the meal.",
    ],
    successToday: "The new food stays on the table.",
    stopIf: "There is gagging, distress or any sign of allergy. Never push a taste. See a doctor or dietitian if the range of foods is very small or shrinking, or growth worries you.",
    pictures: 1,
  },
  {
    id: "stop-at-kerb",
    title: "Stop at the kerb",
    helpfulToHave: "A very quiet pavement and an agreed stop cue.",
    steps: [
      "Agree your stop cue and a safe route.",
      "Outside, stop together well back from the kerb.",
      "Look both ways; the adult makes the final call.",
    ],
    successToday: "They stop with you once.",
    stopIf: "They pull away or bolt. Practise indoors instead, and ask an occupational therapist about road safety. This practice never replaces adult supervision near traffic.",
    pictures: 1,
    parentNote: "Stay within reach and hold hands, or use the support you already use, near any road. In busy car parks, this may be an escort or the safety tether you already use.",
  },
  {
    id: "answer-to-name",
    title: "Answer to a signal",
    helpfulToHave: "A calm moment and one agreed signal.",
    steps: [
      "Agree one calm signal together, such as a tap on the table.",
      "Give the signal once and wait.",
      "When they look or pause, say what you need, briefly.",
    ],
    successToday: "Any sign they noticed, such as a pause.",
    stopIf: "They are absorbed or upset. Do not repeat the signal over and over. Ask for a hearing check if they often do not react to sounds.",
    pictures: 1,
    optional: true,
  },
  {
    id: "two-step",
    title: "Errand checklist",
    helpfulToHave: "A written or picture list with two familiar jobs.",
    steps: [
      "Check one errand you can already do on your own.",
      "Take a checklist with no more than two items.",
      "Do each one, then tick it off.",
    ],
    successToday: "Both jobs happen, with help if needed.",
    stopIf: "They freeze or get upset. Go back to one step.",
    pictures: 1,
    optional: true,
  },
  {
    id: "thread-or-trace",
    title: "Sketch, fold or craft",
    helpfulToHave: "Paper, pencils or a craft set they choose.",
    steps: [
      "Choose sketching, folding or craft set-up.",
      "Work at the same table while they try.",
      "Stop after a few minutes; showing it is optional.",
    ],
    successToday: "They make one line or one fold.",
    stopIf: "They mouth small objects or wrap a lace or cord around themselves. Always stay with them.",
    pictures: 1,
    optional: true,
  },
  {
    id: "my-turn-your-turn",
    title: "My turn, your turn",
    helpfulToHave: "A card or board game, or stacking blocks.",
    steps: [
      "Pick a card or co-op game they like.",
      "Take your turn, pass it over and wait.",
      "Play a few turns and end while it is still fun.",
    ],
    successToday: "They wait for one turn.",
    stopIf: "Waiting turns into distress. Shorten your turn or finish.",
    pictures: 1,
    optional: true,
  },
];
