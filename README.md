# Land of Opportunity

**Stake a claim. Survive year one.**

A paperwork survival game. You open a small business in America — and then the envelopes start arriving. Franchise tax bills, payroll temptations, health inspections, scam mail, demand letters, and one very patient auditor. Every legal rule in the game is real. Most players don't make it to month 12.

**Two modes:**
- **Survive Year One** — do it right, if you can afford to.
- **Chaos Mode** — speedrun to a shutdown order. (You will learn more this way. We don't make the rules. Well, California makes the rules.)

## Play

Static site, no build step, no backend, no login. Serve the folder any way you like:

```
python3 -m http.server 4173
```

## What's real and what isn't

- **Legal citations are real** (California Labor Code, FTB, CDTFA, EDD, DIR, FEHA, Unruh Act) and each card shows its source.
- **In-game dollar amounts are simplified for play.** Real penalties depend on facts; the game keeps the direction and the order of magnitude, not the precision.
- This is general legal information inside a game, **not legal advice**. If an envelope like these arrives at your real desk, talk to a real lawyer (Sue is fictional; her advice is sound).

## Stack

Vanilla HTML/CSS/JS. The street is hand-drawn SVG. The aesthetic is 1850–1950 American print: gold-rush claims, manila envelopes, rubber stamps, and the typewriter that types your doom.

- `index.html` — screens + the SVG street scene
- `style.css` — the paper world
- `cards.js` — the event deck (CA × restaurant), with sources
- `game.js` — engine: months, meters, flags, delayed consequences, endings

## Roadmap

- More decks: New Jersey × warehouse, and whatever the locked postcards collect votes for
- A shared map: every run leaves a building or a tombstone
- Your company living on in your real inbox (Tamagotchi mode)

Built by [Diya](https://www.linkedin.com/in/diya-qu/) — MIT licensed. Take it, fork it, open your doomed little dream.
