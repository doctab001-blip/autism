/**
 * Plain “about this activity” lines. New wording for parents: everyday aims only,
 * no treatment claims. Not yet clinically reviewed. No imports, so the tests can load it.
 */
export interface Learning {
  /** What you are practising. */
  gain: string;
  /** Why it is worth doing at home. */
  why: string;
  /** Activities with the same group are suggested as similar. */
  group: "routine" | "connect" | "communicate" | "body" | "calm" | "change" | "focus" | "bed";
}

const l = (group: Learning["group"], gain: string, why: string): Learning => ({ group, gain, why });

export const LEARNING: Record<string, Learning> = {
  morningPicture: l("routine", "Following a short order of everyday jobs using pictures.", "Seeing what comes next can make mornings easier to manage."),
  firstThen: l("routine", "Doing one small task before something enjoyable.", "A clear order shows that the good thing is coming."),
  followLead: l("connect", "Sharing attention during play your child chose.", "Joining their interest gives you both something to enjoy together."),
  feelingFaces: l("communicate", "Noticing and naming a few feelings.", "A card or word for a feeling gives another way to tell you."),
  heavyWork: l("body", "Pushing, pulling and carrying at a steady pace.", "Some children feel more settled after using their muscles."),
  calmCorner: l("calm", "Knowing a quiet place to go to rest.", "A familiar spot gives somewhere to go when things feel like too much."),
  balloonBreath: l("calm", "Taking a few slow breaths together.", "Practised when calm, it may be easier to use later."),
  chooseTwo: l("communicate", "Picking between two things in any clear way.", "Having a say can make daily life feel more predictable and fair."),
  askWithCard: l("communicate", "Asking for something wanted by giving or touching a card.", "A way to ask that does not depend on speech."),
  waitAndSay: l("communicate", "Taking a turn to ask during a favourite game.", "A short pause leaves room for your child to start."),
  timerGame: l("change", "Seeing time run out before a small change.", "A timer shows when the change will happen."),
  warningJob: l("change", "Moving to the next thing with a warning and a job.", "Knowing early, and having a role, can make a change easier."),
  stopGo: l("body", "Starting and stopping movement on a signal.", "Stopping when asked is useful in play and outside."),
  copyMe: l("connect", "Watching and copying each other.", "Taking turns to copy is an easy way to connect."),
  delivery: l("body", "Carrying a light load from one place to another.", "A job with a clear end lets your child help."),
  rollBack: l("connect", "Waiting for a turn and passing it back.", "Back-and-forth play needs no words."),
  slowStretch: l("calm", "Moving slowly and then resting.", "A gentle way to finish and settle."),
  "quiet-hands": l("calm", "Resting the eyes and pausing for a moment.", "A short break that needs nothing but your hands."),
  "wall-push": l("body", "Using strong arms, then letting go.", "A quick reset you can do almost anywhere."),
  "tummy-teddy": l("calm", "Noticing breathing by watching a soft toy.", "Gives breathing something to look at."),
  "trace-hand": l("calm", "Matching a slow breath to a tracing finger.", "Something quiet to do that travels with you."),
  shelter: l("calm", "Choosing a quiet place of their own.", "A small space can help with a busy room."),
  "animal-walks": l("body", "Moving the whole body in different ways.", "An active break that is fun to share."),
  "shake-out": l("body", "Moving fast and then freezing.", "Lets out energy and ends with a clear stop."),
  "reach-jump": l("body", "Stretching, hopping and resting.", "A short burst of movement before sitting."),
  "kitchen-helper": l("body", "Helping to move real things at home.", "A real job can build independence."),
  "colour-hunt": l("focus", "Looking for something and bringing it back.", "A moving game with a clear goal."),
  "shoulder-taps": l("focus", "Copying a short tapping pattern.", "A small pattern to attend to before a task."),
  tightrope: l("focus", "Walking slowly and carefully along a line.", "Slowing down on purpose can help before a task."),
  "treasure-bag": l("focus", "Finding and guessing objects by touch.", "Turn taking with a little surprise."),
  "slow-mo": l("focus", "Doing a familiar action very slowly.", "Practises waiting and watching in a playful way."),
  "sort-it": l("focus", "Sorting things into two groups.", "A clear start and finish, and useful at tidy-up time."),
  "say-goodbye": l("change", "Ending screen time with their own hand.", "A set ending can make stopping less sudden."),
  "next-picture": l("change", "Seeing what comes after the screen.", "Something to move towards, not only something ending."),
  "window-look": l("change", "Looking far away after looking close.", "A gentle step between a screen and the next thing."),
  "carry-mission": l("change", "Leaving the screen with a job to do.", "Moving with a purpose can help the change along."),
  "draw-it": l("change", "Showing a favourite part on paper.", "Keeps the enjoyment while the screen is put away."),
  starfish: l("bed", "Stretching out and then going soft.", "A calm signal that the day is ending."),
  "goodnight-round": l("bed", "Saying goodnight in the same way.", "A repeated ending helps bedtime feel familiar."),
  "day-pictures": l("bed", "Looking back at today and ahead to tomorrow.", "Knowing tomorrow’s plan may ease worry."),
  "hand-squeeze": l("bed", "Asking for more or stop during gentle squeezes.", "Practises saying yes and no about touch."),
  "dim-down": l("bed", "Following the same quiet steps before sleep.", "Low light and a set order mark bedtime."),
  "i-spy": l("connect", "Looking and pointing together.", "Fills a wait with something shared."),
  "finger-people": l("connect", "Greeting and waiting for a reply.", "A tiny game for small spaces."),
  "five-things": l("calm", "Noticing what can be seen, heard and felt.", "Gives attention somewhere to rest while waiting."),
  "thumb-press": l("calm", "Pressing and then relaxing the hands.", "A quiet action for a queue or a car seat."),
  "story-chain": l("connect", "Adding an idea to a shared story.", "Any sound, word or point moves the story on."),
};

