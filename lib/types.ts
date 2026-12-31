export const INTERESTS = {
  heritage: "Hidden heritage",
  food: "Local food",
  crafts: "Artisans and crafts",
  community: "Community life",
  nature: "Nature and villages",
  spiritual: "Sacred places",
} as const;
export type Interest = keyof typeof INTERESTS;
export const INTEREST_KEYS = Object.keys(INTERESTS) as Interest[];

export const EFFORT = { easy: "Easy", moderate: "Some walking", hard: "Steep or long walk" } as const;
export type Effort = keyof typeof EFFORT;

export type Status = "demo" | "pending" | "verified" | "rejected";

/** What anyone may see. */
export type Listing = {
  id: string;
  status: Status;
  title: string;
  titleNe?: string;
  story: string;
  storyNe?: string;
  etiquette: string;
  interests: Interest[];
  lat: number;
  lng: number;
  approximate: boolean;
  visitHours: number;
  priceNpr: number | null;
  effort: Effort;
  access: string;
  hostName?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  hasPhoto: boolean;
};

/** Stored on the server only. */
export type StoredListing = Omit<Listing, "hasPhoto"> & {
  hostHash?: string;
  hostPhone?: string;
  photo?: string;
  createdAt: string;
};

export type VisitRequest = {
  id: string;
  listingId: string;
  listingTitle: string;
  hostHash: string;
  name: string;
  contact: string;
  date: string;
  people: number;
  note: string;
  status: "new" | "accepted" | "declined";
  createdAt: string;
};
