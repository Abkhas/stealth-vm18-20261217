# THREE SECONDS LATE

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm18-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm18-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Your footsteps echo 3 seconds late. Wardens hunt the echo, not
you — be gone when it speaks.**

A top-down stealth game in bright bell cloisters: **18 cloisters
x 3 stars = 54 stars, 99 wardens of 6 kinds, 90 alcove hides,
5 priced tools, $8,910 of bells** (summed from the campaign data
by `tools/verify.mjs`, never typed twice). Every step you take
leaves an echo that sounds where you stood: walking echoes arrive
after **3 seconds**, sprinting echoes after **2 seconds** and
louder, crouching is silent but slow. A warden who hears an echo
investigates that empty corner — *she thinks you are here* — then
searches while her search meter decays from 100% to 0 over 6
seconds. Slip past while she hunts your past.

In yard 7, Sorrel Yard, you carry the **$420 bell** with a $96
purse and detection at a near-miss 82%: **sprint the gate in 4s**
and your echo sounds at 2s behind you, **crouch silent for 11s**
and the tolling bell costs you a $60 star, or **pebble the
fountain for $18** so Captain Sorrel Vane hunts the wrong corner.
Caught in a cone, the $420 bell is Sorrel's. Six warden kinds
play differently: Patrollers loop, Listeners hear echoes twice as
far, Lanterns sweep wide bright cones, Sweepers turn in place,
Bellkeepers reach an echo before it fades, and Captain Sorrel
Vane — yards 7, 13 and 18 — hears farthest and searches longest.
Five priced tools each carry a loss: pebble $18 (search +2s),
muffle wraps $26 (8s silent, crouch speed), wind chime $34
(three echoes, every warden hears ring 3), dust veil $41 (breaks
a cone for 2s, glitter echoes at 1s), borrowed sandals $52 (5s
silent sprint, then one loud squeak). Detection peaking at
70–99% is a near miss; finishing under 70% is *never noticed*
and earns the third star, and every yard ends in a debrief:
where she thought you were is where you were 3 seconds ago. A
headless bot searching sprint/walk/crouch/pebble/muffle per
cover gap finishes 15/18 yards, spends $612, survives 10 near
misses and has 26 echoes heard — measured, not claimed.

Play: WASD or arrows move, Shift sprint, C crouch, 1–5 tools,
E take the bell / exit, G yard grid, R restart. Serve the folder
and open `game/index.html` in a desktop browser; no network, no
build. Verify counts, echo rules and the bot campaign with
`node tools/verify.mjs`.