/** Up to three others in the same group that suit this age, then any others that suit it. */
export function similarTo(id: string, age: string, fits: (id: string, age: string) => boolean): string[] {
  const group = LEARNING[id]?.group;
  const others = Object.keys(LEARNING).filter((o) => o !== id && fits(o, age));
  const same = others.filter((o) => LEARNING[o].group === group);
  return (same.length ? same : others).slice(0, 3);
}

/** The same two lines for the board’s starting tasks, by their label. */
export const BOARD_LEARNING: Record<string, [gain: string, why: string]> = {
  "Wash hands": ["Doing the hand-washing steps.", "An everyday care skill used many times a day."],
  "Shoes on": ["Putting shoes on with less help.", "Makes getting out of the door easier."],
  "Play dough": ["Using hands to squeeze, roll and shape.", "Quiet hand play you can share."],
  "Tidy toys": ["Putting things back where they belong.", "A first household job with a clear end."],
  "Eat lunch": ["Sitting and eating at a regular time.", "A predictable point in the day."],
  "Brush teeth": ["Following the tooth-brushing order.", "A daily care habit."],
  Homework: ["Starting and finishing a set piece of work.", "Practises planning and stopping."],
  "Tidy room": ["Sorting and putting away.", "Builds responsibility for their own space."],
  "Set table": ["Laying out what each person needs.", "A real part in family meals."],
  "Pack bag": ["Checking what is needed for tomorrow.", "Fewer rushed mornings."],
  Shower: ["Managing a personal care routine.", "Supports independence and privacy."],
  Laundry: ["Sorting, washing and folding clothes.", "A practical skill for adult life."],
  "Help cook": ["Preparing part of a meal.", "A practical skill and time together."],
  "Take a walk": ["Getting out and moving at an easy pace.", "A regular break and change of scene."],
};
