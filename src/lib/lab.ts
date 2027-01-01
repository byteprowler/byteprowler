export const experiments = [
  { slug: "artefact", name: "Third form", medium: "Sectional sculpture", description: "Rotate three interlocking fins. Pull the object apart to see how the sections meet." },
  { slug: "type-gravity", name: "Type gravity", medium: "Moving type", description: "Throw the letters of BYTEPROWLER into a physical typecase, then set the word again." },
  { slug: "material-studies", name: "Interference", medium: "Optical material", description: "Move a light across two overlapping gratings. Follow the banding where their waves meet." },
] as const;
export type Experiment = typeof experiments[number];
