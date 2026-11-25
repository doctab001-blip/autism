/**
 * Editorial photography (images.unsplash.com). Swap any URL here; alt text should describe
 * what the photo actually shows. The /board route deliberately uses no photography.
 */
const u = (id: string, w: number, q: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`;

export const IMAGERY = {
  hero: {
    src: u("photo-1587654780291-39c9404d746b", 1200, 85),
    alt: "A colourful heap of interlocking building bricks, a hands-on play material for family practice",
  },
  speech: {
    src: u("photo-1503454537195-1dcabb73ffb9", 1000, 80),
    alt: "A smiling child with paint on their face and arms, mid-play outdoors",
    position: "50% 18%",
  },
  behavior: {
    src: u("photo-1516627145497-ae6968895b74", 1000, 80),
    alt: "A young child holding a toy camera in a tidy, orderly playroom with shelves and wall stickers",
    position: "50% 35%",
  },
  sensory: {
    src: u("photo-1596464716127-f2a82984de30", 1000, 80),
    alt: "A child’s hands drawing on paper at a wooden table with markers, paint and smooth stones",
    position: "50% 55%",
  },
  environment: {
    src: u("photo-1513694203232-719a280e022f", 1200, 80),
    alt: "A calm, uncluttered living room with soft light, a plant and neutral colours",
  },
} as const;
