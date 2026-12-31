import type { StoredListing } from "./types";

/**
 * Demo data. The places are real, but positions are approximate and nobody local has checked the text.
 * Visit, correct and replace these before showing YAATRI to real travellers.
 */
const demo = (l: Omit<StoredListing, "status" | "approximate" | "createdAt" | "priceNpr">): StoredListing => ({
  ...l, status: "demo", approximate: true, priceNpr: null, createdAt: "2026-12-31T00:00:00.000Z",
});

export const SEED: StoredListing[] = [
  demo({ id: "phewa-lake", title: "Phewa Lake", titleNe: "फेवा ताल", lat: 28.2096, lng: 83.956, visitHours: 1.5, effort: "easy", interests: ["nature", "spiritual"],
    story: "Most visits to Pokhara start here. Rowing boats cross to Tal Barahi, a small temple on an island in the lake that is still used for daily worship.",
    etiquette: "Take off your shoes before entering the temple. Ask before photographing people at prayer.",
    access: "Flat path along the Lakeside shore. Reaching the temple means stepping in and out of a boat." }),
  demo({ id: "old-bazaar", title: "Pokhara Old Bazaar", titleNe: "पुरानो बजार", lat: 28.2325, lng: 83.985, visitHours: 1.5, effort: "easy", interests: ["heritage", "community"],
    story: "Before Lakeside had hotels, trade happened here. Brick houses with carved wooden windows, built by Newar merchants, still stand along the old street between newer shops.",
    etiquette: "These are homes and working shops. Ask before you step into a courtyard or photograph a doorway.",
    access: "Paved street with traffic and few footpaths." }),
  demo({ id: "bindhyabasini", title: "Bindhyabasini Temple", titleNe: "विन्ध्यवासिनी मन्दिर", lat: 28.238, lng: 83.984, visitHours: 1, effort: "moderate", interests: ["spiritual", "heritage"],
    story: "A hilltop temple to the goddess Bindhyabasini, above the old town. Families come for weddings and worship, and the hill looks north to the Annapurna range on clear days.",
    etiquette: "Remove shoes at the shrine and keep clear of ceremonies unless you are invited closer.",
    access: "Stone steps up from the road." }),
  demo({ id: "tashi-palkhel", title: "Tashi Palkhel Tibetan Settlement", lat: 28.262, lng: 83.944, visitHours: 1.5, effort: "easy", interests: ["crafts", "community", "spiritual"],
    story: "A Tibetan community settled at Hyangja, north of Pokhara. It has a monastery, and it is known for hand-knotted wool carpets.",
    etiquette: "Walk clockwise around the prayer wheels and stupa. Ask before entering during prayers.",
    access: "Beside the Baglung highway. Mostly level inside." }),
  demo({ id: "peace-pagoda", title: "World Peace Pagoda", titleNe: "शान्ति स्तूप", lat: 28.2011, lng: 83.9446, visitHours: 1.5, effort: "hard", interests: ["nature", "spiritual"],
    story: "A white Buddhist stupa on the ridge south of Phewa Lake, with the lake below and the Annapurna range behind it.",
    etiquette: "This is a quiet place. Keep your voice low and take off your shoes on the platform.",
    access: "Forest trail uphill from the lake, or a road followed by steps." }),
  demo({ id: "sarangkot", title: "Sarangkot", titleNe: "सराङकोट", lat: 28.244, lng: 83.9486, visitHours: 2, effort: "moderate", interests: ["nature"],
    story: "The ridge above Pokhara where people gather in the dark to watch first light reach Machhapuchhre and the Annapurnas.",
    etiquette: "Paths run between houses and fields. Stay on them, and keep noise down before sunrise.",
    access: "Road close to the top, then steps to the viewpoint." }),
  demo({ id: "mountain-museum", title: "International Mountain Museum", lat: 28.1903, lng: 83.981, visitHours: 2, effort: "easy", interests: ["heritage"],
    story: "Exhibits on the Himalaya, the communities who live among the mountains, and the history of climbing them.",
    etiquette: "Follow the signs about photography inside.",
    access: "Road access to the entrance. Ask the museum about step-free routes." }),
  demo({ id: "begnas-lake", title: "Begnas Lake", titleNe: "बेगनास ताल", lat: 28.17, lng: 84.095, visitHours: 2.5, effort: "easy", interests: ["nature", "community"],
    story: "A quieter lake east of the city, with fishing boats, rice terraces and farming villages on the hills between Begnas and Rupa lakes.",
    etiquette: "The shore is a working place for fishers. Give nets and boats space.",
    access: "Road to the lake. Village paths above it are uneven." }),
  demo({ id: "dhampus", title: "Dhampus", titleNe: "धम्पुस", lat: 28.3, lng: 83.85, visitHours: 3, effort: "moderate", interests: ["community", "nature"],
    story: "A Gurung village on a ridge northwest of Pokhara, with stone houses, terraced fields and a wide view of the Annapurnas.",
    etiquette: "Greet people with namaste, and ask before walking through fields or photographing homes.",
    access: "Reached by hill road or an uphill walk. The road can be rough after rain." }),
  demo({ id: "ghandruk", title: "Ghandruk", titleNe: "घान्द्रुक", lat: 28.3767, lng: 83.807, visitHours: 5, effort: "hard", interests: ["community", "heritage", "nature"],
    story: "One of the best-known Gurung villages, with stone lanes, slate roofs and small museums of household tools and dress.",
    etiquette: "Dress modestly, and ask before entering a home or courtyard.",
    access: "Long hill road, then stone steps through the village. Check permit rules for the Annapurna Conservation Area first." }),
];
