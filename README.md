# THE PORTER'S SHAFT — the last lock is your own weight

![make.fun rank](https://make.fun/badge/rank/Abkhas/escape-porter-vm-20261222)
![make.fun reward](https://make.fun/badge/reward/Abkhas/escape-porter-vm-20261222)
![make.fun entry](https://make.fun/badge/entry/Abkhas/escape-porter-vm-20261222)

Bram, the night porter, is bricked into the luggage shaft. The only way
up is the dumbwaiter cage — and a cage rises only for what it balances.

Three chained locks, one rope losing strands:

1. **The weight cabinet.** Three luggage tags in plain sight — 8, 5 and 3 —
   and a stencil: *CABINET = ALL BAGS TOGETHER*. Count before you type;
   guessing is refused, looking is free.
2. **The cage.** The crate inside is stencilled 23 kg. Hang iron plates
   until the dial reads 23. A test pull creaks heavy or light for free;
   a committed wrong pull snaps one of 3 rope strands.
3. **The hatch.** It opens only for a cage carrying a man, and a
   counterweight balances only what it equals. Bram weighs 62 kg on the
   platform scale. Leave the 14 kg trunk behind. The last lock is your
   own weight.

Zero strands, the cage falls. Escape with all three and the rope never
kept score.

## Play

Open `game/index.html` in a desktop browser. Click the tags, plates and
cards, or use keys: digits, **T** test pull, **Enter** commit pull,
**L** look, **D** drop the trunk, **R** restart.

## Structure

One job per file under `game/`: `game-state.js` (pure rules),
`shaft-room.js`, `porter-actor.js`, `luggage-tags.js`,
`dumbwaiter-cage.js`, `weight-dial.js`, `rope-strands.js`,
`decision-strip.js`, `stall-hints.js` (hint only after a 90-second
stall), `sound-cues.js`, `input-and-loop.js`.

Tests: `node test-state.mjs` (35 assertions, win/lose/pricing/hint).

1 room / 3 locks / 9 iron plates / 3 strands. MIT licensed.
