# YAATRI

Beyond the Destination. Locals share an experience in Nepali, a local group checks it, and travellers find it through "What's beyond this place?".

## Run it

You need Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. It works straight away and saves to a file in `.data/`. Delete that folder to start again.

## Demo, about 3 minutes

Use two browser windows: a normal one for the host, a private one for the verifier and traveller.

1. **Plan a journey:** scroll past the opening, then at Phewa Lake, choose only "Local food" and "Half day". Nobody has shared this yet.
2. **Host:** speak or type in Nepali, get the English, correct it, choose "Local food", tap the map, send.
3. **Verify:** the code is `demo`. Add a group name and publish.
4. **Plan a journey:** repeat step 1. The new listing is now in the route.
5. Open it and send a request. It appears on the **Host** page within 8 seconds.

## Switch on the extras

Copy `.env.example` to `.env.local`, fill in what you need, and restart.

| Setting | What it does |
|---|---|
| `GEMINI_API_KEY` | Turns the host's Nepali into an English draft. Without it, hosts write the English themselves. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Saves to Supabase. Run `supabase/schema.sql` first. Required on Vercel, where files don't persist. |
| `VERIFIER_CODE` | The verifier code. Required in production. |

Speaking works in Chrome and needs internet and a microphone. Chrome sends the audio to Google for recognition.

## Where things are

- `lib/journey.ts`: picks the stops. It is plain code, so it can only suggest places that exist.
- `lib/seed.ts`: the Pokhara demo entries. Check and correct these.
- `lib/store.ts`: saving, privacy and access checks.
- `app/api/draft/route.ts`: the AI instructions.
- `components/`: the screens. `Hero.tsx` is the opening animation.
- `public/far.webp`, `public/near.webp`: the two layers of the rendered mountain scene.

## Before real travellers use it

- Replace the demo entries with places you have visited, with permission from the people there.
- Add real accounts. A host's access is currently tied to one browser, and verifiers share one code.
- Add limits on how often forms can be sent, and a way to report or remove a listing.
- Publish a privacy notice, because hosts and travellers leave names and phone numbers.
- Move photos to Supabase Storage. They are currently saved with each listing.
