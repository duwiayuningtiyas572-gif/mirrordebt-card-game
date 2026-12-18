# mirrordebt-card-game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000&ref=duwi-ayuningtiyas)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/duwiayuningtiyas572-gif/mirrordebt-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000&ref=duwi-ayuningtiyas)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/duwiayuningtiyas572-gif/mirrordebt-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000&ref=duwi-ayuningtiyas)

**MIRRORDEBT: every card you play attacks you next turn unless you bind it — 144 cards, 8 suits, 36 bonds, 12 Debt Lords, 3 lanes.**

A complete card duel in the browser, offline, mouse + keyboard. Borrow a card into one of 3 lanes and it strikes the Debt Lord now — as a loan. At the start of your next turn an unbound loan flips to the Lord, strikes YOU for the same attack, and shatters. Escape the flip two ways, this turn only: bind it for half its cost (it stays yours and strikes every turn), or bond a second card onto it (one of 36 suit bonds binds it free, with a bonus). Challenge the Lord's lanes with a stronger or countering card to shatter them — lose, and the defender binds for free. The Lord's hand is face-up and his intent is announced every turn, so every plan can be read and countered.

## The inventory, all of it in the game

- **144 cards** — 8 suits (Ember ▲, Tide ●, Thorn ◆, Gale ≋, Stone ■, Bloom ✿, Void ☾, Mirror ✦, told apart by colour and shape) × 18 ranks, each named, priced 1–6◆, armed ATK 1–9, with a suit gift on landing. Browsable in the 144-card collection screen.
- **36 bonds** — 8 pure seals + 28 cross-suit pairs (clash / harmony / pact), each with its own bonus. Browsable in the 36-bond screen.
- **12 Debt Lords** — one ladder, twelve temperaments (swing / bind / bond / challenge), favoured suits and readable intent. Pick your creditor on the lords screen.
- **3 lanes, 40 life**, shared 144-card deck, shield, energy that grows 4→8, score, ledger log, title / win / loss screens, flip-slide-snap animation, particles, procedural WebAudio (M mutes).

## How to play

Click a hand card, then a lane — empty to borrow, yours to bond, the Lord's to challenge. Or keys: `1–7` pick a card, `Q/W/E` pick a lane, `B` bind your loan, `Space` end turn, `C` collection, `H` help, `Esc` menu.

## Run it

```sh
node serve.ts          # game at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes dossier.json
```

No build step, no network requests: `game/index.html` plus ES modules under `game/src/`, one job per file — `data-suits`, `data-cards`, `data-bonds`, `data-lords`, `engine-state`, `engine-rules` (the mirror rules), `engine-ai` (readable lord + intent), `render-cards`, `render-table`, `render-screens`, `fx-particles`, `audio-synth`, `input-controls`, `shots-staging`, `main`. `vendor/makefun-game.ts` is the kit library, unchanged.

Built for the make.fun bounty [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000?ref=duwi-ayuningtiyas) by [@duwi-ayuningtiyas](https://make.fun/@duwi-ayuningtiyas?ref=duwi-ayuningtiyas). MIT licensed.
