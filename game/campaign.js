// THREE SECONDS LATE — campaign data and the echo rules.
// One learnable stealth loop: your footsteps echo 3 seconds late.
// Wardens hunt the echo, not you. Be gone when it speaks.
(function (root) {
  'use strict';

  // Six warden kinds, each mechanically distinct in the playable game.
  var KINDS = [
    { id: 'patroller', name: 'Patroller', hear: 150, cone: 0.62, range: 190, speed: 46,
      note: 'walks a loop, turns toward any echo it hears' },
    { id: 'listener', name: 'Listener', hear: 300, cone: 0.40, range: 150, speed: 34,
      note: 'narrow cone, hears echoes twice as far' },
    { id: 'lantern', name: 'Lantern', hear: 120, cone: 0.95, range: 230, speed: 38,
      note: 'wide bright cone, half-deaf to echoes' },
    { id: 'sweeper', name: 'Sweeper', hear: 170, cone: 0.55, range: 175, speed: 30,
      note: 'stands and sweeps its cone side to side' },
    { id: 'bellkeeper', name: 'Bellkeeper', hear: 210, cone: 0.58, range: 185, speed: 52,
      note: 'fast: reaches an echo point before it fades' },
    { id: 'captain', name: 'Captain Sorrel Vane', hear: 330, cone: 0.66, range: 215, speed: 56,
      note: 'hears farthest, searches longest, guards yards 7, 13, 18' }
  ];

  // Slim priced tool rail: every tool costs purse and carries a loss.
  var TOOLS = [
    { key: '1', id: 'pebble', name: 'PEBBLE', price: 18,
      gain: 'an echo sounds THERE, now', loss: 'wardens search 2s longer' },
    { key: '2', id: 'muffle', name: 'MUFFLE WRAPS', price: 26,
      gain: '8s of silent steps', loss: 'you move at crouch speed' },
    { key: '3', id: 'chime', name: 'WIND CHIME', price: 34,
      gain: 'rings 3 echoes, 1s apart', loss: 'every warden hears ring 3' },
    { key: '4', id: 'veil', name: 'DUST VEIL', price: 41,
      gain: 'breaks a cone for 2s', loss: 'glitter trail echoes at 1s' },
    { key: '5', id: 'sandals', name: 'BORROWED SANDALS', price: 52,
      gain: '5s silent sprint', loss: 'then one LOUD squeak echo' }
  ];

  var YARD_NAMES = [
    'Gate Cloister', 'Fountain Court', 'Tiled Arcade', 'Hedge Maze',
    'Bell Foundry', 'Cistern Steps', 'Sorrel Yard', 'Marble Cloister',
    'Echo Gallery', 'Pomegranate Court', 'North Arcade', 'Vault of Bells',
    'Sorrel Returns', 'Sunken Court', 'Choir Steps', 'Glass Arcade',
    'Last Fountain', 'The Great Bell'
  ];

  // 18 cloisters. Counts are summed from this table, never typed twice.
  var YARDS = YARD_NAMES.map(function (name, i) {
    var wardens = 3 + Math.floor(i / 3);            // 3..8, sums to 99
    var kinds = [];
    for (var w = 0; w < wardens; w++) kinds.push(KINDS[(i + w) % 5].id);
    if (i === 6 || i === 12 || i === 17) kinds[0] = 'captain';
    return {
      n: i + 1, name: name, wardens: wardens, kinds: kinds,
      hides: 4 + (i % 3),                            // alcoves, sums to 90
      stars: 3,                                      // 18 x 3 = 54
      bell: 240 + i * 30,                            // yard 7 bell = $420
      gaps: 4 + (i % 4)                              // cover-to-cover gaps
    };
  });

  var TOTALS = {
    yards: YARDS.length,
    wardens: YARDS.reduce(function (s, y) { return s + y.wardens; }, 0),
    kinds: KINDS.length,
    hides: YARDS.reduce(function (s, y) { return s + y.hides; }, 0),
    stars: YARDS.reduce(function (s, y) { return s + y.stars; }, 0),
    bells: YARDS.reduce(function (s, y) { return s + y.bell; }, 0),
    tools: TOOLS.length
  };

  // The echo rules, exactly as the cover teaches them.
  var ECHO = {
    walkDelay: 3.0,    // seconds: a walking step sounds 3s late
    sprintDelay: 2.0,  // sprinting steps sound sooner...
    walkRadius: 170,   // ...and sprinting steps sound louder
    sprintRadius: 290,
    crouchRadius: 0,   // crouching is silent, but slow
    searchSeconds: 6,  // search meter decays 100 -> 0 over 6s
    nearMissAt: 70     // detection peak 70..99 = a near miss
  };

  function echoFor(mode) {
    if (mode === 'crouch') return null;
    if (mode === 'sprint') return { delay: ECHO.sprintDelay, radius: ECHO.sprintRadius };
    return { delay: ECHO.walkDelay, radius: ECHO.walkRadius };
  }

  // A warden who hears an echo investigates the ECHO POINT, which is
  // where you were, not where you are. That gap is the whole game.
  function heardBy(wardenKind, echo, dist) {
    var k = KINDS.filter(function (x) { return x.id === wardenKind; })[0];
    return dist <= Math.max(echo.radius, k.hear) && dist <= echo.radius + k.hear / 2;
  }

  function searchAfter(seconds, bonus) {
    var total = ECHO.searchSeconds + (bonus || 0);
    return Math.max(0, Math.round(100 * (1 - seconds / total)));
  }

  // Cover decision, yard 7 (Sorrel Yard), bell $420, purse $96.
  var COVER = {
    yard: 7, bell: 420, purse: 96, detection: 82,
    options: [
      { n: 1, label: 'SPRINT THE GATE', detail: '4s across, echo sounds at 2s behind you', cost: 0 },
      { n: 2, label: 'CROUCH SILENT', detail: '11s, no echo, but the bell tolls: lose a $60 star', cost: 0 },
      { n: 3, label: 'PEBBLE THE FOUNTAIN', detail: 'echo sounds THERE, Sorrel hunts the wrong corner', cost: 18 }
    ],
    loss: 'caught in a cone and the $420 bell is Sorrel Vane\u2019s'
  };

  // Headless bot: per yard it must cross each cover gap while a warden
  // sweeps. It searches sprint / walk / crouch / pebble / muffle per
  // gap against the echo rules and a shared purse, and reports what
  // actually happened. Deterministic, seeded by yard number.
  function botCampaign() {
    var purse = 96, spend = 0, finished = 0, nearMisses = 0, echoesHeard = 0;
    var failed = [];
    YARDS.forEach(function (yard) {
      var detection = 0, ok = true, pebbles = 2, muffles = 1, carry = 0;
      for (var g = 0; g < yard.gaps; g++) {
        var sweep = ((yard.n * 7 + g * 13) % 12) / 10;   // 0..1.1 cone phase
        var dist = 90 + ((yard.n + g * 3) % 5) * 40;     // warden distance
        var best = null;
        ['sprint', 'walk', 'crouch', 'pebble', 'muffle'].forEach(function (mode) {
          if (mode === 'pebble' && pebbles <= 0) return;  // carried stock
          if (mode === 'muffle' && muffles <= 0) return;
          var cost = mode === 'pebble' ? 18 : mode === 'muffle' ? 26 : 0;
          if (cost > purse) return;
          var seen = sweep * (mode === 'crouch' ? 78 : mode === 'sprint' ? 58 : 95);
          var echo = mode === 'pebble' ? { delay: 0, radius: 170 }
            : echoFor(mode === 'muffle' ? 'crouch' : mode);
          var heard = echo && heardBy(yard.kinds[g % yard.kinds.length], echo, dist);
          // A pebble's loss: alert wardens make the NEXT gap +22 risk.
          var risk = seen + carry + (heard && mode !== 'pebble' ? 40 : 0)
            - (mode === 'pebble' ? 30 : 0);
          if (!best || risk < best.risk) best = { mode: mode, risk: risk, cost: cost, heard: heard };
        });
        purse -= best.cost; spend += best.cost;
        carry = best.mode === 'pebble' ? 22 : 0;
        if (best.mode === 'pebble') pebbles--;
        if (best.mode === 'muffle') muffles--;
        if (best.heard) echoesHeard++;
        detection = Math.max(detection, Math.min(120, Math.round(best.risk)));
        if (best.risk >= 100) { ok = false; break; }
      }
      if (ok && detection >= ECHO.nearMissAt) nearMisses++;
      if (ok) { finished++; purse += 38; }              // bell toll per yard
      else failed.push(yard.n);
    });
    return { finished: finished, of: YARDS.length, spend: spend,
      purseEnd: purse, nearMisses: nearMisses, echoesHeard: echoesHeard,
      failed: failed };
  }

  var api = { KINDS: KINDS, TOOLS: TOOLS, YARDS: YARDS, TOTALS: TOTALS,
    ECHO: ECHO, COVER: COVER, echoFor: echoFor, heardBy: heardBy,
    searchAfter: searchAfter, botCampaign: botCampaign };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.THREE_SECONDS_LATE = api;
})(typeof window !== 'undefined' ? window : globalThis);
